import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "scholarship-keep",
    compatibilityDate: "2026-12-08",
    entrypoint: "./worker/index.ts",
    assets: {
      notFoundHandling: "single-page-application",
      runWorkerFirst: ["/api/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      GEMINI_API_KEY: bindings.secret(),
      GEMINI_MODEL: bindings.text("gemini-3.1-flash-lite"),
      API_LIMITER: bindings.rateLimit({
        namespace: "1001",
        simple: { limit: 6, period: 60 },
      }),
    },
    observability: {
      enabled: true,
      redactQueryString: true,
      logs: { enabled: true, headSamplingRate: 0.1 },
      traces: { enabled: true, headSamplingRate: 0.01 },
    },
  },
});
