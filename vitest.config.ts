import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";
import { pulseEditionMetaPlugin } from "./scripts/pulse-edition-meta-plugin.mjs";

export default defineConfig({
  plugins: [pulseEditionMetaPlugin(__dirname), react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./client/src"),
    },
  },
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: ["./client/src/__tests__/setup.ts"],
    include: ["client/src/**/*.test.{ts,tsx}", "shared/**/*.test.ts", "scripts/**/*.vitest.mjs", "api/**/*.test.ts"],
    css: false,
  },
});
