"use client";

import { useState } from "react";
import { Boton, Campo } from "@/components/ui";
import { clienteNavegador } from "@/lib/db/navegador";

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Pide el correo y envía un enlace mágico. Sin contraseñas. */
export function IngresarConCorreo({ siguiente, texto }: { siguiente: string; texto?: string }) {
  const [correo, setCorreo] = useState("");
  const [estado, setEstado] = useState<"listo" | "enviando" | "enviado" | "error">("listo");
  const [error, setError] = useState<string | null>(null);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    const c = correo.trim();
    if (!CORREO.test(c)) return setError("Revisa el correo.");
    setError(null);
    setEstado("enviando");
    const db = clienteNavegador();
    const r = await db?.auth.signInWithOtp({
      email: c,
      options: { emailRedirectTo: `${window.location.origin}/auth/confirmar?siguiente=${encodeURIComponent(siguiente)}` },
    });
    setEstado(!r || r.error ? "error" : "enviado");
  }

  if (estado === "enviado") {
    return (
      <p role="status" className="rounded-2xl bg-azul-claro p-4 text-lg">
        Te enviamos un enlace a <strong>{correo.trim()}</strong>. Ábrelo en este mismo dispositivo para seguir.
      </p>
    );
  }
  return (
    <form onSubmit={enviar} noValidate className="rounded-3xl border-2 border-borde bg-papel p-5">
      <p className="mb-4 text-lg">
        {texto ?? "Te enviamos un enlace a tu correo para entrar. No necesitas contraseña."}
      </p>
      <Campo
        etiqueta="Tu correo"
        type="email"
        autoComplete="email"
        inputMode="email"
        value={correo}
        onChange={(e) => setCorreo(e.target.value)}
        error={error}
      />
      <Boton type="submit" disabled={estado === "enviando"}>
        {estado === "enviando" ? "Enviando…" : "Enviarme el enlace"}
      </Boton>
      {estado === "error" && (
        <p role="alert" className="mt-3 text-error">
          No pudimos enviar el enlace. Intenta de nuevo en un momento.
        </p>
      )}
    </form>
  );
}
