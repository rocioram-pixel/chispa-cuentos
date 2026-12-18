"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { BotonLink, Titulo } from "@/components/ui";
import { IngresarConCorreo } from "@/components/cuenta/IngresarConCorreo";
import { useCuenta } from "@/components/cuenta/useCuenta";
import { destinoSeguro } from "@/lib/db/destino";

function Ingresar() {
  const params = useSearchParams();
  const { activas, correo } = useCuenta();
  const siguiente = destinoSeguro(params.get("siguiente"));
  if (!activas) {
    return <Titulo sub="Durante esta prueba los datos se guardan solo en este dispositivo.">Entrar</Titulo>;
  }
  return (
    <>
      <Titulo>Entrar a mi cuenta</Titulo>
      {params.get("error") && (
        <p role="alert" className="mb-4 text-lg text-error">
          El enlace venció o ya se usó. Pide uno nuevo.
        </p>
      )}
      {correo ? (
        <>
          <p className="mb-4 text-lg">Ya entraste como {correo}.</p>
          <BotonLink href={siguiente}>Seguir</BotonLink>
        </>
      ) : (
        <IngresarConCorreo siguiente={siguiente} />
      )}
    </>
  );
}

export default function Pagina() {
  return (
    <Suspense>
      <Ingresar />
    </Suspense>
  );
}
