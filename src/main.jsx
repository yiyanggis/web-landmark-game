import { addTranslations } from "web-map-ui/i18n";
import chinese from "./zh-CN.json";
import React from "react";
import { createRoot } from "react-dom/client";
import "leaflet/dist/leaflet.css";
import "web-map-ui/theme.css";
import "web-map-ui/game.css";
import "./styles/landmarks.css";
import { AuthProvider, Footer } from "web-map-ui";
import App from "./App.jsx";

addTranslations(chinese);

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider>
      <App />
      <Footer />
    </AuthProvider>
  </React.StrictMode>
);
