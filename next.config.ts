import type { NextConfig } from "next";

const config: NextConfig = {
  // Las plantillas del cuento se leen desde content/ en el servidor.
  outputFileTracingIncludes: { "/**": ["./content/**/*"] },
  poweredByHeader: false,
};

export default config;
