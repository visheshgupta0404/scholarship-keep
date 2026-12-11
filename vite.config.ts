import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import { cloudflare } from "@cloudflare/vite-plugin";
export default defineConfig(({ command }) => ({
  plugins: [
    react(),
    tailwind(),
    cloudflare({
      config: (config) =>
        command === "serve"
          ? {
              ...config,
              worker: { ...config.worker, compatibilityDate: "2026-12-08" },
            }
          : config,
    }),
  ],
  server: { port: 5173, strictPort: true },
  build: { chunkSizeWarningLimit: 1200 },
}));
