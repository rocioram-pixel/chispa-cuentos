import type { Familia } from "@/lib/story/tipos";
import { FAMILIA_ORIGINAL } from "@/lib/story/roles";

/** Casos de prueba de los criterios de aceptación del brief. Nombres inventados. */

const adultoPapa = { apodo: "Pa", relacion: "papá", genero: "m" } as const;

export const NINA_NARRADORA_3_NINAS: Familia = {
  narrador: { nombre: "Sofía", edad: 8, genero: "f", fortalezas: ["dibujo"] },
  hermanos: [
    { nombre: "Amanda", edad: 8, genero: "f", fortalezas: ["construir"], vinculo: "hermano", mellizo: true },
    { nombre: "Rosa", edad: 10, genero: "f", fortalezas: ["matemáticas"], vinculo: "hermano" },
  ],
  mascotas: [
    { nombre: "Canela", especie: "gato", genero: "f", color: "naranja" },
    { nombre: "Luna", especie: "gato", genero: "f", color: "blanco" },
  ],
  adulto: { apodo: "Abu", relacion: "abuela", genero: "f" },
  frase: "Ni tanto ni tan calvo",
};

export const NINO_NARRADOR_SOLO_GATO_MACHO: Familia = {
  narrador: { nombre: "Tomás", edad: 7, genero: "m", fortalezas: ["fútbol"] },
  hermanos: [],
  mascotas: [{ nombre: "Pancho", especie: "gato", genero: "m", color: "negro", mana: "duerme en la ropa limpia" }],
  adulto: adultoPapa,
};

export const PERRO_MACHO_2_NINOS: Familia = {
  narrador: { nombre: "Valentina", edad: 10, genero: "f", fortalezas: ["leer"] },
  hermanos: [{ nombre: "Benja", edad: 6, genero: "m", fortalezas: ["armar Lego"], vinculo: "primo" }],
  mascotas: [{ nombre: "Rocky", especie: "perro", genero: "m", color: "cafe" }],
  adulto: { apodo: "Ma", relacion: "mamá", genero: "f" },
};

export const PERRITA_Y_GATO: Familia = {
  narrador: { nombre: "Diego", edad: 9, genero: "m", fortalezas: ["historia"] },
  hermanos: [
    { nombre: "Isidora", edad: 9, genero: "f", fortalezas: ["seguridad"], vinculo: "hermano", mellizo: true },
    { nombre: "Agustín", edad: 11, genero: "m", fortalezas: ["medir"], vinculo: "hermano" },
  ],
  mascotas: [
    { nombre: "Frida", especie: "perro", genero: "f", color: "manchado" },
    { nombre: "Michi", especie: "gato", genero: "m", color: "gris" },
  ],
  adulto: { apodo: "Tía", relacion: "tía", genero: "f" },
};

export const SIN_MASCOTAS: Familia = {
  narrador: { nombre: "Emilia", edad: 6, genero: "f", fortalezas: ["cantar"] },
  hermanos: [{ nombre: "Martín", edad: 9, genero: "m", fortalezas: ["números"], vinculo: "hermano" }],
  mascotas: [],
  adulto: adultoPapa,
};

export const CONEJA: Familia = {
  narrador: { nombre: "Clemente", edad: 8, genero: "m", fortalezas: ["mapas"] },
  hermanos: [],
  mascotas: [{ nombre: "Nube", especie: "otra", especieOtra: { f: "coneja", m: "conejo" }, genero: "f", color: "blanco" }],
  adulto: { apodo: "Ma", relacion: "mamá", genero: "f" },
};

export const TODAS: Record<string, Familia> = {
  original: FAMILIA_ORIGINAL,
  ninaNarradora3Ninas: NINA_NARRADORA_3_NINAS,
  ninoNarradorSoloGatoMacho: NINO_NARRADOR_SOLO_GATO_MACHO,
  perroMacho2Ninos: PERRO_MACHO_2_NINOS,
  perritaYGato: PERRITA_Y_GATO,
  sinMascotas: SIN_MASCOTAS,
  coneja: CONEJA,
};
