/** Opciones dibujadas del creador de avatares. Ids estables: se guardan en los datos de la familia. */

export interface Opcion {
  id: string;
  nombre: string;
  color: string;
}

export const PIELES: Opcion[] = [
  { id: "p1", nombre: "Muy clara", color: "#f8dcc6" },
  { id: "p2", nombre: "Clara", color: "#eec3a0" },
  { id: "p3", nombre: "Trigueña", color: "#d9a27a" },
  { id: "p4", nombre: "Morena", color: "#b97c52" },
  { id: "p5", nombre: "Oscura", color: "#8a5634" },
  { id: "p6", nombre: "Muy oscura", color: "#5e3a22" },
];

export const PELO_FORMAS: { id: string; nombre: string }[] = [
  { id: "corto", nombre: "Corto" },
  { id: "crespo", nombre: "Crespo" },
  { id: "largo", nombre: "Largo" },
  { id: "cola", nombre: "Cola de caballo" },
  { id: "trenzas", nombre: "Trenzas" },
  { id: "rapado", nombre: "Muy corto" },
];

export const PELO_COLORES: Opcion[] = [
  { id: "negro", nombre: "Negro", color: "#1f1a17" },
  { id: "cafe-oscuro", nombre: "Café oscuro", color: "#3d2a1e" },
  { id: "castano", nombre: "Castaño", color: "#7a4a2a" },
  { id: "rubio", nombre: "Rubio", color: "#d8b25e" },
  { id: "colorin", nombre: "Colorín", color: "#b8501f" },
  { id: "rubio-claro", nombre: "Rubio claro", color: "#ecd59a" },
];

export const OJOS: Opcion[] = [
  { id: "cafe", nombre: "Café", color: "#5a3a22" },
  { id: "negro", nombre: "Negro", color: "#1d1d1d" },
  { id: "verde", nombre: "Verde", color: "#4f7a3a" },
  { id: "azul", nombre: "Azul", color: "#3b6ea5" },
  { id: "miel", nombre: "Miel", color: "#a8742c" },
];

export const ROPAS: Opcion[] = [
  { id: "naranjo", nombre: "Naranjo", color: "#d9752d" },
  { id: "amarillo", nombre: "Amarillo", color: "#e8b53a" },
  { id: "rosado", nombre: "Rosado", color: "#d9718f" },
  { id: "azul", nombre: "Azul", color: "#3a6ea5" },
  { id: "verde", nombre: "Verde", color: "#4f8a55" },
  { id: "morado", nombre: "Morado", color: "#7a5aa5" },
  { id: "rojo", nombre: "Rojo", color: "#b83a3a" },
  { id: "gris", nombre: "Gris", color: "#7d8590" },
];

/** Colores de pelaje: mismos ids que el catálogo de colores del cuento (story/colores.ts). */
export const PELAJES: Record<string, { base: string; detalle?: string; manchas?: string; nombre: string }> = {
  naranja: { nombre: "Naranja", base: "#e8873a", detalle: "#c4621d" },
  gris: { nombre: "Gris", base: "#9aa0a6", detalle: "#7b8188" },
  negro: { nombre: "Negro", base: "#2f2b2a", detalle: "#1a1817" },
  blanco: { nombre: "Blanco", base: "#f4f0e8", detalle: "#d9d2c4" },
  cafe: { nombre: "Café", base: "#8b5a2b", detalle: "#6a421e" },
  atigrado: { nombre: "Atigrado", base: "#b98a58", detalle: "#5e432a" },
  manchado: { nombre: "Manchado", base: "#f4f0e8", detalle: "#d9d2c4", manchas: "#2f2b2a" },
  tricolor: { nombre: "Tricolor", base: "#f4f0e8", detalle: "#d9d2c4", manchas: "#e8873a" },
  dorado: { nombre: "Dorado", base: "#d9a441", detalle: "#b5832a" },
  crema: { nombre: "Crema", base: "#ebd9b4", detalle: "#cdb98f" },
};

export const porId = <T extends { id: string }>(lista: T[], id: string): T => lista.find((o) => o.id === id) ?? lista[0]!;
