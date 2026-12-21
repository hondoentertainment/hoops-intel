import React from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App";
import { preloadPath } from "./routePreload";
import { hydrateSsrLiveFromDocument } from "./lib/ssrLiveData";
import "./styles/index.css";

const rootEl = document.getElementById("root")!;
const tree = (
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

async function boot() {
  if (rootEl.hasAttribute("data-prerendered")) {
    try {
      hydrateSsrLiveFromDocument();
      await preloadPath(window.location.pathname);
      hydrateRoot(rootEl, tree);
      return;
    } catch (err) {
      console.warn("[hoops-intel] hydrate failed, rendering on the client", err);
    }
  }
  createRoot(rootEl).render(tree);
}

void boot();
