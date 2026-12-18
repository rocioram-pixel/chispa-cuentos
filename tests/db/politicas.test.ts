import { readFileSync } from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";

/**
 * Prueba la migración y las políticas de acceso en un Postgres en memoria.
 * Imita lo mínimo de Supabase: el esquema auth, auth.uid() y los roles anon/authenticated.
 */
const raiz = path.resolve(import.meta.dirname, "../..");
const migracion = readFileSync(path.join(raiz, "supabase/migrations/20261218120000_cuentas.sql"), "utf8");
const A = "00000000-0000-0000-0000-00000000000a";
const B = "00000000-0000-0000-0000-00000000000b";
let db: PGlite;

async function como(usuario: string | null, sql: string, params: unknown[] = []) {
  await db.exec(usuario ? `set role authenticated; set app.uid = '${usuario}';` : "set role anon; set app.uid = '';");
  try {
    return await db.query(sql, params);
  } finally {
    await db.exec("reset role;");
  }
}

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth;
    create table auth.users (id uuid primary key, email text);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('app.uid', true), '')::uuid $$;
    grant usage on schema auth, public to anon, authenticated;
    grant execute on function auth.uid() to anon, authenticated;
    insert into auth.users values ('${A}', 'a@ejemplo.cl'), ('${B}', 'b@ejemplo.cl');
  `);
  await db.exec(migracion);
  await db.exec(`
    -- Como en Supabase: el rol authenticated tiene todos los permisos y solo RLS lo frena.
    grant all on public.libros_familia, public.consentimientos to authenticated;
    grant usage on all sequences in schema public to authenticated;
  `);
  await como(A, "insert into public.libros_familia (user_id, datos, version_plantilla) values ($1, '{}', 'x')", [A]);
  await como(B, "insert into public.libros_familia (user_id, datos, version_plantilla) values ($1, '{}', 'x')", [B]);
  await como(A, "insert into public.consentimientos (user_id, version, aceptado_en) values ($1, 'v1', now())", [A]);
});

describe("políticas de acceso", () => {
  it("cada familia ve solo su libro", async () => {
    const r = await como(A, "select user_id from public.libros_familia");
    expect(r.rows).toEqual([{ user_id: A }]);
  });

  it("una familia no puede escribir ni borrar el libro de otra", async () => {
    await expect(
      como(A, "insert into public.libros_familia (user_id, datos, version_plantilla) values ($1, '{}', 'x')", [B]),
    ).rejects.toThrow(/row-level security/);
    const upd = await como(A, "update public.libros_familia set version_plantilla = 'hack' where user_id = $1", [B]);
    expect(upd.affectedRows).toBe(0);
    const del = await como(A, "delete from public.libros_familia where user_id = $1", [B]);
    expect(del.affectedRows).toBe(0);
  });

  it("nadie sin sesión lee nada", async () => {
    await expect(como(null, "select * from public.libros_familia")).rejects.toThrow(/permission denied/);
  });

  it("el consentimiento no se puede modificar ni borrar desde la cuenta", async () => {
    expect((await como(A, "update public.consentimientos set version = 'otra'")).affectedRows).toBe(0);
    expect((await como(A, "delete from public.consentimientos")).affectedRows).toBe(0);
    expect((await como(A, "select version from public.consentimientos")).rows).toEqual([{ version: "v1" }]);
  });

  it("rechaza datos que no son un objeto", async () => {
    await expect(
      como(A, "update public.libros_familia set datos = '[1,2]' where user_id = $1", [A]),
    ).rejects.toThrow(/datos_es_objeto/);
  });

  it("borrar la cuenta borra en cascada el libro y el consentimiento", async () => {
    await db.query("delete from auth.users where id = $1", [A]);
    const libros = await db.query("select count(*)::int as n from public.libros_familia where user_id = $1", [A]);
    const cons = await db.query("select count(*)::int as n from public.consentimientos where user_id = $1", [A]);
    expect([libros.rows[0], cons.rows[0]]).toEqual([{ n: 0 }, { n: 0 }]);
  });
});
