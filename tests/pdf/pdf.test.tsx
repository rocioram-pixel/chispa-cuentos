import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { leerLibro } from "@/lib/contenido";
import { borradorVacio, ninoVacio } from "@/lib/borrador/borrador";
import type { Borrador } from "@/lib/borrador/tipos";
import { armarLibro, textoDe } from "@/lib/story/armar";
import { generarPdf, htmlDelLibro, LibroIncompleto } from "@/lib/pdf/generar";

function familia(): Borrador {
  const b = borradorVacio();
  b.consentimiento = { fecha: "2026-12-18T00:00:00Z", version: "x" };
  b.narrador = { ...ninoVacio(), nombre: "Sofía", edad: 8, genero: "f", fortalezas: ["mapas e historia"] };
  b.hermanos = [
    { ...ninoVacio({ ropa: "rosado" }), nombre: "Amanda", apodo: "Mandy", edad: 8, genero: "f", vinculo: "hermano", mellizo: true },
    { ...ninoVacio({ ropa: "amarillo" }), nombre: "Rosa", edad: 10, genero: "f", vinculo: "hermano", fortalezas: ["números y medidas"] },
  ];
  b.mascotas = [
    { especie: "gato", especieOtra: "", nombre: "Canela", genero: "f", color: "naranja", mana: "se sube a la mesa" },
    { especie: "gato", especieOtra: "", nombre: "Luna", genero: "f", color: "blanco", mana: "" },
  ];
  b.adulto = { apodo: "Abu", relacion: "abuela", genero: "f" };
  b.frase = "Ni tanto ni tan calvo";
  return b;
}

const contenido = leerLibro("imperio-gatas");
const normalizar = (s: string) => s.replace(/\s+/g, " ").trim();

describe("HTML del libro", () => {
  it("trae portada, personajes, cuento, guía y página final sin marcadores", async () => {
    const b = familia();
    const html = await htmlDelLibro(contenido, armarLibro(contenido, b), b);
    expect(html).toContain("Una historia de Sofía, Amanda, Rosa, Mandarina, Celeste");
    expect(html).toContain("Los personajes");
    expect(html).toContain("Para conversar en familia");
    expect(html).toContain("Este libro es de");
    expect(html).not.toMatch(/\{\{|\}\}/);
    expect(html).not.toMatch(/src="(?!data:)/); // todo incrustado, nada externo
  });
});

describe.skipIf(!process.env.CHROME_PATH)("PDF (necesita CHROME_PATH)", () => {
  it("sin modo revisión, un libro con [FALTA TEXTO] no se genera", async () => {
    await expect(generarPdf(contenido, familia())).rejects.toBeInstanceOf(LibroIncompleto);
  });

  it("el PDF tiene el mismo texto que la vista previa y ningún marcador", async () => {
    const b = familia();
    const pdf = await generarPdf(contenido, b, true);
    const dir = mkdtempSync(path.join(tmpdir(), "chispa-pdf-"));
    const archivo = path.join(dir, "libro.pdf");
    writeFileSync(archivo, pdf);
    if (process.env.MUESTRA_PDF) writeFileSync(process.env.MUESTRA_PDF, pdf); // para revisarlo a mano
    const texto = normalizar(execFileSync("pdftotext", ["-enc", "UTF-8", archivo, "-"]).toString());

    expect(texto).not.toMatch(/\{\{|\}\}/);
    // Cada párrafo del capítulo 1, tal como lo muestra la vista previa, está en el PDF.
    for (const parrafo of textoDe(armarLibro(contenido, b).capitulos[0]!)) {
      expect(texto).toContain(normalizar(parrafo));
    }
    const paginas = Number(/Pages:\s+(\d+)/.exec(execFileSync("pdfinfo", [archivo]).toString())![1]);
    expect(paginas).toBeGreaterThan(6);
  });
});
