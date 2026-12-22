import activePlayers from "../data/nba-directory/active.json";
import { espnRosterProfile } from "./espnRoster";
import { playerSlug } from "./identity";
import { playerHeadshotIds } from "./playerHeadshotData";
import { playerMatchKeys } from "./playerNameMatch";

/** Same lookup key as PlayerAvatar.normalizePlayerName, kept here so API OG cards stay off TSX. */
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

export interface CompareCandidate {
  slug: string;
  name: string;
  team: string;
  pos: string;
  espnId: number;
}

interface DirectoryRow {
  name?: string;
  pos?: string;
  teams?: string[];
  status?: string;
}

function buildCatalog(): CompareCandidate[] {
  const bySlug = new Map<string, CompareCandidate>();
  for (const row of activePlayers as DirectoryRow[]) {
    const name = typeof row.name === "string" ? row.name.trim() : "";
    if (!name || row.status === "retired") continue;
    const espnId =
      playerHeadshotIds[normalizePlayerName(name)] ??
      playerMatchKeys(name).map((key) => playerHeadshotIds[key]).find((id) => id != null) ??
      espnRosterProfile(name)?.espnId ??
      null;
    if (!espnId) continue;
    const slug = playerSlug(name);
    if (!slug || bySlug.has(slug)) continue;
    const teams = Array.isArray(row.teams) ? row.teams.filter((team) => typeof team === "string" && team) : [];
    bySlug.set(slug, {
      slug,
      name,
      team: teams[teams.length - 1] ?? "",
      pos: typeof row.pos === "string" ? row.pos : "",
      espnId,
    });
  }
  return [...bySlug.values()].sort((a, b) => a.name.localeCompare(b.name) || a.slug.localeCompare(b.slug));
}

let catalog: CompareCandidate[] | null = null;

export function compareCatalog(): CompareCandidate[] {
  catalog ??= buildCatalog();
  return catalog;
}

export function compareCandidateBySlug(slug: string): CompareCandidate | null {
  const key = slug.trim().toLowerCase();
  if (!key) return null;
  const exact = compareCatalog().find((player) => player.slug === key);
  if (exact) return exact;
  const roster = espnRosterProfile(key);
  if (!roster) return null;
  return compareCatalog().find((player) => player.slug === roster.slug) ?? null;
}

export function searchCompareCandidates(query: string, limit = 8): CompareCandidate[] {
  const tokens = query
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (tokens.join("").length < 2) return [];
  const hits: CompareCandidate[] = [];
  for (const player of compareCatalog()) {
    const haystack = `${player.name} ${player.team} ${player.pos}`
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
    if (tokens.every((token) => haystack.includes(token))) hits.push(player);
    if (hits.length >= limit) break;
  }
  return hits;
}
