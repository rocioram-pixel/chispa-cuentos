import { leerLibro } from "@/lib/contenido";
import { VistaPrevia } from "@/components/flujo/VistaPrevia";

export const metadata = { title: "Vista previa" };

export default function Pagina() {
  const { titulo, capitulos, guia } = leerLibro("imperio-gatas");
  return <VistaPrevia libro={{ titulo, capitulos: capitulos.map((c) => ({ plantilla: c.plantilla })), guia }} />;
}
