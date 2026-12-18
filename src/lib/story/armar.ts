import { aFamilia } from "../borrador/borrador";
import type { Borrador } from "../borrador/tipos";
import { construirContexto, type Contexto } from "./roles";
import { renderizar, type Bloque } from "../template/motor";

export interface PlantillasLibro {
  titulo: string;
  capitulos: { plantilla: string }[];
  guia: string | null;
}

export interface LibroArmado {
  titulo: string;
  ctx: Contexto;
  capitulos: Bloque[][];
  guia: Bloque[];
  /** Todos los [FALTA TEXTO] del libro. Si hay alguno, la familia no puede descargarlo. */
  faltantes: string[];
}

/**
 * Personaliza el libro completo. Lo usan la vista previa y el PDF, así ambos
 * muestran exactamente el mismo texto.
 */
export function armarLibro(libro: PlantillasLibro, borrador: Borrador): LibroArmado {
  const ctx = construirContexto(aFamilia(borrador));
  const capitulos = libro.capitulos.map((c) => renderizar(c.plantilla, ctx));
  const guia = libro.guia ? renderizar(libro.guia, ctx) : { bloques: [], faltantes: [] };
  return {
    titulo: libro.titulo,
    ctx,
    capitulos: capitulos.map((c) => c.bloques),
    guia: guia.bloques,
    faltantes: [...capitulos.flatMap((c) => c.faltantes), ...guia.faltantes],
  };
}

/** Texto corrido del libro, para comparar vista previa y PDF en las pruebas. */
export function textoDe(bloques: Bloque[]): string[] {
  return bloques.flatMap((b) => (b.tipo === "imagen" ? [b.pie] : [b.texto]));
}
