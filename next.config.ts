import type { NextConfig } from "next";

const config: NextConfig = {
  serverExternalPackages: ["pg", "@electric-sql/pglite"],
  // Os textos do onboarding são lidos com fs em tempo de execução; sem isto a Vercel não os leva para a função.
  outputFileTracingIncludes: { "/*/onboarding/*": ["./src/onboarding/content/**/*.md"] },
  async redirects() {
    return [{ source: "/", destination: "/pt", permanent: false }];
  },
};

export default config;
