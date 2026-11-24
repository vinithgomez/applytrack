import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  experimental: {
    serverActions: {
      // resume PDFs are uploaded via Server Actions (max 5 MB + form overhead)
      bodySizeLimit: "6mb",
    },
  },
};

export default nextConfig;
