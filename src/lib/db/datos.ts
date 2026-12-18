import { AVATAR_INICIAL, borradorVacio, mascotaVacia } from "../borrador/borrador";
import type { AvatarNino, Borrador, MascotaBorrador, NinoBorrador } from "../borrador/tipos";

/**
 * Lo único que se guarda en la base de datos. Se reconstruye campo por campo desde
 * lo que llega, así nada que no esté en el modelo (un apellido en otro campo, un
 * colegio, una foto) puede colarse en la tabla aunque alguien manipule la petición.
 */

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj => (v && typeof v === "object" && !Array.isArray(v) ? (v as Obj) : {});
const txt = (v: unknown, max: number): string => (typeof v === "string" ? v.slice(0, max) : "");
const uno = <T extends string>(v: unknown, opciones: readonly T[]): T | null =>
  typeof v === "string" && (opciones as readonly string[]).includes(v) ? (v as T) : null;
const entero = (v: unknown): number | null => (typeof v === "number" && Number.isInteger(v) && v >= 0 && v < 100 ? v : null);

function avatar(v: unknown): AvatarNino {
  const a = obj(v);
  return {
    piel: txt(a.piel, 20) || AVATAR_INICIAL.piel,
    peloForma: txt(a.peloForma, 20) || AVATAR_INICIAL.peloForma,
    peloColor: txt(a.peloColor, 20) || AVATAR_INICIAL.peloColor,
    ojos: txt(a.ojos, 20) || AVATAR_INICIAL.ojos,
    anteojos: a.anteojos === true,
    ropa: txt(a.ropa, 20) || AVATAR_INICIAL.ropa,
  };
}

function nino(v: unknown): NinoBorrador {
  const n = obj(v);
  return {
    nombre: txt(n.nombre, 30),
    apodo: txt(n.apodo, 30),
    edad: entero(n.edad),
    genero: uno(n.genero, ["f", "m"] as const),
    fortalezas: Array.isArray(n.fortalezas) ? n.fortalezas.slice(0, 6).map((f) => txt(f, 40)).filter(Boolean) : [],
    fortalezaLibre: txt(n.fortalezaLibre, 40),
    vinculo: uno(n.vinculo, ["hermano", "primo", "amigo"] as const) ?? "hermano",
    mellizo: n.mellizo === true,
    avatar: avatar(n.avatar),
  };
}

function mascota(v: unknown): MascotaBorrador {
  const m = obj(v);
  return {
    ...mascotaVacia(),
    especie: uno(m.especie, ["gato", "perro", "otra"] as const) ?? "gato",
    especieOtra: txt(m.especieOtra, 30),
    nombre: txt(m.nombre, 30),
    genero: uno(m.genero, ["f", "m"] as const),
    color: txt(m.color, 20) || "naranja",
    mana: txt(m.mana, 80),
  };
}

/** Devuelve el borrador limpio, o null si no es un borrador de un libro conocido. */
export function aDatosGuardables(v: unknown): Borrador | null {
  const b = obj(v);
  if (b.version !== 1 || b.libro !== "imperio-gatas") return null;
  const c = obj(b.consentimiento);
  const fecha = txt(c.fecha, 40);
  const adulto = obj(b.adulto);
  return {
    ...borradorVacio(),
    consentimiento: fecha && !Number.isNaN(Date.parse(fecha)) ? { fecha, version: txt(c.version, 40) } : null,
    narrador: nino(b.narrador),
    hermanos: Array.isArray(b.hermanos) ? b.hermanos.slice(0, 2).map(nino) : [],
    sinMascota: b.sinMascota === true,
    mascotas: Array.isArray(b.mascotas) ? b.mascotas.slice(0, 2).map(mascota) : [],
    adulto: { apodo: txt(adulto.apodo, 20), relacion: txt(adulto.relacion, 30), genero: uno(adulto.genero, ["f", "m"] as const) },
    frase: txt(b.frase, 60),
  };
}
