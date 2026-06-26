import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true,
        secure: false,
        // Rewrite cookie domain so the browser accepts Set-Cookie from the proxy
        cookieDomainRewrite: "localhost",
      },
    },
  },
});
