import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { AvatarNino } from "@/components/avatar/AvatarNino";
import { AvatarMascota } from "@/components/avatar/AvatarMascota";
import { OJOS, PELAJES, PELO_COLORES, PELO_FORMAS, PIELES, ROPAS } from "@/components/avatar/catalogo";
import { COLORES } from "@/lib/story/colores";

describe("avatares", () => {
  it("todas las combinaciones de niño generan un SVG válido", () => {
    let n = 0;
    for (const piel of PIELES)
      for (const forma of PELO_FORMAS)
        for (const pelo of PELO_COLORES)
          for (const ojos of OJOS)
            for (const anteojos of [false, true])
              for (const ropa of ROPAS) {
                const svg = renderToStaticMarkup(
                  <AvatarNino opciones={{ piel: piel.id, peloForma: forma.id, peloColor: pelo.id, ojos: ojos.id, anteojos, ropa: ropa.id }} />,
                );
                expect(svg.startsWith("<svg")).toBe(true);
                expect(svg).not.toMatch(/undefined|NaN/);
                n++;
              }
    expect(n).toBe(PIELES.length * PELO_FORMAS.length * PELO_COLORES.length * OJOS.length * 2 * ROPAS.length);
  });

  it("todas las combinaciones de mascota generan un SVG válido", () => {
    for (const especie of ["gato", "perro", "otra"] as const)
      for (const color of Object.keys(PELAJES)) {
        const svg = renderToStaticMarkup(<AvatarMascota especie={especie} color={color} />);
        expect(svg).not.toMatch(/undefined|NaN/);
      }
  });

  it("los colores de pelaje del avatar son los mismos del cuento", () => {
    expect(Object.keys(PELAJES).sort()).toEqual(Object.keys(COLORES).sort());
  });
});
