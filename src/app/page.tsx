import Image from "next/image";
import { BotonLink } from "@/components/ui";

// Portada provisoria. La portada completa con el capítulo gratis es la fase 6.
export default function Portada() {
  return (
    <div className="flex flex-col items-center gap-6 text-center">
      <h1 className="font-titulo text-4xl font-extrabold leading-tight text-azul">
        Un cuento donde tus hijos aprenden a convivir con la IA
      </h1>
      <p className="max-w-xl text-lg text-tinta-suave">
        Tus hijos, dos gatas con mucha personalidad y Chispa, una asistente entusiasta que a veces se equivoca. La historia es de una
        autora; ustedes ponen los detalles de su familia.
      </p>
      <Image
        src="/libros/imperio-gatas/ilustraciones/portada.jpg"
        alt="Tres niños y una gata naranja sobre un mapa dibujado en la mesa del living, junto a una tablet con cara sonriente."
        width={1023}
        height={1538}
        priority
        className="h-auto w-full max-w-sm rounded-3xl shadow-lg"
        sizes="(max-width: 640px) 90vw, 384px"
      />
      <BotonLink href="/libros">Personalizar el cuento</BotonLink>
    </div>
  );
}
