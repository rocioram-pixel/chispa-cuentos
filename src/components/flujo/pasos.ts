import { MASCOTAS_PERSONALIZABLES } from "@/lib/borrador/borrador";

/** Orden del formulario. Una pregunta por pantalla; los avatares son el último paso. */
const TODOS_LOS_PASOS = [
  { id: "narrador", nombre: "Quién narra", ruta: "/crear/familia/narrador" },
  { id: "ninos", nombre: "Los demás niños", ruta: "/crear/familia/ninos" },
  { id: "fortalezas", nombre: "En qué es bueno quien narra", ruta: "/crear/familia/fortalezas" },
  { id: "mascota", nombre: "La mascota", ruta: "/crear/familia/mascota" },
  { id: "adulto", nombre: "El adulto de la casa", ruta: "/crear/familia/adulto" },
  { id: "frase", nombre: "La frase familiar", ruta: "/crear/familia/frase" },
  { id: "avatares", nombre: "Los avatares", ruta: "/crear/avatares" },
] as const;

export type IdPaso = (typeof TODOS_LOS_PASOS)[number]["id"];

/** Pasos activos. En el piloto no se pregunta por mascotas. */
export const PASOS = TODOS_LOS_PASOS.filter((p) => MASCOTAS_PERSONALIZABLES || p.id !== "mascota");

export function navegacion(id: IdPaso) {
  const i = PASOS.findIndex((p) => p.id === id);
  return {
    numero: i + 1,
    total: PASOS.length,
    nombre: PASOS[i]!.nombre,
    anterior: i > 0 ? PASOS[i - 1]!.ruta : "/crear/consentimiento",
    siguiente: i < PASOS.length - 1 ? PASOS[i + 1]!.ruta : "/crear/vista-previa",
  };
}
