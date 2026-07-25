import { defineConfig } from "vite";
import tailwind from "@tailwindcss/vite";
import { viteSingleFile } from "vite-plugin-singlefile";

export default defineConfig({
  root: "web",
  plugins: [tailwind(), viteSingleFile()],
  build: { outDir: "../dist/web", emptyOutDir: true },
});
