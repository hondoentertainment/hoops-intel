import { espnRosterProfile } from "./espnRoster";
import { canonicalizePlayerName, canonicalizeTeamCode, playerSlug } from "./identity";
import { namesMatchLoosely } from "./playerNameMatch";
import { findPlayerInjury } from "./playerIntel";
import {
  canonicalTeam,
  isListedStatus,
  type PlayerHealthPayload,
  type PlayerHealthPlayer,
} from "./playerHealth";
import { injuryUpdates, pulseEdition } from "./pulseData";
import { dedupeInjuryRows, overlayCanonicalNotes } from "./injuryFeed";

/** Copy when the morning injury wire exists and this desk player is absent from it. */
export const CLEAR_AVAILABILITY_LABEL = "Healthy / no injury listed";
export const LIVE_HEALTHY_LABEL = "Healthy";
export const MORNING_WIRE_LABEL = "Morning wire";
export const LIVE_AVAILABILITY_LABEL = "Live ESPN";
export const INJURY_FEED_UNAVAILABLE = "Injury feed unavailable";

export function playerHealthInjuryFeedIncomplete(payload: PlayerHealthPayload | null | undefined): boolean {
  return Boolean(payload?.warnings?.some((warning) => /injury feed unavailable/i.test(warning)));
}

export type AvailabilitySource = "live" | "morning-wire";

export interface PlayerAvailability {
  kind: "listed" | "clear";
  /** Injury status, or the clear-desk label. Never invented. */
  label: string;
  injury?: string;
  timeline?: string;
  note?: string;
  returnDate?: string;
  /** Edition date or live ESPN stamp. */
  asOf: string;
  source: AvailabilitySource;
  sourceLabel: string;
  healthHref: string;
}

export interface AvailabilityQuery {
  name: string;
  slug?: string;
  espnId?: string | number | null;
  team?: string;
}

export interface ListedAvailabilityRow {
  player: string;
  team: string;
  status: string;
  injury: string;
  timeline?: string;
  note?: string;
  returnDate?: string;
  impact?: string;
}

export function playerHealthHref(opts?: { team?: string; game?: string }): string {
  const params = new URLSearchParams();
  const team = opts?.team ? canonicalTeam(opts.team) : "";
  if (team) params.set("team", team);
  if (opts?.game?.trim()) params.set("game", opts.game.trim());
  const query = params.toString();
  return query ? `/player-health?${query}` : "/player-health";
}

function liveAsOf(payload: PlayerHealthPayload): string {
  const parsed = new Date(payload.updatedAt);
  if (Number.isNaN(parsed.getTime())) return payload.updatedAt;
  return parsed.toLocaleString("en-US", {
    timeZone: "America/New_York",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function espnIdFor(query: AvailabilityQuery): string {
  if (query.espnId != null && String(query.espnId).trim()) return String(query.espnId).trim();
  const roster = espnRosterProfile(query.slug || query.name);
  return roster?.espnId != null ? String(roster.espnId) : "";
}

function slugFor(query: AvailabilityQuery): string {
  return playerSlug(query.slug || query.name);
}

function nameMatches(player: PlayerHealthPlayer, query: AvailabilityQuery): boolean {
  const slug = slugFor(query);
  if (slug && (player.slug === slug || playerSlug(player.name) === slug)) return true;
  const canonical = canonicalizePlayerName(query.name);
  if (canonicalizePlayerName(player.name) === canonical) return true;
  return namesMatchLoosely(player.name, query.name);
}

/** Match a live roster row by ESPN id, then slug, then normalized name. */
export function findLiveHealthPlayer(
  payload: PlayerHealthPayload,
  query: AvailabilityQuery,
): PlayerHealthPlayer | null {
  const espnId = espnIdFor(query);
  if (espnId) {
    const byId = payload.players.find((player) => player.id === espnId);
    if (byId) return byId;
  }

  const matches = payload.players.filter((player) => nameMatches(player, query));
  if (matches.length === 0) return null;
  const team = query.team ? canonicalTeam(query.team) : "";
  if (team) {
    const onTeam = matches.find((player) => player.teamAbbr === team);
    if (onTeam) return onTeam;
  }
  return matches[0] ?? null;
}

function listedFromLive(player: PlayerHealthPlayer, payload: PlayerHealthPayload): PlayerAvailability {
  return {
    kind: "listed",
    label: player.status,
    injury: player.injuryType || undefined,
    timeline: player.returnDate ? `Expected return ${player.returnDate}` : undefined,
    note: player.shortComment || undefined,
    returnDate: player.returnDate || undefined,
    asOf: liveAsOf(payload),
    source: "live",
    sourceLabel: LIVE_AVAILABILITY_LABEL,
    healthHref: playerHealthHref({ team: player.teamAbbr }),
  };
}

function clearFromLive(player: PlayerHealthPlayer, payload: PlayerHealthPayload): PlayerAvailability {
  return {
    kind: "clear",
    label: LIVE_HEALTHY_LABEL,
    asOf: liveAsOf(payload),
    source: "live",
    sourceLabel: LIVE_AVAILABILITY_LABEL,
    healthHref: playerHealthHref({ team: player.teamAbbr }),
  };
}

function fromMorningWire(name: string, onLiveDesk: boolean, team?: string): PlayerAvailability | null {
  const row = findPlayerInjury(name);
  const asOf = pulseEdition.date;
  const healthHref = playerHealthHref({ team });
  if (row) {
    return {
      kind: "listed",
      label: String(row.status || ""),
      injury: row.injury,
      timeline: row.timeline,
      asOf,
      source: "morning-wire",
      sourceLabel: MORNING_WIRE_LABEL,
      healthHref,
    };
  }
  if (!onLiveDesk) return null;
  return {
    kind: "clear",
    label: CLEAR_AVAILABILITY_LABEL,
    asOf,
    source: "morning-wire",
    sourceLabel: MORNING_WIRE_LABEL,
    healthHref,
  };
}

/**
 * Availability from today's injury wire only.
 * A live desk player missing from that wire is "no injury listed".
 * Archive, retired, and prospect profiles stay unlabeled — the wire does not cover them.
 */
export function playerAvailability(name: string, onLiveDesk: boolean): PlayerAvailability | null {
  return fromMorningWire(name, onLiveDesk);
}

export function resolvePlayerAvailability(input: {
  name: string;
  onLiveDesk: boolean;
  slug?: string;
  espnId?: string | number | null;
  team?: string;
  live: PlayerHealthPayload | null;
  liveLoading?: boolean;
  liveFailed?: boolean;
}): PlayerAvailability | null {
  if (input.liveLoading && !input.live) return null;
  if (input.live && !input.liveFailed) {
    const hit = findLiveHealthPlayer(input.live, input);
    if (hit && isListedStatus(hit.status)) {
      const listed = listedFromLive(hit, input.live);
      const merged = overlayCanonicalNotes(
        [{
          id: hit.id,
          player: hit.name,
          team: hit.teamAbbr,
          status: hit.status,
          injury: listed.injury,
          timeline: listed.note || listed.timeline,
          note: listed.note,
          updatedAt: input.live.updatedAt,
        }],
        injuryUpdates,
        { secondaryAsOf: pulseEdition.date },
      )[0];
      return {
        ...listed,
        injury: merged?.injury || listed.injury,
        // Keep the return timetable on the hub card. The merged comment stays on note.
        timeline: listed.timeline,
        note: merged?.note || merged?.timeline || listed.note,
      };
    }
    if (hit && !playerHealthInjuryFeedIncomplete(input.live)) return clearFromLive(hit, input.live);
  }
  return fromMorningWire(input.name, input.onLiveDesk, input.team);
}

function injuryText(player: PlayerHealthPlayer): string {
  return player.injuryType || player.shortComment || player.status;
}

export function listedPlayersFromHealth(
  payload: PlayerHealthPayload,
  team?: string,
): ListedAvailabilityRow[] {
  const code = team ? canonicalTeam(team) : "";
  return dedupeInjuryRows(
    payload.players
      .filter((player) => isListedStatus(player.status) && (!code || player.teamAbbr === code))
      .map((player) => ({
        id: player.id,
        player: player.name,
        team: player.teamAbbr,
        status: player.status,
        injury: injuryText(player),
        timeline: player.shortComment || undefined,
        note: player.shortComment || undefined,
        returnDate: player.returnDate || undefined,
      })),
  );
}

export function resolveTeamInjuries(input: {
  team: string;
  morning: ReadonlyArray<{ player: string; team?: string; status: string; injury: string; timeline?: string }>;
  live: PlayerHealthPayload | null;
  liveLoading?: boolean;
  liveFailed?: boolean;
}): { rows: ListedAvailabilityRow[]; source: AvailabilitySource; sourceLabel: string; healthHref: string } {
  const healthHref = playerHealthHref({ team: input.team });
  if (input.live && !input.liveFailed) {
    const rows = overlayCanonicalNotes(
      listedPlayersFromHealth(input.live, input.team),
      input.morning,
      { primaryAsOf: input.live.updatedAt, secondaryAsOf: pulseEdition.date },
    );
    if (!playerHealthInjuryFeedIncomplete(input.live) || rows.length > 0) {
      return {
        rows,
        source: "live",
        sourceLabel: LIVE_AVAILABILITY_LABEL,
        healthHref,
      };
    }
  }
  const team = canonicalizeTeamCode(input.team);
  return {
    rows: dedupeInjuryRows(input.morning)
      .filter((row) => !row.team || canonicalizeTeamCode(row.team) === team)
      .map((row) => ({
        player: row.player,
        team: row.team || team,
        status: row.status,
        injury: row.injury,
        timeline: row.timeline,
      })),
    source: "morning-wire",
    sourceLabel: MORNING_WIRE_LABEL,
    healthHref,
  };
}

export function resolveGameInjuries(input: {
  away: string;
  home: string;
  gameId?: string;
  morning: ReadonlyArray<{ player: string; team: string; status: string; injury: string; impact?: string }>;
  live: PlayerHealthPayload | null;
  liveFailed?: boolean;
}): { rows: ListedAvailabilityRow[]; source: AvailabilitySource; sourceLabel: string; healthHref: string } {
  const healthHref = playerHealthHref({ game: input.gameId });
  if (input.live && !input.liveFailed) {
    const teams = new Set([canonicalTeam(input.away), canonicalTeam(input.home)]);
    const rows = overlayCanonicalNotes(
      listedPlayersFromHealth(input.live).filter((row) => teams.has(canonicalTeam(row.team))),
      input.morning,
      { primaryAsOf: input.live.updatedAt, secondaryAsOf: pulseEdition.date },
    );
    if (!playerHealthInjuryFeedIncomplete(input.live) || rows.length > 0) {
      return {
        rows,
        source: "live",
        sourceLabel: LIVE_AVAILABILITY_LABEL,
        healthHref,
      };
    }
  }
  const teams = new Set([canonicalizeTeamCode(input.away), canonicalizeTeamCode(input.home)]);
  return {
    rows: dedupeInjuryRows(input.morning)
      .filter((row) => teams.has(canonicalizeTeamCode(row.team)))
      .map((row) => ({
        player: row.player,
        team: row.team,
        status: row.status,
        injury: row.injury,
        impact: row.impact,
      })),
    source: "morning-wire",
    sourceLabel: MORNING_WIRE_LABEL,
    healthHref,
  };
}

function overlayHealthPlayer(player: PlayerHealthPlayer, updatedAt: string): PlayerHealthPlayer {
  if (!isListedStatus(player.status)) return player;
  const merged = overlayCanonicalNotes(
    [{
      id: player.id,
      player: player.name,
      team: player.teamAbbr,
      status: player.status,
      injury: player.injuryType || undefined,
      injuryType: player.injuryType,
      timeline: player.shortComment || undefined,
      shortComment: player.shortComment,
      updatedAt,
    }],
    injuryUpdates,
    { secondaryAsOf: pulseEdition.date },
  )[0];
  if (!merged) return player;
  return {
    ...player,
    status: (merged.status as PlayerHealthPlayer["status"]) || player.status,
    injuryType: merged.injuryType || merged.injury || player.injuryType,
    shortComment: merged.shortComment || merged.timeline || player.shortComment,
  };
}

function remapHealthSide(
  side: PlayerHealthPayload["games"][number]["away"],
  byId: Map<string, PlayerHealthPlayer>,
): PlayerHealthPayload["games"][number]["away"] {
  const listedPlayers = side.listedPlayers.map((player) => byId.get(player.id) ?? player);
  const healthyPlayers = side.healthyPlayers.map((player) => byId.get(player.id) ?? player);
  return {
    ...side,
    listedPlayers,
    healthyPlayers,
    injuredCount: listedPlayers.length,
    healthyCount: healthyPlayers.length,
    outCount: listedPlayers.filter((player) => player.status === "Out").length,
    dtdCount: listedPlayers.filter((player) => player.status !== "Out").length,
  };
}

/** Apply the morning-wire merge so player-health, injuries, team, and game desks share one note. */
export function canonicalizePlayerHealthPayload(payload: PlayerHealthPayload): PlayerHealthPayload {
  const players = payload.players.map((player) => overlayHealthPlayer(player, payload.updatedAt));
  const byId = new Map(players.map((player) => [player.id, player]));
  const listed = players.filter((player) => isListedStatus(player.status));
  return {
    ...payload,
    players,
    games: payload.games.map((game) => ({
      ...game,
      away: remapHealthSide(game.away, byId),
      home: remapHealthSide(game.home, byId),
    })),
    summary: {
      ...payload.summary,
      listed: listed.length,
      out: listed.filter((player) => player.status === "Out").length,
      injuryTypeCounts: listed.reduce<Record<string, number>>((counts, player) => {
        const key = String(player.injuryType ?? "").trim();
        if (key) counts[key] = (counts[key] ?? 0) + 1;
        return counts;
      }, {}),
    },
  };
}
