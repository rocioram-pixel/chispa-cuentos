import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { clienteServidor } from "@/lib/db/servidor";
import { destinoSeguro } from "@/lib/db/destino";

/** Destino del enlace mágico del correo: abre la sesión y vuelve a donde estaba la familia. */
export async function GET(req: NextRequest) {
  const url = req.nextUrl;
  const destino = destinoSeguro(url.searchParams.get("siguiente"));
  const db = await clienteServidor();
  if (!db) return NextResponse.redirect(new URL("/", url));

  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const tipo = url.searchParams.get("type") as EmailOtpType | null;
  const { error } = code
    ? await db.auth.exchangeCodeForSession(code)
    : tokenHash && tipo
      ? await db.auth.verifyOtp({ token_hash: tokenHash, type: tipo })
      : { error: new Error("Enlace incompleto") };

  if (error) return NextResponse.redirect(new URL("/ingresar?error=enlace", url));
  return NextResponse.redirect(new URL(destino, url));
}
