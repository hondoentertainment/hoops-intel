import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";
import { defineConfig } from "vite";
import { pulseEditionMetaPlugin } from "./scripts/pulse-edition-meta-plugin.mjs";
import react from "@vitejs/plugin-react";
import path from "path";

function rewriteRssPath() {
  return (req, _res, next) => {
    const url = req.url || "";
    if (url === "/rss" || url.startsWith("/rss?")) req.url = "/rss.xml" + url.slice(4);
    next();
  };
}

// Chrome often gets an Akamai 403 from site.api.espn.com with no CORS header,
// which the page can only see as a failed fetch. Dev and preview must serve
// the same /api/standings proxy production uses. esbuild keeps this off
// Vite's SSR loader, which the preview server does not expose.
let standingsHandlerPromise: Promise<(req: Request) => Promise<Response>> | undefined;
function loadStandingsHandler() {
  standingsHandlerPromise ??= (async () => {
    const outfile = path.join(mkdtempSync(path.join(tmpdir(), "hi-standings-")), "standings.mjs");
    await build({
      absWorkingDir: __dirname,
      entryPoints: [path.resolve(__dirname, "api/_lib/standingsProxy.ts")],
      bundle: true,
      platform: "node",
      format: "esm",
      outfile,
      logLevel: "silent",
    });
    const mod = await import(pathToFileURL(outfile).href);
    return mod.handleStandingsRequest as (req: Request) => Promise<Response>;
  })();
  return standingsHandlerPromise;
}

function standingsDevApi() {
  return async (req, res, next) => {
    const pathOnly = (req.url || "").split("?")[0];
    if (req.method !== "GET" || pathOnly !== "/api/standings") {
      next();
      return;
    }
    try {
      const handle = await loadStandingsHandler();
      const response = await handle(new Request("http://127.0.0.1/api/standings"));
      res.statusCode = response.status;
      response.headers.forEach((value, key) => {
        res.setHeader(key, value);
      });
      res.end(Buffer.from(await response.arrayBuffer()));
    } catch (err) {
      next(err);
    }
  };
}

export default defineConfig({
  plugins: [
    pulseEditionMetaPlugin(__dirname),
    react(),
    {
      name: "rss-alias",
      configureServer(server) {
        server.middlewares.use(rewriteRssPath());
        server.middlewares.use(standingsDevApi());
      },
      configurePreviewServer(server) {
        server.middlewares.use(rewriteRssPath());
        server.middlewares.use(standingsDevApi());
      },
    },
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./client/src"),
    },
  },
  root: "client",
  publicDir: path.resolve(__dirname, "./public"),
  build: {
    outDir: "../dist",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, "client/index.html"),
        embed: path.resolve(__dirname, "client/embed.html"),
      },
      output: {
        entryFileNames(chunkInfo) {
          return chunkInfo.name === "embed" ? "embed.js" : "assets/[name]-[hash].js";
        },
        chunkFileNames: "assets/[name]-[hash].js",
        assetFileNames: "assets/[name]-[hash][extname]",
      },
    },
  },
});
