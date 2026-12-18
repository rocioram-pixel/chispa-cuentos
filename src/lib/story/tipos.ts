/**
 * Datos que entrega la familia. Solo nombre de pila, edad, género gramatical,
 * fortalezas, vínculo y avatar: nada de apellidos, colegios, direcciones,
 * fechas de nacimiento ni fotos (ver BRIEF.md, "Privacidad y seguridad").
 */

export type Genero = "f" | "m";

/** Cómo se relaciona un niño con quien narra. */
export type Vinculo = "hermano" | "primo" | "amigo";

export type Especie = "gato" | "perro" | "otra";

export interface Nino {
  nombre: string;
  /** Cómo le dicen en la casa (opcional): "Javi", "Luci". Si no hay, se usa el nombre. */
  apodo?: string;
  edad: number;
  genero: Genero;
  fortalezas: string[];
  /** Solo para hermano1/hermano2. El narrador no tiene vínculo consigo mismo. */
  vinculo?: Vinculo;
  /** Solo hermano1: es mellizo o melliza de quien narra (decisión 4: opcional). */
  mellizo?: boolean;
}

export interface Mascota {
  nombre: string;
  especie: Especie;
  /** Si especie = "otra", el nombre que escribe la familia (p. ej. "coneja"). */
  especieOtra?: { f: string; m: string };
  genero: Genero;
  /** Id de un color del catálogo (ver colores.ts). */
  color: string;
  /** La maña, escrita por la familia. */
  mana?: string;
}

export interface Adulto {
  /** Cómo le dicen los niños: "Ma", "Pa", "Abu"... */
  apodo: string;
  /** Quién es, tal como lo diría el narrador después de "mi": "mamá", "papá", "abuela"... */
  relacion: string;
  genero: Genero;
}

export interface Familia {
  narrador: Nino;
  /** De 0 a 2 niños más. */
  hermanos: Nino[];
  /** De 0 a 2 mascotas. Decisión 3: perro u otra especie solo en la primera. */
  mascotas: Mascota[];
  adulto: Adulto;
  /** Frase o chiste familiar (opcional). */
  frase?: string;
}
