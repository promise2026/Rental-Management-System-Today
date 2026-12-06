import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "");
  const target = env.DEV_API_TARGET || "http://127.0.0.1:8000";
  return {
    plugins: [react()],
    server: { proxy: { "/api": { target, changeOrigin: true }, "/media": { target, changeOrigin: true } } },
  };
});
