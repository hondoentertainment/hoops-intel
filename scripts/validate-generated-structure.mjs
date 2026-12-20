#!/usr/bin/env node
/**
 * Validates auto-generated TS data beyond syntax (esbuild):
 * - playoffData.ts synced region: unique seriesId, real teams ∈ NBA abbreviations
 * - Critical *Data.ts files parse as TS
 *
 * Called from CI verify job alongside validate-schema where appropriate.
 */

import { readFileSync, existsSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { validateOutput } from "./lib/validate-output.mjs";
import { GAME_ID_PATTERN, isEspnSyncedTeamAbbrev } from "./lib/content-quality-constants.mjs";
import { collectCommittedEditionGameErrors } from "./lib/edition-results-integrity.mjs";
import { collectCommittedEditionDateErrors } from "./lib/edition-date-alignment.mjs";
import { slugify, substantivePulseNames } from "./generate-sitemap.mjs";
import { THIN_PLAYER_SHELLS, isPulseOnlyThinShell, thinShellViolation } from "./lib/thin-player-shells.mjs";
import { playerHasEspnProfileData, playerHasSubstantiveIndexData } from "./lib/player-substantive.mjs";

export { THIN_PLAYER_SHELLS };

/** One line a failing CI log can act on: URL, rule id, fix. */
function ruleFailure(url, rule, fix) {
  return `${url} violates ${rule}: ${fix}`;
}

export function pulseCardThinShellLocs(pulseFile) {
  const block = String(pulseFile).match(/export const pulseIndex\s*=\s*\[([\s\S]*?)\]/);
  const names = substantivePulseNames(block ? block[1] : "");
  return THIN_PLAYER_SHELLS.filter((row) => {
    if (names.has(row.name)) return true;
    if (isPulseOnlyThinShell(row.name)) return false;
    return playerHasEspnProfileData(row.name);
  }).map((row) => row.loc);
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ROOT = join(__dirname, "..");

/** @returns {string} */
export function playbookSyncSlice() {
  const path = join(ROOT, "client/src/lib/playoffData.ts");
  const raw = readFileSync(path, "utf8");
  const a = raw.indexOf("// BEGIN_PLAYOFF_SERIES_SYNC");
  const b = raw.indexOf("// END_PLAYOFF_SERIES_SYNC");
  if (a === -1 || b === -1 || b <= a) {
    throw new Error("playoffData.ts missing BEGIN/END_PLAYOFF_SERIES_SYNC markers");
  }
  return raw.slice(a, b);
}

export function validatePlayoffStructure() {
  const inner = playbookSyncSlice();
  if (!/\bseriesId:\s*"/.test(inner)) return { ok: true, note: "empty playoff sync region" };

  const ids = [...inner.matchAll(/seriesId:\s*"([^"]+)"/g)].map((m) => m[1]);
  const seen = new Set();
  // Prefix is conference (E/W) or F for the NBA Finals; digit is playoff round rank
  // (E1/W1 first round … round 3 conference finals, F4 NBA Finals), not team seed.
  const SERIES_ID_RE = /^[EWF][1-4]-[A-Z]{3}-[A-Z]{3}$/;
  for (const id of ids) {
    assertCond(!seen.has(id), `duplicate seriesId in playoff sync: "${id}"`);
    assertCond(
      SERIES_ID_RE.test(id),
      `invalid seriesId "${id}" (expected E|W|F + round 1-4 + team pair, e.g. W2-SAS-MIN or F4-SAS-NYK)`,
    );
    seen.add(id);
  }

  /** @type {Iterable<string>} */
  function* seriesObjects() {
    const re = /\{\s*\n\s*seriesId:/g;
    let m;
    while ((m = re.exec(inner)) !== null) {
      const braceStart = m.index;
      let depth = 0;
      let inString = false;
      let esc = false;
      for (let i = braceStart; i < inner.length; i++) {
        const ch = inner[i];
        if (esc) {
          esc = false;
          continue;
        }
        if (ch === "\\") {
          esc = true;
          continue;
        }
        if (ch === "\"") {
          inString = !inString;
          continue;
        }
        if (inString) continue;
        if (ch === "{") depth++;
        if (ch === "}") {
          depth--;
          if (depth === 0) {
            yield inner.slice(braceStart, i + 1);
            break;
          }
        }
      }
    }
  }

  for (const slab of seriesObjects()) {
    const teams = [...slab.matchAll(/\b(?:higher|lower)Team:\s*"([^"]+)"/g)].map((x) => x[1]);
    for (const t of teams) {
      if (!t || t === "TBD") continue;
      assertCond(
        isEspnSyncedTeamAbbrev(t),
        `playoff sync has unknown team abbreviation "${t}" (series contains: ${teams.join(", ")})`,
      );
    }
  }

  return { ok: true };
}

function assertCond(c, msg) {
  if (!c) throw new Error(msg);
}

export function assertThinPlayerShells(locs, pulseFile) {
  const allowedThin = new Set(pulseCardThinShellLocs(pulseFile));
  for (const row of THIN_PLAYER_SHELLS) {
    if (allowedThin.has(row.loc)) continue;
    const hit = locs.find((loc) => String(loc).endsWith(row.loc));
    assertCond(!hit, thinShellViolation(String(hit), row.name));
  }
}

export function validateWorldClassRoutes() {
  const requiredFiles = [
    "client/src/lib/gameCenter.ts",
    "client/src/lib/playerIntel.ts",
    "client/src/pages/GameCenter.tsx",
    "client/src/components/MobileBottomNav.tsx",
    "api/game-center.ts",
    "api/player-intel.ts",
    "api/team-intel.ts",
    "client/src/lib/teamIntel.ts",
  ];
  for (const rel of requiredFiles) {
    assertCond(existsSync(join(ROOT, rel)), `missing world-class route contract file: ${rel}`);
  }

  const app = readFileSync(join(ROOT, "client/src/App.tsx"), "utf8");
  assertCond(app.includes('path="/game/:gameId"'), "App.tsx missing /game/:gameId route");

  const pulse = readFileSync(join(ROOT, "client/src/lib/pulseData.ts"), "utf8");
  const archive = readFileSync(join(ROOT, "client/src/lib/archiveData.ts"), "utf8");
  const gameErrors = collectCommittedEditionGameErrors({ pulseSource: pulse, archiveSource: archive });
  assertCond(gameErrors.length === 0, gameErrors.join("; "));
  const gameIds = [...pulse.matchAll(/gameId:\s*"([^"]+)"/g)].map((m) => m[1]);
  for (const id of gameIds) {
    assertCond(GAME_ID_PATTERN.test(id), `invalid canonical gameId for Game Center: ${id}`);
  }

  const gameCenter = readFileSync(join(ROOT, "client/src/lib/gameCenter.ts"), "utf8");
  for (const symbol of ["getGameCenterById", "getAllGameCenterGames", "makeGameId"]) {
    assertCond(gameCenter.includes(`function ${symbol}`) || gameCenter.includes(`const ${symbol}`), `gameCenter.ts missing ${symbol}`);
  }

  const playerIntel = readFileSync(join(ROOT, "client/src/lib/playerIntel.ts"), "utf8");
  assertCond(playerIntel.includes("getPlayerIntelBySlug"), "playerIntel.ts missing getPlayerIntelBySlug");

  const sitemap = existsSync(join(ROOT, "public/sitemap.xml"))
    ? readFileSync(join(ROOT, "public/sitemap.xml"), "utf8")
    : "";
  if (sitemap) {
    const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    const seen = new Set();
    for (const loc of locs) {
      assertCond(
        !seen.has(loc),
        ruleFailure(loc, "duplicate-sitemap-url", "delete the repeated <loc> so each URL is listed once"),
      );
      seen.add(loc);
      assertCond(
        !/%20|\s/.test(loc),
        ruleFailure(loc, "sitemap-url-whitespace", "remove the space so the loc is a single path token"),
      );
      const team = loc.match(/\/team\/([^/?#]+)/)?.[1];
      if (team) {
        assertCond(
          /^[a-z]{3}$/.test(team),
          ruleFailure(loc, "sitemap-team-slug", "use a lowercase 3-letter team code"),
        );
      }
      const game = loc.match(/\/game\/([^/?#]+)/)?.[1];
      if (game) {
        assertCond(
          GAME_ID_PATTERN.test(game),
          ruleFailure(loc, "sitemap-game-id", "use AWAY-HOME-YYYYMMDD"),
        );
      }
    }
    for (const banned of [
      "/player/michael-jordan",
      "/player/kobe-bryant",
      "/player/larry-bird",
      "/player/hakeem-olajuwon",
    ]) {
      const hit = locs.find((loc) => loc.endsWith(banned));
      assertCond(
        !hit,
        ruleFailure(hit ?? banned, "historical-noindex", "remove this hall-of-fame comparison URL from the sitemap"),
      );
    }
    for (const banned of ["/embed-stats", "/widgets/analytics", "/account"]) {
      const hit = locs.find((loc) => loc.endsWith(banned) && loc.endsWith(banned));
      assertCond(
        !locs.some((loc) => loc === `https://hoopsintel.net${banned}`),
        ruleFailure(hit ?? banned, "noindex-sitemap", "remove this noindex URL from the sitemap"),
      );
    }
    const playoffSource = readFileSync(join(ROOT, "client/src/lib/playoffData.ts"), "utf8");
    const seriesSync = playoffSource.match(/BEGIN_PLAYOFF_SERIES_SYNC([\s\S]*?)END_PLAYOFF_SERIES_SYNC/)?.[1] ?? "";
    assertCond(
      locs.some((loc) => loc === "https://hoopsintel.net/playoffs"),
      "include /playoffs in the sitemap",
    );
    if (!/seriesId:\s*"/.test(seriesSync)) {
      assertCond(
        !locs.some((loc) => loc.includes("/playoffs/series/")),
        "keep series URLs out of the sitemap until series data exists",
      );
    }
    for (const required of [
      "/my-pulse",
      "/trivia",
      "/momentum",
      "/clutch",
      "/82-0",
      "/badges",
      "/watch-guide",
      "/podcast-companion",
    ]) {
      assertCond(
        locs.some((loc) => loc.endsWith(required)),
        ruleFailure(required, "required-public-route", "add this URL to public/sitemap.xml"),
      );
    }
    const account = locs.find((loc) => loc.endsWith("/account"));
    assertCond(
      !account,
      ruleFailure(account ?? "/account", "private-route", "remove the account hub from the sitemap"),
    );
    assertThinPlayerShells(locs, pulse);
    const pulseIndexBlock = String(pulse).match(/export const pulseIndex\s*=\s*\[([\s\S]*?)\]/)?.[1] ?? "";
    const substantive = substantivePulseNames(pulseIndexBlock);
    const paulOnSitemap = locs.some((loc) => loc.includes("/player/chris-paul"));
    if (substantive.has("Chris Paul")) {
      assertCond(
        paulOnSitemap,
        "Chris Paul has a substantive Pulse card and should be indexed",
      );
    } else {
      assertCond(
        !paulOnSitemap,
        ruleFailure(
          "https://hoopsintel.net/player/chris-paul",
          "thin-player-shell",
          "remove this URL from the sitemap, or add a substantive Pulse card (keyStats, note, and indexScore) for Chris Paul before indexing",
        ),
      );
    }
    const substantiveSlugs = new Set([...substantive].map((name) => slugify(name)));
    for (const loc of locs) {
      if (!String(loc).includes("/player/")) continue;
      const slug = String(loc).split("/player/")[1]?.replace(/\/$/, "");
      if (!slug) continue;
      const pulseOk = substantiveSlugs.has(slug);
      const espnOk = playerHasSubstantiveIndexData(slug, { substantive: pulseOk });
      assertCond(
        pulseOk || espnOk,
        ruleFailure(
          String(loc).startsWith("http") ? String(loc) : `https://hoopsintel.net/player/${slug}`,
          "thin-player-shell",
          "keep only player pages with a substantive Pulse card or real ESPN roster data in the sitemap",
        ),
      );
    }
    const urlOpens = (sitemap.match(/<url>/g) || []).length;
    const urlCloses = (sitemap.match(/<\/url>/g) || []).length;
    assertCond(urlOpens === urlCloses, `sitemap url tags truncated (${urlOpens} open / ${urlCloses} close)`);
    assertCond(sitemap.trimEnd().endsWith("</urlset>"), "sitemap urlset truncated");
    for (const loc of locs) {
      if (!loc.includes("/player/")) continue;
      const escaped = loc.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const block = sitemap.match(
        new RegExp(
          `<url>\\s*<loc>${escaped}<\\/loc>\\s*<lastmod>[^<]+<\\/lastmod>\\s*<changefreq>[^<]+<\\/changefreq>\\s*<priority>[^<]+<\\/priority>\\s*<\\/url>`,
        ),
      );
      assertCond(
        Boolean(block),
        ruleFailure(loc, "sitemap-player-entry", "write a complete <url> block (loc, lastmod, changefreq, priority)"),
      );
    }
    const dateErrors = collectCommittedEditionDateErrors({
      pulseSource: pulse,
      archiveSource: archive,
      sitemapXml: sitemap,
      lineMovementSource: readFileSync(join(ROOT, "client/src/lib/lineMovementData.ts"), "utf8"),
      lineOpenersSource: readFileSync(join(ROOT, "client/src/lib/lineOpenersArchiveData.ts"), "utf8"),
    });
    assertCond(dateErrors.length === 0, dateErrors.join("; "));
  }

  return { ok: true };
}

async function main() {
  const errors = [];

  try {
    validatePlayoffStructure();
    console.log("✅ playbook sync structure OK");
  } catch (e) {
    errors.push(String(e.message || e));
    console.error("❌ playbook sync:", e.message || e);
  }

  try {
    validateWorldClassRoutes();
    console.log("✅ world-class route contracts OK");
  } catch (e) {
    errors.push(String(e.message || e));
    console.error("❌ world-class route contracts:", e.message || e);
  }

  const phase2Ts = [
    join(ROOT, "client/src/lib/watchGuideData.ts"),
    join(ROOT, "client/src/lib/sentimentData.ts"),
    join(ROOT, "client/src/lib/momentumData.ts"),
    join(ROOT, "client/src/lib/podcastData.ts"),
    join(ROOT, "client/src/lib/historyData.ts"),
    join(ROOT, "client/src/lib/refData.ts"),
    join(ROOT, "client/src/lib/pulseData.ts"),
    join(ROOT, "client/src/lib/playoffData.ts"),
    join(ROOT, "client/src/lib/tradeValueData.ts"),
    join(ROOT, "client/src/lib/lineupData.ts"),
    join(ROOT, "client/src/lib/tacticsData.ts"),
    join(ROOT, "client/src/lib/projectionsData.ts"),
    join(ROOT, "client/src/lib/draftData.ts"),
    join(ROOT, "client/src/lib/clutchData.ts"),
    join(ROOT, "client/src/lib/tradeSimData.ts"),
    join(ROOT, "client/src/lib/communityPulseData.ts"),
  ];

  for (const abs of phase2Ts) {
    if (!existsSync(abs)) continue;
    const chk = await validateOutput(abs);
    if (!chk.ok) errors.push(`${abs}: ${chk.reason}`);
  }

  if (errors.length) {
    console.error("\n❌ Generated structure validation failed:\n", errors.join("\n"));
    process.exit(1);
  }
  console.log("✅ TypeScript literal files parse cleanly (esbuild)");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
