import type { Especie, Genero, Vinculo } from "../story/tipos";

/** Opciones del avatar de un niño. Cada campo es un id de los catálogos en avatar/catalogo.ts. */
export interface AvatarNino {
  piel: string;
  peloForma: string;
  peloColor: string;
  ojos: string;
  anteojos: boolean;
  ropa: string;
}

/** Un niño tal como se va llenando en el formulario (todo puede estar a medias). */
export interface NinoBorrador {
  nombre: string;
  apodo: string;
  edad: number | null;
  genero: Genero | null;
  fortalezas: string[];
  fortalezaLibre: string;
  vinculo: Vinculo;
  mellizo: boolean;
  avatar: AvatarNino;
}

export interface MascotaBorrador {
  especie: Especie;
  /** Si especie = "otra": qué animal es, en la forma que corresponde a su género ("coneja"). */
  especieOtra: string;
  nombre: string;
  genero: Genero | null;
  color: string;
  mana: string;
}

/**
 * Todo lo que la familia ingresa. En la fase 3 vive solo en el navegador
 * (localStorage); en la fase 5 se guarda en la base de datos.
 */
export interface Borrador {
  version: 1;
  libro: string;
  consentimiento: { fecha: string; version: string } | null;
  narrador: NinoBorrador;
  hermanos: NinoBorrador[];
  sinMascota: boolean;
  mascotas: MascotaBorrador[];
  adulto: { apodo: string; relacion: string; genero: Genero | null };
  frase: string;
}
