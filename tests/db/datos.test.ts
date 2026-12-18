import { describe, expect, it } from "vitest";
import { aDatosGuardables } from "@/lib/db/datos";
import { guardarLibroFamilia, leerLibroFamilia } from "@/lib/db/libro-familia";
import { destinoSeguro } from "@/lib/db/destino";
import { borradorVacio, ninoVacio } from "@/lib/borrador/borrador";
import type { Borrador } from "@/lib/borrador/tipos";
import type { SupabaseClient } from "@supabase/supabase-js";

function familia(): Borrador {
  const b = borradorVacio();
  b.consentimiento = { fecha: "2026-12-18T12:00:00.000Z", version: "piloto-2026-12-cuentas" };
  b.narrador = { ...ninoVacio(), nombre: "Sofía", edad: 8, genero: "f", fortalezas: ["leer"] };
  b.adulto = { apodo: "Ma", relacion: "mamá", genero: "f" };
  return b;
}

describe("datos que se guardan", () => {
  it("un borrador válido pasa igual", () => {
    expect(aDatosGuardables(familia())).toEqual(familia());
  });

  it("descarta todo lo que no está en el modelo", () => {
    const sucio = {
      ...familia(),
      apellido: "Pérez",
      colegio: "Colegio X",
      narrador: { ...familia().narrador, foto: "data:image/png;base64,AAA", rut: "1-9", avatar: { piel: "p3", extra: 1 } },
      adulto: { apodo: "Ma", relacion: "mamá", genero: "f", direccion: "Calle 1" },
    };
    const limpio = JSON.stringify(aDatosGuardables(sucio));
    for (const prohibido of ["Pérez", "Colegio", "data:image", "1-9", "Calle", "extra"]) expect(limpio).not.toContain(prohibido);
  });

  it("acorta textos largos y rechaza tipos raros", () => {
    const b = { ...familia(), frase: "x".repeat(500), hermanos: Array(9).fill(familia().narrador) } as unknown;
    const r = aDatosGuardables(b)!;
    expect(r.frase).toHaveLength(60);
    expect(r.hermanos).toHaveLength(2);
    expect(aDatosGuardables({ ...familia(), version: 2 })).toBeNull();
    expect(aDatosGuardables("hola")).toBeNull();
  });
});

describe("guardar y leer el libro", () => {
  it("guarda el libro limpio y registra el consentimiento una sola vez", async () => {
    const llamadas: { tabla: string; fila: Record<string, unknown>; opciones?: unknown }[] = [];
    const db = {
      from: (tabla: string) => ({
        upsert: async (fila: Record<string, unknown>, opciones?: unknown) => {
          llamadas.push({ tabla, fila, opciones });
          return { error: null };
        },
      }),
    } as unknown as SupabaseClient;
    await guardarLibroFamilia(db, "u1", { ...familia(), colegio: "X" } as Borrador, "2.0.0-piloto");
    expect(llamadas.map((l) => l.tabla)).toEqual(["libros_familia", "consentimientos"]);
    expect(llamadas[0]!.fila).toMatchObject({ user_id: "u1", libro: "imperio-gatas", version_plantilla: "2.0.0-piloto" });
    expect(JSON.stringify(llamadas[0]!.fila.datos)).not.toContain("colegio");
    expect(llamadas[1]!.fila).toEqual({ user_id: "u1", version: "piloto-2026-12-cuentas", aceptado_en: "2026-12-18T12:00:00.000Z" });
    expect(llamadas[1]!.opciones).toEqual({ onConflict: "user_id,version", ignoreDuplicates: true });
  });

  it("lee el libro guardado, o null si no hay", async () => {
    const con = (data: unknown) =>
      ({ from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data, error: null }) }) }) }) }) as unknown as SupabaseClient;
    expect(await leerLibroFamilia(con({ datos: familia() }), "u1")).toEqual(familia());
    expect(await leerLibroFamilia(con(null), "u1")).toBeNull();
  });
});

describe("enlace del correo", () => {
  it("solo redirige dentro del sitio", () => {
    expect(destinoSeguro("/crear/descarga")).toBe("/crear/descarga");
    for (const malo of ["https://malo.cl", "//malo.cl", "/\\malo.cl", null, ""]) expect(destinoSeguro(malo)).toBe("/mis-datos");
  });
});
