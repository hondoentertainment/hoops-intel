/** ESPN regular-season game log. Numbers come from the athlete gamelog, never from the desk. */

import { TEAM_NAMES } from "./identity";
import { normalizeTeam } from "./teamColors";
import { easternTipDate } from "./seasonSchedule";
import type { SeasonStatLine } from "./playerSeasonStats";

export const FORM_WINDOW = 10;
export const CHART_MIN_GAMES = 3;

export type FormStatKey = "pts" | "reb" | "ast";

export interface PlayerGameLine {
  date: string;
  opponent: string;
  /** True at home, false on the road, null when ESPN did not say. */
  home: boolean | null;
  result: "W" | "L" | null;
  pts: number | null;
  reb: number | null;
  ast: number | null;
}

export interface PlayerFormPayload {
  espnId: number;
  seasonLabel: string | null;
  /** Oldest first. At most FORM_WINDOW counted regular-season games. */
  games: PlayerGameLine[];
}

export interface StoryPoint {
  axis: string;
  label: string;
  value: number;
}

export interface StoryChart {
  key: FormStatKey;
  unit: string;
  points: StoryPoint[];
  /** Season-overview average. Null when the overview has no line for this stat. */
  average: number | null;
  recent: number;
  sample: number;
}

const STAT_NAMES: Record<FormStatKey, { espn: string; unit: string }> = {
  pts: { espn: "points", unit: "points" },
  reb: { espn: "totalRebounds", unit: "rebounds" },
  ast: { espn: "assists", unit: "assists" },
};

const STORY_ORDER: FormStatKey[] = ["pts", "reb", "ast"];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseStatNumber(raw: unknown): number | null {
  if (typeof raw === "number" && Number.isFinite(raw)) return raw;
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed === "—" || trimmed === "-" || trimmed === "--") return null;
  const value = Number(trimmed);
  return Number.isFinite(value) ? value : null;
}

function seasonLabelFromDisplay(displayName: string): string | null {
  const match = /(\d{4}-\d{2})/.exec(displayName);
  return match?.[1] ?? null;
}

function opponentCode(raw: string): string {
  const upper = raw.trim().toUpperCase();
  const code = normalizeTeam(upper);
  if (TEAM_NAMES[code]) return code;
  return /^[A-Z]{2,3}$/.test(upper) ? upper : "";
}

function statAt(names: string[], stats: unknown[], key: FormStatKey): number | null {
  const index = names.indexOf(STAT_NAMES[key].espn);
  if (index < 0 || index >= stats.length) return null;
  return parseStatNumber(stats[index]);
}

/** Pull the last counted regular-season games out of an ESPN gamelog document. */
export function parseAthleteGamelog(data: unknown, espnId: number): PlayerFormPayload {
  const payload: PlayerFormPayload = { espnId, seasonLabel: null, games: [] };
  if (!isRecord(data)) return payload;
  const names = Array.isArray(data.names) ? data.names.map((name) => String(name)) : [];
  const events = isRecord(data.events) ? data.events : {};
  const seasonTypes = Array.isArray(data.seasonTypes) ? data.seasonTypes : [];
  const regular = seasonTypes.find(
    (row) => isRecord(row) && /regular season/i.test(String(row.displayName ?? "")),
  );
  if (!isRecord(regular)) return payload;
  payload.seasonLabel = seasonLabelFromDisplay(String(regular.displayName ?? ""));

  const byId = new Map<string, PlayerGameLine>();
  const categories = Array.isArray(regular.categories) ? regular.categories : [];
  for (const category of categories) {
    if (!isRecord(category) || category.type !== "event" || !Array.isArray(category.events)) continue;
    for (const row of category.events) {
      if (!isRecord(row)) continue;
      const eventId = String(row.eventId ?? "");
      if (!eventId || !Array.isArray(row.stats)) continue;
      const event = isRecord(events[eventId]) ? events[eventId] : null;
      const date = event ? easternTipDate(String(event.gameDate ?? "")) : null;
      if (!date) continue;
      const pts = statAt(names, row.stats, "pts");
      const reb = statAt(names, row.stats, "reb");
      const ast = statAt(names, row.stats, "ast");
      if (pts == null && reb == null && ast == null) continue;
      const opponent = isRecord(event?.opponent) ? opponentCode(String(event.opponent.abbreviation ?? "")) : "";
      const atVs = String(event?.atVs ?? "");
      const resultRaw = String(event?.gameResult ?? "");
      const line: PlayerGameLine = {
        date,
        opponent,
        home: atVs === "vs" ? true : atVs === "@" ? false : null,
        result: resultRaw === "W" || resultRaw === "L" ? resultRaw : null,
        pts,
        reb,
        ast,
      };
      const prev = byId.get(eventId);
      if (!prev || counted(line) > counted(prev)) byId.set(eventId, line);
    }
  }

  const ordered = [...byId.values()].sort((a, b) => a.date.localeCompare(b.date) || a.opponent.localeCompare(b.opponent));
  payload.games = ordered.slice(-FORM_WINDOW);
  return payload;
}

function counted(line: PlayerGameLine): number {
  return [line.pts, line.reb, line.ast].filter((value) => value != null).length;
}

export function readPlayerForm(data: unknown): PlayerFormPayload | null {
  if (!isRecord(data)) return null;
  const espnId = data.espnId;
  if (typeof espnId !== "number" || !Number.isInteger(espnId) || espnId <= 0) return null;
  if (!Array.isArray(data.games)) return null;
  const games: PlayerGameLine[] = [];
  for (const raw of data.games) {
    if (!isRecord(raw)) return null;
    const date = String(raw.date ?? "");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
    const opponent = opponentCode(String(raw.opponent ?? ""));
    const home = raw.home === true ? true : raw.home === false ? false : null;
    const result = raw.result === "W" || raw.result === "L" ? raw.result : null;
    const pts = raw.pts == null ? null : parseStatNumber(raw.pts);
    const reb = raw.reb == null ? null : parseStatNumber(raw.reb);
    const ast = raw.ast == null ? null : parseStatNumber(raw.ast);
    if (raw.pts != null && pts == null) return null;
    if (raw.reb != null && reb == null) return null;
    if (raw.ast != null && ast == null) return null;
    if (pts == null && reb == null && ast == null) return null;
    games.push({ date, opponent, home, result, pts, reb, ast });
  }
  const seasonLabel = typeof data.seasonLabel === "string" && data.seasonLabel.trim() ? data.seasonLabel.trim() : null;
  return { espnId, seasonLabel, games };
}

export function gameAxis(game: PlayerGameLine): string {
  return game.opponent || "—";
}

export function gamePlace(game: PlayerGameLine): string {
  if (!game.opponent) return "Opponent not listed";
  if (game.home === true) return `vs ${game.opponent}`;
  if (game.home === false) return `at ${game.opponent}`;
  return game.opponent;
}

function valuesFor(games: PlayerGameLine[], key: FormStatKey): number[] {
  const values: number[] = [];
  for (const game of games) {
    const value = game[key];
    if (value != null) values.push(value);
  }
  return values;
}

function mean(values: number[]): number | null {
  if (values.length === 0) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

/**
 * One chart. Prefer the counting stat whose recent window is farthest from the
 * season overview. Without an overview line, points are the chart when the log
 * has enough games. Fewer than CHART_MIN_GAMES returns null.
 */
export function storyChart(games: PlayerGameLine[], season: SeasonStatLine | null): StoryChart | null {
  let best: StoryChart | null = null;
  let bestGap = -1;
  for (const key of STORY_ORDER) {
    const sampleGames = games.filter((game) => game[key] != null);
    if (sampleGames.length < CHART_MIN_GAMES) continue;
    const recent = mean(valuesFor(sampleGames, key));
    if (recent == null) continue;
    const average = season?.[key] ?? null;
    const chart: StoryChart = {
      key,
      unit: STAT_NAMES[key].unit,
      average,
      recent,
      sample: sampleGames.length,
      points: sampleGames.map((game) => ({
        axis: gameAxis(game),
        label: `${game.date} ${gamePlace(game)}`,
        value: game[key] as number,
      })),
    };
    if (average == null) {
      if (key === "pts" && best == null) best = chart;
      continue;
    }
    const gap = Math.abs(recent - average);
    if (gap > bestGap) {
      best = chart;
      bestGap = gap;
    }
  }
  return best;
}
