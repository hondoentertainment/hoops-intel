/**
 * Shared crawl gate for player profiles.
 * Pulse cards stay the rich-desk bar. Linked stars also qualify with an
 * ESPN active-roster team plus an ESPN athlete id (season line / game log).
 * Kawhi Leonard, VJ Edgecombe, and Chris Paul stay Pulse-only.
 */
import { readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");

export const PULSE_ONLY_PLAYER_SLUGS = Object.freeze([
  "chris-paul",
  "kawhi-leonard",
  "vj-edgecombe",
]);

function slugify(name) {
  return String(name ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function normalizeName(name) {
  return String(name ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[.'’]/g, "")
    .replace(/\b(jr|sr|ii|iii|iv)\b/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

let rosterCache = null;
let headshotCache = null;

export function loadEspnRosterIndex() {
  if (rosterCache) return rosterCache;
  const rows = JSON.parse(readFileSync(join(ROOT, "client/src/data/nba-directory/active.json"), "utf8"));
  const bySlug = new Map();
  const byNorm = new Map();
  for (const row of rows) {
    if (!row || row.status === "retired" || typeof row.name !== "string") continue;
    const teams = Array.isArray(row.teams) ? row.teams.filter((team) => typeof team === "string" && team) : [];
    const team = teams[teams.length - 1] ?? "";
    if (!team) continue;
    const entry = { name: row.name, team, slug: slugify(row.name) };
    if (entry.slug) bySlug.set(entry.slug, entry);
    byNorm.set(normalizeName(row.name), entry);
  }
  rosterCache = { bySlug, byNorm };
  return rosterCache;
}

export function loadEspnHeadshotIds() {
  if (headshotCache) return headshotCache;
  const source = readFileSync(join(ROOT, "client/src/lib/playerHeadshotData.ts"), "utf8");
  const ids = new Map();
  for (const match of source.matchAll(/"([^"]+)":\s*(\d+)/g)) {
    ids.set(match[1], Number(match[2]));
  }
  headshotCache = ids;
  return headshotCache;
}

export function espnRosterEntry(name) {
  const index = loadEspnRosterIndex();
  return index.bySlug.get(slugify(name)) ?? index.byNorm.get(normalizeName(name)) ?? null;
}

export function espnAthleteId(name) {
  const ids = loadEspnHeadshotIds();
  const roster = espnRosterEntry(name);
  const keys = [name, roster?.name].filter(Boolean);
  for (const key of keys) {
    const id = ids.get(normalizeName(key));
    if (id) return id;
  }
  return null;
}

export function isPulseOnlyPlayer(name) {
  return PULSE_ONLY_PLAYER_SLUGS.includes(slugify(name));
}

/** ESPN roster + athlete id is enough to load a real season line and game log. */
export function playerHasEspnProfileData(name) {
  return Boolean(espnRosterEntry(name) && espnAthleteId(name));
}

export function playerHasSubstantiveIndexData(name, { substantive = false } = {}) {
  if (substantive) return true;
  if (isPulseOnlyPlayer(name)) return false;
  return playerHasEspnProfileData(name);
}
