import { AvatarNino } from "@/components/avatar/AvatarNino";
import { AvatarMascota } from "@/components/avatar/AvatarMascota";
import { PELAJES } from "@/components/avatar/catalogo";
import type { Borrador } from "@/lib/borrador/tipos";
import { mascotasDelLibro } from "@/lib/borrador/borrador";
import type { LibroArmado } from "@/lib/story/armar";
import type { Bloque } from "@/lib/template/motor";

/**
 * El libro para imprimir. Se convierte a HTML estático y Chromium lo pasa a PDF.
 * Las ilustraciones y fuentes llegan como data: URI (ver recursos.ts).
 */
export function LibroImpreso({
  libro,
  borrador,
  css,
  img,
}: {
  libro: LibroArmado;
  borrador: Borrador;
  css: string;
  img: (ruta: string) => string;
}) {
  const c = libro.ctx;
  const nombre = (rol: string) => String(c[rol]!.nombre);
  const ninos = [
    { n: borrador.narrador, rol: "narrador" },
    ...borrador.hermanos.map((n, i) => ({ n, rol: i === 0 ? "hermano1" : "hermano2" })),
  ];
  const mascotas = mascotasDelLibro(borrador);
  const relleno = (["hermano1", "hermano2"] as const).filter((r) => c[r]!.relleno === true);

  return (
    <html lang="es-CL">
      <head>
        <meta charSet="utf-8" />
        <title>{libro.titulo}</title>
        <style dangerouslySetInnerHTML={{ __html: css + ESTILOS }} />
      </head>
      <body>
        {/* Portada */}
        <section className="pagina portada">
          <h1>{libro.titulo}</h1>
          <p className="sub">
            Una historia de {[nombre("narrador"), nombre("hermano1"), nombre("hermano2"), nombre("mascota1")].join(", ")}, {nombre("mascota2")} y una
            ayudante que sabe muchas cosas
          </p>
          <img className="ilustracion-portada" src={img("ilustraciones/portada.jpg")} alt="" />
          <div className="fila-avatares">
            {ninos.map(({ n }, i) => (
              <AvatarNino key={i} opciones={n.avatar} size={78} />
            ))}
            {mascotas.map((m, i) => (
              <AvatarMascota key={i} especie={m.especie} color={m.color} size={64} />
            ))}
          </div>
          <p className="pie">Versión personalizada para leer en familia</p>
        </section>

        {/* Personajes */}
        <section className="pagina">
          <h2>Los personajes</h2>
          <div className="personajes">
            {ninos.map(({ n, rol }) => (
              <figure key={rol}>
                <AvatarNino opciones={n.avatar} size={110} />
                <figcaption>
                  <strong>{String(c[rol]!.nombre)}</strong>
                  <span>
                    {rol === "narrador" ? "Narra esta historia" : mayuscula(String(c[rol]!.vinculo))}
                    {[...n.fortalezas, n.fortalezaLibre].filter(Boolean).length > 0 &&
                      `. Buen${n.genero === "f" ? "a" : "o"} en ${[...n.fortalezas, n.fortalezaLibre].filter(Boolean).join(", ")}`}
                  </span>
                </figcaption>
              </figure>
            ))}
            {mascotas.map((m, i) => (
              <figure key={`m${i}`}>
                <AvatarMascota especie={m.especie} color={m.color} size={100} />
                <figcaption>
                  <strong>{m.nombre}</strong>
                  <span>
                    {PELAJES[m.color]?.nombre}
                    {m.mana ? `. ${m.mana[0]!.toUpperCase()}${m.mana.slice(1)}` : ""}
                  </span>
                </figcaption>
              </figure>
            ))}
            <figure>
              <ChispaGrande />
              <figcaption>
                <strong>Chispa</strong>
                <span>Vive en la tablet de la casa. Sabe muchas cosas y a veces se equivoca</span>
              </figcaption>
            </figure>
          </div>
          {relleno.length > 0 && (
            <p className="nota">
              También aparecen {relleno.map((r) => nombre(r)).join(" y ")}, del cuento original.
            </p>
          )}
        </section>

        {/* Cuento */}
        {libro.capitulos.map((bloques, i) => (
          <section key={i} className="cuento">
            <Bloques bloques={bloques} img={img} />
          </section>
        ))}

        {/* Guía */}
        {libro.guia.length > 0 && (
          <section className="cuento guia">
            <Bloques bloques={libro.guia} img={img} />
          </section>
        )}

        {/* Este libro es de… */}
        <section className="pagina final">
          <p className="sub">Este libro es de</p>
          <h2>{ninos.map(({ n }) => n.nombre.trim()).join(", ").replace(/, ([^,]*)$/, " y $1")}</h2>
          <div className="fila-avatares grande">
            {ninos.map(({ n }, i) => (
              <AvatarNino key={i} opciones={n.avatar} size={120} />
            ))}
            {mascotas.map((m, i) => (
              <AvatarMascota key={i} especie={m.especie} color={m.color} size={96} />
            ))}
          </div>
        </section>
      </body>
    </html>
  );
}

const mayuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function Bloques({ bloques, img }: { bloques: Bloque[]; img: (r: string) => string }) {
  return (
    <>
      {bloques.map((b, i) => {
        if (b.tipo === "imagen") {
          return (
            <figure key={i} className="pagina-imagen">
              <img src={img(b.src)} alt={b.pie} />
              <figcaption>{b.pie}</figcaption>
            </figure>
          );
        }
        if (b.tipo === "titulo") return <h2 key={i}>{b.texto}</h2>;
        return (
          <p key={i}>
            {b.texto.split(/(\[FALTA TEXTO:[^\]]*\])/).map((parte, j) =>
              parte.startsWith("[FALTA TEXTO") ? (
                <mark key={j}>{parte}</mark>
              ) : (
                parte
              ),
            )}
          </p>
        );
      })}
    </>
  );
}

function ChispaGrande() {
  return (
    <svg width="100" height="100" viewBox="0 0 40 40" aria-hidden="true">
      <rect x="4" y="7" width="30" height="26" rx="5" fill="#1f3a5f" />
      <rect x="7" y="10" width="24" height="20" rx="3" fill="#dfe8f3" />
      <circle cx="15" cy="19" r="2" fill="#1f3a5f" />
      <circle cx="23" cy="19" r="2" fill="#1f3a5f" />
      <path d="M14 24 Q19 28 24 24" stroke="#1f3a5f" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M33 2 L35 7 L40 8 L35 10 L33 15 L31 10 L26 8 L31 7 Z" fill="#f5c542" />
    </svg>
  );
}

const ESTILOS = `
@page { size: A4; margin: 18mm 18mm 20mm 20mm; }
* { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; font-family: "Atkinson Hyperlegible", sans-serif; font-size: 13.5pt; line-height: 1.55; color: #1d2733; }
h1, h2 { font-family: "Baloo 2", sans-serif; color: #1f3a5f; line-height: 1.15; margin: 0 0 8pt; }
h1 { font-size: 30pt; font-weight: 800; }
h2 { font-size: 22pt; font-weight: 800; }
.pagina { break-after: page; text-align: center; }
.portada .sub, .final .sub { font-style: italic; color: #4a5563; margin: 0 0 14pt; }
.ilustracion-portada { width: 70%; max-height: 135mm; object-fit: cover; border-radius: 14pt; }
.fila-avatares { display: flex; justify-content: center; align-items: flex-end; gap: 6pt; margin-top: 10pt; }
.fila-avatares.grande { margin-top: 30pt; }
.pie { color: #4a5563; font-size: 10pt; margin-top: 8pt; }
.personajes { display: grid; grid-template-columns: 1fr 1fr; gap: 16pt 20pt; margin-top: 16pt; text-align: left; }
.personajes figure { display: flex; align-items: center; gap: 10pt; margin: 0; break-inside: avoid; }
.personajes figcaption { display: flex; flex-direction: column; }
.personajes strong { font-family: "Baloo 2", sans-serif; font-size: 16pt; color: #1f3a5f; }
.personajes span { font-size: 11pt; color: #4a5563; }
.nota { margin-top: 20pt; color: #4a5563; font-size: 11pt; }
.cuento { break-before: page; }
.cuento p { margin: 0 0 8pt; text-align: left; orphans: 3; widows: 3; }
.cuento h2 { margin-top: 6pt; }
.pagina-imagen { break-before: page; break-after: page; margin: 0; text-align: center; }
.pagina-imagen img { width: 100%; max-height: 235mm; object-fit: contain; border-radius: 8pt; }
.pagina-imagen figcaption { font-style: italic; font-size: 10pt; color: #4a5563; margin-top: 6pt; }
.final { break-before: page; break-after: auto; padding-top: 40mm; }
.final h2 { font-size: 30pt; }
mark { background: #f5c542; padding: 0 3pt; border-radius: 3pt; }
`;
