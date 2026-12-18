"use client";

import { useCallback, useSyncExternalStore } from "react";
import { borradorVacio } from "./borrador";
import type { Borrador } from "./tipos";

/**
 * Fase 3: el borrador vive solo en este navegador. No sale del dispositivo
 * hasta la fase 5 (cuentas y base de datos).
 */
const CLAVE = "chispa:borrador:v1";
const oyentes = new Set<() => void>();
let cache: { crudo: string | null; valor: Borrador } | null = null;

function leer(): Borrador {
  const crudo = typeof window === "undefined" ? null : window.localStorage.getItem(CLAVE);
  if (cache && cache.crudo === crudo) return cache.valor;
  let valor = borradorVacio();
  if (crudo) {
    try {
      const datos = JSON.parse(crudo) as Partial<Borrador>;
      if (datos.version === 1) valor = { ...valor, ...datos } as Borrador;
    } catch {
      // Datos dañados: se parte de cero.
    }
  }
  cache = { crudo, valor };
  return valor;
}

const VACIO_SERVIDOR = borradorVacio();

function suscribir(fn: () => void) {
  oyentes.add(fn);
  const enOtraPestana = (e: StorageEvent) => e.key === CLAVE && fn();
  window.addEventListener("storage", enOtraPestana);
  return () => {
    oyentes.delete(fn);
    window.removeEventListener("storage", enOtraPestana);
  };
}

export function guardarBorrador(b: Borrador) {
  window.localStorage.setItem(CLAVE, JSON.stringify(b));
  oyentes.forEach((fn) => fn());
}

export function borrarTodo() {
  window.localStorage.removeItem(CLAVE);
  oyentes.forEach((fn) => fn());
}

/** Lee y actualiza el borrador. `listo` es falso durante el primer render (servidor). */
export function useBorrador() {
  const borrador = useSyncExternalStore(suscribir, leer, () => VACIO_SERVIDOR);
  const listo = useSyncExternalStore(
    suscribir,
    () => true,
    () => false,
  );
  const actualizar = useCallback((cambio: (b: Borrador) => Borrador) => guardarBorrador(cambio(leer())), []);
  return { borrador, actualizar, listo };
}
