import { describe, expect, it } from "vitest";
import { renderizar, validarPlantilla, PlantillaInvalida } from "@/lib/template/motor";
import { construirContexto, FAMILIA_ORIGINAL } from "@/lib/story/roles";

const ctx = () => construirContexto(FAMILIA_ORIGINAL);
const texto = (src: string, c = ctx()) =>
  renderizar(src, c)
    .bloques.map((b) => ("texto" in b ? b.texto : b.pie))
    .join("\n");

describe("variables", () => {
  it("reemplaza rol.campo", () => {
    expect(texto("Hola, {{narrador.nombre}} y {{mascota1.nombre}}.")).toBe("Hola, Matías y Mandarina.");
  });
  it("usa la frase original si la familia no tiene una", () => {
    const c = construirContexto({ ...FAMILIA_ORIGINAL, frase: "  " });
    expect(texto("{{familia.frase}}", c)).toBe("Sandía con almendras.");
  });
  it("usa el apodo si existe y si no el nombre", () => {
    expect(texto("{{hermano1.llamado}} / {{narrador.llamado}}")).toBe("Javi / Mati");
    const sinApodo = construirContexto({ ...FAMILIA_ORIGINAL, narrador: { ...FAMILIA_ORIGINAL.narrador, apodo: undefined } });
    expect(texto("{{narrador.llamado}}", sinApodo)).toBe("Matías");
  });
});

describe("género", () => {
  it("elige la forma femenina o masculina", () => {
    expect(texto("{{g:hermano1|la jefa|el jefe}} y {{g:narrador|la jefa|el jefe}}")).toBe("la jefa y el jefe");
  });
  it("el grupo de niños es femenino solo si todas son niñas", () => {
    expect(texto("{{g:ninos|aburridas|aburridos}}")).toBe("aburridos");
  });
  it("exige exactamente dos formas", () => {
    expect(validarPlantilla("{{g:narrador|la}}")[0]?.mensaje).toMatch(/exactamente 2 formas/);
    expect(validarPlantilla("{{g:narrador|a|b|c}}")[0]?.mensaje).toMatch(/exactamente 2 formas/);
  });
});

describe("especie", () => {
  const base = { ...FAMILIA_ORIGINAL };
  const plantilla = "{{g:mascota1|una|un}} {{especie:mascota1|gata/gato|perrita/perrito|*}} {{mascota1.color}}";
  it("gata hembra", () => expect(texto(plantilla)).toBe("una gata naranja"));
  it("gato macho", () => {
    const c = construirContexto({ ...base, mascotas: [{ nombre: "Pancho", especie: "gato", genero: "m", color: "negro" }] });
    expect(texto(plantilla, c)).toBe("un gato negro");
  });
  it("perrita", () => {
    const c = construirContexto({ ...base, mascotas: [{ nombre: "Frida", especie: "perro", genero: "f", color: "blanco" }] });
    expect(texto(plantilla, c)).toBe("una perrita blanca");
  });
  it("otra especie usa la palabra de la familia con '*'", () => {
    const c = construirContexto({
      ...base,
      mascotas: [{ nombre: "Nube", especie: "otra", especieOtra: { f: "coneja", m: "conejo" }, genero: "f", color: "gris" }],
    });
    expect(texto(plantilla, c)).toBe("una coneja gris");
  });
  it("una sola forma sirve para ambos géneros", () => {
    expect(texto("imperio {{especie:mascota1|gatuno|perruno|animal}}")).toBe("imperio gatuno");
  });
  it("solo se usa con mascotas", () => {
    expect(validarPlantilla("{{especie:narrador|a|b|c}}")[0]?.mensaje).toMatch(/solo se usa con mascotas/);
  });
  it("la segunda mascota solo puede ser gato", () => {
    expect(() =>
      construirContexto({
        ...base,
        mascotas: [FAMILIA_ORIGINAL.mascotas[0]!, { nombre: "Rex", especie: "perro", genero: "m", color: "cafe" }],
      }),
    ).toThrow(/segunda mascota/);
  });
});

describe("bloques condicionales", () => {
  it("si / sino", () => {
    expect(texto("{{#si hermano1.mellizo}}mellizos{{#sino}}no{{/si}}")).toBe("mellizos");
    expect(texto("{{#si !hermano1.mellizo}}no{{#sino}}sí{{/si}}")).toBe("sí");
  });
  it("comparación con ==  y !=", () => {
    expect(texto("{{#si mascota1.especie == gato}}gato{{/si}}{{#si mascota1.especie != gato}}otro{{/si}}")).toBe("gato");
  });
  it("{{#si rol}} es falso cuando el rol lo cubre un personaje original", () => {
    const c = construirContexto({ ...FAMILIA_ORIGINAL, hermanos: [] });
    expect(texto("{{#si hermano2}}hay{{#sino}}relleno: {{hermano2.nombre}}, {{hermano2.vinculo}}{{/si}}", c)).toBe(
      "relleno: Luciano, primo",
    );
  });
  it("se pueden anidar", () => {
    expect(texto("{{#si mascota1.especie == gato}}{{#si mascota1.colorId == naranja}}naranjo{{/si}}{{/si}}")).toBe("naranjo");
  });
  it("detecta bloques mal cerrados", () => {
    expect(validarPlantilla("{{#si narrador}}hola").map((e) => e.mensaje)).toContain("{{#si}} sin cerrar con {{/si}}");
    expect(validarPlantilla("hola{{/si}}")[0]?.mensaje).toMatch(/sin \{\{#si\}\} abierto/);
    expect(validarPlantilla("{{#sino}}")[0]?.mensaje).toMatch(/sin \{\{#si\}\} abierto/);
  });
});

describe("validación", () => {
  it("rechaza roles y campos desconocidos con número de línea", () => {
    const errores = validarPlantilla("línea uno\n{{hermano3.nombre}}\n{{narrador.apellido}}");
    expect(errores).toEqual([
      expect.objectContaining({ linea: 2, mensaje: expect.stringMatching(/Rol desconocido "hermano3"/) }),
      expect.objectContaining({ linea: 3, mensaje: expect.stringMatching(/no tiene el campo "apellido"/) }),
    ]);
  });
  it("rechaza llaves sueltas y marcadores sin cerrar", () => {
    expect(validarPlantilla("Hola {{narrador.nombre")[0]?.mensaje).toMatch(/Llaves sueltas/);
    expect(validarPlantilla("Hola }} chao")[0]?.mensaje).toMatch(/Llaves sueltas/);
  });
  it("renderizar no deja pasar una plantilla inválida", () => {
    expect(() => renderizar("{{narrador.apellido}}", ctx())).toThrow(PlantillaInvalida);
  });
  it("los comentarios no aparecen", () => {
    expect(texto("{{! nota para la autora }}Hola")).toBe("Hola");
  });
  it("reporta los [FALTA TEXTO] que quedan", () => {
    const r = renderizar("Uno.\n\n[FALTA TEXTO: algo de {{narrador.nombre}}]", ctx());
    expect(r.faltantes).toEqual(["[FALTA TEXTO: algo de Matías]"]);
  });
});

describe("bloques del libro", () => {
  it("separa párrafos, imágenes y títulos", () => {
    const r = renderizar("# Capítulo 1\n\nUno\ncontinúa.\n\n![Pie de foto](ilustraciones/a.jpg)\n\nDos.", ctx());
    expect(r.bloques).toEqual([
      { tipo: "titulo", texto: "Capítulo 1" },
      { tipo: "parrafo", texto: "Uno continúa." },
      { tipo: "imagen", pie: "Pie de foto", src: "ilustraciones/a.jpg" },
      { tipo: "parrafo", texto: "Dos." },
    ]);
  });
});
