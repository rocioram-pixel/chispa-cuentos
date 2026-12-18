import type { Bloque } from "@/lib/template/motor";

/** Texto del cuento en tamaño de lectura en voz alta. Los [FALTA TEXTO] se ven resaltados. */
export function TextoCuento({ bloques }: { bloques: Bloque[] }) {
  return (
    <div className="space-y-4 font-texto text-xl leading-relaxed">
      {bloques.map((b, i) =>
        b.tipo === "parrafo" ? (
          <p key={i}>
            {b.texto.split(/(\[FALTA TEXTO:[^\]]*\])/).map((parte, j) =>
              parte.startsWith("[FALTA TEXTO") ? (
                <mark key={j} className="rounded bg-chispa/60 px-1 text-tinta">
                  {parte}
                </mark>
              ) : (
                parte
              ),
            )}
          </p>
        ) : b.tipo === "titulo" ? (
          <h3 key={i} className="font-titulo text-2xl font-bold text-azul">
            {b.texto}
          </h3>
        ) : null,
      )}
    </div>
  );
}
