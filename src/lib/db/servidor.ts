import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL, cuentasActivas } from "./config";

/** Cliente con la sesión de la familia (cookies). Respeta las políticas de acceso (RLS). */
export async function clienteServidor() {
  if (!cuentasActivas) return null;
  const almacen = await cookies();
  return createServerClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll: () => almacen.getAll(),
      setAll: (lista) => {
        try {
          lista.forEach(({ name, value, options }) => almacen.set(name, value, options));
        } catch {
          // Desde un componente de servidor no se pueden escribir cookies; el proxy las renueva.
        }
      },
    },
  });
}

/** Cliente con la clave secreta. Solo para borrar la cuenta completa en «Borrar todo». */
export function clienteAdmin() {
  const secreta = process.env.SUPABASE_SECRET_KEY ?? "";
  if (!cuentasActivas || !secreta) return null;
  return createClient(SUPABASE_URL, secreta, { auth: { persistSession: false, autoRefreshToken: false } });
}
