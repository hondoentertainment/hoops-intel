#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { standingsRosterOk, waitForJson } from "./lib/smoke-json.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const base = (process.env.SMOKE_BASE_URL || process.argv[2] || "https://hoopsintel.net").replace(/\/+$/, "");
const jsonRetryMs = Number(process.env.SMOKE_JSON_RETRY_MS || 120_000);
const jsonRetryIntervalMs = Number(process.env.SMOKE_JSON_RETRY_INTERVAL_MS || 5_000);

function playoffSeriesPaths() {
  try {
    const raw = readFileSync(join(ROOT, "client/src/lib/playoffData.ts"), "utf8");
    return [...raw.matchAll(/seriesId:\s*"([^"]+)"/g)].map((m) => `/playoffs/series/${m[1]}`);
  } catch {
    return [];
  }
}

const staticChecks = [
  { path: "/", type: "html" },
  { path: "/playoffs", type: "html" },
  { path: "/pick-em", type: "html" },
  { path: "/tonight", type: "html" },
  { path: "/standings", type: "html" },
  { path: "/players", type: "html" },
  { path: "/betting-intel", type: "html" },
  { path: "/embed-stats", type: "html" },
  { path: "/print-edition", type: "html" },
  { path: "/widgets", type: "html" },
  { path: "/sitemap.xml", type: "xml" },
  { path: "/feed.xml", type: "xml" },
  { path: "/rss.xml", type: "xml" },
  { path: "/rss", type: "xml" },
  { path: "/robots.txt", type: "text" },
  { path: "/api/ops-readiness", type: "json", optional: true },
  { path: "/api/player-intel", type: "json" },
  { path: "/api/team-intel?abbr=okc", type: "json" },
  { path: "/api/game-center", type: "json" },
  { path: "/api/standings", type: "standings" },
  { path: "/api/embed-analytics-summary?days=7", type: "json", optional: true },
];

const checks = [
  ...staticChecks,
  ...playoffSeriesPaths().map((path) => ({ path, type: "html" })),
  { path: "/assets/__missing-chunk-test__.js", type: "asset404" },
];

async function fetchOnce(url) {
  const res = await fetch(url, {
    headers: { "User-Agent": "HoopsIntelSmoke/1.0", "Cache-Control": "no-cache" },
  });
  const text = await res.text();
  return { res, text };
}

async function check({ path, type, optional }) {
  const url = `${base}${path}`;
  const start = Date.now();
  const jsonWait = type === "standings" ? jsonRetryMs : 0;
  try {
    if (type === "standings") {
      const parsed = await waitForJson(() => fetchOnce(url).then((hit) => hit.text), {
        retryMs: jsonWait,
        intervalMs: jsonRetryIntervalMs,
        isReady: standingsRosterOk,
      });
      const durationMs = Date.now() - start;
      if (!parsed.ok) {
        return {
          ok: false,
          path,
          error: parsed.spaShell ? "invalid JSON body (SPA shell; deploy not live)" : "invalid JSON body",
          durationMs,
        };
      }
      if (parsed.notReady) {
        const east = Array.isArray(parsed.body?.east) ? parsed.body.east.length : 0;
        const west = Array.isArray(parsed.body?.west) ? parsed.body.west.length : 0;
        return { ok: false, path, error: `expected 30 teams, got ${east}+${west}`, durationMs };
      }
      return { ok: true, path, durationMs };
    }
    const { res, text } = await fetchOnce(url);
    const durationMs = Date.now() - start;
    if (type === "asset404") {
      if (res.ok) return { ok: false, path, error: "expected missing asset to 404", durationMs };
      if (res.status !== 404) return { ok: false, path, error: `expected 404 got HTTP ${res.status}`, durationMs };
      const contentType = res.headers.get("content-type") || "";
      if (/text\/html/i.test(contentType) || /<html/i.test(text)) {
        return { ok: false, path, error: "missing asset returned HTML shell", durationMs };
      }
      const cache = res.headers.get("cache-control") || "";
      if (/immutable/i.test(cache) || /max-age=31536000/.test(cache)) {
        return { ok: false, path, error: `missing asset cached as ${cache}`, durationMs };
      }
      return { ok: true, path, durationMs };
    }
    if (!res.ok && !optional) return { ok: false, path, error: `HTTP ${res.status}`, durationMs };
    if (!res.ok && optional) return { ok: true, optional, path, note: `optional HTTP ${res.status}`, durationMs };
    if (type === "html" && !/<div id="root"[\s>]/.test(text)) return { ok: false, path, error: "missing app root", durationMs };
    if (type === "xml" && !/^<\?xml|<rss|<urlset/.test(text.trim())) return { ok: false, path, error: "unexpected XML body", durationMs };
    if (type === "json") {
      try {
        JSON.parse(text);
      } catch {
        if (optional) return { ok: true, optional, path, note: "invalid JSON body", durationMs };
        return { ok: false, path, error: "invalid JSON body", durationMs };
      }
    }
    return { ok: true, path, durationMs };
  } catch (err) {
    if (optional) return { ok: true, optional, path, note: `optional fetch failed: ${err.message}` };
    return { ok: false, path, error: `fetch failed: ${err.message}` };
  }
}

const results = await Promise.all(checks.map(check));
let failed = 0;
for (const result of results) {
  if (result.ok) {
    console.log(`[smoke] ✓ ${result.path}${result.durationMs ? ` (${result.durationMs}ms)` : ""}${result.note ? ` — ${result.note}` : ""}`);
  } else {
    failed++;
    console.error(`[smoke] ✗ ${result.path}: ${result.error}`);
  }
}

if (failed) {
  console.error(`[smoke] ${failed} check(s) failed for ${base}`);
  process.exit(1);
}
console.log(`[smoke] all ${checks.length} checks passed for ${base}`);
