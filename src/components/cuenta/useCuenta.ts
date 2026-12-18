"use client";

import { useEffect, useState } from "react";
import { cuentasActivas } from "@/lib/db/config";
import { clienteNavegador } from "@/lib/db/navegador";

/** Estado de la cuenta en el navegador. Sin cuentas activas, `activas` es falso y nada más cambia. */
export function useCuenta() {
  const [estado, setEstado] = useState<{ cargando: boolean; correo: string | null }>({
    cargando: cuentasActivas,
    correo: null,
  });
  useEffect(() => {
    const db = clienteNavegador();
    if (!db) return;
    db.auth.getUser().then(({ data }) => setEstado({ cargando: false, correo: data.user?.email ?? null }));
    const { data } = db.auth.onAuthStateChange((_e, sesion) =>
      setEstado({ cargando: false, correo: sesion?.user.email ?? null }),
    );
    return () => data.subscription.unsubscribe();
  }, []);
  return { activas: cuentasActivas, ...estado };
}

export async function cerrarSesion() {
  await clienteNavegador()?.auth.signOut();
}
