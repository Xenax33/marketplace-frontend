import type { NextConfig } from "next";

import { withSerwist } from "@serwist/turbopack";

const apiOrigin = new URL(
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000",
);
const localHostnames = new Set(["localhost", "127.0.0.1"]);

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  images: {
    remotePatterns: [new URL("/media/**", apiOrigin)],
    dangerouslyAllowLocalIP: localHostnames.has(apiOrigin.hostname),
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

export default withSerwist(nextConfig);
