import { NextResponse } from "next/server";
import { leerLibro } from "@/lib/contenido";
import { erroresBorrador } from "@/lib/borrador/borrador";
import type { Borrador } from "@/lib/borrador/tipos";
import { generarPdf, LibroIncompleto } from "@/lib/pdf/generar";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_BYTES = 20_000;

/**
 * POST /api/pdf con el borrador de la familia en el cuerpo (JSON).
 * Devuelve el PDF para descargar. Nada se guarda en el servidor.
 * ?revision=1 genera una versión de revisión con las partes [FALTA TEXTO] marcadas.
 */
export async function POST(req: Request) {
  const crudo = await req.text();
  if (crudo.length > MAX_BYTES) return NextResponse.json({ error: "Datos demasiado grandes" }, { status: 413 });

  let borrador: Borrador;
  try {
    borrador = JSON.parse(crudo) as Borrador;
  } catch {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  }
  if (borrador?.version !== 1 || borrador.libro !== "imperio-gatas") {
    return NextResponse.json({ error: "Libro desconocido" }, { status: 400 });
  }
  let errores: string[];
  try {
    errores = erroresBorrador(borrador);
  } catch {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  }
  if (errores.length) return NextResponse.json({ error: "Faltan datos", errores }, { status: 422 });

  const revision = new URL(req.url).searchParams.get("revision") === "1";
  try {
    const pdf = await generarPdf(leerLibro(borrador.libro), borrador, revision);
    const nombre = `chispa-imperio-gatas${revision ? "-revision" : ""}.pdf`;
    return new NextResponse(Buffer.from(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${nombre}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (e) {
    if (e instanceof LibroIncompleto) {
      return NextResponse.json({ error: "Libro incompleto", faltantes: e.faltantes.length }, { status: 409 });
    }
    console.error("Error al generar el PDF", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "No pudimos generar el PDF" }, { status: 500 });
  }
}
