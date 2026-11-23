import type { NextConfig } from "next";

// Адрес FastAPI. В docker-compose бэкенд проброшен на 8001.
const BACKEND_URL = process.env.BACKEND_URL ?? "http://127.0.0.1:8001";

const nextConfig: NextConfig = {
  // Для Docker: сборка в .next/standalone с минимальным server.js
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Браузер ходит на тот же origin (/api/...), а Next проксирует запрос в FastAPI.
  // Плюсы: не нужен CORS и cookie "session" работает как first-party.
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${BACKEND_URL}/:path*` }];
  },
};

export default nextConfig;
