"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { AvatarNino } from "@/components/avatar/AvatarNino";
import { AvatarMascota } from "@/components/avatar/AvatarMascota";
import { BotonLink, Titulo } from "@/components/ui";
import { useBorrador } from "@/lib/borrador/store";
import { erroresBorrador, MASCOTAS_PERSONALIZABLES, mascotasDelLibro } from "@/lib/borrador/borrador";
import { armarLibro, type PlantillasLibro } from "@/lib/story/armar";
import type { Bloque } from "@/lib/template/motor";
import { TextoCuento } from "./TextoCuento";

const RUTA_ILUSTRACIONES = "/libros/imperio-gatas/";

/** Página de texto de la vista previa: desde "Todo empezó un sábado", la escena con más datos de la familia. */
function paginaDeTexto(bloques: Bloque[]): Bloque[] {
  const inicio = bloques.findIndex((b) => b.tipo === "parrafo" && b.texto.startsWith("Todo empezó"));
  return bloques.slice(Math.max(inicio, 0), Math.max(inicio, 0) + 18).filter((b) => b.tipo === "parrafo");
}

export function VistaPrevia({ libro }: { libro: PlantillasLibro }) {
  const router = useRouter();
  const { borrador: b, listo } = useBorrador();
  const errores = listo ? erroresBorrador(b) : [];

  useEffect(() => {
    if (listo && !b.consentimiento) router.replace("/crear/consentimiento");
  }, [listo, b.consentimiento, router]);

  const resultado = useMemo(() => {
    if (!listo || errores.length) return null;
    // El mismo armado que usa el PDF: la vista previa y el libro tienen el mismo texto.
    return armarLibro(libro, b);
    // errores se deriva de b
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listo, b, libro]);

  if (!listo) return <p className="text-tinta-suave">Cargando…</p>;
  if (!resultado) {
    return (
      <>
        <Titulo>Faltan algunos datos</Titulo>
        <ul className="mb-6 ml-6 list-disc text-lg">
          {errores.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
        <BotonLink href="/crear/familia/narrador">Completar datos</BotonLink>
      </>
    );
  }

  const { ctx, faltantes, titulo } = resultado;
  const bloques = resultado.capitulos[0]!;
  const nombre = (rol: string) => String(ctx[rol]!.nombre);
  const ilustracion = bloques.find((x) => x.tipo === "imagen");
  const editar = (paso: string) => `/crear/${paso}${paso.includes("?") ? "&" : "?"}volver=vista-previa`;

  return (
    <>
      <Titulo sub="Paso 3 de 3: lean juntos. Así se ven tres páginas de su libro.">Vista previa</Titulo>

      {/* Página 1: portada con los avatares */}
      <Pagina numero={1} nombre="Portada">
        <div className="text-center">
          <h2 className="font-titulo text-3xl font-extrabold leading-tight text-azul">{titulo}</h2>
          <p className="mt-2 italic text-tinta-suave">
            Una historia de {[nombre("narrador"), nombre("hermano1"), nombre("hermano2"), nombre("mascota1")].join(", ")},{" "}
            {nombre("mascota2")} y una ayudante que sabe muchas cosas
          </p>
          <div className="mt-6 flex flex-wrap items-end justify-center gap-2">
            <AvatarNino opciones={b.narrador.avatar} titulo={b.narrador.nombre} size={110} />
            {b.hermanos.map((h, i) => (
              <AvatarNino key={i} opciones={h.avatar} titulo={h.nombre} size={110} />
            ))}
            {mascotasDelLibro(b).map((m, i) => <AvatarMascota key={i} especie={m.especie} color={m.color} titulo={m.nombre} size={90} />)}
          </div>
        </div>
      </Pagina>

      {/* Página 2: texto personalizado */}
      <Pagina numero={2} nombre="Una página del cuento">
        <TextoCuento bloques={paginaDeTexto(bloques)} />
      </Pagina>

      {/* Página 3: una ilustración del libro */}
      {ilustracion?.tipo === "imagen" && (
        <Pagina numero={3} nombre="Una ilustración">
          <Image
            src={RUTA_ILUSTRACIONES + ilustracion.src}
            alt={ilustracion.pie}
            width={1024}
            height={1536}
            className="mx-auto h-auto w-full max-w-md rounded-2xl"
            sizes="(max-width: 640px) 90vw, 448px"
          />
          <p className="mt-2 text-center text-sm italic text-tinta-suave">{ilustracion.pie}</p>
          <p className="mt-3 text-center text-sm text-tinta-suave">
            En esta versión las ilustraciones interiores son las originales del libro.
          </p>
        </Pagina>
      )}

      {faltantes.length > 0 && (
        <div className="mb-6 rounded-2xl border-2 border-chispa bg-papel p-4">
          <p className="font-bold">Tu libro tiene {faltantes.length} {faltantes.length === 1 ? "parte" : "partes"} que la autora todavía está escribiendo.</p>
          <p className="text-tinta-suave">Aparecen marcadas en amarillo. Te avisaremos cuando tu libro esté completo para descargarlo.</p>
        </div>
      )}

      <section className="mb-8 rounded-3xl border-2 border-borde bg-papel p-5" aria-labelledby="editar">
        <h2 id="editar" className="mb-3 font-titulo text-2xl font-bold text-azul">¿Quieres cambiar algo?</h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          {[
            ["familia/narrador", `Quien narra: ${b.narrador.nombre}`],
            ["familia/ninos", b.hermanos.length ? `Niños: ${b.hermanos.map((h) => h.nombre).join(" y ")}` : "Agregar hermanos, primos o amigos"],
            ["familia/fortalezas", "En qué es bueno quien narra"],
            ...(MASCOTAS_PERSONALIZABLES
              ? [["familia/mascota", b.sinMascota ? "Mascota: usan las gatas del cuento" : `Mascota: ${b.mascotas.map((m) => m.nombre).join(" y ")}`]]
              : []),
            ["familia/adulto", `Adulto: ${b.adulto.relacion} (${b.adulto.apodo})`],
            ["familia/frase", b.frase ? `Frase: «${b.frase}»` : "Agregar una frase familiar"],
            ["avatares", "Avatares"],
          ].map(([paso, texto]) => (
            <li key={paso}>
              <Link href={editar(paso!)} className="flex min-h-12 items-center justify-between rounded-xl border-2 border-borde px-4 py-2 hover:border-azul">
                <span>{texto}</span>
                <span className="font-bold text-azul">Editar</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <BotonLink href="/crear/descarga">Seguir a la descarga</BotonLink>
    </>
  );
}

function Pagina({ numero, nombre, children }: { numero: number; nombre: string; children: React.ReactNode }) {
  return (
    <section aria-label={`Página ${numero}: ${nombre}`} className="mb-8">
      <p className="mb-2 text-sm font-bold uppercase tracking-wide text-tinta-suave">
        Página {numero} · {nombre}
      </p>
      <div className="rounded-3xl bg-papel p-6 shadow-md ring-1 ring-borde sm:p-10">{children}</div>
    </section>
  );
}
