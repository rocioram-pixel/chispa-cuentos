import { NextResponse } from "next/server";
import { clienteAdmin, clienteServidor } from "@/lib/db/servidor";

export const runtime = "nodejs";

/**
 * POST /api/cuenta/borrar: «Borrar todo». Elimina la cuenta; las tablas borran
 * en cascada el libro y el registro de consentimiento. No se puede deshacer.
 */
export async function POST() {
  const db = await clienteServidor();
  const admin = clienteAdmin();
  if (!db || !admin) return NextResponse.json({ error: "Cuentas no activas" }, { status: 503 });
  const { data } = await db.auth.getUser();
  if (!data.user) return NextResponse.json({ error: "Inicia sesión" }, { status: 401 });

  const { error } = await admin.auth.admin.deleteUser(data.user.id);
  if (error) {
    console.error("Error al borrar la cuenta", error.message);
    return NextResponse.json({ error: "No pudimos borrar la cuenta" }, { status: 500 });
  }
  await db.auth.signOut();
  return NextResponse.json({ ok: true });
}
