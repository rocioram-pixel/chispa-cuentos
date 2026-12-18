import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";

/** Lee las plantillas de un libro desde content/ (solo en el servidor). */
export function leerLibro(id: string) {
  if (!/^[a-z0-9-]+$/.test(id)) throw new Error("Libro inválido");
  const dir = path.join(process.cwd(), "content", id);
  const meta = JSON.parse(readFileSync(path.join(dir, "libro.json"), "utf8")) as {
    titulo: string;
    versionPlantilla: string;
    capitulos: { archivo: string; gratis?: boolean }[];
  };
  return {
    ...meta,
    capitulos: meta.capitulos.map((c) => ({ ...c, plantilla: readFileSync(path.join(dir, c.archivo), "utf8") })),
  };
}
