"use client";

import { useEffect } from "react";
import { guardarBorrador, useBorrador } from "@/lib/borrador/store";
import { useCuenta } from "./useCuenta";

/**
 * Si la familia entra a su cuenta en un dispositivo sin datos, trae su libro guardado.
 * Nunca pisa un borrador que ya está en este dispositivo.
 */
export function SincronizarCuenta() {
  const { correo } = useCuenta();
  const { borrador, listo } = useBorrador();
  const vacio = !borrador.consentimiento && !borrador.narrador.nombre;
  useEffect(() => {
    if (!correo || !listo || !vacio) return;
    let vigente = true;
    fetch("/api/libro", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => vigente && d?.borrador && guardarBorrador(d.borrador))
      .catch(() => {});
    return () => {
      vigente = false;
    };
  }, [correo, listo, vacio]);
  return null;
}
