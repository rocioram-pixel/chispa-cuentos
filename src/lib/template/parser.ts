/**
 * Parser de plantillas del cuento.
 *
 * Marcadores admitidos (ver content/LEEME-plantillas.md):
 *   {{rol.campo}}                          variable
 *   {{g:rol|femenino|masculino}}           género gramatical
 *   {{especie:rol|gata/gato|perrita/perrito|mascota}}
 *                                          especie (gato | perro | otra), con forma
 *                                          femenina/masculina separada por "/"
 *   {{#si condición}} … {{#sino}} … {{/si}} bloque condicional (anidable)
 *   {{! comentario de la autora }}         no aparece en el libro
 *
 * Condiciones: `rol` (la familia entregó ese rol), `rol.campo` (verdadero),
 * `!rol.campo` (falso), `rol.campo == valor`, `rol.campo != valor`.
 */

export type Nodo =
  | { tipo: "texto"; valor: string }
  | { tipo: "var"; rol: string; campo: string; linea: number }
  | { tipo: "g"; rol: string; fem: string; masc: string; linea: number }
  | { tipo: "especie"; rol: string; opciones: Forma[]; linea: number }
  | { tipo: "si"; cond: Condicion; entonces: Nodo[]; sino: Nodo[]; linea: number };

/** Forma femenina y masculina de una palabra. Si la autora escribe una sola, sirve para ambas. */
export interface Forma {
  f: string;
  m: string;
}

export interface Condicion {
  rol: string;
  campo?: string;
  negada: boolean;
  op?: "==" | "!=";
  valor?: string;
}

export interface ErrorPlantilla {
  linea: number;
  mensaje: string;
}

export class PlantillaInvalida extends Error {
  constructor(public errores: ErrorPlantilla[]) {
    super(errores.map((e) => `línea ${e.linea}: ${e.mensaje}`).join("\n"));
    this.name = "PlantillaInvalida";
  }
}

const IDENT = /^[a-z][a-zA-Z0-9]*$/;

function lineaDe(src: string, pos: number): number {
  let n = 1;
  for (let i = 0; i < pos; i++) if (src.charCodeAt(i) === 10) n++;
  return n;
}

function forma(s: string): Forma {
  const partes = s.split("/");
  if (partes.length === 1) return { f: s, m: s };
  return { f: partes[0]!, m: partes.slice(1).join("/") };
}

function parsearCondicion(s: string, linea: number, errores: ErrorPlantilla[]): Condicion {
  let txt = s.trim();
  let negada = false;
  if (txt.startsWith("!")) {
    negada = true;
    txt = txt.slice(1).trim();
  }
  const m = txt.match(/^([^\s=!]+)\s*(==|!=)\s*(.+)$/);
  const ruta = m ? m[1]! : txt;
  const [rol, campo, ...resto] = ruta.split(".");
  if (!rol || !IDENT.test(rol) || resto.length > 0 || (campo !== undefined && !IDENT.test(campo))) {
    errores.push({ linea, mensaje: `Condición mal escrita: "${s}"` });
  }
  if (m && negada) errores.push({ linea, mensaje: `No se puede combinar "!" con "${m[2]}": "${s}"` });
  return { rol: rol ?? "", campo, negada, op: m?.[2] as Condicion["op"], valor: m?.[3]?.trim() };
}

interface Marco {
  nodo: Extract<Nodo, { tipo: "si" }>;
  enSino: boolean;
}

/** Convierte el texto de una plantilla en nodos. Lanza PlantillaInvalida si hay errores de sintaxis. */
export function parsear(src: string): Nodo[] {
  const errores: ErrorPlantilla[] = [];
  const raiz: Nodo[] = [];
  const pila: Marco[] = [];
  const destino = (): Nodo[] => {
    const tope = pila[pila.length - 1];
    if (!tope) return raiz;
    return tope.enSino ? tope.nodo.sino : tope.nodo.entonces;
  };

  const re = /\{\{([\s\S]*?)\}\}/g;
  let ultimo = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) {
    if (m.index > ultimo) destino().push({ tipo: "texto", valor: src.slice(ultimo, m.index) });
    ultimo = re.lastIndex;
    const linea = lineaDe(src, m.index);
    const cuerpo = m[1]!.trim();

    if (cuerpo.includes("{{")) {
      errores.push({ linea, mensaje: `Marcador sin cerrar: "{{${cuerpo.slice(0, 30)}…"` });
      continue;
    }
    if (cuerpo.startsWith("!")) continue; // comentario

    if (cuerpo.startsWith("#si ")) {
      const nodo: Marco["nodo"] = {
        tipo: "si",
        cond: parsearCondicion(cuerpo.slice(4), linea, errores),
        entonces: [],
        sino: [],
        linea,
      };
      destino().push(nodo);
      pila.push({ nodo, enSino: false });
      continue;
    }
    if (cuerpo === "#sino") {
      const tope = pila[pila.length - 1];
      if (!tope) errores.push({ linea, mensaje: "{{#sino}} sin {{#si}} abierto" });
      else if (tope.enSino) errores.push({ linea, mensaje: "Dos {{#sino}} en el mismo bloque" });
      else tope.enSino = true;
      continue;
    }
    if (cuerpo === "/si") {
      if (!pila.pop()) errores.push({ linea, mensaje: "{{/si}} sin {{#si}} abierto" });
      continue;
    }

    const g = cuerpo.match(/^g:([^|]+)\|([\s\S]*)$/);
    if (g) {
      const opciones = g[2]!.split("|");
      if (opciones.length !== 2) {
        errores.push({ linea, mensaje: `{{g:…}} necesita exactamente 2 formas (femenina|masculina): "${cuerpo}"` });
        continue;
      }
      destino().push({ tipo: "g", rol: g[1]!.trim(), fem: opciones[0]!, masc: opciones[1]!, linea });
      continue;
    }

    const e = cuerpo.match(/^especie:([^|]+)\|([\s\S]*)$/);
    if (e) {
      const opciones = e[2]!.split("|");
      if (opciones.length !== 3) {
        errores.push({ linea, mensaje: `{{especie:…}} necesita 3 opciones (gato|perro|otra): "${cuerpo}"` });
        continue;
      }
      destino().push({ tipo: "especie", rol: e[1]!.trim(), opciones: opciones.map(forma), linea });
      continue;
    }

    const v = cuerpo.match(/^([a-z][a-zA-Z0-9]*)\.([a-z][a-zA-Z0-9]*)$/);
    if (v) {
      destino().push({ tipo: "var", rol: v[1]!, campo: v[2]!, linea });
      continue;
    }

    errores.push({ linea, mensaje: `Marcador desconocido: "{{${cuerpo}}}"` });
  }
  if (ultimo < src.length) destino().push({ tipo: "texto", valor: src.slice(ultimo) });

  for (const marco of pila) errores.push({ linea: marco.nodo.linea, mensaje: "{{#si}} sin cerrar con {{/si}}" });

  // Llaves sueltas que no forman un marcador.
  const sinMarcadores = src.replace(/\{\{[\s\S]*?\}\}/g, (x) => " ".repeat(x.length));
  for (const suelta of sinMarcadores.matchAll(/\{\{|\}\}/g)) {
    errores.push({ linea: lineaDe(src, suelta.index ?? 0), mensaje: `Llaves sueltas "${suelta[0]}"` });
  }

  if (errores.length) throw new PlantillaInvalida(errores.sort((a, b) => a.linea - b.linea));
  return raiz;
}
