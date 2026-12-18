import type { NextConfig } from "next";

const config: NextConfig = {
  // Las plantillas del cuento se leen desde content/ en el servidor.
  outputFileTracingIncludes: {
    "/**": ["./content/**/*"],
    "/api/pdf": ["./node_modules/@fontsource/baloo-2/files/*latin-*.woff2", "./node_modules/@fontsource/atkinson-hyperlegible/files/*latin-*.woff2"],
  },
  // Chromium va tal cual dentro de la función del PDF.
  serverExternalPackages: ["@sparticuz/chromium", "puppeteer-core"],
  poweredByHeader: false,
};

export default config;
