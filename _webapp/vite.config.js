import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Served from https://gymsensei.fitness/app/ (GitHub Pages, site repo /app).
export default defineConfig({
  base: "/app/",
  plugins: [react()],
  build: { outDir: "dist", assetsDir: "assets", sourcemap: false },
});
