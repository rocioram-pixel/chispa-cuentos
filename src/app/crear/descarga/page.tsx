import { Suspense } from "react";
import { leerLibro } from "@/lib/contenido";
import { Descarga } from "@/components/flujo/Descarga";

export const metadata = { title: "Descarga" };

export default function Pagina() {
  const { titulo, capitulos, guia } = leerLibro("imperio-gatas");
  return (
    <Suspense>
      <Descarga libro={{ titulo, capitulos: capitulos.map((c) => ({ plantilla: c.plantilla })), guia }} />
    </Suspense>
  );
}
