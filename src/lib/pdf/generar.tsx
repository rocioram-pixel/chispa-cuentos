import "server-only";
import puppeteer, { type Browser } from "puppeteer-core";
import type { Borrador } from "@/lib/borrador/tipos";
import type { LibroContenido } from "@/lib/contenido";
import { armarLibro, type LibroArmado } from "@/lib/story/armar";
import { LibroImpreso } from "./LibroImpreso";
import { cssFuentes, imagen } from "./recursos";

export class LibroIncompleto extends Error {
  constructor(public faltantes: string[]) {
    super(`El libro tiene ${faltantes.length} partes sin escribir`);
  }
}

/** HTML completo del libro, listo para imprimir. */
export async function htmlDelLibro(contenido: LibroContenido, libro: LibroArmado, borrador: Borrador): Promise<string> {
  // Import dinámico: Next no permite importar react-dom/server de forma estática en una ruta de la app.
  const { renderToStaticMarkup } = await import("react-dom/server");
  return (
    "<!DOCTYPE html>" +
    renderToStaticMarkup(
      <LibroImpreso libro={libro} borrador={borrador} css={cssFuentes()} img={(r) => imagen(contenido.dir, r)} />,
    )
  );
}

/**
 * Chromium: en el computador de desarrollo, el Chrome que indique CHROME_PATH;
 * en Vercel, @sparticuz/chromium (gratis, va dentro de la función).
 */
async function abrirNavegador(): Promise<Browser> {
  if (process.env.CHROME_PATH) {
    return puppeteer.launch({ executablePath: process.env.CHROME_PATH, args: ["--no-sandbox", "--disable-gpu"] });
  }
  const chromium = (await import("@sparticuz/chromium")).default;
  return puppeteer.launch({ executablePath: await chromium.executablePath(), args: chromium.args, headless: true });
}

/**
 * Genera el PDF bajo pedido. No se guarda en ningún lado: se devuelve y se descarga.
 * Si el libro tiene [FALTA TEXTO], lanza LibroIncompleto salvo en modo revisión.
 */
export async function generarPdf(contenido: LibroContenido, borrador: Borrador, revision = false): Promise<Uint8Array> {
  const libro = armarLibro(contenido, borrador);
  if (libro.faltantes.length && !revision) throw new LibroIncompleto(libro.faltantes);
  const html = await htmlDelLibro(contenido, libro, borrador);

  const navegador = await abrirNavegador();
  try {
    const pagina = await navegador.newPage();
    // Sin red: todo va incrustado en el HTML.
    await pagina.setRequestInterception(true);
    pagina.on("request", (r) => (r.url().startsWith("data:") ? r.continue() : r.abort()));
    await pagina.setContent(html, { waitUntil: "load" });
    await pagina.evaluateHandle("document.fonts.ready");
    return await pagina.pdf({
      format: "A4",
      printBackground: true,
      preferCSSPageSize: true,
      displayHeaderFooter: true,
      // En la versión de revisión, un aviso arriba de cada página.
      headerTemplate: revision
        ? '<div style="width:100%;font-size:8pt;color:#a4262c;text-align:center;font-family:sans-serif">Versión de revisión: tiene partes sin escribir. No es el libro final.</div>'
        : "<span></span>",
      footerTemplate:
        '<div style="width:100%;font-size:8pt;color:#6b7280;text-align:right;padding-right:18mm;font-family:sans-serif"><span class="pageNumber"></span></div>',
      tagged: true,
    });
  } finally {
    await navegador.close();
  }
}
