import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Atkinson_Hyperlegible, Baloo_2 } from "next/font/google";
import "./globals.css";
import { SincronizarCuenta } from "@/components/cuenta/SincronizarCuenta";

// next/font descarga las fuentes al compilar y las sirve desde nuestro dominio:
// el navegador de la familia no se conecta a Google.
const baloo = Baloo_2({ subsets: ["latin"], weight: ["600", "800"], variable: "--font-baloo" });
const atkinson = Atkinson_Hyperlegible({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-atkinson" });

export const metadata: Metadata = {
  title: { default: "Chispa: cuentos para convivir con la IA", template: "%s · Chispa" },
  description: "Un cuento con tus hijos, dos gatas y Chispa, una asistente de IA que a veces se equivoca.",
  robots: { index: false, follow: false }, // piloto privado
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbf6ec" },
    { media: "(prefers-color-scheme: dark)", color: "#14202e" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-CL" className={`${baloo.variable} ${atkinson.variable}`}>
      <body className="min-h-dvh flex flex-col">
        <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:p-3 focus:bg-papel">
          Saltar al contenido
        </a>
        <header className="border-b border-borde">
          <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
            <Link href="/" className="flex items-center gap-2 font-titulo text-2xl font-extrabold text-azul">
              <ChispaLogo />
              Chispa
            </Link>
            <Link href="/mis-datos" className="text-sm underline underline-offset-4 text-tinta-suave">
              Mis datos
            </Link>
          </div>
        </header>
        <main id="contenido" className="mx-auto w-full max-w-3xl flex-1 px-4 py-6">
          <SincronizarCuenta />
          {children}
        </main>
        <footer className="border-t border-borde px-4 py-6 text-center text-sm text-tinta-suave">
          Piloto privado · No usamos fotos ni datos que identifiquen a tus hijos
        </footer>
      </body>
    </html>
  );
}

/** Chispa: una tablet con cara amable y una chispa. Diseño fijo de la saga. */
function ChispaLogo() {
  return (
    <svg width="34" height="34" viewBox="0 0 40 40" aria-hidden="true">
      <rect x="4" y="7" width="30" height="26" rx="5" fill="#1f3a5f" />
      <rect x="7" y="10" width="24" height="20" rx="3" fill="#dfe8f3" />
      <circle cx="15" cy="19" r="2" fill="#1f3a5f" />
      <circle cx="23" cy="19" r="2" fill="#1f3a5f" />
      <path d="M14 24 Q19 28 24 24" stroke="#1f3a5f" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M33 2 L35 7 L40 8 L35 10 L33 15 L31 10 L26 8 L31 7 Z" fill="#f5c542" />
    </svg>
  );
}
