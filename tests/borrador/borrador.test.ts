import { describe, expect, it } from "vitest";
import { aFamilia, borradorVacio, erroresBorrador, mascotasDelLibro, ninoVacio } from "@/lib/borrador/borrador";
import type { Borrador } from "@/lib/borrador/tipos";

function completo(): Borrador {
  const b = borradorVacio();
  b.consentimiento = { fecha: "2026-12-18T00:00:00Z", version: "x" };
  b.narrador = { ...ninoVacio(), nombre: " Sofía ", edad: 8, genero: "f", fortalezas: ["leer"], fortalezaLibre: "bailar" };
  b.mascotas = [{ especie: "otra", especieOtra: "coneja", nombre: "Nube", genero: "f", color: "blanco", mana: "" }];
  b.adulto = { apodo: "Ma", relacion: "mamá", genero: "f" };
  return b;
}

describe("borrador", () => {
  it("un borrador vacío tiene errores claros", () => {
    const e = erroresBorrador(borradorVacio());
    expect(e).toContain("Falta aceptar el consentimiento.");
    expect(e).toContain("Falta el nombre de quien narra.");
  });

  it("convierte a los datos del cuento, limpiando espacios y juntando fortalezas", () => {
    const f = aFamilia(completo());
    expect(f.narrador).toMatchObject({ nombre: "Sofía", fortalezas: ["leer", "bailar"] });
    // Piloto: las mascotas que escriba la familia no se usan; el cuento lleva a Mandarina y Celeste.
    expect(f.mascotas).toEqual([]);
    expect(f.frase).toBeUndefined();
  });

  it("rechaza apellidos, edades fuera de rango y nombres con símbolos", () => {
    const b = completo();
    b.narrador.nombre = "Sofía Pérez González";
    b.narrador.edad = 20;
    expect(erroresBorrador(b)).toEqual(
      expect.arrayContaining(["Solo el nombre de pila, sin apellidos.", "La edad va entre 3 y 14 años."]),
    );
    b.narrador.nombre = "<script>";
    expect(erroresBorrador(b)).toContain("Usa solo letras (máximo 30).");
  });

  it("solo el primer hermano puede ser mellizo, y solo si es hermano", () => {
    const b = completo();
    b.hermanos = [
      { ...ninoVacio(), nombre: "Ana", edad: 8, genero: "f", vinculo: "primo", mellizo: true },
      { ...ninoVacio(), nombre: "Leo", edad: 6, genero: "m", vinculo: "hermano", mellizo: true },
    ];
    const f = aFamilia(b);
    expect(f.hermanos.map((h) => h.mellizo)).toEqual([false, false]);
  });

  it("sin mascota no entrega mascotas (el cuento usa las originales)", () => {
    const b = completo();
    b.sinMascota = true;
    b.mascotas = [];
    expect(aFamilia(b).mascotas).toEqual([]);
  });

  it("en el piloto no se validan mascotas (no se preguntan)", () => {
    const b = completo();
    b.mascotas.push({ especie: "perro", especieOtra: "", nombre: "", genero: null, color: "cafe", mana: "" });
    expect(erroresBorrador(b)).toEqual([]);
    expect(mascotasDelLibro(b).map((m) => m.nombre)).toEqual(["Mandarina", "Celeste"]);
  });
});
