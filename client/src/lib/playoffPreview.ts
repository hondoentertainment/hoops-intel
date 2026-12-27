import { TEAM_NAMES } from "./identity";
import { eastStandings, pulseEdition, westStandings } from "./pulseData";
import { editionStandingsSourceLabel, liveStandingsSourceLabel } from "./teamRecords";
import type { ConferenceId, NbaStandings, StandingRow } from "./standings";
import type { EditionStandingInput } from "./teamRecords";

export const PLAYOFF_PREVIEW_TITLE = "If the Playoffs Started Today";
export const PLAYOFF_PREVIEW_LOCK_COPY =
  "These seeds and pairings are projected from the current conference table. Official series lock in mid-April.";

export const FIRST_ROUND_PAIRS = [
  { top: 1, other: 8 },
  { top: 2, other: 7 },
  { top: 3, other: 6 },
  { top: 4, other: 5 },
] as const;

export const PLAY_IN_PAIRS = [
  { top: 7, other: 8 },
  { top: 9, other: 10 },
] as const;

export interface PlayoffPreviewRow {
  seed: number;
  team: string;
  name: string;
  wins: number;
  losses: number;
  gb: string;
  gbValue: number;
  conf: ConferenceId;
}

export interface PlayoffPreviewBoard {
  source: "edition" | "live";
  sourceLabel: string;
  east: PlayoffPreviewRow[];
  west: PlayoffPreviewRow[];
}

function parseGb(gb: string, seed: number): { gb: string; gbValue: number } {
  const clean = gb.trim();
  if (seed === 1 || !clean || clean === "-" || clean === "—" || clean === "0" || clean === "0.0") {
    return { gb: "—", gbValue: 0 };
  }
  const value = Number(clean);
  return { gb: clean, gbValue: Number.isFinite(value) ? value : 0 };
}

function teamName(abbr: string): string {
  return TEAM_NAMES[abbr] ?? abbr;
}

function fromEditionRow(row: EditionStandingInput, conf: ConferenceId): PlayoffPreviewRow | null {
  const team = String(row.team ?? "").trim().toUpperCase();
  if (!TEAM_NAMES[team]) return null;
  if (!Number.isInteger(row.rank) || row.rank < 1 || row.rank > 15) return null;
  if (!Number.isFinite(row.wins) || !Number.isFinite(row.losses)) return null;
  const behind = parseGb(row.gb, row.rank);
  return {
    seed: row.rank,
    team,
    name: teamName(team),
    wins: row.wins,
    losses: row.losses,
    gb: behind.gb,
    gbValue: behind.gbValue,
    conf,
  };
}

function fromLiveRow(row: StandingRow): PlayoffPreviewRow {
  return {
    seed: row.seed,
    team: row.team,
    name: row.name || teamName(row.team),
    wins: row.wins,
    losses: row.losses,
    gb: row.gb,
    gbValue: row.gbValue,
    conf: row.conf,
  };
}

function sortBySeed(rows: PlayoffPreviewRow[]): PlayoffPreviewRow[] {
  return [...rows].sort((a, b) => a.seed - b.seed || a.team.localeCompare(b.team));
}

function conferenceFromEdition(rows: readonly EditionStandingInput[], conf: ConferenceId): PlayoffPreviewRow[] {
  const mapped = rows.flatMap((row) => {
    const next = fromEditionRow(row, conf);
    return next ? [next] : [];
  });
  return sortBySeed(mapped);
}

/** Daily edition table bundled with the desk. Ten clubs per conference is enough for seeds and the Play-In. */
export function editionPlayoffPreview(): PlayoffPreviewBoard {
  return {
    source: "edition",
    sourceLabel: editionStandingsSourceLabel(pulseEdition.date),
    east: conferenceFromEdition(eastStandings, "east"),
    west: conferenceFromEdition(westStandings, "west"),
  };
}

export function livePlayoffPreview(board: NbaStandings): PlayoffPreviewBoard | null {
  if (board.stale) return null;
  if (!board.east.length || !board.west.length) return null;
  const east = sortBySeed(board.east.map(fromLiveRow));
  const west = sortBySeed(board.west.map(fromLiveRow));
  if (!rowBySeed(east, 1) || !rowBySeed(west, 1)) return null;
  if (!rowBySeed(east, 10) || !rowBySeed(west, 10)) return null;
  const season = board.seasonLabel.trim();
  const stamp = liveStandingsSourceLabel(board.fetchedAt);
  return {
    source: "live",
    sourceLabel: season ? `${season} · ${stamp}` : stamp,
    east,
    west,
  };
}

export function rowBySeed(rows: readonly PlayoffPreviewRow[], seed: number): PlayoffPreviewRow | undefined {
  return rows.find((row) => row.seed === seed);
}

export function previewHasSeeds(board: PlayoffPreviewBoard): boolean {
  return Boolean(rowBySeed(board.east, 1) && rowBySeed(board.west, 1) && rowBySeed(board.east, 10) && rowBySeed(board.west, 10));
}

export function recordLabel(row: PlayoffPreviewRow): string {
  return `${row.wins}-${row.losses}`;
}

export function gamesBackLabel(row: PlayoffPreviewRow): string {
  if (row.seed === 1 || row.gbValue === 0 || row.gb === "—") return "—";
  return row.gb;
}

export function cutlineCopy(row: PlayoffPreviewRow, seed: 6 | 10): string {
  const role = seed === 6 ? "Playoff cutline" : "Play-In cutline";
  const behind = gamesBackLabel(row);
  if (behind === "—") return `${role} · ${row.name} · ${recordLabel(row)}`;
  const unit = behind === "1" ? "game" : "games";
  return `${role} · ${row.name} · ${recordLabel(row)} · ${behind} ${unit} back of the leader`;
}
