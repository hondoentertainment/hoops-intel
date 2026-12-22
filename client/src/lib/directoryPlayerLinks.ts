import { espnRosterProfile } from "./espnRoster";
import { playerSlug } from "./identity";
import type { DirectoryPlayer } from "./nbaDirectory";
import { playerMatchKeys, playerSuffixCompatible } from "./playerNameMatch";
import { isDayToDayStatus, isListedStatus, type PlayerHealthPlayer, type PlayerHealthStatus } from "./playerHealth";
import { listBrowsePlayers } from "./playersIndex";
import { getAllPlayers } from "./searchUtils";

export type DirectoryAvailabilityFilter = "all" | "Healthy" | "Day-to-Day" | "Out";

export interface DirectoryHealthIndex {
  byId: Map<string, PlayerHealthPlayer>;
  byMatch: Map<string, PlayerHealthPlayer[]>;
}

interface SlugHit {
  slug: string;
  name: string;
}

let slugIndex: {
  bySlug: Map<string, SlugHit>;
  byMatch: Map<string, SlugHit[]>;
  byEspnId: Map<string, SlugHit>;
} | null = null;

function addSlugHit(
  index: NonNullable<typeof slugIndex>,
  name: string,
  slug: string,
  espnId?: string | number | null,
) {
  if (!slug) return;
  const hit = { slug, name };
  if (!index.bySlug.has(slug)) index.bySlug.set(slug, hit);
  for (const key of playerMatchKeys(name)) {
    const rows = index.byMatch.get(key) ?? [];
    if (!rows.some((row) => row.slug === slug)) rows.push(hit);
    index.byMatch.set(key, rows);
  }
  if (espnId != null && String(espnId).trim()) {
    const id = String(espnId).trim();
    if (!index.byEspnId.has(id)) index.byEspnId.set(id, hit);
  }
}

function profileSlugIndex() {
  if (slugIndex) return slugIndex;
  slugIndex = { bySlug: new Map(), byMatch: new Map(), byEspnId: new Map() };
  for (const player of listBrowsePlayers()) {
    addSlugHit(slugIndex, player.name, player.slug, espnRosterProfile(player.name)?.espnId);
  }
  for (const player of getAllPlayers()) {
    addSlugHit(slugIndex, player.name, playerSlug(player.name), espnRosterProfile(player.name)?.espnId);
  }
  return slugIndex;
}

function uniqueMatch(hits: SlugHit[] | undefined, queryName: string): SlugHit | null {
  const compatible = (hits ?? []).filter((hit) => playerSuffixCompatible(queryName, hit.name));
  if (compatible.length === 0) return null;
  const slugs = [...new Set(compatible.map((hit) => hit.slug))];
  if (slugs.length !== 1) return null;
  return compatible[0] ?? null;
}

function directoryEspnId(player: Pick<DirectoryPlayer, "id" | "name" | "status">): string {
  if (player.status && player.status !== "active") return "";
  if (player.id.startsWith("espn:")) return player.id.slice(5);
  const roster = espnRosterProfile(player.name);
  return roster?.espnId != null ? String(roster.espnId) : "";
}

function existingSlugFor(player: Pick<DirectoryPlayer, "id" | "name" | "status">): string | null {
  const index = profileSlugIndex();
  const exact = index.bySlug.get(playerSlug(player.name));
  if (player.status !== "active") {
    return exact?.slug ?? null;
  }
  const espnId = directoryEspnId(player);
  if (espnId) {
    const byId = index.byEspnId.get(espnId);
    if (byId && playerSuffixCompatible(player.name, byId.name)) return byId.slug;
  }
  if (exact) return exact.slug;
  for (const key of playerMatchKeys(player.name)) {
    const hit = uniqueMatch(index.byMatch.get(key), player.name);
    if (hit) return hit.slug;
  }
  return null;
}

export function indexDirectoryHealth(players: PlayerHealthPlayer[] | null | undefined): DirectoryHealthIndex {
  const byId = new Map<string, PlayerHealthPlayer>();
  const byMatch = new Map<string, PlayerHealthPlayer[]>();
  for (const player of players ?? []) {
    if (player.id) byId.set(player.id, player);
    for (const key of playerMatchKeys(player.name)) {
      const rows = byMatch.get(key) ?? [];
      rows.push(player);
      byMatch.set(key, rows);
    }
  }
  return { byId, byMatch };
}

export function matchDirectoryHealthPlayer(
  player: Pick<DirectoryPlayer, "id" | "name" | "teams" | "status">,
  health: DirectoryHealthIndex | null | undefined,
): PlayerHealthPlayer | null {
  if (!health) return null;
  if (player.status && player.status !== "active") return null;
  const espnId = directoryEspnId(player);
  if (espnId) {
    const byId = health.byId.get(espnId);
    if (byId && playerSuffixCompatible(player.name, byId.name)) return byId;
  }
  const team = player.teams[player.teams.length - 1] ?? "";
  for (const key of playerMatchKeys(player.name)) {
    const rows = (health.byMatch.get(key) ?? []).filter((row) => playerSuffixCompatible(player.name, row.name));
    if (rows.length === 0) continue;
    if (team) {
      const onTeam = rows.find((row) => row.teamAbbr === team);
      if (onTeam) return onTeam;
    }
    if (rows.length === 1) return rows[0] ?? null;
  }
  return null;
}

/** `/player/:slug` for an active directory row. Always returns a profile path. */
export function directoryPlayerHref(
  player: Pick<DirectoryPlayer, "id" | "name" | "status" | "teams">,
  healthPlayer?: PlayerHealthPlayer | null,
): string | null {
  if (player.status !== "active") {
    const existing = existingSlugFor(player);
    return existing ? `/player/${existing}` : null;
  }
  const existing = existingSlugFor(player);
  if (existing) return `/player/${existing}`;
  if (healthPlayer?.slug) return `/player/${healthPlayer.slug}`;
  const roster = espnRosterProfile(player.name);
  const slug = healthPlayer?.slug || roster?.slug || playerSlug(player.name);
  return slug ? `/player/${slug}` : null;
}

export function directoryAvailabilityLabel(status: PlayerHealthStatus): "Healthy" | "Day-to-Day" | "Out" | PlayerHealthStatus {
  if (status === "Healthy" || status === "Out") return status;
  if (isDayToDayStatus(status)) return "Day-to-Day";
  return status;
}

export function directoryAvailabilityNote(player: PlayerHealthPlayer | null | undefined): string {
  if (!player || !isListedStatus(player.status)) return "";
  return [player.injuryType, player.shortComment].filter(Boolean).join(" · ");
}

export function directoryPlayerMatchesAvailability(
  healthPlayer: PlayerHealthPlayer | null | undefined,
  filter: DirectoryAvailabilityFilter,
  opts?: { injuryFeedIncomplete?: boolean },
): boolean {
  if (filter === "all") return true;
  if (!healthPlayer) return false;
  if (opts?.injuryFeedIncomplete && healthPlayer.status === "Healthy") return false;
  if (filter === "Healthy") return healthPlayer.status === "Healthy";
  if (filter === "Out") return healthPlayer.status === "Out";
  return isDayToDayStatus(healthPlayer.status);
}
