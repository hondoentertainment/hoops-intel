#!/usr/bin/env node
// Build the static NBA player directory.
//
// Sources (no API key):
//   Wikidata Query Service, CC0 1.0 — humans in the NBA league (P118 = Q155223)
//   who are basketball players or who have an NBA basketball-team membership.
//   The NBA's Wikidata league includes the BAA continuity the league counts
//   from 1946-47. A separate Basketball Association of America item is merged
//   when Wikidata search returns one.
//   ESPN site API team rosters — the same feed as scripts/fetch-player-headshots.mjs.
//   Active status is "on a current ESPN roster". Career fields stay blank when
//   neither source has them.
//
// Regen: node scripts/fetch-player-directory.mjs
// Cached SPARQL bodies live in scripts/.cache/player-directory/ (gitignored).
// Pass --refresh to ignore that cache.

import { mkdirSync, readFileSync, writeFileSync, existsSync, readdirSync, unlinkSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = join(ROOT, "client", "src", "data", "nba-directory");
const LETTER_DIR = join(OUT_DIR, "letters");
const CACHE_DIR = join(ROOT, "scripts", ".cache", "player-directory");
const IDENTITY = join(ROOT, "client", "src", "lib", "identity.ts");
const ESPN = "https://site.api.espn.com/apis/site/v2/sports/basketball/nba";
const SPARQL = "https://query.wikidata.org/sparql";
const UA = "HoopsIntelDirectory/1.0 (https://hoopsintel.net)";
const REFRESH = process.argv.includes("--refresh");
const ROSTER_SEASON_END = 2027;
const ROSTER_SEASON_START = ROSTER_SEASON_END - 1;

const ABBR_ALIASES = {
  BKN: "BRK",
  BK: "BRK",
  GS: "GSW",
  NO: "NOP",
  NY: "NYK",
  SA: "SAS",
  WSH: "WAS",
  PHO: "PHX",
  CHO: "CHA",
  UTH: "UTA",
  UTAH: "UTA",
};

const POSITION_ABBR = {
  "point guard": "PG",
  "shooting guard": "SG",
  "small forward": "SF",
  "power forward": "PF",
  center: "C",
  guard: "G",
  forward: "F",
  "guard-forward": "G-F",
  "forward-guard": "F-G",
  "forward-center": "F-C",
  "center-forward": "C-F",
};

const HIGH_SCHOOL = /high school|secondary school|preparatory|prep school|grammar school|country day|military school|school district|\bacademy\b|\bprep\b|day school/i;
const COLLEGEISH = /university|college|institute|polytechnic|universidad|universite|université/i;
const SKIP_TEAM = /all-star|all star|\bdraft\b|olympic|national team|rising stars/i;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

function writeJson(path, value) {
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`);
}

async function fetchJson(url, headers = {}) {
  // ESPN 403s a custom User-Agent. Node's default is the one the headshot fetch uses.
  const res = await fetch(url, {
    headers: { Accept: "application/json", ...headers },
    signal: AbortSignal.timeout(40000),
  });
  if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`);
  return res.json();
}

async function sparql(query, cacheKey) {
  const cachePath = join(CACHE_DIR, `${cacheKey}.json`);
  if (!REFRESH && existsSync(cachePath)) return readJson(cachePath);
  let lastError;
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const body = new URLSearchParams({ query });
      const res = await fetch(SPARQL, {
        method: "POST",
        headers: {
          "User-Agent": UA,
          Accept: "application/sparql-results+json",
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body,
        signal: AbortSignal.timeout(120000),
      });
      if (!res.ok) throw new Error(`SPARQL HTTP ${res.status}`);
      const json = await res.json();
      mkdirSync(CACHE_DIR, { recursive: true });
      writeJson(cachePath, json);
      await sleep(250);
      return json;
    } catch (err) {
      lastError = err;
      const wait = 2000 * (attempt + 1);
      console.warn(`  [sparql] ${cacheKey} attempt ${attempt + 1} failed: ${err.message}; waiting ${wait}ms`);
      await sleep(wait);
    }
  }
  throw lastError;
}

function bindings(json) {
  return json?.results?.bindings ?? [];
}

function val(row, key) {
  return row?.[key]?.value || "";
}

function qid(uri) {
  const id = String(uri || "").split("/").pop() || "";
  return /^Q\d+$/.test(id) ? id : "";
}

function canonicalAbbr(raw) {
  const upper = String(raw || "").trim().toUpperCase();
  if (!/^[A-Z]{2,5}$/.test(upper)) return "";
  return ABBR_ALIASES[upper] || upper;
}

function teamNameMap() {
  const src = readFileSync(IDENTITY, "utf8");
  const block = src.slice(src.indexOf("TEAM_NAMES"), src.indexOf("const TEAM_ALIASES"));
  const map = new Map();
  for (const match of block.matchAll(/([A-Z]{2,5}):\s*"([^"]+)"/g)) {
    map.set(match[2].toLowerCase(), match[1]);
  }
  return map;
}

function normalizeName(name) {
  return (name || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[.'’]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function suffixOf(tokens) {
  const last = tokens.at(-1) || "";
  return /^(jr|sr|ii|iii|iv|v)$/.test(last) ? last : "";
}

/** Comparison key: generational suffix split off, and "T. J." collapsed to "tj". */
export function personKeys(name) {
  const tokens = normalizeName(name).split(" ").filter(Boolean);
  const suffix = suffixOf(tokens);
  const body = suffix ? tokens.slice(0, -1) : tokens;
  const core = [];
  let initials = "";
  for (const token of body) {
    if (token.length === 1) {
      initials += token;
      continue;
    }
    if (initials) {
      core.push(initials);
      initials = "";
    }
    core.push(token);
  }
  if (initials) core.push(initials);
  return { suffix, core: core.join(" ") };
}

export function collegesOverlap(left, right) {
  const keys = (value) =>
    String(value || "")
      .split("·")
      .map((part) =>
        normalizeName(part)
          .replace(/\b(university|college|of|the|at|and)\b/g, " ")
          .replace(/\s+/g, " ")
          .trim(),
      )
      .filter((part) => part.length >= 4);
  const a = keys(left);
  const b = keys(right);
  return a.some((x) => b.some((y) => x === y || x.includes(y) || y.includes(x)));
}

function directoryLetter(name) {
  const cleaned = name.replace(/[,]?\s+\b(Jr|Sr|II|III|IV|V)\b\.?/gi, "").trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  const last = parts[parts.length - 1] || cleaned;
  const letter = last.normalize("NFD").replace(/[\u0300-\u036f]/g, "").charAt(0).toUpperCase();
  return /[A-Z]/.test(letter) ? letter : "#";
}

function seasonYear(iso) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || "");
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1930 || year > 2035) return null;
  const yearPrecision = month === 1 && day === 1;
  const seasonStart = yearPrecision ? year : month >= 7 ? year : year - 1;
  if (seasonStart < 1946 || seasonStart > ROSTER_SEASON_END) return null;
  return seasonStart;
}

function positionToken(label) {
  const text = String(label || "").trim();
  if (!text) return "";
  if (/^[A-Z]{1,2}(?:-[A-Z]{1,2})?$/.test(text)) return text;
  return POSITION_ABBR[text.toLowerCase()] || "";
}

function joinUnique(values, max) {
  const unique = [...new Set(values.map((v) => v.trim()).filter(Boolean))];
  unique.sort((a, b) => a.localeCompare(b));
  if (unique.length === 0 || unique.length > max) return "";
  return unique.join("/");
}

function blankToUndef(record) {
  const out = {};
  for (const [key, value] of Object.entries(record)) {
    if (value == null || value === "") continue;
    if (Array.isArray(value) && value.length === 0 && key !== "teams") continue;
    out[key] = value;
  }
  out.teams = record.teams;
  return out;
}

async function findBaaLeague() {
  const url = "https://www.wikidata.org/w/api.php?action=wbsearchentities&search=Basketball%20Association%20of%20America&language=en&type=item&format=json&limit=5";
  try {
    const data = await fetchJson(url);
    const hit = (data.search || []).find((row) => /basketball association of america/i.test(row.label || ""));
    return hit?.id || "";
  } catch (err) {
    console.warn(`  [baa] search failed: ${err.message}`);
    return "";
  }
}

function rowsFromIdQuery(json) {
  const rows = [];
  for (const row of bindings(json)) {
    const id = qid(val(row, "player"));
    const name = val(row, "playerLabel");
    if (!id || !name || /^Q\d+$/.test(name)) continue;
    rows.push({ id, name });
  }
  return rows;
}

async function loadPlayerIds(leagueIds) {
  const values = leagueIds.map((id) => `wd:${id}`).join(" ");
  const byLeague = await sparql(
    `SELECT DISTINCT ?player ?playerLabel WHERE {
      VALUES ?league { ${values} }
      ?player wdt:P31 wd:Q5; wdt:P118 ?league; wdt:P106 wd:Q3665646.
      SERVICE wikibase:label { bd:serviceParam wikibase:language "en,mul". }
    }`,
    "player-ids-en-mul",
  );
  const byTeam = await sparql(
    `SELECT DISTINCT ?player ?playerLabel WHERE {
      ?player wdt:P31 wd:Q5; wdt:P106 wd:Q3665646; wdt:P54 ?team.
      ?team wdt:P31 wd:Q13393265.
      VALUES ?league { ${values} }
      ?team wdt:P118 ?league.
      SERVICE wikibase:label { bd:serviceParam wikibase:language "en,mul". }
    }`,
    "player-ids-by-team-en-mul",
  );
  const byId = new Map();
  for (const row of [...rowsFromIdQuery(byLeague), ...rowsFromIdQuery(byTeam)]) byId.set(row.id, row);
  return [...byId.values()];
}

function absorbDetailRows(json, details) {
  for (const row of bindings(json)) {
    const id = qid(val(row, "player"));
    if (!id) continue;
    const bucket = details.get(id) || {
      heights: [],
      countries: [],
      positions: [],
      colleges: [],
      stints: [],
    };
    const height = Number(val(row, "height"));
    const unit = val(row, "hunit");
    if (Number.isFinite(height) && height > 0) bucket.heights.push({ height, unit });
    const country = val(row, "countryLabel");
    if (country && !/^Q\d+$/.test(country)) bucket.countries.push(country);
    const pos = val(row, "posLabel");
    if (pos && !/^Q\d+$/.test(pos)) bucket.positions.push(pos);
    const college = val(row, "collegeLabel");
    if (college && !/^Q\d+$/.test(college)) bucket.colleges.push(college);
    const team = val(row, "teamLabel");
    if (team && !/^Q\d+$/.test(team)) {
      bucket.stints.push({ team, start: val(row, "start"), end: val(row, "end") });
    }
    details.set(id, bucket);
  }
}

function seedDetailsFromCache() {
  const details = new Map();
  if (!existsSync(CACHE_DIR)) return details;
  for (const file of readdirSync(CACHE_DIR)) {
    if (!file.startsWith("details-") || !file.endsWith(".json")) continue;
    absorbDetailRows(readJson(join(CACHE_DIR, file)), details);
  }
  return details;
}

async function loadDetails(ids) {
  const details = REFRESH ? new Map() : seedDetailsFromCache();
  const missing = ids.filter((id) => !details.has(id));
  console.log(`  detail cache hit ${ids.length - missing.length}, fetch ${missing.length}`);
  const chunkSize = 40;
  for (let i = 0; i < missing.length; i += chunkSize) {
    const chunk = missing.slice(i, i + chunkSize);
    const values = chunk.map((id) => `wd:${id}`).join(" ");
    const key = `details-v2-${chunk[0]}-${chunk.length}`;
    process.stdout.write(`\r  details ${Math.min(i + chunkSize, missing.length)}/${missing.length}`);
    const json = await sparql(
      `SELECT ?player ?height ?hunit ?countryLabel ?posLabel ?collegeLabel ?teamLabel ?start ?end WHERE {
        VALUES ?player { ${values} }
        OPTIONAL {
          ?player p:P2048 ?hstmt.
          ?hstmt psv:P2048 ?hval.
          ?hval wikibase:quantityAmount ?height.
          ?hval wikibase:quantityUnit ?hunit.
        }
        OPTIONAL { ?player wdt:P27 ?country. }
        OPTIONAL { ?player wdt:P413 ?pos. }
        OPTIONAL {
          ?player wdt:P69 ?college.
          ?college rdfs:label ?collegeLabel.
          FILTER(LANG(?collegeLabel) = "en")
        }
        OPTIONAL {
          ?player p:P54 ?stmt.
          ?stmt ps:P54 ?team.
          ?team wdt:P31 wd:Q13393265; wdt:P118 wd:Q155223.
          ?team rdfs:label ?teamLabel.
          FILTER(LANG(?teamLabel) = "en")
          OPTIONAL { ?stmt pq:P580 ?start. }
          OPTIONAL { ?stmt pq:P582 ?end. }
        }
        SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
      }`,
      key,
    );
    absorbDetailRows(json, details);
  }
  if (missing.length) process.stdout.write("\n");
  return details;
}

function heightLabel(heights) {
  const cm = [];
  for (const row of heights) {
    if (
      (row.unit.endsWith("/Q11573") || row.unit.endsWith("/Q174728")) &&
      Number.isInteger(row.height) &&
      row.height >= 150 &&
      row.height <= 250
    ) {
      cm.push(row.height);
    } else if (row.unit.endsWith("/Q11582") && row.height >= 1.5 && row.height <= 2.5) {
      const converted = row.height * 100;
      if (Number.isInteger(converted)) cm.push(converted);
    }
  }
  const unique = [...new Set(cm)];
  if (unique.length !== 1) return "";
  return `${unique[0]} cm`;
}

function collegeLabel(colleges) {
  const kept = [...new Set(colleges.map((name) => name.trim()).filter((name) => name && !HIGH_SCHOOL.test(name)))];
  const higher = kept.filter((name) => COLLEGEISH.test(name));
  const chosen = higher.length ? higher : kept;
  chosen.sort((a, b) => a.localeCompare(b));
  if (chosen.length === 0 || chosen.length > 3) return "";
  return chosen.join(" · ");
}

function countryLabel(countries) {
  const kept = [...new Set(countries.map((name) => name.trim()).filter((name) => name && !/^Q\d+$/.test(name)))];
  kept.sort((a, b) => a.localeCompare(b));
  if (kept.length === 0 || kept.length > 3) return "";
  return kept.join(" · ");
}

function teamsFromStints(stints, namesToAbbr) {
  const ranked = [];
  for (const stint of stints) {
    if (SKIP_TEAM.test(stint.team)) continue;
    const abbr = namesToAbbr.get(stint.team.toLowerCase()) || "";
    const start = seasonYear(stint.start);
    const end = seasonYear(stint.end);
    if (abbr) ranked.push({ abbr, start: start ?? 9999 });
    stint._start = start;
    stint._end = end;
  }
  ranked.sort((a, b) => a.start - b.start || a.abbr.localeCompare(b.abbr));
  const teams = [];
  for (const row of ranked) {
    if (!teams.includes(row.abbr)) teams.push(row.abbr);
  }
  const starts = stints.map((stint) => stint._start).filter((year) => year != null);
  const ends = stints.map((stint) => stint._end).filter((year) => year != null);
  return {
    teams,
    fromYear: starts.length ? Math.min(...starts) : null,
    toYear: ends.length ? Math.max(...ends) : null,
  };
}

async function loadEspn() {
  const teamsDoc = await fetchJson(`${ESPN}/teams`);
  const teams = teamsDoc?.sports?.[0]?.leagues?.[0]?.teams ?? [];
  const namesToAbbr = teamNameMap();
  const roster = [];
  let ok = 0;
  for (const entry of teams) {
    const team = entry?.team;
    if (!team?.id) continue;
    const abbr = canonicalAbbr(team.abbreviation);
    const labels = [team.displayName, team.shortDisplayName, team.name, `${team.location || ""} ${team.name || ""}`.trim()];
    for (const label of labels) {
      if (label && abbr) namesToAbbr.set(label.toLowerCase(), abbr);
    }
    try {
      const doc = await fetchJson(`${ESPN}/teams/${team.id}/roster`);
      const groups = Array.isArray(doc?.athletes) ? doc.athletes : [];
      let count = 0;
      for (const group of groups) {
        const items = Array.isArray(group?.items) ? group.items : group?.displayName ? [group] : [];
        for (const athlete of items) {
          const name = athlete?.displayName || athlete?.fullName;
          const id = Number(athlete?.id);
          if (!name || !Number.isFinite(id)) continue;
          const pos = athlete?.position?.abbreviation || athlete?.position?.displayName || "";
          const college = typeof athlete?.college === "string" ? athlete.college : athlete?.college?.name || "";
          const country = athlete?.birthPlace?.country || "";
          const height = athlete?.displayHeight || "";
          roster.push({
            espnId: id,
            name,
            team: abbr,
            pos: positionToken(pos),
            college: college && !HIGH_SCHOOL.test(college) ? college : "",
            country: typeof country === "string" ? country : "",
            height: typeof height === "string" ? height : "",
          });
          count += 1;
        }
      }
      ok += 1;
      console.log(`  roster ${abbr || team.id}: ${count}`);
    } catch (err) {
      console.warn(`  roster ${team.id} failed: ${err.message}`);
    }
  }
  if (ok < 30) throw new Error(`ESPN rosters incomplete (${ok}/30). Refusing to mark the rest retired.`);
  return { namesToAbbr, roster, teamsOk: ok };
}

export function namesAlign(espnName, wdName) {
  const left = personKeys(espnName);
  const right = personKeys(wdName);
  if (!left.core || !right.core) return false;
  if (left.core === right.core) return true;
  if (left.suffix !== right.suffix) return false;
  const a = left.core.split(" ");
  const b = right.core.split(" ");
  if (a.at(-1) !== b.at(-1)) return false;
  const leftSet = new Set(a);
  const rightSet = new Set(b);
  const subset = [...leftSet].every((token) => rightSet.has(token)) || [...rightSet].every((token) => leftSet.has(token));
  if (subset && leftSet.size !== rightSet.size) return true;
  if (a[0] && b[0] && a[0].length >= 3 && b[0].length >= 3 && a[0] !== b[0] && (a[0].startsWith(b[0]) || b[0].startsWith(a[0]))) {
    return Math.abs(a[0].length - b[0].length) >= 3 && a.slice(1).join(" ") === b.slice(1).join(" ");
  }
  return false;
}

function buildRecords(players, details, espn) {
  const espnByName = new Map();
  for (const athlete of espn.roster) {
    const key = normalizeName(athlete.name);
    const list = espnByName.get(key) || [];
    list.push(athlete);
    espnByName.set(key, list);
  }
  const matchByPlayer = new Map();
  const usedEspn = new Set();
  const corroborated = (player, athlete) => {
    const detail = details.get(player.id);
    const career = teamsFromStints(detail?.stints || [], espn.namesToAbbr);
    if (athlete.team && career.teams.includes(athlete.team)) return true;
    return collegesOverlap((detail?.colleges || []).join(" · "), athlete.college || "");
  };
  const resolveHits = (hits, athlete) => {
    if (hits.length === 0) return [];
    if (hits.length === 1) {
      const sameSuffix = personKeys(athlete.name).suffix === personKeys(hits[0].name).suffix;
      return sameSuffix || corroborated(hits[0], athlete) ? hits : [];
    }
    if (athlete.team) {
      const onTeam = hits.filter((player) => corroborated(player, athlete) && teamsFromStints(details.get(player.id)?.stints || [], espn.namesToAbbr).teams.includes(athlete.team));
      if (onTeam.length === 1) return onTeam;
    }
    const sameSuffix = hits.filter((player) => personKeys(athlete.name).suffix === personKeys(player.name).suffix);
    if (sameSuffix.length === 1) return sameSuffix;
    const backed = hits.filter((player) => corroborated(player, athlete));
    return backed.length === 1 ? backed : [];
  };
  for (const athlete of espn.roster) {
    if ((espnByName.get(normalizeName(athlete.name)) || []).length !== 1) continue;
    const hits = resolveHits(players.filter((player) => namesAlign(athlete.name, player.name)), athlete);
    if (hits.length !== 1) continue;
    const hit = hits[0];
    if (matchByPlayer.has(hit.id)) continue;
    matchByPlayer.set(hit.id, athlete);
    usedEspn.add(athlete.espnId);
  }
  const records = [];
  for (const player of players) {
    const detail = details.get(player.id) || { heights: [], countries: [], positions: [], colleges: [], stints: [] };
    const career = teamsFromStints(detail.stints, espn.namesToAbbr);
    const athlete = matchByPlayer.get(player.id) || null;
    if (athlete) usedEspn.add(athlete.espnId);
    const active = Boolean(athlete);
    let toYear = career.toYear;
    if (active && career.fromYear != null && (toYear == null || toYear < ROSTER_SEASON_START)) {
      toYear = ROSTER_SEASON_START;
    }
    const teams = [...career.teams];
    if (athlete?.team && !teams.includes(athlete.team)) teams.push(athlete.team);
    const pos = athlete?.pos || joinUnique(detail.positions.map(positionToken), 3);
    records.push(
      blankToUndef({
        id: player.id,
        name: player.name,
        status: active ? "active" : "retired",
        fromYear: career.fromYear ?? undefined,
        toYear: toYear ?? undefined,
        pos,
        teams,
        college: athlete?.college || collegeLabel(detail.colleges),
        country: athlete?.country || countryLabel(detail.countries),
        height: athlete?.height || heightLabel(detail.heights),
      }),
    );
  }
  const unmatched = espn.roster.filter((athlete) => !usedEspn.has(athlete.espnId));
  const ambiguous = [...espnByName.values()].filter((list) => list.length > 1).length;
  const exactNames = new Set(players.map((player) => normalizeName(player.name)));
  const skipped = [];
  for (const athlete of unmatched) {
    const key = normalizeName(athlete.name);
    if (exactNames.has(key)) {
      skipped.push(athlete.name);
      continue;
    }
    records.push(
      blankToUndef({
        id: `espn:${athlete.espnId}`,
        name: athlete.name,
        status: "active",
        pos: athlete.pos,
        teams: athlete.team ? [athlete.team] : [],
        college: athlete.college,
        country: athlete.country,
        height: athlete.height,
      }),
    );
  }
  records.sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
  return {
    records,
    espnMatched: usedEspn.size,
    espnAmbiguousNames: ambiguous,
    espnOnly: records.filter((row) => row.id.startsWith("espn:")).length,
    espnSkipped: skipped,
  };
}

function itemList(active) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `Active NBA players, ${ROSTER_SEASON_START}-${String(ROSTER_SEASON_END).slice(2)}`,
    numberOfItems: active.length,
    itemListElement: active.map((player, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: player.name,
    })),
  };
}

async function main() {
  mkdirSync(CACHE_DIR, { recursive: true });
  console.log("ESPN rosters");
  const espn = await loadEspn();
  console.log(`ESPN athletes ${espn.roster.length} from ${espn.teamsOk} teams`);
  const baa = (await findBaaLeague()) || "Q810343";
  const leagues = ["Q155223", baa].filter((id, index, all) => id && all.indexOf(id) === index);
  console.log(`Wikidata leagues ${leagues.join(", ")}`);
  const players = await loadPlayerIds(leagues);
  console.log(`Wikidata players ${players.length}`);
  if (players.length < 4000) throw new Error(`Wikidata player count ${players.length} is too low to publish.`);
  const details = await loadDetails(players.map((player) => player.id));
  const built = buildRecords(players, details, espn);
  const active = built.records.filter((row) => row.status === "active");
  if (active.length < 450 || active.length > 650) {
    throw new Error(`Active count ${active.length} is outside the ESPN roster band.`);
  }
  if (existsSync(LETTER_DIR)) {
    for (const file of readdirSync(LETTER_DIR)) {
      if (file.endsWith(".json")) unlinkSync(join(LETTER_DIR, file));
    }
  }
  const letters = new Map();
  for (const row of built.records) {
    const letter = directoryLetter(row.name);
    const file = letter === "#" ? "other" : letter.toLowerCase();
    const list = letters.get(file) || [];
    list.push(row);
    letters.set(file, list);
  }
  mkdirSync(LETTER_DIR, { recursive: true });
  for (const [file, rows] of letters) writeJson(join(LETTER_DIR, `${file}.json`), rows);
  writeJson(join(OUT_DIR, "active.json"), active);
  writeJson(join(OUT_DIR, "active-itemlist.json"), itemList(active));
  const meta = {
    generatedAt: new Date().toISOString(),
    season: `${ROSTER_SEASON_START}-${String(ROSTER_SEASON_END).slice(2)}`,
    activeCount: active.length,
    allTimeCount: built.records.length,
    espnRosterCount: espn.roster.length,
    espnMatched: built.espnMatched,
    espnOnly: built.espnOnly,
    espnAmbiguousNames: built.espnAmbiguousNames,
    wikidataPlayers: players.length,
    baaLeague: baa || null,
    sources: [
      {
        name: "Wikidata Query Service",
        url: "https://query.wikidata.org/",
        license: "CC0 1.0",
        what: "Humans (Q5) whose league (P118) is the NBA (Q155223) and whose occupation is basketball player (Q3665646). Names, NBA team memberships, person-level position (P413), height (P2048), educated-at (P69, high-school labels dropped), and citizenship (P27).",
      },
      {
        name: "ESPN NBA site API",
        url: "https://site.api.espn.com/apis/site/v2/sports/basketball/nba/teams",
        license: "Public roster feed already used by scripts/fetch-player-headshots.mjs. Not a redistributed ESPN database license.",
        what: `Current team rosters (${ROSTER_SEASON_START}-${String(ROSTER_SEASON_END).slice(2)}). A player is active only when this feed lists them. ESPN fills current team abbreviation, position, height, college, and birth country when it sends them.`,
      },
    ],
    regen: "node scripts/fetch-player-directory.mjs",
  };
  writeJson(join(OUT_DIR, "meta.json"), meta);
  console.log(JSON.stringify({ active: active.length, allTime: built.records.length, espn: espn.roster.length, matched: built.espnMatched, espnOnly: built.espnOnly, skipped: built.espnSkipped }, null, 2));
}

const invokedDirectly = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (invokedDirectly) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
