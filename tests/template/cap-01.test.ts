import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { renderizar, validarPlantilla } from "@/lib/template/motor";
import { construirContexto } from "@/lib/story/roles";
import { TODAS, CONEJA, NINA_NARRADORA_3_NINAS, NINO_NARRADOR_SOLO_GATO_MACHO, PERRO_MACHO_2_NINOS, PERRITA_Y_GATO, SIN_MASCOTAS } from "../fixtures/familias";
import type { Familia } from "@/lib/story/tipos";

const raiz = path.resolve(import.meta.dirname, "../..");
const plantilla = readFileSync(path.join(raiz, "content/imperio-gatas/cap-01.md"), "utf8");

const libro = (f: Familia) => renderizar(plantilla, construirContexto(f));
const textoPlano = (f: Familia) =>
  libro(f)
    .bloques.map((b) => (b.tipo === "imagen" ? `[[IMG:${b.src}|${b.pie}]]` : b.texto))
    .join("\n");

describe("capítulo 1", () => {
  it("la plantilla no tiene errores", () => {
    expect(validarPlantilla(plantilla)).toEqual([]);
  });

  it("con la familia original reproduce el texto de la autora palabra por palabra", () => {
    const esperado = readFileSync(path.join(raiz, "tests/fixtures/cap-01-original.txt"), "utf8")
      .trim()
      .replace("[[IMG:img-005.png|", "[[IMG:ilustraciones/img-005.jpg|");
    expect(textoPlano(TODAS.original!)).toBe(esperado);
    expect(libro(TODAS.original!).faltantes).toEqual([]);
  });

  it.each(Object.entries(TODAS))("%s: sin marcadores sin reemplazar", (_nombre, familia) => {
    const t = textoPlano(familia);
    expect(t).not.toMatch(/\{\{|\}\}/);
    expect(t).not.toMatch(/undefined|null|NaN|\[object/);
  });

  it("niña narradora con hermanas: femenino en narradora, grupo y mascotas", () => {
    const t = textoPlano(NINA_NARRADORA_3_NINAS);
    expect(t).toContain("voy a ser emperatriz.");
    expect(t).toContain("O emperatriz-geógrafa.");
    expect(t).toContain("estábamos aburridas.");
    expect(t).toContain("Nosotras después vemos si quedó bonito.");
    expect(t).toContain("nosotras podíamos dedicarnos a jugar.");
    expect(t).toContain("Nosotras le contestamos cada una por su lado");
    expect(t).toContain("le hablamos las tres al mismo tiempo.");
    expect(t).toContain("no éramos millonarias ni gigantes.");
    expect(t).toContain("Soy las dos cosas, mellicita.");
    expect(t).toContain("Canela es una gata naranja, redonda");
    expect(t).toContain("mitad para cada una");
    expect(t).toContain("Mi abuela apareció desde la cocina.");
    expect(t).toContain("—Nada —dijo Rosa—. Ni tanto ni tan calvo.");
    expect(t).toContain("se quedó mirándola un segundo");
    expect(t).toContain("cuando la Rosa dice cosas así");
    expect(t).toContain("el idioma de la Rosa. Y ella más encima se burla.");
    expect(libro(NINA_NARRADORA_3_NINAS).faltantes).toEqual([]);
  });

  it("niño narrador sin hermanos y gato macho negro: primos de relleno y faltantes avisados", () => {
    const r = libro(NINO_NARRADOR_SOLO_GATO_MACHO);
    const t = textoPlano(NINO_NARRADOR_SOLO_GATO_MACHO);
    expect(t).toContain("Pancho es un gato negro, redondo");
    expect(t).toContain("El Luciano viene a nuestra casa casi siempre después del colegio. Yo creo que se cree hermano nuestro.");
    expect(t).toContain("La Javi es de esas primas que uno ve mucho pero que cuando la ve, como que uno queda “lleno” de Javiera por un buen tiempo.");
    expect(t).toContain("Pancho estaba sentado justo encima");
    expect(t).toContain("Ese gato no respeta ninguna frontera.");
    expect(t).toContain("—Es un invasor —dije.");
    expect(t).toContain("seguro que él es el conquistador.");
    expect(t).toContain("Mi papá apareció");
    expect(t).toContain("—Pa —dijo.");
    expect(t).toContain("mitad para cada uno"); // Pancho + Celeste: grupo masculino
    expect(r.faltantes).toEqual([
      '[FALTA TEXTO: alternativa a "los gatos naranjos son medio locos" para un gato negro]',
      '[FALTA TEXTO: discusión sobre quién manda cuando Javiera no es melliza de quien narra (reemplaza "nací un minuto antes")]',
    ]);
  });

  it("perro macho: concordancia y bloques pendientes de la autora", () => {
    const r = libro(PERRO_MACHO_2_NINOS);
    const t = textoPlano(PERRO_MACHO_2_NINOS);
    expect(t).toContain("Rocky es un perrito café, redondo");
    expect(t).toContain("Ese perrito no respeta ninguna frontera.");
    expect(t).toContain("Los perros grandes necesitan más espacio.");
    expect(t).toContain("“Guau, guau, obedecer”");
    expect(t).toContain("imperio animal"); // perro + Celeste (gata)
    expect(t).not.toMatch(/\bgata naranja\b/);
    expect(r.faltantes).toContainEqual(expect.stringContaining("propuesta del imperio para un perro"));
  });

  it("perrita y gato: grupo masculino, especie mixta", () => {
    const t = textoPlano(PERRITA_Y_GATO);
    expect(t).toContain("Frida es una perrita manchada, redonda");
    expect(t).toContain("Michi, en cambio, estaba instalado dentro de un macetero");
    expect(t).toContain("¿Y qué van a hacer las mascotas con un imperio?");
    expect(t).toContain("imperio animal");
  });

  it("sin mascotas usa a Mandarina y Celeste", () => {
    const t = textoPlano(SIN_MASCOTAS);
    expect(t).toContain("Mandarina es una gata naranja, redonda");
    expect(t).toContain("¡Para Celeste y Mandarina!");
  });

  it("otra especie: la palabra de la familia y aviso para el himno", () => {
    const r = libro(CONEJA);
    expect(textoPlano(CONEJA)).toContain("Nube es una coneja blanca, redonda");
    expect(r.faltantes).toContainEqual("[FALTA TEXTO: sonido del himno para esta especie]");
  });
});
