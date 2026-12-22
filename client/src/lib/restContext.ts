/** Rest, dense-schedule, and season-series context from ESPN game dates and results. */

import { canonicalizeTeamCode, TEAM_NAMES } from "./identity";
import type { PlayerHealthPayload } from "./playerHealth";
import {
  easternTipDate,
  isNbaCupChampionship,
  scheduleDocumentOk,
} from "./seasonSchedule";
import { normalizeTeam } from "./teamColors";

export const REST_CONTEXT_API_PATH = "/api/rest-context";

export type DenseScheduleFlag = "B2B" | "3 in 4";

export interface RestGameRef {
  gameId: string;
  date: string;
  away: string;
  home: string;
}

export interface TeamRestGame {
  date: string;
  opponent: string;
  home: boolean;
  completed: boolean;
  win: boolean | null;
  countsInSeries: boolean;
}

export interface TeamRestLog {
  team: string;
  games: TeamRestGame[];
}

export interface TeamRestSide {
  abbr: string;
  restDays: number | null;
  restLabel: string | null;
  denseFlags: DenseScheduleFlag[];
}

export interface MatchupRestContext {
  gameId: string;
  date: string;
  away: TeamRestSide;
  home: TeamRestSide;
  restEdge: string | null;
  seasonSeries: string;
  seasonSeriesAwayWins: number;
  seasonSeriesHomeWins: number;
}

export interface RestContextPayload {
  fetchedAt: number;
  complete: boolean;
  games: MatchupRestContext[];
}

export interface TeamAvailability {
  abbr: string;
  outCount: number;
  dtdCount: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function teamCode(raw: string): string {
  const code = canonicalizeTeamCode(normalizeTeam(raw));
  return TEAM_NAMES[code] ? code : "";
}

export function isoDayNumber(iso: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const year = Number(iso.slice(0, 4));
  const month = Number(iso.slice(5, 7));
  const day = Number(iso.slice(8, 10));
  const utc = Date.UTC(year, month - 1, day);
  const probe = new Date(utc);
  if (probe.getUTCFullYear() !== year || probe.getUTCMonth() !== month - 1 || probe.getUTCDate() !== day) {
    return null;
  }
  return utc / 86_400_000;
}

export function shiftIsoDate(iso: string, days: number): string | null {
  const start = isoDayNumber(iso);
  if (start == null) return null;
  const next = new Date((start + days) * 86_400_000);
  const year = next.getUTCFullYear();
  const month = String(next.getUTCMonth() + 1).padStart(2, "0");
  const day = String(next.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function calendarDaysBetween(fromIso: string, toIso: string): number | null {
  const from = isoDayNumber(fromIso);
  const to = isoDayNumber(toIso);
  if (from == null || to == null) return null;
  return to - from;
}

export function parseGameId(gameId: string): RestGameRef | null {
  const match = String(gameId || "")
    .trim()
    .toUpperCase()
    .match(/^([A-Z]{2,3})-([A-Z]{2,3})-(\d{4})(\d{2})(\d{2})$/);
  if (!match) return null;
  const away = teamCode(match[1] ?? "");
  const home = teamCode(match[2] ?? "");
  const date = `${match[3]}-${match[4]}-${match[5]}`;
  if (!away || !home || away === home || isoDayNumber(date) == null) return null;
  return { gameId: `${away}-${home}-${match[3]}${match[4]}${match[5]}`, date, away, home };
}

export function restDaysLabel(days: number | null): string | null {
  if (days == null || days < 0) return null;
  if (days >= 3) return "3d+";
  return `${days}d`;
}

export function restDaysBefore(gameDates: readonly string[], gameDate: string): number | null {
  if (isoDayNumber(gameDate) == null) return null;
  let last: string | null = null;
  for (const date of gameDates) {
    if (isoDayNumber(date) == null || date >= gameDate) continue;
    if (!last || date > last) last = date;
  }
  if (!last) return null;
  const gap = calendarDaysBetween(last, gameDate);
  if (gap == null || gap < 1) return null;
  return gap - 1;
}

export function denseScheduleFlags(gameDates: readonly string[], gameDate: string): DenseScheduleFlag[] {
  const flags: DenseScheduleFlag[] = [];
  const rest = restDaysBefore(gameDates, gameDate);
  if (rest === 0) flags.push("B2B");
  const windowStart = shiftIsoDate(gameDate, -3);
  if (!windowStart) return flags;
  const inWindow = new Set<string>();
  for (const date of gameDates) {
    if (date >= windowStart && date <= gameDate) inWindow.add(date);
  }
  inWindow.add(gameDate);
  if (inWindow.size >= 3) flags.push("3 in 4");
  return flags;
}

export function restEdgeLabel(
  away: string,
  home: string,
  awayRest: number | null,
  homeRest: number | null,
): string | null {
  if (awayRest == null || homeRest == null || awayRest === homeRest) return null;
  const diff = Math.abs(awayRest - homeRest);
  const leader = awayRest > homeRest ? away : home;
  return `${leader} +${diff}d rest`;
}

export function seasonSeriesRecord(
  team: string,
  opponent: string,
  games: readonly TeamRestGame[],
): { wins: number; losses: number } {
  let wins = 0;
  let losses = 0;
  for (const game of games) {
    if (!game.completed || !game.countsInSeries || game.opponent !== opponent || game.win == null) continue;
    if (game.win) wins += 1;
    else losses += 1;
  }
  return { wins, losses };
}

export function seasonSeriesLabel(away: string, home: string, awayWins: number, homeWins: number): string {
  if (awayWins === 0 && homeWins === 0) return "First meeting";
  if (awayWins === homeWins) return `Series tied ${awayWins}-${homeWins}`;
  if (awayWins > homeWins) return `${away} leads ${awayWins}-${homeWins}`;
  return `${home} leads ${homeWins}-${awayWins}`;
}

function scoreOf(competitor: Record<string, unknown>): number | null {
  const score = competitor.score;
  if (typeof score === "number" && Number.isFinite(score)) return Math.round(score);
  if (typeof score === "string" && score.trim()) {
    const value = Number(score);
    return Number.isFinite(value) ? Math.round(value) : null;
  }
  if (!isRecord(score)) return null;
  if (typeof score.value === "number" && Number.isFinite(score.value)) return Math.round(score.value);
  if (typeof score.displayValue === "string" && score.displayValue.trim()) {
    const value = Number(score.displayValue);
    return Number.isFinite(value) ? Math.round(value) : null;
  }
  return null;
}

function postponed(competition: Record<string, unknown>): boolean {
  const status = isRecord(competition.status) ? competition.status : {};
  const type = isRecord(status.type) ? status.type : {};
  const name = String(type.name ?? type.description ?? type.detail ?? "").toLowerCase();
  return name.includes("postpone") || name.includes("cancel");
}

export function mergeTeamRestLogs(...logs: Array<TeamRestLog | null | undefined>): TeamRestLog | null {
  const present = logs.filter((log): log is TeamRestLog => Boolean(log));
  if (present.length === 0) return null;
  const team = present[0]!.team;
  const games: TeamRestGame[] = [];
  const seen = new Set<string>();
  for (const log of present) {
    if (log.team !== team) continue;
    for (const game of log.games) {
      const key = `${game.date}:${game.opponent}:${game.home ? "H" : "A"}`;
      if (seen.has(key)) continue;
      seen.add(key);
      games.push(game);
    }
  }
  games.sort((a, b) => a.date.localeCompare(b.date) || a.opponent.localeCompare(b.opponent));
  return { team, games };
}

/** ESPN schedule rows for one club, including games still to play. */
export function parseTeamRestLog(
  data: unknown,
  rawTeam: string,
  options: { countsInSeries?: boolean } = {},
): TeamRestLog | null {
  const team = teamCode(rawTeam);
  if (!team) return null;
  if (!scheduleDocumentOk(data) || !isRecord(data)) return null;
  const seriesEligible = options.countsInSeries !== false;
  const games: TeamRestGame[] = [];
  for (const event of data.events as unknown[]) {
    if (!isRecord(event)) continue;
    const competition = Array.isArray(event.competitions) ? event.competitions[0] : null;
    if (!isRecord(competition) || postponed(competition)) continue;
    const competitors = Array.isArray(competition.competitors) ? competition.competitors.filter(isRecord) : [];
    if (competitors.length !== 2) continue;
    const sides = competitors.map((competitor) => {
      const club = isRecord(competitor.team) ? teamCode(String(competitor.team.abbreviation ?? "")) : "";
      return { club, competitor };
    });
    const us = sides.find((side) => side.club === team);
    const them = sides.find((side) => side.club && side.club !== team);
    if (!us || !them) continue;
    const stamp = String(competition.date ?? event.date ?? "");
    const date = easternTipDate(stamp);
    if (!date) continue;
    const status = isRecord(competition.status) ? competition.status : {};
    const type = isRecord(status.type) ? status.type : {};
    const completed = String(type.state ?? "") === "post" || type.completed === true;
    const cupFinal = isNbaCupChampionship(competition);
    let win: boolean | null = null;
    if (completed) {
      const teamScore = scoreOf(us.competitor);
      const oppScore = scoreOf(them.competitor);
      if (teamScore != null && oppScore != null && teamScore !== oppScore) {
        win = teamScore > oppScore;
      } else if (typeof us.competitor.winner === "boolean") {
        win = us.competitor.winner;
      }
    }
    games.push({
      date,
      opponent: them.club,
      home: us.competitor.homeAway === "home",
      completed,
      win,
      countsInSeries: seriesEligible && completed && !cupFinal && win != null,
    });
  }
  games.sort((a, b) => a.date.localeCompare(b.date) || a.opponent.localeCompare(b.opponent));
  return { team, games };
}

function datesFromLog(log: TeamRestLog | undefined): string[] {
  if (!log) return [];
  return [...new Set(log.games.map((game) => game.date))];
}

function sideContext(abbr: string, log: TeamRestLog | undefined, gameDate: string): TeamRestSide {
  const dates = datesFromLog(log);
  const restDays = restDaysBefore(dates, gameDate);
  return {
    abbr,
    restDays,
    restLabel: restDaysLabel(restDays),
    denseFlags: denseScheduleFlags(dates, gameDate),
  };
}

export function buildMatchupRestContext(
  game: RestGameRef,
  logs: ReadonlyMap<string, TeamRestLog> | Record<string, TeamRestLog>,
): MatchupRestContext {
  const lookup = logs instanceof Map ? logs : new Map(Object.entries(logs));
  const awayLog = lookup.get(game.away);
  const homeLog = lookup.get(game.home);
  const away = sideContext(game.away, awayLog, game.date);
  const home = sideContext(game.home, homeLog, game.date);
  const series = seasonSeriesRecord(game.away, game.home, awayLog?.games ?? []);
  return {
    gameId: game.gameId,
    date: game.date,
    away,
    home,
    restEdge: restEdgeLabel(game.away, game.home, away.restDays, home.restDays),
    seasonSeries: seasonSeriesLabel(game.away, game.home, series.wins, series.losses),
    seasonSeriesAwayWins: series.wins,
    seasonSeriesHomeWins: series.losses,
  };
}

export function buildRestContextPayload(
  games: readonly RestGameRef[],
  logs: ReadonlyMap<string, TeamRestLog>,
  fetchedAt: number,
  complete: boolean,
): RestContextPayload {
  return {
    fetchedAt,
    complete,
    games: games.map((game) => buildMatchupRestContext(game, logs)),
  };
}

export function readRestContextPayload(data: unknown): RestContextPayload | null {
  if (!isRecord(data) || !Array.isArray(data.games)) return null;
  const games: MatchupRestContext[] = [];
  for (const raw of data.games) {
    if (!isRecord(raw) || !isRecord(raw.away) || !isRecord(raw.home)) return null;
    const parsed = parseGameId(String(raw.gameId ?? ""));
    if (!parsed) return null;
    const away = readSide(raw.away, parsed.away);
    const home = readSide(raw.home, parsed.home);
    if (!away || !home) return null;
    const restEdge = raw.restEdge == null ? null : String(raw.restEdge);
    const seasonSeries = String(raw.seasonSeries ?? "");
    if (!seasonSeries) return null;
    games.push({
      gameId: parsed.gameId,
      date: parsed.date,
      away,
      home,
      restEdge,
      seasonSeries,
      seasonSeriesAwayWins: typeof raw.seasonSeriesAwayWins === "number" ? raw.seasonSeriesAwayWins : 0,
      seasonSeriesHomeWins: typeof raw.seasonSeriesHomeWins === "number" ? raw.seasonSeriesHomeWins : 0,
    });
  }
  return {
    fetchedAt: typeof data.fetchedAt === "number" ? data.fetchedAt : 0,
    complete: data.complete === true,
    games,
  };
}

function readSide(raw: Record<string, unknown>, expected: string): TeamRestSide | null {
  const abbr = teamCode(String(raw.abbr ?? ""));
  if (abbr !== expected) return null;
  const restDays = raw.restDays == null ? null : Number(raw.restDays);
  if (restDays != null && (!Number.isFinite(restDays) || restDays < 0)) return null;
  const flags = Array.isArray(raw.denseFlags)
    ? raw.denseFlags.filter((flag): flag is DenseScheduleFlag => flag === "B2B" || flag === "3 in 4")
    : [];
  return {
    abbr,
    restDays,
    restLabel: restDaysLabel(restDays),
    denseFlags: flags,
  };
}

export function restContextByGameId(payload: RestContextPayload | null): Map<string, MatchupRestContext> {
  const map = new Map<string, MatchupRestContext>();
  if (!payload) return map;
  for (const game of payload.games) map.set(game.gameId, game);
  return map;
}

/** Team-specific B2B chips. Empty when rest context is missing. */
export function backToBackBadges(context: MatchupRestContext | null | undefined): string[] {
  if (!context) return [];
  const badges: string[] = [];
  if (context.away.denseFlags.includes("B2B")) badges.push(`${context.away.abbr} B2B`);
  if (context.home.denseFlags.includes("B2B")) badges.push(`${context.home.abbr} B2B`);
  return badges;
}

export function availabilityFromHealth(
  payload: PlayerHealthPayload | null | undefined,
  abbr: string,
): TeamAvailability | null {
  if (!payload) return null;
  const code = teamCode(abbr);
  if (!code) return null;
  const row = payload.teams.find((team) => teamCode(team.abbr) === code);
  if (!row) return null;
  return { abbr: code, outCount: row.outCount, dtdCount: row.dtdCount };
}

export function availabilityLabel(row: TeamAvailability): string {
  return `${row.abbr} ${row.outCount} Out · ${row.dtdCount} DTD`;
}

export async function fetchRestContext(
  gameIds: readonly string[],
  fetchImpl: typeof fetch = fetch,
): Promise<RestContextPayload> {
  const unique = [...new Set(gameIds.map((id) => parseGameId(id)?.gameId).filter((id): id is string => Boolean(id)))];
  if (unique.length === 0) {
    return { fetchedAt: Date.now(), complete: true, games: [] };
  }
  const query = unique.map((id) => encodeURIComponent(id)).join(",");
  const res = await fetchImpl(`${REST_CONTEXT_API_PATH}?games=${query}`, {
    headers: { Accept: "application/json" },
  });
  const data: unknown = await res.json().catch(() => null);
  const payload = readRestContextPayload(data);
  if (!payload || (!res.ok && payload.games.length === 0)) {
    throw new Error("Rest context is unavailable");
  }
  return payload;
}
