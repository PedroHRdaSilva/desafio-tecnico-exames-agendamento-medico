import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // A home não tem conteúdo: manda direto para o login.
  // Se já estiver logado, o proxy leva do /signin para /agendamentos.
  async redirects() {
    return [{ source: "/", destination: "/signin", permanent: false }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
