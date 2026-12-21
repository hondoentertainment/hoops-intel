import activePlayers from "../data/nba-directory/active.json";
import { canonicalizeTeamCode, playerSlug } from "./identity";
import { playerHeadshotIds } from "./playerHeadshotData";
import { normalizePlayerMatchText, playerMatchKey, playerMatchKeys, playerSuffixCompatible } from "./playerNameMatch";

interface DirectoryRow {
  name?: string;
  teams?: string[];
  status?: string;
}

function normalizeDirectoryText(value: string): string {
  return (value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[.'’]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

/** Same key as PlayerAvatar / fetch-player-headshots — kept local so API typecheck stays JSX-free. */
function normalizePlayerName(name: string): string {
  return (name || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[.'’]/g, "")
    .replace(/\b(jr|sr|ii|iii|iv)\b/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function espnIdForName(name: string): number | null {
  const keys = [
    normalizePlayerName(name),
    normalizeDirectoryText(name),
    normalizePlayerMatchText(name),
    ...playerMatchKeys(name),
  ];
  for (const key of keys) {
    const id = playerHeadshotIds[key];
    if (id != null) return id;
  }
  return null;
}

export interface EspnRosterProfile {
  name: string;
  team: string;
  slug: string;
  espnId: number | null;
}

const PULSE_ONLY_SLUGS = new Set(["chris-paul", "kawhi-leonard", "vj-edgecombe"]);

const rosterBySlug = new Map<string, EspnRosterProfile>();
const rosterByNorm = new Map<string, EspnRosterProfile>();
const rosterByMatch = new Map<string, EspnRosterProfile>();
const rosterMatchCollisions = new Set<string>();

for (const row of activePlayers as DirectoryRow[]) {
  if (row.status === "retired" || typeof row.name !== "string") continue;
  const teams = Array.isArray(row.teams) ? row.teams : [];
  const team = canonicalizeTeamCode(teams[teams.length - 1] ?? "");
  if (!team) continue;
  const slug = playerSlug(row.name);
  if (!slug) continue;
  const profile: EspnRosterProfile = {
    name: row.name,
    team,
    slug,
    espnId: espnIdForName(row.name),
  };
  rosterBySlug.set(slug, profile);
  rosterByNorm.set(normalizeDirectoryText(row.name), profile);
  for (const key of playerMatchKeys(row.name)) {
    const existing = rosterByMatch.get(key);
    if (existing && existing.slug !== profile.slug) {
      rosterMatchCollisions.add(key);
      continue;
    }
    rosterByMatch.set(key, profile);
  }
}

for (const key of rosterMatchCollisions) rosterByMatch.delete(key);

function suffixSafeProfile(query: string, profile: EspnRosterProfile | null | undefined): EspnRosterProfile | null {
  if (!profile) return null;
  return playerSuffixCompatible(query.replace(/-/g, " "), profile.name) ? profile : null;
}

export function espnRosterProfile(nameOrSlug: string): EspnRosterProfile | null {
  const raw = String(nameOrSlug || "").trim();
  if (!raw) return null;
  return (
    rosterBySlug.get(playerSlug(raw)) ??
    rosterByNorm.get(normalizeDirectoryText(raw)) ??
    suffixSafeProfile(raw, rosterByMatch.get(playerMatchKey(raw))) ??
    suffixSafeProfile(raw, rosterByMatch.get(playerMatchKey(raw.replace(/-/g, " ")))) ??
    null
  );
}

export function espnCurrentTeam(name: string): string {
  return espnRosterProfile(name)?.team ?? "";
}

export function isPulseOnlyPlayer(name: string): boolean {
  return PULSE_ONLY_SLUGS.has(playerSlug(name));
}

/** Active ESPN roster plus an athlete id — enough to load season stats and a game log. */
export function playerHasEspnProfileData(name: string): boolean {
  const profile = espnRosterProfile(name);
  return Boolean(profile?.team && profile.espnId);
}

export function playerHasSubstantiveIndexData(
  name: string,
  context: { substantive?: boolean } = {},
): boolean {
  if (context.substantive) return true;
  if (isPulseOnlyPlayer(name)) return false;
  return playerHasEspnProfileData(name);
}
