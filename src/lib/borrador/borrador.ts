import type { Familia, Nino } from "../story/tipos";
import { COLORES } from "../story/colores";
import { cuentasActivas } from "../db/config";
import type { AvatarNino, Borrador, MascotaBorrador, NinoBorrador } from "./tipos";

/** Cambia cuando cambia el texto del consentimiento (queda registrado qué versión aceptó cada familia). */
export const VERSION_CONSENTIMIENTO = cuentasActivas ? "piloto-2026-12-cuentas" : "piloto-2026-12";

export const FORTALEZAS = [
  "mapas e historia",
  "números y medidas",
  "manualidades",
  "dibujar",
  "construir cosas",
  "cuidar que todo sea seguro",
  "leer",
  "inventar historias",
  "deportes",
  "música",
  "ciencias",
  "cuidar animales",
] as const;

export const ADULTOS = [
  { relacion: "mamá", apodo: "Ma", genero: "f" },
  { relacion: "papá", apodo: "Pa", genero: "m" },
  { relacion: "abuela", apodo: "Abu", genero: "f" },
  { relacion: "abuelo", apodo: "Tata", genero: "m" },
  { relacion: "tía", apodo: "Tía", genero: "f" },
  { relacion: "tío", apodo: "Tío", genero: "m" },
] as const;

export const FRASES_EJEMPLO = ["Sandía con almendras", "Ni tanto ni tan calvo", "¿Y la gracia?", "Al tiro, al tiro"];

export const AVATAR_INICIAL: AvatarNino = {
  piel: "p3",
  peloForma: "corto",
  peloColor: "cafe-oscuro",
  ojos: "cafe",
  anteojos: false,
  ropa: "azul",
};

export function ninoVacio(avatar: Partial<AvatarNino> = {}): NinoBorrador {
  return {
    nombre: "",
    apodo: "",
    edad: null,
    genero: null,
    fortalezas: [],
    fortalezaLibre: "",
    vinculo: "hermano",
    mellizo: false,
    avatar: { ...AVATAR_INICIAL, ...avatar },
  };
}

/**
 * Piloto: las mascotas no se personalizan (decisión de la autora, 18 dic 2026).
 * Mandarina y Celeste son parte de la historia. El motor sigue soportando mascotas
 * para cuando vuelvan; basta con poner esto en true.
 */
export const MASCOTAS_PERSONALIZABLES = false;

/** Las gatas del cuento, tal como se muestran en portada y personajes. */
export const GATAS_DEL_CUENTO: MascotaBorrador[] = [
  { especie: "gato", especieOtra: "", nombre: "Mandarina", genero: "f", color: "naranja", mana: "" },
  { especie: "gato", especieOtra: "", nombre: "Celeste", genero: "f", color: "gris", mana: "" },
];

/** ¿Usa este borrador las mascotas de la familia? */
export const usaMascotasPropias = (b: Borrador) => MASCOTAS_PERSONALIZABLES && !b.sinMascota;

/** Las mascotas que aparecen en el libro: las de la familia o las gatas del cuento. */
export const mascotasDelLibro = (b: Borrador) => (usaMascotasPropias(b) ? b.mascotas : GATAS_DEL_CUENTO);

export function mascotaVacia(): MascotaBorrador {
  return { especie: "gato", especieOtra: "", nombre: "", genero: null, color: "naranja", mana: "" };
}

export function borradorVacio(): Borrador {
  return {
    version: 1,
    libro: "imperio-gatas",
    consentimiento: null,
    narrador: ninoVacio(),
    hermanos: [],
    sinMascota: false,
    mascotas: [mascotaVacia()],
    adulto: { apodo: "", relacion: "", genero: null },
    frase: "",
  };
}

// ---------- Validación ----------

const NOMBRE = /^[\p{L}][\p{L}' -]{0,29}$/u;
export const EDAD_MIN = 3;
export const EDAD_MAX = 14;

/** Limpia espacios y deja solo nombre de pila (sin apellidos: máximo dos palabras). */
export function limpiarNombre(s: string): string {
  return s.replace(/\s+/g, " ").trim();
}

export function errorNombre(s: string, campo = "el nombre"): string | null {
  const t = limpiarNombre(s);
  if (!t) return `Falta ${campo}.`;
  if (!NOMBRE.test(t)) return "Usa solo letras (máximo 30).";
  if (t.split(" ").length > 2) return "Solo el nombre de pila, sin apellidos.";
  return null;
}

export function errorEdad(e: number | null): string | null {
  if (e === null || Number.isNaN(e)) return "Falta la edad.";
  if (!Number.isInteger(e) || e < EDAD_MIN || e > EDAD_MAX) return `La edad va entre ${EDAD_MIN} y ${EDAD_MAX} años.`;
  return null;
}

/** quien: "quien narra", "segundo niño" o "tercer niño". */
export function erroresNino(n: NinoBorrador, quien: string): string[] {
  const narra = quien === "quien narra";
  return [
    errorNombre(n.nombre, narra ? "el nombre de quien narra" : `el nombre del ${quien}`),
    n.apodo.trim() && errorNombre(n.apodo, "el apodo"),
    errorEdad(n.edad),
    n.genero ? null : `Falta indicar si ${narra ? quien : `el ${quien}`} es niño o niña.`,
  ].filter((e): e is string => !!e);
}

export function erroresMascota(m: MascotaBorrador, i: number): string[] {
  const quien = i === 0 ? "la mascota" : "la segunda mascota";
  return [
    errorNombre(m.nombre, `el nombre de ${quien}`),
    m.genero ? null : `Falta indicar si ${quien} es macho o hembra.`,
    COLORES[m.color] ? null : `Falta el color de ${quien}.`,
    m.especie === "otra" && !m.especieOtra.trim() ? "Cuéntanos qué animal es." : null,
    i > 0 && m.especie !== "gato" ? "Por ahora la segunda mascota solo puede ser gato." : null,
    m.mana.length > 80 ? "La maña debe ser corta (máximo 80 letras)." : null,
  ].filter((e): e is string => !!e);
}

export function erroresAdulto(a: Borrador["adulto"]): string[] {
  return [
    a.relacion.trim() ? null : "Elige quién es el adulto de la casa.",
    a.apodo.trim() ? null : "Falta cómo le dicen los niños.",
    a.genero ? null : "Falta el género del adulto.",
    a.apodo.length > 20 || a.relacion.length > 20 ? "Máximo 20 letras." : null,
  ].filter((e): e is string => !!e);
}

export function erroresFrase(f: string): string[] {
  return f.length > 60 ? ["La frase debe ser corta (máximo 60 letras)."] : [];
}

/** Todos los errores del borrador. Vacío = se puede armar el libro. */
export function erroresBorrador(b: Borrador): string[] {
  return [
    ...(b.consentimiento ? [] : ["Falta aceptar el consentimiento."]),
    ...erroresNino(b.narrador, "quien narra"),
    ...b.hermanos.flatMap((h, i) => erroresNino(h, i === 0 ? "segundo niño" : "tercer niño")),
    ...(usaMascotasPropias(b) ? b.mascotas.flatMap((m, i) => erroresMascota(m, i)) : []),
    ...erroresAdulto(b.adulto),
    ...erroresFrase(b.frase),
  ];
}

// ---------- Conversión al modelo del cuento ----------

function fortalezas(n: NinoBorrador): string[] {
  const libre = n.fortalezaLibre.trim();
  return [...n.fortalezas, ...(libre ? [libre] : [])];
}

function aNino(n: NinoBorrador, esPrimero: boolean): Nino {
  return {
    nombre: limpiarNombre(n.nombre),
    apodo: limpiarNombre(n.apodo) || undefined,
    edad: n.edad!,
    genero: n.genero!,
    fortalezas: fortalezas(n),
    vinculo: n.vinculo,
    // Solo el primer hermano puede ser mellizo del narrador, y solo si es hermano.
    mellizo: esPrimero && n.vinculo === "hermano" && n.mellizo,
  };
}

/** Convierte el borrador en los datos que usa el cuento. Lanza un error si el borrador no está completo. */
export function aFamilia(b: Borrador): Familia {
  const errores = erroresBorrador(b);
  if (errores.length) throw new Error(errores.join(" "));
  return {
    narrador: { ...aNino(b.narrador, false), vinculo: undefined, mellizo: undefined },
    hermanos: b.hermanos.map((h, i) => aNino(h, i === 0)),
    mascotas: !usaMascotasPropias(b)
      ? []
      : b.mascotas.map((m) => ({
          nombre: limpiarNombre(m.nombre),
          especie: m.especie,
          especieOtra: m.especie === "otra" ? { f: m.especieOtra.trim(), m: m.especieOtra.trim() } : undefined,
          genero: m.genero!,
          color: m.color,
          mana: m.mana.trim() || undefined,
        })),
    adulto: { apodo: b.adulto.apodo.trim(), relacion: b.adulto.relacion.trim(), genero: b.adulto.genero! },
    frase: b.frase.trim() || undefined,
  };
}
