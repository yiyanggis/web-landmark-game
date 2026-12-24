import { addTranslations } from "web-map-ui/i18n";
import en from "./en.json";
import chinese from "./zh-CN.json";
import React from "react";
import { createRoot } from "react-dom/client";
import "leaflet/dist/leaflet.css";
import "web-map-ui/theme.css";
import "./styles/landmark-theme.css";
import "web-map-ui/game.css";
import "./styles/landmarks.css";
import { AuthProvider, Footer } from "web-map-ui";
import App from "./App.jsx";

import ja from "./ja.json";
import es from "./es.json";
addTranslations(chinese, { en, ja, es });

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider>
      <App />
      <Footer />
    </AuthProvider>
  </React.StrictMode>
);
