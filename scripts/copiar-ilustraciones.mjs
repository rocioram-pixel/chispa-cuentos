// Copia las ilustraciones de content/<libro>/ilustraciones a public/libros/<libro>/ilustraciones,
// para que la web las sirva sin duplicarlas en el repositorio.
import { cpSync, existsSync, readdirSync } from "node:fs";
import path from "node:path";

const raiz = path.resolve(import.meta.dirname, "..");
for (const libro of readdirSync(path.join(raiz, "content"), { withFileTypes: true })) {
  if (!libro.isDirectory()) continue;
  const origen = path.join(raiz, "content", libro.name, "ilustraciones");
  if (!existsSync(origen)) continue;
  cpSync(origen, path.join(raiz, "public", "libros", libro.name, "ilustraciones"), { recursive: true });
}
