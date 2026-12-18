import type { SupabaseClient } from "@supabase/supabase-js";
import type { Borrador } from "../borrador/tipos";
import { aDatosGuardables } from "./datos";

/** Guarda (o reemplaza) el libro de la familia y registra el consentimiento aceptado. */
export async function guardarLibroFamilia(db: SupabaseClient, userId: string, b: Borrador, versionPlantilla: string) {
  const datos = aDatosGuardables(b);
  if (!datos) throw new Error("Borrador inválido");
  const libro = await db.from("libros_familia").upsert({
    user_id: userId,
    libro: datos.libro,
    datos,
    version_plantilla: versionPlantilla,
    actualizado_en: new Date().toISOString(),
  });
  if (libro.error) throw new Error(libro.error.message);
  if (datos.consentimiento) {
    const c = await db
      .from("consentimientos")
      .upsert(
        { user_id: userId, version: datos.consentimiento.version, aceptado_en: datos.consentimiento.fecha },
        { onConflict: "user_id,version", ignoreDuplicates: true },
      );
    if (c.error) throw new Error(c.error.message);
  }
}

/** El libro guardado de la familia, o null si todavía no guarda ninguno. */
export async function leerLibroFamilia(db: SupabaseClient, userId: string): Promise<Borrador | null> {
  const r = await db.from("libros_familia").select("datos").eq("user_id", userId).maybeSingle();
  if (r.error) throw new Error(r.error.message);
  return r.data ? aDatosGuardables(r.data.datos) : null;
}
