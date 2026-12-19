import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  resolve: { dedupe: ["web-map-assets", "i18next", "react-i18next", "react", "react-dom", "leaflet"] },
  server: {
    port: 5177, strictPort: true,
    proxy: { "/api/map-preference": "http://127.0.0.1:3000" }
  },
  preview: { port: 4177 }
});
