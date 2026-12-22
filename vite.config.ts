import { mkdtempSync, existsSync, readFileSync } from "node:fs";
import {
  applyCompareShareHtml,
  compareSharePath,
  hasCompareShareQuery,
} from "./client/src/lib/compareShareHtml";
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
    const archiveDate = /^\/archive\/(\d{4}-\d{2}-\d{2})$/.exec(pathname);
    if (archiveDate) {
      res.statusCode = 308;
      res.setHeader("location", `/edition/${archiveDate[1]}`);
      res.end();
      return;
    }
    try {
      const vercel = JSON.parse(readFileSync(path.resolve(__dirname, "vercel.json"), "utf8"));
      const redirect = (vercel.redirects || []).find((rule) => rule.source === pathname && rule.permanent);
      if (redirect?.destination) {
        res.statusCode = 301;
        res.setHeader("location", redirect.destination);
        res.end();
        return;
      }
    } catch {
      // Preview still serves prerendered files if vercel.json cannot be read.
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
const DESK_APIS = {
  "/api/standings": { entry: "api/_lib/standingsProxy.ts", exportName: "handleStandingsRequest" },
  "/api/player-season": { entry: "api/_lib/playerSeasonProxy.ts", exportName: "handlePlayerSeasonRequest" },
  "/api/player-form": { entry: "api/_lib/playerFormProxy.ts", exportName: "handlePlayerFormRequest" },
  "/api/season-schedule": { entry: "api/_lib/seasonScheduleProxy.ts", exportName: "handleSeasonScheduleRequest" },
  "/api/team-results": { entry: "api/_lib/teamResultsProxy.ts", exportName: "handleTeamResultsRequest" },
  "/api/power-rankings": { entry: "api/_lib/powerRankingsProxy.ts", exportName: "handlePowerRankingsRequest" },
  "/api/award-races": { entry: "api/_lib/awardRacesProxy.ts", exportName: "handleAwardRacesRequest" },
  "/api/leaders": { entry: "api/_lib/leadersProxy.ts", exportName: "handleLeadersRequest" },
  "/api/player-health": { entry: "api/_lib/playerHealthProxy.ts", exportName: "handlePlayerHealthRequest" },
  "/api/og": { entry: "api/og.ts", exportName: "default" },
  "/api/team-feed": { entry: "api/_lib/teamFeed.ts", exportName: "handleTeamFeedRequest" },
  "/api/team-calendar": { entry: "api/_lib/teamCalendar.ts", exportName: "handleTeamCalendarRequest" },
  "/api/team-intel": { entry: "api/team-intel.ts", exportName: "handleTeamIntelRequest" },
  "/api/player-intel": { entry: "api/player-intel.ts", exportName: "default" },
  "/api/rest-context": { entry: "api/_lib/restContextProxy.ts", exportName: "handleRestContextRequest" },
};

const deskHandlerPromises = new Map();
function loadDeskHandler(pathname) {
  const spec = DESK_APIS[pathname];
  if (!spec) return null;
  let pending = deskHandlerPromises.get(pathname);
  if (!pending) {
    pending = (async () => {
      const outfile = path.join(mkdtempSync(path.join(tmpdir(), "hi-desk-api-")), "handler.mjs");
      await build({
        absWorkingDir: __dirname,
        entryPoints: [path.resolve(__dirname, spec.entry)],
        bundle: true,
        platform: "node",
        format: "esm",
        outfile,
        logLevel: "silent",
      });
      const mod = await import(pathToFileURL(outfile).href);
      return mod[spec.exportName];
    })();
    deskHandlerPromises.set(pathname, pending);
  }
  return pending;
}

function teamFeedPath(pathname: string): string | null {
  const match = /^\/team\/([^/]+)\/feed\.xml$/i.exec(pathname);
  return match ? `/api/team-feed?team=${encodeURIComponent(match[1] ?? "")}` : null;
}

function teamCalendarPath(pathname: string): string | null {
  if (pathname === "/schedule.ics") return "/api/team-calendar";
  const match = /^\/team\/([^/]+)\/schedule\.ics$/i.exec(pathname);
  return match ? `/api/team-calendar?team=${encodeURIComponent(match[1] ?? "")}` : null;
}

function deskDevApi() {
  return async (req, res, next) => {
    const raw = req.url || "";
    const pathOnly = raw.split("?")[0];
    const feed = teamFeedPath(pathOnly);
    const calendar = teamCalendarPath(pathOnly);
    const rewritten = feed ?? calendar;
    const apiPath = rewritten ? rewritten.split("?")[0] : pathOnly;
    const apiUrl = rewritten ?? raw;
    if ((req.method !== "GET" && req.method !== "HEAD") || !DESK_APIS[apiPath]) {
      next();
      return;
    }
    try {
      const handle = await loadDeskHandler(apiPath);
      const response = await handle(new Request(`http://127.0.0.1${apiUrl}`));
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

function compareShareHtml() {
  const distRoot = path.resolve(__dirname, "dist");
  return (req: { url?: string }, res: { statusCode: number; setHeader: (k: string, v: string) => void; end: (body: string) => void }, next: () => void) => {
    const raw = req.url || "/";
    const pathname = (raw.split("?")[0] || "/").replace(/\/+$/, "") || "/";
    const search = raw.includes("?") ? `?${raw.split("?").slice(1).join("?")}` : "";
    const route = compareSharePath(pathname);
    if (!route || !hasCompareShareQuery(search)) {
      next();
      return;
    }
    const prerendered = path.resolve(distRoot, route.replace(/^\//, ""), "index.html");
    const file = existsSync(prerendered) ? prerendered : path.resolve(__dirname, "client/index.html");
    const html = applyCompareShareHtml(readFileSync(file, "utf8"), route, search);
    res.statusCode = 200;
    res.setHeader("content-type", "text/html; charset=utf-8");
    res.setHeader("cache-control", "no-cache");
    res.end(html);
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
        server.middlewares.use(compareShareHtml());
        server.middlewares.use(deskDevApi());
      },
      configurePreviewServer(server) {
        server.middlewares.use(rewriteRssPath());
        server.middlewares.use(compareShareHtml());
        server.middlewares.use(previewLikeVercel());
        server.middlewares.use(deskDevApi());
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
