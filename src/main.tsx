import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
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
