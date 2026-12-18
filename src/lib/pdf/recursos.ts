import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";

/**
 * Fuentes e imágenes incrustadas como data: URI, para que el PDF no dependa
 * de ninguna conexión y se vea igual en cualquier lector.
 */
const cache = new Map<string, string>();

function dataUri(archivo: string, tipo: string): string {
  let uri = cache.get(archivo);
  if (!uri) {
    uri = `data:${tipo};base64,${readFileSync(archivo).toString("base64")}`;
    cache.set(archivo, uri);
  }
  return uri;
}

const FUENTES = path.join(process.cwd(), "node_modules", "@fontsource");

export function cssFuentes(): string {
  const f = (familia: string, paquete: string, archivo: string, peso: number, estilo = "normal") =>
    `@font-face{font-family:"${familia}";font-weight:${peso};font-style:${estilo};src:url(${dataUri(
      path.join(FUENTES, paquete, "files", archivo),
      "font/woff2",
    )}) format("woff2");}`;
  return [
    f("Baloo 2", "baloo-2", "baloo-2-latin-600-normal.woff2", 600),
    f("Baloo 2", "baloo-2", "baloo-2-latin-800-normal.woff2", 800),
    f("Atkinson Hyperlegible", "atkinson-hyperlegible", "atkinson-hyperlegible-latin-400-normal.woff2", 400),
    f("Atkinson Hyperlegible", "atkinson-hyperlegible", "atkinson-hyperlegible-latin-700-normal.woff2", 700),
    f("Atkinson Hyperlegible", "atkinson-hyperlegible", "atkinson-hyperlegible-latin-400-italic.woff2", 400, "italic"),
  ].join("\n");
}

/** Ilustración del libro (ruta relativa a content/<libro>/, p. ej. "ilustraciones/img-005.jpg"). */
export function imagen(dirLibro: string, relativa: string): string {
  const completa = path.resolve(dirLibro, relativa);
  if (!completa.startsWith(path.resolve(dirLibro) + path.sep)) throw new Error("Ruta de imagen inválida");
  const tipo = completa.endsWith(".png") ? "image/png" : "image/jpeg";
  return dataUri(completa, tipo);
}
