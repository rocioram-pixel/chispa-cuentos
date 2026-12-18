/**
 * Revisa todas las plantillas de un libro: errores de sintaxis y, para cada
 * familia de prueba, los [FALTA TEXTO] que quedan.
 *
 *   npm run revisar-plantillas                 resumen en consola
 *   npm run revisar-plantillas -- --md out.md  además escribe el capítulo personalizado por familia
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { renderizar, validarPlantilla } from "../src/lib/template/motor";
import { construirContexto } from "../src/lib/story/roles";
import { TODAS } from "../tests/fixtures/familias";

const raiz = path.resolve(import.meta.dirname, "..");
const dirLibro = path.join(raiz, "content/imperio-gatas");
const libro = JSON.parse(readFileSync(path.join(dirLibro, "libro.json"), "utf8")) as {
  titulo: string;
  capitulos: { archivo: string }[];
  guia?: string;
};

const salidaMd = process.argv.includes("--md") ? process.argv[process.argv.indexOf("--md") + 1] : undefined;
const md: string[] = [`# ${libro.titulo}: revisión de plantillas`, ""];
let hayErrores = false;

for (const cap of [...libro.capitulos, ...(libro.guia ? [{ archivo: libro.guia }] : [])]) {
  const src = readFileSync(path.join(dirLibro, cap.archivo), "utf8");
  const errores = validarPlantilla(src);
  console.log(`\n== ${cap.archivo}`);
  if (errores.length) {
    hayErrores = true;
    for (const e of errores) console.log(`  ERROR línea ${e.linea}: ${e.mensaje}`);
    continue;
  }
  console.log("  Sintaxis OK");
  for (const [nombre, familia] of Object.entries(TODAS)) {
    const r = renderizar(src, construirContexto(familia));
    console.log(`  ${r.faltantes.length ? "FALTA" : "listo"}  ${nombre}${r.faltantes.length ? ` (${r.faltantes.length})` : ""}`);
    for (const f of r.faltantes) console.log(`         ${f}`);
    md.push(`## ${cap.archivo} · familia "${nombre}"`, "");
    for (const b of r.bloques) md.push(b.tipo === "imagen" ? `*[Ilustración: ${b.pie}]*` : b.texto, "");
  }
}

if (salidaMd) {
  writeFileSync(salidaMd, md.join("\n"));
  console.log(`\nEscrito: ${salidaMd}`);
}
process.exit(hayErrores ? 1 : 0);
