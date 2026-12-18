import { ESQUEMA, type Contexto, type Valor } from "../story/roles";
import { parsear, PlantillaInvalida, type Condicion, type ErrorPlantilla, type Nodo } from "./parser";

export { PlantillaInvalida } from "./parser";
export type { ErrorPlantilla } from "./parser";

/** Un bloque del libro ya personalizado: lo usan igual la vista previa y el PDF. */
export type Bloque =
  | { tipo: "parrafo"; texto: string }
  | { tipo: "titulo"; texto: string }
  | { tipo: "imagen"; src: string; pie: string };

export interface Resultado {
  bloques: Bloque[];
  /** Textos [FALTA TEXTO: …] que quedaron en este libro. Si hay alguno, no se puede descargar. */
  faltantes: string[];
}

const ROLES_MASCOTA = new Set(["mascota1", "mascota2", "mascotas"]);
const ROLES_CON_RELLENO = new Set(["narrador", "hermano1", "hermano2", "mascota1", "mascota2"]);

/**
 * Revisión estática: sintaxis, roles y campos existentes. No necesita datos de
 * ninguna familia, así que sirve para que la autora revise sus archivos.
 */
export function validarPlantilla(src: string): ErrorPlantilla[] {
  let nodos: Nodo[];
  try {
    nodos = parsear(src);
  } catch (e) {
    if (e instanceof PlantillaInvalida) return e.errores;
    throw e;
  }
  const errores: ErrorPlantilla[] = [];
  const revisarRol = (rol: string, linea: number, campo?: string) => {
    const campos = ESQUEMA[rol];
    if (!campos) {
      errores.push({ linea, mensaje: `Rol desconocido "${rol}". Roles válidos: ${Object.keys(ESQUEMA).join(", ")}` });
    } else if (campo !== undefined && !campos.includes(campo)) {
      errores.push({ linea, mensaje: `"${rol}" no tiene el campo "${campo}". Campos válidos: ${campos.join(", ")}` });
    }
  };
  const recorrer = (lista: Nodo[]) => {
    for (const n of lista) {
      switch (n.tipo) {
        case "var":
          revisarRol(n.rol, n.linea, n.campo);
          break;
        case "g":
          revisarRol(n.rol, n.linea, "genero");
          break;
        case "especie":
          revisarRol(n.rol, n.linea);
          if (ESQUEMA[n.rol] && !ROLES_MASCOTA.has(n.rol)) {
            errores.push({ linea: n.linea, mensaje: `{{especie:…}} solo se usa con mascotas, no con "${n.rol}"` });
          }
          break;
        case "si":
          revisarRol(n.cond.rol, n.linea, n.cond.campo);
          recorrer(n.entonces);
          recorrer(n.sino);
          break;
      }
    }
  };
  recorrer(nodos);
  return errores.sort((a, b) => a.linea - b.linea);
}

function leer(ctx: Contexto, rol: string, campo: string, linea: number): Valor {
  const r = ctx[rol];
  if (!r) throw new PlantillaInvalida([{ linea, mensaje: `El contexto no tiene el rol "${rol}"` }]);
  return r[campo];
}

function genero(ctx: Contexto, rol: string, linea: number): "f" | "m" {
  const g = leer(ctx, rol, "genero", linea);
  if (g !== "f" && g !== "m") throw new PlantillaInvalida([{ linea, mensaje: `"${rol}" no tiene género definido` }]);
  return g;
}

function evaluar(c: Condicion, ctx: Contexto, linea: number): boolean {
  let valor: Valor;
  if (c.campo === undefined) {
    // {{#si hermano2}}: verdadero si la familia entregó ese rol (no es un personaje de relleno).
    valor = ROLES_CON_RELLENO.has(c.rol) ? leer(ctx, c.rol, "relleno", linea) !== true : ctx[c.rol] !== undefined;
  } else {
    valor = leer(ctx, c.rol, c.campo, linea);
  }
  if (c.op === "==") return String(valor) === c.valor;
  if (c.op === "!=") return String(valor) !== c.valor;
  const verdad = valor !== undefined && valor !== false && valor !== "" && valor !== 0;
  return c.negada ? !verdad : verdad;
}

function emitir(nodos: Nodo[], ctx: Contexto, salida: string[]): void {
  for (const n of nodos) {
    switch (n.tipo) {
      case "texto":
        salida.push(n.valor);
        break;
      case "var": {
        const v = leer(ctx, n.rol, n.campo, n.linea);
        if (v === undefined || v === "" || typeof v === "object") {
          throw new PlantillaInvalida([{ linea: n.linea, mensaje: `{{${n.rol}.${n.campo}}} no tiene valor para esta familia` }]);
        }
        salida.push(String(v));
        break;
      }
      case "g":
        salida.push(genero(ctx, n.rol, n.linea) === "f" ? n.fem : n.masc);
        break;
      case "especie": {
        const g = genero(ctx, n.rol, n.linea);
        const especie = leer(ctx, n.rol, "especie", n.linea);
        const i = especie === "gato" ? 0 : especie === "perro" ? 1 : 2;
        let palabra = n.opciones[i]![g];
        // "*" en la opción "otra" = la palabra que escribió la familia (p. ej. "coneja").
        if (palabra === "*") {
          const otra = leer(ctx, n.rol, "especieOtra", n.linea);
          palabra = typeof otra === "object" && otra ? String(otra[g] ?? "mascota") : "mascota";
        }
        salida.push(palabra);
        break;
      }
      case "si":
        emitir(evaluar(n.cond, ctx, n.linea) ? n.entonces : n.sino, ctx, salida);
        break;
    }
  }
}

const RE_FALTA = /\[FALTA TEXTO:[^\]]*\]/g;
const RE_IMAGEN = /^!\[([^\]]*)\]\(([^)\s]+)\)$/;

/** Separa el texto ya personalizado en bloques. Párrafos separados por línea en blanco. */
export function aBloques(texto: string): Bloque[] {
  return texto
    .split(/\n\s*\n/)
    .map((p) => p.split("\n").map((l) => l.trim()).filter(Boolean).join(" "))
    .filter(Boolean)
    .map((p): Bloque => {
      const img = p.match(RE_IMAGEN);
      if (img) return { tipo: "imagen", pie: img[1]!, src: img[2]! };
      if (p.startsWith("# ")) return { tipo: "titulo", texto: p.slice(2).trim() };
      return { tipo: "parrafo", texto: p.replace(/ {2,}/g, " ") };
    });
}

/**
 * Personaliza una plantilla con los datos de una familia.
 * Lanza PlantillaInvalida si la plantilla tiene errores o si queda algún marcador.
 */
export function renderizar(src: string, ctx: Contexto): Resultado {
  const errores = validarPlantilla(src);
  if (errores.length) throw new PlantillaInvalida(errores);

  const salida: string[] = [];
  emitir(parsear(src), ctx, salida);
  const texto = salida.join("");

  if (/\{\{|\}\}/.test(texto)) {
    throw new PlantillaInvalida([{ linea: 0, mensaje: "Quedaron marcadores sin reemplazar en el resultado" }]);
  }
  return { bloques: aBloques(texto), faltantes: [...texto.matchAll(RE_FALTA)].map((m) => m[0]) };
}
