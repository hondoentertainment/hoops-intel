import { renderToString } from "react-dom/server";
import { StrictMode } from "react";
import { Router } from "wouter";
import App from "./App";
import { preloadPath } from "./routePreload";
import { resetSsrLiveSnapshot, setSsrLiveSnapshot, type SsrLiveSnapshot } from "./lib/ssrLiveData";

export { headForRoute, dynamicPrerenderPaths } from "./lib/prerenderHead";
export { prepareSsrLiveCatalog, snapshotForRoute } from "./lib/ssrLiveFetch";
export { ssrLiveScriptTag } from "./lib/ssrLiveData";

function pathnameOf(url: string): string {
  const raw = url.split("?")[0]?.split("#")[0] || "/";
  if (raw.length > 1 && raw.endsWith("/")) return raw.slice(0, -1);
  return raw || "/";
}

/** Render one route to HTML. The route chunk is loaded first so Suspense does not emit a fallback. */
export async function render(url: string, live?: SsrLiveSnapshot | null): Promise<string> {
  const path = pathnameOf(url);
  if (live) setSsrLiveSnapshot(live);
  else resetSsrLiveSnapshot();
  await preloadPath(path);
  return renderToString(
    <StrictMode>
      <Router ssrPath={path}>
        <App />
      </Router>
    </StrictMode>,
  );
}
