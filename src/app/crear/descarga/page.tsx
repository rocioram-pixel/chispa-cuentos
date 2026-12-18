import { BotonLink, Titulo } from "@/components/ui";

export const metadata = { title: "Descarga" };

// Fase 4: aquí se genera el PDF. Fase 5: el botón "Quiero comprarlo" registra el interés.
export default function Descarga() {
  return (
    <>
      <Titulo sub="La descarga del libro completo en PDF llega en la próxima versión del piloto.">Tu libro está casi listo</Titulo>
      <BotonLink href="/crear/vista-previa" secundario>
        Volver a la vista previa
      </BotonLink>
    </>
  );
}
