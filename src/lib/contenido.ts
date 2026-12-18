import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";

export interface LibroContenido {
  id: string;
  titulo: string;
  versionPlantilla: string;
  capitulos: { archivo: string; gratis?: boolean; plantilla: string }[];
  guia: string | null;
  dir: string;
}

/** Lee las plantillas de un libro desde content/ (solo en el servidor). */
export function leerLibro(id: string): LibroContenido {
  if (!/^[a-z0-9-]+$/.test(id)) throw new Error("Libro inválido");
  const dir = path.join(process.cwd(), "content", id);
  const leer = (archivo: string) => readFileSync(path.join(dir, archivo), "utf8");
  const meta = JSON.parse(leer("libro.json")) as {
    titulo: string;
    versionPlantilla: string;
    capitulos: { archivo: string; gratis?: boolean }[];
    guia?: string;
  };
  return {
    id,
    titulo: meta.titulo,
    versionPlantilla: meta.versionPlantilla,
    capitulos: meta.capitulos.map((c) => ({ ...c, plantilla: leer(c.archivo) })),
    guia: meta.guia ? leer(meta.guia) : null,
    dir,
  };
}
