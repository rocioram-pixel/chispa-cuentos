"use client";

import { useEffect, useState } from "react";
import { Boton, Campo, Muestra, Opciones } from "@/components/ui";
import { PELAJES } from "@/components/avatar/catalogo";
import { AvatarMascota } from "@/components/avatar/AvatarMascota";
import { useBorrador } from "@/lib/borrador/store";
import {
  ADULTOS,
  EDAD_MAX,
  EDAD_MIN,
  FORTALEZAS,
  FRASES_EJEMPLO,
  erroresAdulto,
  erroresFrase,
  erroresMascota,
  erroresNino,
  mascotaVacia,
  ninoVacio,
} from "@/lib/borrador/borrador";
import type { MascotaBorrador, NinoBorrador } from "@/lib/borrador/tipos";
import type { Especie, Genero, Vinculo } from "@/lib/story/tipos";
import { Paso } from "./Paso";
import type { IdPaso } from "./pasos";

const GENEROS_NINO: { id: Genero; nombre: string }[] = [
  { id: "f", nombre: "Niña" },
  { id: "m", nombre: "Niño" },
];
const GENEROS_MASCOTA: { id: Genero; nombre: string }[] = [
  { id: "f", nombre: "Hembra" },
  { id: "m", nombre: "Macho" },
];

function edad(v: string): number | null {
  if (v.trim() === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

/** Campos básicos de un niño: nombre, apodo, edad y género. */
function DatosNino({ n, cambiar, quien }: { n: NinoBorrador; cambiar: (c: Partial<NinoBorrador>) => void; quien: string }) {
  return (
    <>
      <Campo
        etiqueta={quien === "quien narra" ? "Nombre de quien narra" : "Nombre"}
        ayuda="Solo el nombre de pila."
        autoComplete="off"
        value={n.nombre}
        maxLength={30}
        onChange={(e) => cambiar({ nombre: e.target.value })}
      />
      <Campo
        etiqueta="¿Cómo le dicen en la casa? (opcional)"
        ayuda="Por ejemplo, Javi o Luci. Aparece cuando otro personaje le habla."
        autoComplete="off"
        value={n.apodo}
        maxLength={30}
        onChange={(e) => cambiar({ apodo: e.target.value })}
      />
      <Campo
        etiqueta="Edad"
        type="number"
        inputMode="numeric"
        min={EDAD_MIN}
        max={EDAD_MAX}
        value={n.edad ?? ""}
        onChange={(e) => cambiar({ edad: edad(e.target.value) })}
      />
      <Opciones etiqueta="¿Es niño o niña?" valor={n.genero} opciones={GENEROS_NINO} onChange={(genero) => cambiar({ genero })} />
    </>
  );
}

function Fortalezas({ n, cambiar, etiqueta }: { n: NinoBorrador; cambiar: (c: Partial<NinoBorrador>) => void; etiqueta: string }) {
  return (
    <fieldset className="mb-5">
      <legend className="mb-2 text-lg font-bold">{etiqueta}</legend>
      <p className="mb-2 text-tinta-suave">Elige las que quieras.</p>
      <div className="flex flex-wrap gap-2">
        {FORTALEZAS.map((f) => (
          <label
            key={f}
            className="flex min-h-12 cursor-pointer items-center rounded-xl border-2 border-borde bg-papel px-4 py-2 has-[:checked]:border-azul has-[:checked]:bg-azul-claro has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-chispa"
          >
            <input
              type="checkbox"
              className="sr-only"
              checked={n.fortalezas.includes(f)}
              onChange={(e) =>
                cambiar({ fortalezas: e.target.checked ? [...n.fortalezas, f] : n.fortalezas.filter((x) => x !== f) })
              }
            />
            {f}
          </label>
        ))}
      </div>
      <div className="mt-3">
        <Campo
          etiqueta="Otra (opcional)"
          value={n.fortalezaLibre}
          maxLength={40}
          onChange={(e) => cambiar({ fortalezaLibre: e.target.value })}
        />
      </div>
    </fieldset>
  );
}

// ---------- Pasos ----------

function PasoNarrador() {
  const { borrador: b, actualizar } = useBorrador();
  const cambiar = (c: Partial<NinoBorrador>) => actualizar((x) => ({ ...x, narrador: { ...x.narrador, ...c } }));
  return (
    <Paso
      id="narrador"
      titulo="¿Quién narra la historia?"
      sub="Es quien cuenta el cuento y a quien se le ocurre la idea del imperio."
      errores={erroresNino(b.narrador, "quien narra")}
    >
      <DatosNino n={b.narrador} cambiar={cambiar} quien="quien narra" />
    </Paso>
  );
}

function PasoNinos() {
  const { borrador: b, actualizar } = useBorrador();
  const cambiar = (i: number, c: Partial<NinoBorrador>) =>
    actualizar((x) => ({ ...x, hermanos: x.hermanos.map((h, j) => (j === i ? { ...h, ...c } : h)) }));
  const errores = b.hermanos.flatMap((h, i) => erroresNino(h, i === 0 ? "segundo niño" : "tercer niño"));

  return (
    <Paso
      id="ninos"
      titulo="¿Quiénes más aparecen?"
      sub="Hermanos, primos o amigos: hasta dos. Si no agregas a nadie, aparecen los primos del cuento original."
      errores={errores}
    >
      {b.hermanos.map((h, i) => (
        <section key={i} className="mb-6 rounded-3xl border-2 border-borde bg-papel p-5">
          <h2 className="mb-4 font-titulo text-2xl font-bold text-azul">{i === 0 ? "Segundo niño o niña" : "Tercer niño o niña"}</h2>
          <DatosNino n={h} cambiar={(c) => cambiar(i, c)} quien={i === 0 ? "segundo niño" : "tercer niño"} />
          <Opciones<Vinculo>
            etiqueta="¿Qué es de quien narra?"
            valor={h.vinculo}
            opciones={[
              { id: "hermano", nombre: "Hermano o hermana" },
              { id: "primo", nombre: "Primo o prima" },
              { id: "amigo", nombre: "Amigo o amiga" },
            ]}
            onChange={(vinculo) => cambiar(i, { vinculo, mellizo: vinculo === "hermano" ? h.mellizo : false })}
          />
          {i === 0 && h.vinculo === "hermano" && (
            <label className="mb-5 flex cursor-pointer items-center gap-3 text-lg">
              <input
                type="checkbox"
                className="h-6 w-6 accent-[var(--color-azul)]"
                checked={h.mellizo}
                onChange={(e) => cambiar(i, { mellizo: e.target.checked })}
              />
              Son mellizos (o gemelos) con quien narra
            </label>
          )}
          <Fortalezas n={h} cambiar={(c) => cambiar(i, c)} etiqueta="¿En qué es bueno?" />
          <Boton
            secundario
            onClick={() => actualizar((x) => ({ ...x, hermanos: x.hermanos.filter((_, j) => j !== i) }))}
          >
            Quitar
          </Boton>
        </section>
      ))}
      {b.hermanos.length < 2 && (
        <Boton
          secundario
          onClick={() =>
            actualizar((x) => ({
              ...x,
              hermanos: [...x.hermanos, ninoVacio({ ropa: x.hermanos.length === 0 ? "rosado" : "amarillo" })],
            }))
          }
        >
          + Agregar {b.hermanos.length === 0 ? "un niño o niña" : "otro niño o niña"}
        </Boton>
      )}
    </Paso>
  );
}

function PasoFortalezas() {
  const { borrador: b, actualizar } = useBorrador();
  const nombre = b.narrador.nombre.trim() || "quien narra";
  return (
    <Paso id="fortalezas" titulo={`¿En qué es bueno ${nombre}?`} errores={[]}>
      <Fortalezas
        n={b.narrador}
        cambiar={(c) => actualizar((x) => ({ ...x, narrador: { ...x.narrador, ...c } }))}
        etiqueta="Sus fortalezas"
      />
    </Paso>
  );
}

function FormMascota({ m, i, cambiar }: { m: MascotaBorrador; i: number; cambiar: (c: Partial<MascotaBorrador>) => void }) {
  const especies: { id: Especie; nombre: string }[] =
    i === 0
      ? [
          { id: "gato", nombre: "Gato" },
          { id: "perro", nombre: "Perro" },
          { id: "otra", nombre: "Otra" },
        ]
      : [{ id: "gato", nombre: "Gato" }];
  return (
    <>
      <div className="mb-4 flex justify-center">
        <AvatarMascota especie={m.especie} color={m.color} size={120} />
      </div>
      <Opciones etiqueta="¿Qué animal es?" valor={m.especie} opciones={especies} onChange={(especie) => cambiar({ especie })} />
      {i > 0 && <p className="-mt-3 mb-5 text-tinta-suave">Por ahora, la segunda mascota del cuento solo puede ser un gato.</p>}
      {m.especie === "otra" && (
        <Campo
          etiqueta="¿Qué animal es?"
          ayuda="Escríbelo como lo dirías: coneja, hámster, tortuga."
          value={m.especieOtra}
          maxLength={20}
          onChange={(e) => cambiar({ especieOtra: e.target.value })}
        />
      )}
      <Campo etiqueta="Nombre" autoComplete="off" value={m.nombre} maxLength={30} onChange={(e) => cambiar({ nombre: e.target.value })} />
      <Opciones etiqueta="¿Es macho o hembra?" valor={m.genero} opciones={GENEROS_MASCOTA} onChange={(genero) => cambiar({ genero })} />
      <Opciones
        etiqueta="Color"
        valor={m.color}
        opciones={Object.entries(PELAJES).map(([id, p]) => ({ id, nombre: p.nombre }))}
        onChange={(color) => cambiar({ color })}
        muestra={(id) => <Muestra color={PELAJES[id]!.base} />}
      />
      <Campo
        etiqueta="Una maña (opcional)"
        ayuda="Completa la frase «No sabía que [nombre]…». Por ejemplo: duerme en la ropa limpia."
        value={m.mana}
        maxLength={80}
        onChange={(e) => cambiar({ mana: e.target.value })}
      />
    </>
  );
}

function PasoMascota() {
  const { borrador: b, actualizar } = useBorrador();
  const cambiar = (i: number, c: Partial<MascotaBorrador>) =>
    actualizar((x) => ({ ...x, mascotas: x.mascotas.map((m, j) => (j === i ? { ...m, ...c } : m)) }));
  const errores = b.sinMascota ? [] : b.mascotas.flatMap((m, i) => erroresMascota(m, i));
  return (
    <Paso
      id="mascota"
      titulo="La mascota"
      sub="Hasta dos. Si no tienen mascota, aparecen Mandarina y Celeste, las gatas del cuento."
      errores={errores}
    >
      <label className="mb-6 flex cursor-pointer items-center gap-3 text-lg">
        <input
          type="checkbox"
          className="h-6 w-6 accent-[var(--color-azul)]"
          checked={b.sinMascota}
          onChange={(e) => actualizar((x) => ({ ...x, sinMascota: e.target.checked }))}
        />
        No tenemos mascota
      </label>
      {!b.sinMascota && (
        <>
          {b.mascotas.map((m, i) => (
            <section key={i} className="mb-6 rounded-3xl border-2 border-borde bg-papel p-5">
              <h2 className="mb-2 font-titulo text-2xl font-bold text-azul">{i === 0 ? "Mascota" : "Segunda mascota"}</h2>
              <FormMascota m={m} i={i} cambiar={(c) => cambiar(i, c)} />
              {i > 0 && (
                <Boton secundario onClick={() => actualizar((x) => ({ ...x, mascotas: x.mascotas.slice(0, 1) }))}>
                  Quitar
                </Boton>
              )}
            </section>
          ))}
          {b.mascotas.length < 2 && (
            <Boton
              secundario
              onClick={() => actualizar((x) => ({ ...x, mascotas: [...x.mascotas, { ...mascotaVacia(), color: "gris" }] }))}
            >
              + Agregar un gato más
            </Boton>
          )}
        </>
      )}
    </Paso>
  );
}

function PasoAdulto() {
  const { borrador: b, actualizar } = useBorrador();
  const a = b.adulto;
  const conocido = ADULTOS.find((x) => x.relacion === a.relacion);
  const [otro, setOtro] = useState(!conocido && !!a.relacion);
  // Al recargar, el borrador llega después del primer render: si guardó un adulto "otro", se marca.
  useEffect(() => {
    if (!conocido && a.relacion) setOtro(true);
  }, [conocido, a.relacion]);
  const elegido = otro ? "otro" : (conocido?.relacion ?? null);
  const cambiar = (c: Partial<typeof a>) => actualizar((x) => ({ ...x, adulto: { ...x.adulto, ...c } }));
  return (
    <Paso
      id="adulto"
      titulo="El adulto de la casa"
      sub="Es quien aparece desde la cocina y pone los límites."
      errores={erroresAdulto(a)}
    >
      <Opciones
        etiqueta="¿Quién es?"
        valor={elegido}
        opciones={[...ADULTOS.map((x) => ({ id: x.relacion as string, nombre: x.relacion[0]!.toUpperCase() + x.relacion.slice(1) })), { id: "otro", nombre: "Otro" }]}
        onChange={(id) => {
          const x = ADULTOS.find((y) => y.relacion === id);
          setOtro(!x);
          cambiar(x ? { relacion: x.relacion, apodo: x.apodo, genero: x.genero } : { relacion: "", apodo: "", genero: null });
        }}
      />
      {otro ? (
        <>
          <Campo
            etiqueta="¿Quién es? (como lo dirían después de «mi»)"
            ayuda="Por ejemplo: madrina, nana, mamá Paula."
            value={a.relacion}
            maxLength={20}
            onChange={(e) => cambiar({ relacion: e.target.value })}
          />
          <Opciones
            etiqueta="Para el texto: ¿se dice «la» o «el»?"
            valor={a.genero}
            opciones={[
              { id: "f", nombre: "la" },
              { id: "m", nombre: "el" },
            ]}
            onChange={(genero) => cambiar({ genero })}
          />
        </>
      ) : null}
      {elegido && (
        <Campo
          etiqueta="¿Cómo le dicen los niños?"
          ayuda="Es como lo llaman en el cuento: «—Ma —dijo Luciano»."
          value={a.apodo}
          maxLength={20}
          onChange={(e) => cambiar({ apodo: e.target.value })}
        />
      )}
    </Paso>
  );
}

function PasoFrase() {
  const { borrador: b, actualizar } = useBorrador();
  return (
    <Paso
      id="frase"
      titulo="Una frase de la familia"
      sub="Un chiste o algo que alguien repite siempre. En el cuento, uno de los niños la dice cuando nadie entiende nada. Es opcional."
      errores={erroresFrase(b.frase)}
    >
      <Campo
        etiqueta="La frase (opcional)"
        value={b.frase}
        maxLength={60}
        onChange={(e) => actualizar((x) => ({ ...x, frase: e.target.value }))}
      />
      <p className="mb-2 text-tinta-suave">Ejemplos:</p>
      <div className="flex flex-wrap gap-2">
        {FRASES_EJEMPLO.map((f) => (
          <Boton key={f} secundario onClick={() => actualizar((x) => ({ ...x, frase: f }))}>
            {f}
          </Boton>
        ))}
      </div>
    </Paso>
  );
}

export function PasoFamilia({ paso }: { paso: IdPaso }) {
  switch (paso) {
    case "narrador":
      return <PasoNarrador />;
    case "ninos":
      return <PasoNinos />;
    case "fortalezas":
      return <PasoFortalezas />;
    case "mascota":
      return <PasoMascota />;
    case "adulto":
      return <PasoAdulto />;
    case "frase":
      return <PasoFrase />;
    default:
      return null;
  }
}
