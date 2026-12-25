import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";
const q = process.env.Q!; // the question's folder
export default {
  plugins: [react(), tailwindcss(), viteSingleFile()],
  resolve: { alias: { "@": import.meta.dirname } },
  build: { outDir: `${q}/dist`, rollupOptions: { input: `${q}/app.html` } },
};
