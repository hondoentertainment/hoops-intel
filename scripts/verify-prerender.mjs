#!/usr/bin/env node
// Confirms prerendered HTML has a distinct title and canonical, and that an
// unknown path is a real 404 (static file, else SPA shell, else 404.html).

import { createServer } from "node:http";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { pulseCardThinShellLocs } from "./validate-generated-structure.mjs";
import { substantivePulsePlayerSlugs } from "./generate-sitemap.mjs";
import { PULSE_ONLY_PLAYER_SLUGS } from "./lib/player-substantive.mjs";
import { THIN_PLAYER_SHELLS } from "./lib/thin-player-shells.mjs";
import { extractLiveEdition } from "./generate-rss.mjs";
import { labelShowsYearAfterEdition } from "../shared/weekLabel.ts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "dist");

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === "server") continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (name === "index.html") out.push(full);
  }
  return out;
}

function attr(html, re) {
  return html.match(re)?.[1] ?? "";
}

function liveStandingsRecord(html, team) {
  const raw = html.match(/<script type="application\/json" id="hi-ssr-live">([\s\S]*?)<\/script>/)?.[1];
  if (!raw) return "";
  try {
    const data = JSON.parse(raw);
    const rows = [...(data?.standings?.west ?? []), ...(data?.standings?.east ?? [])];
    const row = rows.find((entry) => entry?.team === team);
    if (!row || !Number.isFinite(row.wins) || !Number.isFinite(row.losses)) return "";
    return `${row.wins}-${row.losses}`;
  } catch {
    return "";
  }
}

function decodeHtml(text) {
  return String(text ?? "")
    .replace(/<[^>]+>/g, "")
    .replace(/&#x27;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"');
}

function weeklyNarrativeSource(source) {
  return source.match(/weeklyNarrative:\s*"((?:\\.|[^"\\])*)"/)?.[1] ?? "";
}

function hasRecordToken(text, token) {
  if (!token) return false;
  const escaped = token.replace("-", "\\-");
  return new RegExp(`(?<![\\d-])${escaped}(?![\\d-])`).test(String(text ?? ""));
}

function weeklyRecordOwners(communityFile, lineupFile) {
  const owners = new Map();
  const add = (team, record) => {
    if (!/^\d{1,2}-\d{1,2}$/.test(record)) return;
    const set = owners.get(record) ?? new Set();
    set.add(team);
    owners.set(record, set);
  };
  for (const match of communityFile.matchAll(/team: "([A-Z]{2,3})",\s*teamFull: "[^"]+",\s*record: "([^"]+)"/g)) {
    add(match[1], match[2]);
  }
  for (const match of lineupFile.matchAll(/team: "([A-Z]{2,3})",\s*teamRecord: "([^"]+)"/g)) {
    add(match[1], match[2]);
  }
  return owners;
}

function uniqueTeamRecords(owners, team) {
  return [...owners.entries()]
    .filter(([, teams]) => teams.size === 1 && teams.has(team))
    .map(([record]) => record);
}

function spaPatterns() {
  const vercel = JSON.parse(readFileSync(join(ROOT, "vercel.json"), "utf8"));
  return (vercel.rewrites ?? [])
    .filter((rule) => rule.destination === "/spa.html")
    .map((rule) => new RegExp(`^${rule.source.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/:([A-Za-z0-9_]+)/g, "[^/]+")}$`));
}

function staticFile(pathname) {
  const clean = pathname.split("?")[0] || "/";
  if (clean.includes("..")) return null;
  if (clean === "/") return existsSync(join(DIST, "index.html")) ? "index.html" : null;
  const rel = clean.replace(/^\//, "");
  const direct = join(DIST, rel);
  if (existsSync(direct) && statSync(direct).isFile()) return rel;
  const index = join(DIST, rel, "index.html");
  if (existsSync(index)) return join(rel, "index.html");
  return null;
}

function startServer(patterns) {
  const server = createServer((req, res) => {
    const pathname = (req.url || "/").split("?")[0] || "/";
    const file = staticFile(pathname);
    if (file) {
      const body = readFileSync(join(DIST, file));
      const type = file.endsWith(".html") ? "text/html; charset=utf-8" : "text/plain; charset=utf-8";
      res.writeHead(200, { "content-type": type });
      res.end(body);
      return;
    }
    if (patterns.some((pattern) => pattern.test(pathname))) {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      res.end(readFileSync(join(DIST, "spa.html")));
      return;
    }
    res.writeHead(404, { "content-type": "text/html; charset=utf-8" });
    res.end(readFileSync(join(DIST, "404.html")));
  });
  return new Promise((resolveListen) => {
    server.listen(0, "127.0.0.1", () => resolveListen(server));
  });
}

function fail(message) {
  console.error(`[prerender-check] ${message}`);
  process.exitCode = 1;
}

const pages = [];
for (const file of walk(DIST)) {
  const html = readFileSync(file, "utf8");
  if (!html.includes('data-prerendered="1"')) continue;
  const route = file === join(DIST, "index.html") ? "/" : `/${file.slice(DIST.length + 1).replace(/\/index\.html$/, "")}`;
  const title = attr(html, /<title>([^<]*)<\/title>/);
  const canonical = attr(html, /<link rel="canonical" href="([^"]+)"/);
  const robots = attr(html, /<meta name="robots" content="([^"]+)"/);
  pages.push({ route, title, canonical, robots, html });
}

if (pages.length < 10) fail(`expected prerendered pages, found ${pages.length}`);

const titles = new Map();
const indexableCanonicals = new Map();
for (const page of pages) {
  if (!page.title) fail(`${page.route} missing <title>`);
  if (!page.canonical) fail(`${page.route} missing canonical`);
  if (titles.has(page.title)) fail(`duplicate title "${page.title}" on ${titles.get(page.title)} and ${page.route}`);
  else titles.set(page.title, page.route);
  const indexable = !/noindex/i.test(page.robots);
  if (indexable) {
    if (indexableCanonicals.has(page.canonical)) {
      fail(`duplicate canonical ${page.canonical} on ${indexableCanonicals.get(page.canonical)} and ${page.route}`);
    } else indexableCanonicals.set(page.canonical, page.route);
  }
  if (page.route !== "/" && page.title === pages.find((row) => row.route === "/")?.title) {
    fail(`${page.route} reused the homepage title`);
  }
}

const playersPage = pages.find((row) => row.route === "/players");
if (!playersPage) fail("/players was not prerendered");
else if (!playersPage.html.includes("A.J. Green") || !playersPage.html.includes(">Active<")) {
  fail("/players must prerender the Active directory tab");
} else if (!playersPage.html.includes("https://hoopsintel.net/api/og?type=players")) {
  fail("/players must prerender the dynamic players OG card");
} else if (playersPage.html.includes("loading live availability")) {
  fail("/players prerender still says loading live availability");
} else if (
  !/\d+ healthy · \d+ listed/.test(playersPage.html) &&
  !playersPage.html.includes("live availability unavailable")
) {
  fail("/players prerender must include a live availability summary or a clean fallback");
}
if (pages.some((row) => row.route.startsWith("/players/"))) {
  fail("directory rows must not be separate prerender paths");
}

const sitemap = readFileSync(join(ROOT, "public/sitemap.xml"), "utf8");
const sitemapPlayerUrls = sitemap.match(/<loc>https:\/\/hoopsintel\.net\/player\/[^<]+<\/loc>/g) ?? [];
if (sitemapPlayerUrls.length > 400) {
  fail(`sitemap lists ${sitemapPlayerUrls.length} player URLs; directory rows stay off it`);
}
for (const tag of sitemapPlayerUrls) {
  const loc = tag.replace(/<\/?loc>/g, "").replace("https://hoopsintel.net", "");
  if (!pages.some((entry) => entry.route === loc)) fail(`${loc} is on the sitemap but was not prerendered`);
}
const pulseFile = readFileSync(join(ROOT, "client/src/lib/pulseData.ts"), "utf8");
const liftedThin = new Set(pulseCardThinShellLocs(pulseFile));
const starSlugs = ["luka-doncic", "anthony-edwards", "anthony-davis", "bam-adebayo", "amen-thompson"];
for (const slug of starSlugs) {
  const page = pages.find((entry) => entry.route === `/player/${slug}`);
  if (!page) {
    fail(`/player/${slug} was not prerendered`);
    continue;
  }
  if (page.canonical !== `https://hoopsintel.net/player/${slug}`) {
    fail(`/player/${slug} canonical is ${page.canonical}`);
  }
  if (/noindex/i.test(page.robots)) fail(`/player/${slug} must be indexable`);
  if (!page.html.includes('"@type":"Person"') && !page.html.includes('"@type": "Person"')) {
    fail(`/player/${slug} missing Person JSON-LD`);
  }
  if (!sitemap.includes(`https://hoopsintel.net/player/${slug}</loc>`)) {
    fail(`/player/${slug} missing from sitemap`);
  }
}

const substantivePulse = substantivePulsePlayerSlugs(pulseFile);
for (const slug of PULSE_ONLY_PLAYER_SLUGS) {
  const page = pages.find((entry) => entry.route === `/player/${slug}`);
  if (!page) {
    fail(`/player/${slug} was not prerendered`);
    continue;
  }
  const lifted = substantivePulse.has(slug);
  const onSitemap = sitemap.includes(`https://hoopsintel.net/player/${slug}</loc>`);
  if (lifted) {
    if (/noindex/i.test(page.robots)) fail(`/player/${slug} has a Pulse card and must be indexable`);
    if (!onSitemap) fail(`/player/${slug} has a Pulse card and must be on the sitemap`);
  } else {
    if (!/noindex/i.test(page.robots)) fail(`/player/${slug} must stay noindex`);
    if (onSitemap) fail(`/player/${slug} is on the sitemap`);
  }
}

for (const row of THIN_PLAYER_SHELLS) {
  const page = pages.find((entry) => entry.route === row.loc);
  if (!page) {
    fail(`${row.loc} was not prerendered`);
    continue;
  }
  const onSitemap = sitemap.includes(`https://hoopsintel.net${row.loc}</loc>`);
  if (liftedThin.has(row.loc)) {
    if (/noindex/i.test(page.robots)) fail(`${row.loc} has a Pulse card and must be indexable`);
    if (!onSitemap) fail(`${row.loc} has a Pulse card and must be on the sitemap`);
  } else if (!/noindex/i.test(page.robots)) fail(`${row.loc} must stay noindex`);
  else if (onSitemap) fail(`${row.loc} is on the sitemap`);
}

for (const page of pages.filter((row) => row.route.startsWith("/game/"))) {
  if (!page.html.includes('"@type":"SportsEvent"') && !page.html.includes('"@type": "SportsEvent"')) {
    fail(`${page.route} missing SportsEvent JSON-LD`);
  }
  const start = page.html.match(/"startDate":"([^"]+)"/)?.[1] || page.html.match(/"startDate": "([^"]+)"/)?.[1];
  if (!start || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}$/.test(start)) {
    fail(`${page.route} startDate is not an ISO offset datetime (${start ?? "missing"})`);
  }
}

if (!existsSync(join(DIST, "build-sha.txt"))) fail("missing dist/build-sha.txt");
if (!existsSync(join(DIST, "spa.html"))) fail("missing dist/spa.html");
if (readFileSync(join(DIST, "spa.html"), "utf8").includes('data-prerendered="1"')) {
  fail("spa.html must stay an empty shell for routes that were not prerendered");
}

const patterns = spaPatterns();
if (!patterns.length) fail("vercel.json has no /spa.html fallback rewrites");
const server = await startServer(patterns);
const { port } = server.address();
try {
  const nope = await fetch(`http://127.0.0.1:${port}/nope`);
  const nopeBody = await nope.text();
  if (nope.status !== 404) fail(`/nope returned ${nope.status}, expected 404`);
  if (!/not found/i.test(nopeBody)) fail("/nope body is not the desk 404");
  const unknownTeam = await fetch(`http://127.0.0.1:${port}/team/xyz`);
  const unknownTeamBody = await unknownTeam.text();
  if (unknownTeam.status !== 404) fail(`/team/xyz returned ${unknownTeam.status}, expected 404`);
  if (!/not found/i.test(unknownTeamBody)) fail("/team/xyz body is not the desk 404");
  const wolves = await fetch(`http://127.0.0.1:${port}/team/min`);
  const wolvesHtml = await wolves.text();
  if (wolves.status !== 200) fail(`/team/min returned ${wolves.status}`);
  if (!wolvesHtml.includes('data-hi-team-rss="1"')) fail("/team/min prerender is missing the team RSS ownership marker");
  if (!wolvesHtml.includes("https://hoopsintel.net/team/min/feed.xml")) fail("/team/min prerender is missing the team RSS alternate");
  if (wolvesHtml.includes("Checking standings and the remaining slate.")) {
    fail("/team/min prerender still says Checking standings and the remaining slate.");
  }
  if (wolvesHtml.includes("Checking the ESPN schedule for the season arc.")) {
    fail("/team/min prerender still says Checking the ESPN schedule for the season arc.");
  }
  const injuries = await fetch(`http://127.0.0.1:${port}/injuries`);
  const injuriesHtml = await injuries.text();
  if (injuries.status !== 200) fail(`/injuries returned ${injuries.status}`);
  if (injuriesHtml.includes("Checking live ESPN availability")) {
    fail("/injuries prerender still says Checking live ESPN availability");
  }
  if (!injuriesHtml.includes("Live ESPN · ") && !injuriesHtml.includes('data-testid="injuries-morning-wire-note"')) {
    fail("/injuries prerender must include the live ESPN list or the morning-wire fallback");
  }
  const standings = await fetch(`http://127.0.0.1:${port}/standings`);
  const standingsHtml = await standings.text();
  if (standings.status !== 200) fail(`/standings returned ${standings.status}`);
  if (!standingsHtml.includes("NBA Standings | Hoops Intel")) fail("/standings title was not prerendered");
  if (standingsHtml.includes("Loading the league table from ESPN.")) {
    fail("/standings prerender still says Loading the league table from ESPN.");
  }
  const standingsHasTeamLinks = /href="\/team\/[a-z]{2,3}"/i.test(standingsHtml);
  const standingsFallback = standingsHtml.includes("Live standings are unavailable");
  if (!standingsHasTeamLinks && !standingsFallback) {
    fail("/standings prerender must include team links or a clean unavailable fallback");
  }
  const pulseFileForRecords = readFileSync(join(ROOT, "client/src/lib/pulseData.ts"), "utf8");
  const weeklyPulseFile = readFileSync(join(ROOT, "client/src/lib/communityPulseData.ts"), "utf8");
  const weeklyLineupFile = readFileSync(join(ROOT, "client/src/lib/lineupData.ts"), "utf8");
  const sasWins = pulseFileForRecords.match(/team: "SAS",wins:(\d+),losses:(\d+)/);
  const editionSasRecord = sasWins ? `${sasWins[1]}-${sasWins[2]}` : "";
  const uniqueSasRecords = uniqueTeamRecords(weeklyRecordOwners(weeklyPulseFile, weeklyLineupFile), "SAS");
  for (const path of ["/community-pulse", "/trade-value", "/lineups"]) {
    const weekly = await fetch(`http://127.0.0.1:${port}${path}`);
    const weeklyHtml = await weekly.text();
    if (weekly.status !== 200) fail(`${path} returned ${weekly.status}`);
    if (!weeklyHtml.includes("Weekly snapshot · Generated Dec 21") && !/Weekly snapshot · Generated [A-Z][a-z]{2} \d{1,2}/.test(weeklyHtml)) {
      fail(`${path} prerender is missing the weekly snapshot badge`);
    }
    if (!/Next update: [A-Z][a-z]{2} \d{1,2}/.test(weeklyHtml)) {
      fail(`${path} prerender is missing the next weekly update date`);
    }
    if (path === "/trade-value" || path === "/community-pulse") {
      const editionDate = pulseFileForRecords.match(/date:"([^"]+)"/)?.[1] ?? "";
      const headerBits = [
        weeklyHtml.match(/Updated [^<]+/)?.[0] ?? "",
        weeklyHtml.match(/Week of [^<·]+/)?.[0] ?? "",
        decodeHtml(weeklyHtml),
      ];
      if (!editionDate) fail(`${path} prerender check could not read the edition date`);
      for (const bit of headerBits) {
        if (bit && labelShowsYearAfterEdition(bit, editionDate)) {
          fail(`${path} prerender shows a year later than the edition date ${editionDate}`);
        }
      }
      if (/December 28, 2027/.test(weeklyHtml) || /December 28–3, 2027/.test(weeklyHtml)) {
        fail(`${path} prerender still shows the year-rollover snapshot header`);
      }
    }
    if (path === "/community-pulse") {
      const liveSasRecord = liveStandingsRecord(weeklyHtml, "SAS");
      const expectedSas = liveSasRecord || editionSasRecord;
      const narrativeHtml = weeklyHtml.match(/data-testid="weekly-narrative"[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? "";
      const narrativeText = decodeHtml(narrativeHtml);
      if (!narrativeText) fail("/community-pulse prerender is missing the weekly narrative");
      if (expectedSas && !weeklyHtml.includes(`Live SAS ${expectedSas}`) && !weeklyHtml.includes(`Live <!-- -->SAS ${expectedSas}`)) {
        fail(`/community-pulse prerender is missing the current SAS record ${expectedSas}`);
      }
      const frozenNarrative = weeklyNarrativeSource(weeklyPulseFile);
      for (const stale of uniqueSasRecords) {
        if (!expectedSas || stale === expectedSas) continue;
        if (!hasRecordToken(frozenNarrative, stale)) continue;
        if (!hasRecordToken(narrativeText, expectedSas)) {
          fail(`/community-pulse narrative is missing the current SAS record ${expectedSas}`);
        }
        if (hasRecordToken(narrativeText, stale)) {
          fail(`/community-pulse narrative still cites the stale weekly SAS record ${stale}`);
        }
      }
    }
  }
  const playoffs = await fetch(`http://127.0.0.1:${port}/playoffs`);
  const playoffsHtml = await playoffs.text();
  if (playoffs.status !== 200) fail(`/playoffs returned ${playoffs.status}`);
  if (playoffsHtml.includes("Loading conference standings")) {
    fail("/playoffs prerender still says Loading conference standings");
  }
  if (playoffsHtml.includes('data-testid="playoff-holding"')) {
    if (!playoffsHtml.includes("If the Playoffs Started Today")) {
      fail("/playoffs prerender is missing the projected preview title");
    }
    if (!/href="\/team\/[a-z]{2,3}"/i.test(playoffsHtml)) {
      fail("/playoffs prerender must include team links for projected seeds");
    }
    if (!playoffsHtml.includes("7 vs 8") || !playoffsHtml.includes("9 vs 10")) {
      fail("/playoffs prerender must include Play-In matchups");
    }
  } else if (!playoffsHtml.includes("LIVE BOARD")) {
    fail("/playoffs prerender must show the projected preview or the live board");
  }
  const home = await fetch(`http://127.0.0.1:${port}/`);
  const homeHtml = await home.text();
  if (homeHtml.includes("<title>NBA Standings | Hoops Intel</title>")) fail("home reused the standings title");
  const published = homeHtml.match(/"datePublished":"([^"]+)"/)?.[1] || homeHtml.match(/"datePublished": "([^"]+)"/)?.[1];
  if (!published || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(published)) {
    fail(`homepage NewsArticle datePublished is not ISO 8601 (${published ?? "missing"})`);
  }
  const live = extractLiveEdition(readFileSync(join(ROOT, "client/src/lib/pulseData.ts"), "utf8"));
  const editionPath = `/edition/${live?.date ?? ""}`;
  const edition = await fetch(`http://127.0.0.1:${port}${editionPath}`);
  const editionHtml = await edition.text();
  if (edition.status !== 200) fail(`${editionPath} returned ${edition.status}`);
  if (!editionHtml.includes('data-prerendered="1"')) fail(`${editionPath} was not prerendered`);
  if (!editionHtml.includes(`https://hoopsintel.net${editionPath}`)) fail(`${editionPath} missing self canonical`);
  const editionOg = `https://hoopsintel.net/api/og?type=edition&amp;date=${live?.date ?? ""}`;
  const editionOgRaw = `https://hoopsintel.net/api/og?type=edition&date=${live?.date ?? ""}`;
  if (!editionHtml.includes(editionOg) && !editionHtml.includes(editionOgRaw)) {
    fail(`${editionPath} missing date-specific og:image`);
  }
  if (!editionHtml.includes('property="og:image:type" content="image/png"') && !editionHtml.includes("property=\"og:image:type\" content=\"image/png\"")) {
    fail(`${editionPath} missing og:image:type image/png`);
  }
  if (!editionHtml.includes('content="1200"') || !editionHtml.includes('content="630"')) {
    fail(`${editionPath} missing og:image dimensions`);
  }
  if (!editionHtml.includes('"@type":"NewsArticle"') && !editionHtml.includes('"@type": "NewsArticle"')) {
    fail(`${editionPath} missing NewsArticle JSON-LD`);
  }
  const editionDate = editionHtml.match(/"datePublished":"([^"]+)"/)?.[1] || editionHtml.match(/"datePublished": "([^"]+)"/)?.[1];
  if (!editionDate || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(editionDate)) {
    fail(`${editionPath} datePublished is not ISO 8601 (${editionDate ?? "missing"})`);
  }
  for (const path of ["/power-rankings", "/awards", "/league-leaders"]) {
    const page = pages.find((row) => row.route === path);
    if (!page) fail(`${path} was not prerendered`);
    else if (!page.html.includes('"@type":"ItemList"') && !page.html.includes('"@type": "ItemList"')) {
      fail(`${path} missing ItemList JSON-LD`);
    }
  }
} finally {
  await new Promise((resolveClose) => server.close(resolveClose));
}

if (process.exitCode) {
  console.error("[prerender-check] failed");
  process.exit(process.exitCode);
}
console.log(`[prerender-check] ${pages.length} pages, unique titles, /nope is 404`);
