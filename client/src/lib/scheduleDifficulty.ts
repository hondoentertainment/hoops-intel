/** Remaining-schedule difficulty from the ESPN slate and the ESPN standings table. */

import { TEAM_NAMES } from "./identity";
import { winPct } from "./playoffPicture";
import type { RemainingGame } from "./playoffPicture";
import { zoneLabel, type StandingRow } from "./standings";

export interface DifficultyRow {
  date: string;
  when: string;
  where: string;
  record: string;
  zone: string;
}

export interface ScheduleDifficulty {
  remaining: number;
  matched: number;
  unmatched: number;
  avgOppPct: number | null;
  ownPct: number | null;
  topSeeds: number;
  sentence: string;
  next: DifficultyRow[];
  more: number;
}

const NEXT_ROWS = 6;
const EDGE = 0.02;

export function formatWinPct(pct: number): string {
  if (!Number.isFinite(pct)) return "—";
  const fixed = pct.toFixed(3);
  return fixed.startsWith("0") ? fixed.slice(1) : fixed;
}

export function slateDateLabel(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(date);
}

function tone(avg: number, own: number): "harder than" | "easier than" | "in line with" {
  const delta = avg - own;
  if (delta > EDGE) return "harder than";
  if (delta < -EDGE) return "easier than";
  return "in line with";
}

export function scheduleDifficulty(input: {
  team: string;
  name: string;
  games: RemainingGame[];
  board: StandingRow[];
}): ScheduleDifficulty | null {
  const team = input.team;
  if (!TEAM_NAMES[team]) return null;
  const own = input.board.find((row) => row.team === team);
  if (!own) return null;
  const byTeam = new Map(input.board.map((row) => [row.team, row]));
  const involved = input.games
    .filter((game) => game.home === team || game.away === team)
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));

  if (involved.length === 0) {
    return {
      remaining: 0,
      matched: 0,
      unmatched: 0,
      avgOppPct: null,
      ownPct: winPct(own.wins, own.losses),
      topSeeds: 0,
      sentence: `The ESPN slate has no remaining regular-season games for ${input.name}.`,
      next: [],
      more: 0,
    };
  }

  const matched: { game: RemainingGame; opponent: StandingRow; home: boolean }[] = [];
  let unmatched = 0;
  for (const game of involved) {
    const home = game.home === team;
    const code = home ? game.away : game.home;
    const opponent = byTeam.get(code);
    if (!opponent) {
      unmatched += 1;
      continue;
    }
    matched.push({ game, opponent, home });
  }

  const ownPct = winPct(own.wins, own.losses);
  if (matched.length === 0) {
    return {
      remaining: involved.length,
      matched: 0,
      unmatched,
      avgOppPct: null,
      ownPct,
      topSeeds: 0,
      sentence: `The slate lists ${involved.length} remaining game${involved.length === 1 ? "" : "s"}, but none of the opponents are on the standings table, so this page is not averaging them.`,
      next: [],
      more: 0,
    };
  }

  const avg = matched.reduce((sum, row) => sum + winPct(row.opponent.wins, row.opponent.losses), 0) / matched.length;
  const topSeeds = matched.filter((row) => row.opponent.zone === "playoff").length;
  const next = matched.slice(0, NEXT_ROWS).map((row) => ({
    date: row.game.date,
    when: slateDateLabel(row.game.date),
    where: `${row.home ? "vs" : "at"} ${row.opponent.team}`,
    record: `${row.opponent.wins}-${row.opponent.losses}`,
    zone: zoneLabel(row.opponent.zone),
  }));
  const leftOut =
    unmatched > 0
      ? ` ${unmatched} remaining game${unmatched === 1 ? "" : "s"} had no standings row and ${unmatched === 1 ? "is" : "are"} left out of that average.`
      : "";
  const seedWord = topSeeds === 1 ? "is" : "are";
  return {
    remaining: involved.length,
    matched: matched.length,
    unmatched,
    avgOppPct: avg,
    ownPct,
    topSeeds,
    sentence: `The ${matched.length} remaining game${matched.length === 1 ? "" : "s"} with a standings row are against opponents who are a combined ${formatWinPct(avg)}. That slate is ${tone(avg, ownPct)} this club's ${formatWinPct(ownPct)}. ${topSeeds} of those opponents ${seedWord} currently a top-six seed.${leftOut}`,
    next,
    more: Math.max(0, matched.length - NEXT_ROWS),
  };
}
