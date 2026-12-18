/**
 * Catálogo de colores de mascota. El formulario muestra esta lista (no texto
 * libre) para que el color concuerde en género: "una gata negra", "un gato negro".
 */
export const COLORES: Record<string, { f: string; m: string }> = {
  naranja: { f: "naranja", m: "naranja" },
  gris: { f: "gris", m: "gris" },
  negro: { f: "negra", m: "negro" },
  blanco: { f: "blanca", m: "blanco" },
  cafe: { f: "café", m: "café" },
  atigrado: { f: "atigrada", m: "atigrado" },
  manchado: { f: "manchada", m: "manchado" },
  tricolor: { f: "tricolor", m: "tricolor" },
  dorado: { f: "dorada", m: "dorado" },
  crema: { f: "crema", m: "crema" },
};

export function colorPorGenero(id: string, genero: "f" | "m"): string {
  const c = COLORES[id];
  if (!c) throw new Error(`Color desconocido: "${id}"`);
  return c[genero];
}
