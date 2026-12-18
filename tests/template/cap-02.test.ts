import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { renderizar, validarPlantilla } from "@/lib/template/motor";
import { construirContexto } from "@/lib/story/roles";
import { TODAS, NINA_NARRADORA_3_NINAS, NINO_NARRADOR_SOLO_GATO_MACHO, PERRO_MACHO_2_NINOS, PERRITA_Y_GATO } from "../fixtures/familias";
import type { Familia } from "@/lib/story/tipos";

const raiz = path.resolve(import.meta.dirname, "../..");
const plantilla = readFileSync(path.join(raiz, "content/imperio-gatas/cap-02.md"), "utf8");

const libro = (f: Familia) => renderizar(plantilla, construirContexto(f));
const textoPlano = (f: Familia) =>
  libro(f)
    .bloques.map((b) => (b.tipo === "imagen" ? `[[IMG:${b.src}|${b.pie}]]` : b.texto))
    .join("\n");

describe("capítulo 2", () => {
  it("la plantilla no tiene errores", () => {
    expect(validarPlantilla(plantilla)).toEqual([]);
  });

  it("con la familia original reproduce el texto de la autora palabra por palabra", () => {
    const esperado = readFileSync(path.join(raiz, "tests/fixtures/cap-02-original.txt"), "utf8")
      .trim()
      .replace(/\[\[IMG:(img-00\d)\.png\|/g, "[[IMG:ilustraciones/$1.jpg|");
    expect(textoPlano(TODAS.original!)).toBe(esperado);
    expect(libro(TODAS.original!).faltantes).toEqual([]);
  });

  it.each(Object.entries(TODAS))("%s: sin marcadores sin reemplazar", (_nombre, familia) => {
    const t = textoPlano(familia);
    expect(t).not.toMatch(/\{\{|\}\}/);
    expect(t).not.toMatch(/undefined|null|NaN|\[object/);
    expect(t).not.toMatch(/(?<!\p{L})(de|a) el(?!\p{L})/u);
  });

  it("niña narradora con hermanas y gatas: femenino en narradora, grupo y mascotas", () => {
    const t = textoPlano(NINA_NARRADORA_3_NINAS);
    expect(t).toContain("—Pero nosotras no.");
    expect(t).toContain("Rosa es la más alta de las tres.");
    expect(t).toContain("—Todavía no —dijimos las dos al mismo tiempo.");
    expect(t).toContain("La mellicita emperatriz sabe cosas.");
    expect(t).toContain("—¡No soy emperatriz todavía!");
    expect(t).toContain("¿quién es la jefa?");
    expect(t).toContain("“La jefa es la que manda”.");
    expect(t).toContain("Taché “la que manda”.");
    expect(t).toContain("las dos gatas estén cómodas");
    expect(t).toContain("La Abu se enoja");
    expect(t).toContain("Mi abuela apareció en la puerta.");
    expect(t).toContain("—Nada. Ni tanto ni tan calvo.");
    expect(t).toContain("En la época de la emperatriz Canela");
    expect(t).toContain("No sabía que Canela se sentaba encima de todo.");
    expect(libro(NINA_NARRADORA_3_NINAS).faltantes).toEqual([]);
  });

  it("niño narrador sin hermanos y gato macho: primos, maña de la familia y faltantes", () => {
    const r = libro(NINO_NARRADOR_SOLO_GATO_MACHO);
    const t = textoPlano(NINO_NARRADOR_SOLO_GATO_MACHO);
    expect(t).toContain("No sabía que Pancho duerme en la ropa limpia.");
    expect(t).toContain("Yo miré al Pancho");
    expect(t).toContain("Territorio del Pancho");
    expect(t).toContain("En la época del emperador Pancho");
    expect(t).toContain("—Fue él —dijo Javiera.");
    expect(t).toContain("El gato siguió mordiendo");
    expect(t).toContain("estén cómodos");
    expect(t).toContain("El Pa se enoja");
    expect(t).toContain("—Y yo sé de hacer cosas bonitas y seguras —dijo Javiera.\n");
    expect(r.faltantes).toEqual([
      '[FALTA TEXTO: cómo Javiera se burla de quien narra cuando no son mellizos (reemplaza "El mellicito emperador sabe cosas")]',
      '[FALTA TEXTO: qué dice Javiera para reclamar el mando cuando no es melliza de quien narra (reemplaza "Yo nací primero. Un minuto antes")]',
    ]);
  });

  it("perro: aviso de que falta la versión del capítulo", () => {
    expect(libro(PERRO_MACHO_2_NINOS).faltantes[0]).toContain("falta la versión para un perro");
    expect(textoPlano(PERRITA_Y_GATO)).toContain("monarquía animal");
  });
});
