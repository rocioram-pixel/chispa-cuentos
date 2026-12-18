import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL, cuentasActivas } from "@/lib/db/config";

/** Renueva la sesión de Supabase en cada visita (las cookies vencen). Sin cuentas activas no hace nada. */
export async function proxy(req: NextRequest) {
  let res = NextResponse.next({ request: req });
  if (!cuentasActivas) return res;
  const db = createServerClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (lista) => {
        lista.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        lista.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
  });
  await db.auth.getUser();
  return res;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|libros/|favicon.ico|.*\\.(?:png|jpg|svg|webp)$).*)"],
};
