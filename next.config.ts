import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  // A home do app é /bemvindo. Redirect na config (e não com redirect() numa
  // página) para não quebrar a validação do Cache Components.
  async redirects() {
    return [{ source: "/", destination: "/bemvindo", permanent: false }];
  },
  turbopack: {
    // Fixa a raiz do projeto: há um pnpm-lock.yaml na home que o Next tentaria usar.
    root: path.join(__dirname),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
