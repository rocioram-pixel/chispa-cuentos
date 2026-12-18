import Image from "next/image";
import type { Metadata } from "next";
import { BotonLink, Titulo } from "@/components/ui";
import { CATALOGO } from "@/lib/libros";

export const metadata: Metadata = { title: "Elige el libro" };

export default function Libros() {
  return (
    <>
      <Titulo sub="Paso 1 de 3: elige el libro. Pronto habrá más títulos de la saga.">Elige el libro</Titulo>
      <ul className="grid gap-6 sm:grid-cols-2">
        {CATALOGO.map((l) => (
          <li key={l.id} className="overflow-hidden rounded-3xl border-2 border-borde bg-papel">
            <Image src={l.portada} alt="" width={1023} height={1538} className="aspect-[4/3] w-full object-cover object-top" sizes="(max-width: 640px) 100vw, 50vw" />
            <div className="p-5">
              <h2 className="font-titulo text-2xl font-bold text-azul">{l.titulo}</h2>
              <p className="mt-1 text-tinta-suave">{l.resumen}</p>
              <p className="mt-2 text-sm text-tinta-suave">Tema: {l.tema} · De {l.edades}</p>
              <div className="mt-4">
                <BotonLink href={`/crear/consentimiento?libro=${l.id}`}>Elegir este libro</BotonLink>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
