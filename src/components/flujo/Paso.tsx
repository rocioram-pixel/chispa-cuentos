"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { BarraAvance, Boton, Errores, Titulo } from "@/components/ui";
import { useBorrador } from "@/lib/borrador/store";
import { navegacion, type IdPaso } from "./pasos";

/**
 * Marco común de cada paso: barra de avance, título, errores y botones.
 * Los errores se muestran solo después de intentar seguir.
 * Con ?volver=vista-previa, "Seguir" vuelve a la vista previa (botón "Editar").
 */
export function Paso({
  id,
  titulo,
  sub,
  errores,
  children,
}: {
  id: IdPaso;
  titulo: string;
  sub?: string;
  errores: string[];
  children: React.ReactNode;
}) {
  const router = useRouter();
  const volver = useSearchParams().get("volver") === "vista-previa";
  const { borrador, listo } = useBorrador();
  const [intento, setIntento] = useState(false);
  const nav = navegacion(id);

  useEffect(() => {
    if (listo && !borrador.consentimiento) router.replace("/crear/consentimiento");
  }, [listo, borrador.consentimiento, router]);

  if (!listo) return <p className="text-tinta-suave">Cargando…</p>;

  return (
    <>
      <BarraAvance paso={nav.numero} total={nav.total} nombre={nav.nombre} />
      <Titulo sub={sub}>{titulo}</Titulo>
      {intento && <Errores lista={errores} />}
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          setIntento(true);
          if (errores.length === 0) router.push(volver ? "/crear/vista-previa" : nav.siguiente);
          else window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      >
        {children}
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <Boton type="submit">{volver ? "Guardar y volver" : "Seguir"}</Boton>
          {!volver && (
            <Link href={nav.anterior} className="text-lg underline underline-offset-4 text-tinta-suave">
              Volver
            </Link>
          )}
        </div>
      </form>
    </>
  );
}
