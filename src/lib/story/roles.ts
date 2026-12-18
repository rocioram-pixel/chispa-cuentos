import { colorPorGenero } from "./colores";
import type { Adulto, Familia, Genero, Mascota, Nino } from "./tipos";

/**
 * Personajes originales del libro. Cubren los roles que la familia no llena
 * (decisión 2: los niños que faltan aparecen como primos; sin mascotas se usan
 * las gatas originales).
 */
export const ORIGINALES = {
  narrador: { nombre: "Matías", apodo: "Mati", edad: 9, genero: "m", fortalezas: ["mapas e historia"] } satisfies Nino,
  hermano1: { nombre: "Javiera", apodo: "Javi", edad: 9, genero: "f", fortalezas: ["manualidades y seguridad"], vinculo: "hermano", mellizo: true } satisfies Nino,
  hermano2: { nombre: "Luciano", apodo: "Luci", edad: 11, genero: "m", fortalezas: ["números y medidas"], vinculo: "hermano" } satisfies Nino,
  mascota1: { nombre: "Mandarina", especie: "gato", genero: "f", color: "naranja" } satisfies Mascota,
  mascota2: { nombre: "Celeste", especie: "gato", genero: "f", color: "gris" } satisfies Mascota,
  adulto: { apodo: "Ma", relacion: "mamá", genero: "f" } satisfies Adulto,
  frase: "Sandía con almendras",
} as const;

export const FAMILIA_ORIGINAL: Familia = {
  narrador: ORIGINALES.narrador,
  hermanos: [ORIGINALES.hermano1, ORIGINALES.hermano2],
  mascotas: [ORIGINALES.mascota1, ORIGINALES.mascota2],
  adulto: ORIGINALES.adulto,
  frase: ORIGINALES.frase,
};

/** Valor que ve la plantilla: texto, número, booleano o un sub-objeto. */
export type Valor = string | number | boolean | undefined | { [k: string]: Valor };
export type Contexto = Record<string, Record<string, Valor>>;

/** Roles y campos que una plantilla puede usar. El validador rechaza cualquier otro. */
export const ESQUEMA: Record<string, string[]> = {
  narrador: ["nombre", "llamado", "edad", "genero", "fortaleza", "relleno"],
  hermano1: ["nombre", "llamado", "edad", "genero", "fortaleza", "vinculo", "mellizo", "relleno"],
  hermano2: ["nombre", "llamado", "edad", "genero", "fortaleza", "vinculo", "mellizo", "relleno"],
  mascota1: ["nombre", "genero", "especie", "color", "colorId", "mana", "relleno"],
  mascota2: ["nombre", "genero", "especie", "color", "colorId", "mana", "relleno"],
  adulto: ["apodo", "relacion", "genero"],
  familia: ["frase"],
  /** Rol virtual: los tres niños juntos. Femenino solo si todas son niñas. */
  ninos: ["genero"],
  /** Rol virtual: quien narra y hermano2 juntos ("los dos miramos a Javiera"). */
  narradorYHermano2: ["genero"],
  /** Rol virtual: las dos mascotas juntas. */
  mascotas: ["genero", "especie"],
};

const VINCULOS: Record<string, { f: string; m: string }> = {
  hermano: { f: "hermana", m: "hermano" },
  primo: { f: "prima", m: "primo" },
  amigo: { f: "amiga", m: "amigo" },
};

function nino(n: Nino, relleno: boolean): Record<string, Valor> {
  return {
    nombre: n.nombre,
    llamado: n.apodo?.trim() || n.nombre,
    edad: n.edad,
    genero: n.genero,
    fortaleza: n.fortalezas[0],
    vinculo: n.vinculo ? VINCULOS[n.vinculo]![n.genero] : undefined,
    mellizo: n.mellizo === true,
    relleno,
  };
}

function mascota(m: Mascota, relleno: boolean): Record<string, Valor> {
  return {
    nombre: m.nombre,
    genero: m.genero,
    especie: m.especie,
    especieOtra: m.especieOtra,
    color: colorPorGenero(m.color, m.genero),
    colorId: m.color,
    mana: m.mana,
    relleno,
  };
}

/** La frase familiar se usa como oración completa: mayúscula inicial y punto final si no trae signo. */
function comoOracion(frase: string): string {
  const t = frase.charAt(0).toUpperCase() + frase.slice(1);
  return /[.!?…]$/.test(t) ? t : `${t}.`;
}

const grupo = (generos: Genero[]): Genero => (generos.every((g) => g === "f") ? "f" : "m");

/**
 * Convierte los datos de la familia en el contexto que usa el motor:
 * asigna roles, completa los que faltan con los personajes originales
 * y calcula los roles virtuales (ninos, mascotas).
 */
export function construirContexto(f: Familia): Contexto {
  if (f.hermanos.length > 2) throw new Error("Máximo 2 niños además del narrador");
  if (f.mascotas.length > 2) throw new Error("Máximo 2 mascotas");
  if (f.mascotas[1] && f.mascotas[1].especie !== "gato") {
    throw new Error("La segunda mascota solo puede ser gato (decisión 3)");
  }

  const h1 = f.hermanos[0];
  const h2 = f.hermanos[1];
  // Los originales que completan una familia llegan como primos, nunca mellizos.
  const comoPrimo = (o: Nino): Nino => ({ ...o, vinculo: "primo", mellizo: false });

  const m1 = f.mascotas[0];
  const m2 = f.mascotas[1];

  const ctx: Contexto = {
    narrador: nino(f.narrador, false),
    hermano1: h1 ? nino(h1, false) : nino(comoPrimo(ORIGINALES.hermano1), true),
    hermano2: h2 ? nino(h2, false) : nino(comoPrimo(ORIGINALES.hermano2), true),
    mascota1: m1 ? mascota(m1, false) : mascota(ORIGINALES.mascota1, true),
    mascota2: m2 ? mascota(m2, false) : mascota(ORIGINALES.mascota2, true),
    adulto: { ...f.adulto },
    familia: { frase: comoOracion(f.frase?.trim() || ORIGINALES.frase) },
  };

  ctx.ninos = {
    genero: grupo([ctx.narrador!.genero, ctx.hermano1!.genero, ctx.hermano2!.genero] as Genero[]),
  };
  ctx.narradorYHermano2 = { genero: grupo([ctx.narrador!.genero, ctx.hermano2!.genero] as Genero[]) };
  const e1 = ctx.mascota1!.especie;
  const e2 = ctx.mascota2!.especie;
  ctx.mascotas = {
    genero: grupo([ctx.mascota1!.genero, ctx.mascota2!.genero] as Genero[]),
    especie: e1 === e2 ? e1 : "otra",
  };
  return ctx;
}
