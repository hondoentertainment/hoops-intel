import type { RemainingGame } from "./playoffPicture";
import type { DecidedGame } from "./teamResults";
import { TEAM_NAMES } from "./identity";

export const TEAM_UPCOMING_LIMIT = 8;
export const TEAM_RESULTS_LIMIT = 8;

export interface TeamUpcomingGame {
  id: string;
  date: string;
  opponent: string;
  home: boolean;
  restDays: number | null;
  backToBack: boolean;
}

export interface TeamRecentResult {
  date: string;
  opponent: string;
  home: boolean;
  teamScore: number;
  oppScore: number;
  win: boolean;
}

function utcNoon(isoDate: string): number {
  return Date.parse(`${isoDate}T12:00:00Z`);
}

/** Whole Eastern-calendar days from `from` to `to`. */
export function daysBetweenIso(from: string, to: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to)) return null;
  const start = utcNoon(from);
  const end = utcNoon(to);
  if (Number.isNaN(start) || Number.isNaN(end)) return null;
  return Math.round((end - start) / 86_400_000);
}

/** Off days between two tip dates. Consecutive nights are 0 rest days. */
export function restDaysBetween(previousDate: string, nextDate: string): number | null {
  const gap = daysBetweenIso(previousDate, nextDate);
  if (gap == null || gap < 1) return null;
  return gap - 1;
}

export function formatTipDate(isoDate: string): string {
  const time = utcNoon(isoDate);
  if (Number.isNaN(time)) return isoDate;
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(time));
}

export function formatRestOutlook(restDays: number | null): string {
  if (restDays == null) return "Rest not on file";
  if (restDays === 0) return "Back-to-back";
  if (restDays === 1) return "1 day rest";
  return `${restDays} days rest`;
}

export function formatHomeAway(home: boolean, opponent: string): string {
  return home ? `vs ${opponent}` : `at ${opponent}`;
}

export function lastDecidedDate(games: readonly DecidedGame[]): string | null {
  if (games.length === 0) return null;
  const sorted = [...games].sort((a, b) => a.date.localeCompare(b.date));
  return sorted[sorted.length - 1]?.date ?? null;
}

export function teamUpcomingOutlook(input: {
  team: string;
  remaining: readonly RemainingGame[];
  lastPlayed?: string | null;
  limit?: number;
}): TeamUpcomingGame[] {
  const team = input.team.toUpperCase();
  if (!TEAM_NAMES[team]) return [];
  const limit = input.limit ?? TEAM_UPCOMING_LIMIT;
  const games = input.remaining
    .filter((game) => game.home === team || game.away === team)
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id))
    .slice(0, Math.max(0, limit));

  let previous = input.lastPlayed && /^\d{4}-\d{2}-\d{2}$/.test(input.lastPlayed) ? input.lastPlayed : null;
  return games.map((game) => {
    const restDays = previous ? restDaysBetween(previous, game.date) : null;
    previous = game.date;
    return {
      id: game.id,
      date: game.date,
      opponent: game.home === team ? game.away : game.home,
      home: game.home === team,
      restDays,
      backToBack: restDays === 0,
    };
  });
}

export function teamRecentResults(games: readonly DecidedGame[], limit = TEAM_RESULTS_LIMIT): TeamRecentResult[] {
  return [...games]
    .sort((a, b) => b.date.localeCompare(a.date) || a.opponent.localeCompare(b.opponent))
    .slice(0, Math.max(0, limit))
    .map((game) => ({
      date: game.date,
      opponent: game.opponent,
      home: game.home,
      teamScore: game.teamScore,
      oppScore: game.oppScore,
      win: game.win,
    }));
}
