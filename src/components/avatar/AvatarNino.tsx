import type { AvatarNino as Opciones } from "@/lib/borrador/tipos";
import { OJOS, PELO_COLORES, PIELES, ROPAS, porId } from "./catalogo";

/**
 * Avatar de un niño armado con capas SVG: pelo de atrás, cuerpo con polerón,
 * cabeza, pelo de adelante, cara y anteojos. Cualquier combinación se ve bien
 * porque todas las capas comparten la misma geometría.
 */
export function AvatarNino({ opciones, titulo, size = 160 }: { opciones: Opciones; titulo?: string; size?: number }) {
  const piel = porId(PIELES, opciones.piel).color;
  const pelo = porId(PELO_COLORES, opciones.peloColor).color;
  const ojos = porId(OJOS, opciones.ojos).color;
  const ropa = porId(ROPAS, opciones.ropa).color;
  const forma = opciones.peloForma;

  return (
    <svg
      viewBox="0 0 160 180"
      width={size}
      height={(size * 180) / 160}
      role={titulo ? "img" : undefined}
      aria-hidden={titulo ? undefined : true}
      aria-label={titulo}
    >
      {/* Pelo de atrás */}
      {forma === "largo" && <path d="M36 74 Q34 28 80 28 Q126 28 124 74 L130 146 Q80 158 30 146 Z" fill={pelo} />}
      {forma === "cola" && (
        <path d="M112 48 Q140 52 138 92 Q136 124 124 140 Q128 108 118 84 Z" fill={pelo} />
      )}
      {forma === "trenzas" && (
        <g fill={pelo}>
          {[96, 110, 124, 138].map((y) => (
            <g key={y}>
              <ellipse cx="38" cy={y} rx="8" ry="8" />
              <ellipse cx="122" cy={y} rx="8" ry="8" />
            </g>
          ))}
          <circle cx="38" cy="148" r="4" fill="#d9718f" />
          <circle cx="122" cy="148" r="4" fill="#d9718f" />
        </g>
      )}
      {forma === "crespo" && (
        <g fill={pelo}>
          {[
            [44, 60], [40, 82], [50, 42], [66, 32], [84, 30], [100, 34], [114, 46], [120, 66], [122, 86],
          ].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="16" />
          ))}
        </g>
      )}

      {/* Cuerpo: polerón */}
      <rect x="70" y="112" width="20" height="18" fill={piel} />
      <path d="M18 180 Q18 134 80 126 Q142 134 142 180 Z" fill={ropa} />
      <path d="M58 128 Q80 146 102 128" stroke="rgba(0,0,0,.18)" strokeWidth="5" fill="none" strokeLinecap="round" />
      <line x1="72" y1="138" x2="70" y2="160" stroke="rgba(255,255,255,.7)" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="88" y1="138" x2="90" y2="160" stroke="rgba(255,255,255,.7)" strokeWidth="2.5" strokeLinecap="round" />

      {/* Cabeza */}
      <circle cx="42" cy="84" r="8" fill={piel} />
      <circle cx="118" cy="84" r="8" fill={piel} />
      <ellipse cx="80" cy="80" rx="38" ry="42" fill={piel} />

      {/* Pelo de adelante */}
      {forma === "corto" && <path d="M41 80 Q36 34 80 33 Q124 34 119 80 Q114 56 98 52 Q82 62 62 54 Q46 60 41 80 Z" fill={pelo} />}
      {forma === "rapado" && <path d="M43 70 Q44 38 80 37 Q116 38 117 70 Q100 52 80 52 Q60 52 43 70 Z" fill={pelo} />}
      {(forma === "largo" || forma === "cola" || forma === "trenzas") && (
        <path d="M40 86 Q36 32 80 32 Q124 32 120 86 Q116 54 88 50 Q66 60 44 62 Z" fill={pelo} />
      )}
      {forma === "crespo" && <path d="M44 70 Q50 40 80 40 Q110 40 116 70 Q100 56 80 58 Q60 56 44 70 Z" fill={pelo} />}

      {/* Cara */}
      <path d="M58 72 Q66 67 74 71" stroke={pelo} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M86 71 Q94 67 102 72" stroke={pelo} strokeWidth="3" fill="none" strokeLinecap="round" />
      {[66, 94].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="84" rx="6.5" ry="7.5" fill="#fff" />
          <circle cx={x} cy="85" r="5" fill={ojos} />
          <circle cx={x} cy="85" r="2.4" fill="#111" />
          <circle cx={x + 1.8} cy="83" r="1.4" fill="#fff" />
        </g>
      ))}
      <circle cx="56" cy="98" r="6" fill="#e86f6f" opacity=".25" />
      <circle cx="104" cy="98" r="6" fill="#e86f6f" opacity=".25" />
      <path d="M78 92 Q80 96 82 92" stroke="rgba(0,0,0,.25)" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M68 103 Q80 114 92 103" stroke="#5a2a20" strokeWidth="3" fill="#fff" strokeLinejoin="round" />

      {/* Anteojos */}
      {opciones.anteojos && (
        <g stroke="#2f3a4a" strokeWidth="3" fill="rgba(255,255,255,.15)">
          <circle cx="66" cy="84" r="11" />
          <circle cx="94" cy="84" r="11" />
          <path d="M77 83 Q80 80 83 83" fill="none" />
          <line x1="55" y1="82" x2="45" y2="80" />
          <line x1="105" y1="82" x2="115" y2="80" />
        </g>
      )}
    </svg>
  );
}
