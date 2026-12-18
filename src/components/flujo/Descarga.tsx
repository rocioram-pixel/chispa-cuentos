"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Boton, BotonLink, Titulo } from "@/components/ui";
import { useBorrador } from "@/lib/borrador/store";
import { erroresBorrador } from "@/lib/borrador/borrador";
import { armarLibro, type PlantillasLibro } from "@/lib/story/armar";
import { IngresarConCorreo } from "@/components/cuenta/IngresarConCorreo";
import { useCuenta } from "@/components/cuenta/useCuenta";

/**
 * Descarga del PDF. Con cuentas activas (fase 5), la familia entra con su correo y el libro
 * se guarda en su cuenta antes de descargar. Sin cuentas, el borrador viaja al servidor solo
 * para generar el archivo. Con ?revision=1 aparece la versión de revisión para la autora.
 */
export function Descarga({ libro }: { libro: PlantillasLibro }) {
  const { borrador: b, listo } = useBorrador();
  const modoRevision = useSearchParams().get("revision") === "1";
  const [estado, setEstado] = useState<"listo" | "generando" | "error">("listo");
  const [guardado, setGuardado] = useState<"no" | "si" | "error">("no");
  const cuenta = useCuenta();

  const armado = useMemo(() => (listo && erroresBorrador(b).length === 0 ? armarLibro(libro, b) : null), [listo, b, libro]);

  if (!listo || cuenta.cargando) return <p className="text-tinta-suave">Cargando…</p>;
  if (!armado) {
    return (
      <>
        <Titulo>Faltan algunos datos</Titulo>
        <BotonLink href="/crear/vista-previa">Volver a la vista previa</BotonLink>
      </>
    );
  }

  async function descargar(revision: boolean) {
    setEstado("generando");
    if (cuenta.correo && !revision) {
      const g = await fetch("/api/libro", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) }).catch(
        () => null,
      );
      setGuardado(g?.ok ? "si" : "error");
    }
    try {
      const r = await fetch(`/api/pdf${revision ? "?revision=1" : ""}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(b),
      });
      if (!r.ok) throw new Error(String(r.status));
      const url = URL.createObjectURL(await r.blob());
      const a = document.createElement("a");
      a.href = url;
      a.download = revision ? "chispa-imperio-gatas-revision.pdf" : "chispa-imperio-gatas.pdf";
      a.click();
      URL.revokeObjectURL(url);
      setEstado("listo");
    } catch {
      setEstado("error");
    }
  }

  const completo = armado.faltantes.length === 0;
  const pideCuenta = cuenta.activas && !cuenta.correo && !modoRevision;
  return (
    <>
      <Titulo sub={`${armado.titulo}, con ${String(armado.ctx.narrador!.nombre)} y su familia.`}>
        {completo ? "Tu libro está listo" : "Tu libro está casi listo"}
      </Titulo>

      {completo ? (
        <p className="mb-6 text-lg">El PDF trae el cuento completo y, al final, una guía corta para conversar en familia.</p>
      ) : (
        <div className="mb-6 rounded-2xl border-2 border-chispa bg-papel p-4 text-lg">
          <p className="font-bold">
            Faltan {armado.faltantes.length} {armado.faltantes.length === 1 ? "parte" : "partes"} que la autora todavía está escribiendo para
            familias como la tuya.
          </p>
          <p className="text-tinta-suave">Apenas estén listas podrás descargar el libro completo.</p>
        </div>
      )}

      {pideCuenta && completo && (
        <div className="mb-6">
          <IngresarConCorreo
            siguiente="/crear/descarga"
            texto="Para descargar, guarda tu libro en tu cuenta. Te enviamos un enlace a tu correo, sin contraseña. Así puedes volver a descargarlo o borrarlo cuando quieras."
          />
        </div>
      )}
      {cuenta.correo && <p className="mb-4 text-tinta-suave">Tu libro se guarda en la cuenta de {cuenta.correo}.</p>}

      <div className="flex flex-wrap gap-3">
        {!pideCuenta && (
          <Boton disabled={!completo || estado === "generando"} onClick={() => descargar(false)}>
            {estado === "generando" ? "Preparando el PDF…" : "Descargar PDF"}
          </Boton>
        )}
        {modoRevision && (
          <Boton secundario disabled={estado === "generando"} onClick={() => descargar(true)}>
            Descargar versión de revisión
          </Boton>
        )}
        <BotonLink href="/crear/vista-previa" secundario>
          Volver a la vista previa
        </BotonLink>
      </div>
      <p role="status" className="mt-4 text-tinta-suave">
        {estado === "generando" && "Esto toma unos segundos."}
        {estado === "error" && <span className="text-error">No pudimos generar el PDF. Intenta de nuevo en un momento.</span>}
        {guardado === "error" && <span className="block text-error">No pudimos guardar el libro en tu cuenta. El PDF igual se descarga.</span>}
      </p>
      {/* Fase 5: botón «Quiero comprarlo» con formatos digital, kit familia e impreso. */}
    </>
  );
}
