"use client";

import { Suspense } from "react";
import { Paso } from "@/components/flujo/Paso";
import { Muestra, Opciones } from "@/components/ui";
import { AvatarNino } from "@/components/avatar/AvatarNino";
import { AvatarMascota } from "@/components/avatar/AvatarMascota";
import { OJOS, PELAJES, PELO_COLORES, PELO_FORMAS, PIELES, ROPAS } from "@/components/avatar/catalogo";
import { useBorrador } from "@/lib/borrador/store";
import { usaMascotasPropias } from "@/lib/borrador/borrador";
import type { AvatarNino as Opc, Borrador } from "@/lib/borrador/tipos";

function EditorNino({ nombre, avatar, cambiar }: { nombre: string; avatar: Opc; cambiar: (c: Partial<Opc>) => void }) {
  return (
    <section className="mb-8 rounded-3xl border-2 border-borde bg-papel p-5">
      <h2 className="mb-4 font-titulo text-2xl font-bold text-azul">{nombre}</h2>
      <div className="sm:flex sm:gap-6">
        {/* El avatar queda a la vista mientras se eligen las opciones. */}
        <div className="sticky top-0 z-10 -mx-5 mb-4 flex justify-center bg-papel py-2 sm:static sm:mx-0 sm:block sm:w-44 sm:shrink-0">
          <AvatarNino opciones={avatar} titulo={`Avatar de ${nombre}`} size={140} />
        </div>
        <div className="flex-1">
          <Opciones etiqueta="Color de piel" valor={avatar.piel} opciones={PIELES} onChange={(piel) => cambiar({ piel })} muestra={(id) => <Muestra color={PIELES.find((p) => p.id === id)!.color} />} />
          <Opciones etiqueta="Pelo" valor={avatar.peloForma} opciones={PELO_FORMAS} onChange={(peloForma) => cambiar({ peloForma })} />
          <Opciones etiqueta="Color de pelo" valor={avatar.peloColor} opciones={PELO_COLORES} onChange={(peloColor) => cambiar({ peloColor })} muestra={(id) => <Muestra color={PELO_COLORES.find((p) => p.id === id)!.color} />} />
          <Opciones etiqueta="Ojos" valor={avatar.ojos} opciones={OJOS} onChange={(ojos) => cambiar({ ojos })} muestra={(id) => <Muestra color={OJOS.find((p) => p.id === id)!.color} />} />
          <Opciones
            etiqueta="Anteojos"
            valor={avatar.anteojos ? "si" : "no"}
            opciones={[
              { id: "no", nombre: "Sin anteojos" },
              { id: "si", nombre: "Con anteojos" },
            ]}
            onChange={(v) => cambiar({ anteojos: v === "si" })}
          />
          <Opciones etiqueta="Color de la ropa" valor={avatar.ropa} opciones={ROPAS} onChange={(ropa) => cambiar({ ropa })} muestra={(id) => <Muestra color={ROPAS.find((p) => p.id === id)!.color} />} />
        </div>
      </div>
    </section>
  );
}

function Editor() {
  const { borrador: b, actualizar } = useBorrador();
  const ninos: { nombre: string; avatar: Opc; set: (b: Borrador, a: Opc) => Borrador }[] = [
    { nombre: b.narrador.nombre || "Quien narra", avatar: b.narrador.avatar, set: (x, a) => ({ ...x, narrador: { ...x.narrador, avatar: a } }) },
    ...b.hermanos.map((h, i) => ({
      nombre: h.nombre || (i === 0 ? "Segundo niño" : "Tercer niño"),
      avatar: h.avatar,
      set: (x: Borrador, a: Opc) => ({ ...x, hermanos: x.hermanos.map((y, j) => (j === i ? { ...y, avatar: a } : y)) }),
    })),
  ];

  return (
    <Paso id="avatares" titulo="Arma los avatares" sub="Aparecen en la portada, en la página de personajes y al final del libro." errores={[]}>
      {ninos.map((n, i) => (
        <EditorNino key={i} nombre={n.nombre} avatar={n.avatar} cambiar={(c) => actualizar((x) => n.set(x, { ...n.avatar, ...c }))} />
      ))}
      {usaMascotasPropias(b) &&
        b.mascotas.map((m, i) => (
          <section key={`m${i}`} className="mb-8 rounded-3xl border-2 border-borde bg-papel p-5">
            <h2 className="mb-4 font-titulo text-2xl font-bold text-azul">{m.nombre || "Mascota"}</h2>
            <div className="mb-4 flex justify-center">
              <AvatarMascota especie={m.especie} color={m.color} titulo={`Avatar de ${m.nombre}`} size={140} />
            </div>
            <Opciones
              etiqueta="Color"
              valor={m.color}
              opciones={Object.entries(PELAJES).map(([id, p]) => ({ id, nombre: p.nombre }))}
              onChange={(color) => actualizar((x) => ({ ...x, mascotas: x.mascotas.map((y, j) => (j === i ? { ...y, color } : y)) }))}
              muestra={(id) => <Muestra color={PELAJES[id]!.base} />}
            />
          </section>
        ))}
    </Paso>
  );
}

export default function Avatares() {
  return (
    <Suspense>
      <Editor />
    </Suspense>
  );
}
