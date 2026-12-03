import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "@fontsource/poppins/latin-400.css";
import "@fontsource/poppins/latin-500.css";
import "@fontsource/poppins/latin-600.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "./styles/global.css";

const root = document.getElementById("root");
if (!root) throw new Error("Missing #root element");

/* Safari on iPhone only shows pressed (:active) styles when the page listens to touches */
document.addEventListener("touchstart", () => {}, { passive: true });

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>
);
