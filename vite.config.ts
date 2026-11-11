import { defineConfig, loadEnv } from "vite";
import { normalizeApiUrl } from "./src/core/api/apiUrl.ts";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => {
  if (command === "build") {
    const env = loadEnv(mode, process.cwd(), "VITE_");
    normalizeApiUrl(process.env.VITE_API_URL ?? env.VITE_API_URL, true);
  }
  return { plugins: [react(), tailwindcss()] };
});
