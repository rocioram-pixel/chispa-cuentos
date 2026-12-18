import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PasoFamilia } from "@/components/flujo/PasosFamilia";
import { PASOS, type IdPaso } from "@/components/flujo/pasos";

const IDS: string[] = PASOS.map((p) => p.id).filter((id) => id !== "avatares");

export function generateStaticParams() {
  return IDS.map((paso) => ({ paso }));
}

export const metadata = { title: "Cuéntanos de tu familia" };

export default async function Pagina({ params }: { params: Promise<{ paso: string }> }) {
  const { paso } = await params;
  if (!IDS.includes(paso)) notFound();
  return (
    <Suspense>
      <PasoFamilia paso={paso as IdPaso} />
    </Suspense>
  );
}
