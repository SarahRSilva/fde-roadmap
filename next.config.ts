import type { NextConfig } from "next";

const config: NextConfig = {
  serverExternalPackages: ["pg", "@electric-sql/pglite"],
  // Os textos do onboarding são lidos com fs em tempo de execução; sem isto a Vercel não os leva para a função.
  outputFileTracingIncludes: { "/*/onboarding/*": ["./src/onboarding/content/**/*.md"] },
  // Site interno: fora dos buscadores, e o link de acesso não vaza o endereço para sites externos.
  async headers() {
    return [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }, { key: "Referrer-Policy", value: "no-referrer" }] }];
  },
  async redirects() {
    return [{ source: "/", destination: "/pt", permanent: false }];
  },
};

export default config;
