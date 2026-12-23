import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Served from https://gymsensei.fitness/app/ (GitHub Pages, site repo /app).
export default defineConfig({
  base: "/app/",
  plugins: [react()],
  // Added to data file links, so a new build never reads old cached texts.
  define: { __BUILD__: JSON.stringify(Date.now().toString(36)) },
  build: { outDir: "dist", assetsDir: "assets", sourcemap: false },
});
