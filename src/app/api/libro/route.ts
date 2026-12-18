import { NextResponse } from "next/server";
import { erroresBorrador } from "@/lib/borrador/borrador";
import { leerLibro } from "@/lib/contenido";
import { aDatosGuardables } from "@/lib/db/datos";
import { guardarLibroFamilia, leerLibroFamilia } from "@/lib/db/libro-familia";
import { clienteServidor } from "@/lib/db/servidor";

export const runtime = "nodejs";

const MAX_BYTES = 20_000;
const sinCuentas = () => NextResponse.json({ error: "Cuentas no activas" }, { status: 503 });
const sinSesion = () => NextResponse.json({ error: "Inicia sesión" }, { status: 401 });

/** GET /api/libro: el libro guardado de la familia que inició sesión. */
export async function GET() {
  const db = await clienteServidor();
  if (!db) return sinCuentas();
  const { data } = await db.auth.getUser();
  if (!data.user) return sinSesion();
  try {
    const borrador = await leerLibroFamilia(db, data.user.id);
    return NextResponse.json({ borrador }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("Error al leer el libro", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "No pudimos leer tu libro" }, { status: 500 });
  }
}

/** PUT /api/libro: guarda el libro completo de la familia (solo campos del modelo). */
export async function PUT(req: Request) {
  const db = await clienteServidor();
  if (!db) return sinCuentas();
  const { data } = await db.auth.getUser();
  if (!data.user) return sinSesion();

  const crudo = await req.text();
  if (crudo.length > MAX_BYTES) return NextResponse.json({ error: "Datos demasiado grandes" }, { status: 413 });
  let borrador;
  try {
    borrador = aDatosGuardables(JSON.parse(crudo));
  } catch {
    borrador = null;
  }
  if (!borrador) return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  const errores = erroresBorrador(borrador);
  if (errores.length) return NextResponse.json({ error: "Faltan datos", errores }, { status: 422 });

  try {
    await guardarLibroFamilia(db, data.user.id, borrador, leerLibro(borrador.libro).versionPlantilla);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("Error al guardar el libro", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "No pudimos guardar tu libro" }, { status: 500 });
  }
}
