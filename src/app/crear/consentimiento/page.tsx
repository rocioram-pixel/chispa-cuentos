"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Boton, Titulo } from "@/components/ui";
import { useBorrador } from "@/lib/borrador/store";
import { VERSION_CONSENTIMIENTO } from "@/lib/borrador/borrador";
import { cuentasActivas } from "@/lib/db/config";

// BORRADOR para revisión de un abogado antes de lanzar (Ley 21.719).
export default function Consentimiento() {
  const router = useRouter();
  const { borrador, actualizar, listo } = useBorrador();
  const [acepta, setAcepta] = useState(false);
  const yaAcepto = listo && !!borrador.consentimiento;

  return (
    <>
      <Titulo sub="Antes de contarnos de tu familia">Esto lo completa una persona adulta</Titulo>
      <div className="space-y-4 rounded-3xl border-2 border-borde bg-papel p-5 text-lg">
        <p>Para armar el cuento te vamos a pedir solo esto:</p>
        <ul className="ml-6 list-disc space-y-1">
          <li>El nombre de pila de cada niño (o un apodo), su edad y si es niño o niña.</li>
          <li>En qué es bueno cada uno y cómo se ve su avatar dibujado.</li>
          <li>Cómo le dicen al adulto de la casa y una frase familiar, si quieres.</li>
          {cuentasActivas && <li>Tu correo, al descargar, para guardar el libro en tu cuenta.</li>}
        </ul>
        <p>
          No pedimos apellidos, colegios, direcciones, fechas de nacimiento ni fotos.{" "}
          {cuentasActivas
            ? "Los datos se guardan en tu cuenta, no se comparten con nadie y puedes borrar todo cuando quieras desde «Mis datos»."
            : "Durante esta prueba los datos se guardan solo en este dispositivo y puedes borrarlos cuando quieras desde «Mis datos»."}
        </p>
        <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-azul-claro p-4">
          <input
            type="checkbox"
            className="mt-1 h-6 w-6 shrink-0 accent-[var(--color-azul)]"
            checked={acepta || yaAcepto}
            onChange={(e) => setAcepta(e.target.checked)}
          />
          <span>
            Soy mayor de edad, soy madre, padre o adulto a cargo de los niños, y acepto que estos datos se usen solo para
            crear el cuento de mi familia.
          </span>
        </label>
      </div>
      <div className="mt-6">
        <Boton
          disabled={!acepta && !yaAcepto}
          onClick={() => {
            if (!yaAcepto) {
              actualizar((b) => ({
                ...b,
                consentimiento: { fecha: new Date().toISOString(), version: VERSION_CONSENTIMIENTO },
              }));
            }
            router.push("/crear/familia/narrador");
          }}
        >
          Empezar
        </Boton>
      </div>
    </>
  );
}
