"use client";

import { useState } from "react";
import { AvatarNino } from "@/components/avatar/AvatarNino";
import { Boton, BotonLink, Titulo } from "@/components/ui";
import { borrarTodo, useBorrador } from "@/lib/borrador/store";
import { usaMascotasPropias } from "@/lib/borrador/borrador";
import { cerrarSesion, useCuenta } from "@/components/cuenta/useCuenta";

export default function MisDatos() {
  const { borrador: b, listo } = useBorrador();
  const [confirmar, setConfirmar] = useState(false);
  const [borrado, setBorrado] = useState(false);
  const [falloServidor, setFalloServidor] = useState(false);
  const cuenta = useCuenta();

  async function borrar() {
    setFalloServidor(false);
    if (cuenta.correo) {
      const r = await fetch("/api/cuenta/borrar", { method: "POST" }).catch(() => null);
      if (!r?.ok) return setFalloServidor(true);
      await cerrarSesion();
    }
    borrarTodo();
    setConfirmar(false);
    setBorrado(true);
  }

  if (!listo || cuenta.cargando) return <p className="text-tinta-suave">Cargando…</p>;
  const hayDatos = !!b.consentimiento || !!b.narrador.nombre;

  return (
    <>
      <Titulo
        sub={
          cuenta.correo
            ? `Tu libro está guardado en la cuenta de ${cuenta.correo} y en este dispositivo.`
            : "Durante esta prueba, los datos se guardan solo en este dispositivo."
        }
      >
        Mis datos
      </Titulo>
      {borrado && (
        <p role="status" className="mb-6 rounded-xl bg-azul-claro p-4 text-lg">
          Listo. Borramos todos los datos de tu familia{cuenta.activas ? ", y tu cuenta si tenías una" : " de este dispositivo"}.
        </p>
      )}
      {!hayDatos ? (
        <>
          <p className="mb-6 text-lg">No hay datos guardados.</p>
          <BotonLink href="/libros">Personalizar un cuento</BotonLink>
        </>
      ) : (
        <>
          <dl className="mb-8 grid gap-3 rounded-3xl border-2 border-borde bg-papel p-5 text-lg">
            {[b.narrador, ...b.hermanos].map((n, i) => (
              <div key={i} className="flex items-center gap-3">
                <AvatarNino opciones={n.avatar} size={56} />
                <div>
                  <dt className="font-bold">
                    {n.nombre || "(sin nombre)"}
                    {n.apodo ? ` («${n.apodo}»)` : ""}
                  </dt>
                  <dd className="text-tinta-suave">
                    {n.edad ?? "?"} años ·{" "}
                    {n.genero === "f"
                      ? "niña"
                      : n.genero === "m"
                        ? "niño"
                        : "?"}
                    {[...n.fortalezas, n.fortalezaLibre].filter(Boolean).length
                      ? ` · bueno en ${[...n.fortalezas, n.fortalezaLibre].filter(Boolean).join(", ")}`
                      : ""}
                  </dd>
                </div>
              </div>
            ))}
            {usaMascotasPropias(b) && (
              <div>
                <dt className="font-bold">Mascotas</dt>
                <dd className="text-tinta-suave">
                  {b.sinMascota
                    ? "No tienen (se usan las gatas del cuento)"
                    : b.mascotas
                        .map(
                          (m) =>
                            `${m.nombre} (${m.especie === "otra" ? m.especieOtra : m.especie}${m.mana ? `, ${m.mana}` : ""})`,
                        )
                        .join(" · ")}
                </dd>
              </div>
            )}
            <div>
              <dt className="font-bold">Adulto</dt>
              <dd className="text-tinta-suave">
                {b.adulto.relacion
                  ? `${b.adulto.relacion}, le dicen «${b.adulto.apodo}»`
                  : "—"}
              </dd>
            </div>
            <div>
              <dt className="font-bold">Frase familiar</dt>
              <dd className="text-tinta-suave">{b.frase || "—"}</dd>
            </div>
            <div>
              <dt className="font-bold">Consentimiento</dt>
              <dd className="text-tinta-suave">
                {b.consentimiento
                  ? `Aceptado el ${new Date(b.consentimiento.fecha).toLocaleString("es-CL")}`
                  : "No aceptado"}
              </dd>
            </div>
          </dl>
          <div className="mb-8">
            <BotonLink href="/crear/vista-previa" secundario>
              Editar mis datos
            </BotonLink>
          </div>
          <section
            className="rounded-3xl border-2 border-error p-5"
            aria-labelledby="borrar"
          >
            <h2
              id="borrar"
              className="mb-2 font-titulo text-2xl font-bold text-error"
            >
              Borrar todo
            </h2>
            <p className="mb-4 text-lg">
              Elimina a todos los niños, el adulto y la frase
              {cuenta.correo ? ", y también tu cuenta y el registro del consentimiento" : ""}. No se puede
              deshacer.
            </p>
            {!confirmar ? (
              <Boton peligro onClick={() => setConfirmar(true)}>
                Borrar todo
              </Boton>
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                <p className="w-full font-bold">
                  ¿Seguro? Se borra todo de forma definitiva.
                </p>
                <Boton
                  peligro
                  onClick={borrar}
                >
                  Sí, borrar todo
                </Boton>
                <Boton secundario onClick={() => setConfirmar(false)}>
                  Cancelar
                </Boton>
                {falloServidor && (
                  <p role="alert" className="w-full text-error">
                    No pudimos borrar tu cuenta. Intenta de nuevo en un momento.
                  </p>
                )}
              </div>
            )}
          </section>
        </>
      )}
    </>
  );
}
