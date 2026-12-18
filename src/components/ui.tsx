"use client";

import Link from "next/link";
import { useId } from "react";

const BOTON =
  "inline-flex min-h-12 items-center justify-center rounded-2xl px-6 py-3 font-titulo text-lg font-semibold transition-colors disabled:opacity-50";

export function BotonLink({ href, children, secundario }: { href: string; children: React.ReactNode; secundario?: boolean }) {
  return (
    <Link
      href={href}
      className={`${BOTON} ${secundario ? "border-2 border-azul text-azul" : "bg-azul text-crema hover:opacity-90"}`}
    >
      {children}
    </Link>
  );
}

export function Boton({
  children,
  secundario,
  peligro,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { secundario?: boolean; peligro?: boolean }) {
  const estilo = peligro
    ? "bg-error text-white"
    : secundario
      ? "border-2 border-azul text-azul"
      : "bg-azul text-crema hover:opacity-90";
  return (
    <button type="button" {...props} className={`${BOTON} ${estilo} ${props.className ?? ""}`}>
      {children}
    </button>
  );
}

export function Titulo({ children, sub }: { children: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <div className="mb-6">
      <h1 className="font-titulo text-3xl font-extrabold leading-tight text-azul">{children}</h1>
      {sub && <p className="mt-2 text-lg text-tinta-suave">{sub}</p>}
    </div>
  );
}

export function Campo({
  etiqueta,
  ayuda,
  error,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { etiqueta: string; ayuda?: string; error?: string | null }) {
  const id = useId();
  return (
    <div className="mb-5">
      <label htmlFor={id} className="mb-1 block text-lg font-bold">
        {etiqueta}
      </label>
      {ayuda && (
        <p id={`${id}-ayuda`} className="mb-2 text-tinta-suave">
          {ayuda}
        </p>
      )}
      <input
        id={id}
        aria-invalid={!!error}
        aria-describedby={[ayuda && `${id}-ayuda`, error && `${id}-error`].filter(Boolean).join(" ") || undefined}
        {...props}
        className="min-h-12 w-full rounded-xl border-2 border-borde bg-papel px-4 py-2 text-lg aria-[invalid=true]:border-error"
      />
      {error && (
        <p id={`${id}-error`} className="mt-1 text-error">
          {error}
        </p>
      )}
    </div>
  );
}

/** Grupo de opciones grandes (radio). Accesible con teclado. */
export function Opciones<T extends string>({
  etiqueta,
  valor,
  opciones,
  onChange,
  error,
  muestra,
}: {
  etiqueta: string;
  valor: T | null;
  opciones: { id: T; nombre: string }[];
  onChange: (v: T) => void;
  error?: string | null;
  /** Dibujo opcional dentro de cada opción (un color, un avatar). */
  muestra?: (id: T) => React.ReactNode;
}) {
  const nombre = useId();
  return (
    <fieldset className="mb-5">
      <legend className="mb-2 text-lg font-bold">{etiqueta}</legend>
      <div className="flex flex-wrap gap-2">
        {opciones.map((o) => (
          <label
            key={o.id}
            className="flex min-h-12 cursor-pointer items-center gap-2 rounded-xl border-2 border-borde bg-papel px-4 py-2 has-[:checked]:border-azul has-[:checked]:bg-azul-claro has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-chispa"
          >
            <input
              type="radio"
              name={nombre}
              className="sr-only"
              checked={valor === o.id}
              onChange={() => onChange(o.id)}
            />
            {muestra?.(o.id)}
            <span>{o.nombre}</span>
          </label>
        ))}
      </div>
      {error && <p className="mt-1 text-error">{error}</p>}
    </fieldset>
  );
}

export function Muestra({ color }: { color: string }) {
  return <span aria-hidden className="inline-block h-6 w-6 rounded-full border border-borde" style={{ background: color }} />;
}

export function BarraAvance({ paso, total, nombre }: { paso: number; total: number; nombre: string }) {
  return (
    <div className="mb-6">
      <p className="mb-2 text-tinta-suave">
        Paso {paso} de {total}: {nombre}
      </p>
      <div
        className="h-3 w-full overflow-hidden rounded-full bg-azul-claro"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={paso}
        aria-label="Avance"
      >
        <div className="h-full rounded-full bg-mandarina" style={{ width: `${(paso / total) * 100}%` }} />
      </div>
    </div>
  );
}

export function Errores({ lista }: { lista: string[] }) {
  if (!lista.length) return null;
  return (
    <div role="alert" className="mb-5 rounded-xl border-2 border-error bg-papel p-4 text-error">
      <p className="font-bold">Revisa esto antes de seguir:</p>
      <ul className="ml-5 list-disc">
        {lista.map((e) => (
          <li key={e}>{e}</li>
        ))}
      </ul>
    </div>
  );
}
