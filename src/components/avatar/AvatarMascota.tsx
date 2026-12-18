import type { Especie } from "@/lib/story/tipos";
import { PELAJES } from "./catalogo";

/** Avatar de mascota: gato, perro u otra (un animalito redondo genérico), con el color elegido. */
export function AvatarMascota({
  especie,
  color,
  titulo,
  size = 160,
}: {
  especie: Especie;
  color: string;
  titulo?: string;
  size?: number;
}) {
  const p = PELAJES[color] ?? PELAJES.naranja!;
  const borde = p.base === "#f4f0e8" ? "#c9c0ae" : "none";
  const rasgos = p.base === "#2f2b2a" ? "#f4f0e8" : "#2f2b2a";

  return (
    <svg
      viewBox="0 0 160 180"
      width={size}
      height={(size * 180) / 160}
      role={titulo ? "img" : undefined}
      aria-hidden={titulo ? undefined : true}
      aria-label={titulo}
    >
      {/* Cola */}
      {especie === "gato" && <path d="M112 150 Q152 140 140 96" stroke={p.base} strokeWidth="12" fill="none" strokeLinecap="round" />}
      {especie === "perro" && <path d="M114 140 Q140 128 136 108" stroke={p.base} strokeWidth="10" fill="none" strokeLinecap="round" />}

      {/* Cuerpo */}
      <ellipse cx="80" cy="138" rx="42" ry="36" fill={p.base} stroke={borde} strokeWidth="2" />
      <ellipse cx="80" cy="146" rx="22" ry="24" fill="#fff" opacity=".55" />

      {/* Orejas */}
      {especie === "gato" && (
        <g fill={p.base} stroke={borde} strokeWidth="2">
          <path d="M48 62 L52 22 L76 46 Z" />
          <path d="M112 62 L108 22 L84 46 Z" />
          <path d="M54 52 L56 32 L68 46 Z" fill="#f2a7a7" stroke="none" />
          <path d="M106 52 L104 32 L92 46 Z" fill="#f2a7a7" stroke="none" />
        </g>
      )}
      {especie === "otra" && (
        <g fill={p.base} stroke={borde} strokeWidth="2">
          <circle cx="54" cy="44" r="14" />
          <circle cx="106" cy="44" r="14" />
        </g>
      )}

      {/* Cabeza */}
      <ellipse cx="80" cy="76" rx="38" ry="34" fill={p.base} stroke={borde} strokeWidth="2" />

      {/* Dibujo del pelaje */}
      {color === "atigrado" && (
        <g stroke={p.detalle} strokeWidth="4" strokeLinecap="round">
          <line x1="80" y1="44" x2="80" y2="56" />
          <line x1="68" y1="46" x2="70" y2="56" />
          <line x1="92" y1="46" x2="90" y2="56" />
          <path d="M52 126 Q60 130 58 140 M100 126 Q108 128 106 140 M62 158 Q70 160 68 168" fill="none" />
        </g>
      )}
      {p.manchas && (
        <g fill={p.manchas}>
          <ellipse cx="62" cy="62" rx="16" ry="13" />
          <ellipse cx="104" cy="132" rx="14" ry="11" />
          <circle cx="58" cy="150" r="7" />
          {color === "tricolor" && <ellipse cx="100" cy="64" rx="11" ry="9" fill="#2f2b2a" />}
        </g>
      )}

      {/* Orejas de perro (caídas, encima de la cabeza) */}
      {especie === "perro" && (
        <g fill={p.detalle}>
          <ellipse cx="44" cy="78" rx="12" ry="24" transform="rotate(18 44 78)" />
          <ellipse cx="116" cy="78" rx="12" ry="24" transform="rotate(-18 116 78)" />
        </g>
      )}

      {/* Cara */}
      {especie === "perro" && <ellipse cx="80" cy="92" rx="18" ry="13" fill="#fff" opacity=".6" />}
      {[64, 96].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="74" rx="6" ry={especie === "gato" ? 7.5 : 6.5} fill={especie === "gato" ? "#9ac25a" : "#3d2a1e"} />
          <ellipse cx={x} cy="74" rx={especie === "gato" ? 2 : 3.5} ry="5" fill="#111" />
          <circle cx={x + 1.8} cy="71.5" r="1.5" fill="#fff" />
        </g>
      ))}
      {especie === "perro" ? (
        <>
          <ellipse cx="80" cy="88" rx="7" ry="5" fill="#1d1d1d" />
          <path d="M80 93 L80 98 M72 98 Q80 104 88 98" stroke={rasgos} strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M76 101 Q80 112 84 101 Z" fill="#e57a8a" />
        </>
      ) : (
        <>
          <path d="M76 86 L84 86 L80 91 Z" fill="#e57a8a" />
          <path d="M80 91 Q76 97 71 95 M80 91 Q84 97 89 95" stroke={rasgos} strokeWidth="2" fill="none" strokeLinecap="round" />
        </>
      )}
      {especie === "gato" && (
        <g stroke={rasgos} strokeWidth="1.5" opacity=".6" strokeLinecap="round">
          <line x1="58" y1="88" x2="34" y2="84" />
          <line x1="58" y1="92" x2="34" y2="94" />
          <line x1="102" y1="88" x2="126" y2="84" />
          <line x1="102" y1="92" x2="126" y2="94" />
        </g>
      )}
    </svg>
  );
}
