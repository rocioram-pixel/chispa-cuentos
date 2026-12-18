/**
 * Supabase es opcional: sin estas variables la web funciona como en la fase 3
 * (datos solo en el navegador). Las claves van en variables de entorno, nunca en el código.
 *   NEXT_PUBLIC_SUPABASE_URL              URL del proyecto
 *   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY  clave pública (sb_publishable_…)
 *   SUPABASE_SECRET_KEY                   clave secreta (sb_secret_…), solo servidor: borrar cuentas
 */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
export const cuentasActivas = SUPABASE_URL !== "" && SUPABASE_PUBLISHABLE_KEY !== "";
