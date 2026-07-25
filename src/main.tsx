import React from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App";
import { HelmetProvider } from "react-helmet-async";
import "./index.css";

const root = document.getElementById("root")!;
const application = (
  <React.StrictMode>
    <HelmetProvider>
      <App />
    </HelmetProvider>
  </React.StrictMode>
);

const markApplicationReady = () => {
  root.setAttribute("data-app-hydrated", "true");
};

if (root.hasChildNodes()) {
  hydrateRoot(root, application, {
    onRecoverableError: (error) => {
      console.error("React recovered from a hydration error:", error);
    },
  });
} else {
  createRoot(root).render(application);
}

requestAnimationFrame(markApplicationReady);
