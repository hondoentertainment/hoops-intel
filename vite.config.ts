import { mkdtempSync, existsSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

function rewriteRssPath() {
  return (req, _res, next) => {
    const url = req.url || "";
    if (url === "/rss" || url.startsWith("/rss?")) req.url = "/rss.xml" + url.slice(4);
    next();
  };
}

// Preview has no Vercel rewrite layer. Prerendered dist/<route>/index.html
// wins, known app paths fall through to the empty spa.html shell, and
// anything else is the desk 404 — the same order production uses.
function previewLikeVercel() {
  const distRoot = path.resolve(__dirname, "dist");
  let patterns = [];
  try {
    const vercel = JSON.parse(readFileSync(path.resolve(__dirname, "vercel.json"), "utf8"));
    patterns = (vercel.rewrites || [])
      .filter((rule) => rule.destination === "/spa.html")
      .map(
        (rule) =>
          new RegExp(
            `^${String(rule.source).replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/:([A-Za-z0-9_]+)/g, "[^/]+")}$`,
          ),
      );
  } catch {
    patterns = [];
  }
  return (req, res, next) => {
    const raw = req.url || "/";
    const pathname = (raw.split("?")[0] || "/").replace(/\/+$/, "") || "/";
    if (pathname.startsWith("/api/")) {
      next();
      return;
    }
    if (pathname !== "/" && !pathname.includes(".")) {
      const rel = pathname.replace(/^\/+/, "");
      const index = path.resolve(distRoot, rel, "index.html");
      if (index.startsWith(distRoot + path.sep) && existsSync(index)) {
        const query = raw.includes("?") ? `?${raw.split("?").slice(1).join("?")}` : "";
        req.url = `/${rel}/index.html${query}`;
        next();
        return;
      }
      if (patterns.some((pattern) => pattern.test(pathname))) {
        const query = raw.includes("?") ? `?${raw.split("?").slice(1).join("?")}` : "";
        req.url = `/spa.html${query}`;
        next();
        return;
      }
      const notFound = path.join(distRoot, "404.html");
      if (existsSync(notFound)) {
        res.statusCode = 404;
        res.setHeader("content-type", "text/html; charset=utf-8");
        res.end(readFileSync(notFound));
        return;
      }
    }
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

const ssrBuild = process.env.HI_SSR_BUILD === "1";

export default defineConfig({
  plugins: [
    react(),
    {
      name: "rss-alias",
      configureServer(server) {
        server.middlewares.use(rewriteRssPath());
        server.middlewares.use(standingsDevApi());
      },
      configurePreviewServer(server) {
        server.middlewares.use(rewriteRssPath());
        server.middlewares.use(previewLikeVercel());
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
  build: ssrBuild
    ? {
        outDir: "../dist/server",
        emptyOutDir: true,
      }
    : {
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
