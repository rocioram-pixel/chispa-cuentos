import { leerLibro } from "@/lib/contenido";
import { VistaPrevia } from "@/components/flujo/VistaPrevia";

export const metadata = { title: "Vista previa" };

export default function Pagina() {
  const libro = leerLibro("imperio-gatas");
  return <VistaPrevia titulo={libro.titulo} plantilla={libro.capitulos[0]!.plantilla} />;
}
