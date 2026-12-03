import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import logoMark from "../assets/logo-mark.png";
import "./styles/portals.css";
import App from "./App";

const favicon = document.createElement("link");
favicon.rel = "icon";
favicon.type = "image/png";
favicon.href = logoMark;
document.head.appendChild(favicon);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
