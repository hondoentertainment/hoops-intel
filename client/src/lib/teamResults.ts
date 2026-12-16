/** Decided regular-season games from the ESPN team schedule the slate proxy already uses. */

import { TEAM_NAMES } from "./identity";
import { normalizeTeam } from "./teamColors";
import {
  easternTipDate,
  isNbaCupChampionship,
  scheduleDocumentOk,
  seasonLabelFromSchedule,
} from "./seasonSchedule";

export interface DecidedGame {
  date: string;
  opponent: string;
  home: boolean;
  teamScore: number;
  oppScore: number;
  win: boolean;
}

export interface TeamResultsPayload {
  team: string;
  seasonLabel: string | null;
  games: DecidedGame[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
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

function opponentCode(raw: string): string {
  const upper = raw.trim().toUpperCase();
  const code = normalizeTeam(upper);
  if (TEAM_NAMES[code]) return code;
  return /^[A-Z]{2,3}$/.test(upper) ? upper : "";
}

/** Completed games for one club. The Cup championship is left out; it does not count in the standings. */
export function parseTeamSchedule(data: unknown, rawTeam: string): TeamResultsPayload | null {
  const team = normalizeTeam(rawTeam);
  if (!TEAM_NAMES[team]) return null;
  if (!scheduleDocumentOk(data) || !isRecord(data)) return null;
  const games: DecidedGame[] = [];
  for (const event of data.events as unknown[]) {
    if (!isRecord(event)) continue;
    const competition = Array.isArray(event.competitions) ? event.competitions[0] : null;
    if (!isRecord(competition) || isNbaCupChampionship(competition)) continue;
    const status = isRecord(competition.status) ? competition.status : {};
    const type = isRecord(status.type) ? status.type : {};
    const state = String(type.state ?? "");
    if (state !== "post" && type.completed !== true) continue;
    const competitors = Array.isArray(competition.competitors) ? competition.competitors.filter(isRecord) : [];
    if (competitors.length !== 2) continue;
    const sides = competitors.map((competitor) => {
      const club = isRecord(competitor.team) ? opponentCode(String(competitor.team.abbreviation ?? "")) : "";
      return { club, competitor };
    });
    const us = sides.find((side) => side.club === team);
    const them = sides.find((side) => side.club && side.club !== team);
    if (!us || !them) continue;
    const teamScore = scoreOf(us.competitor);
    const oppScore = scoreOf(them.competitor);
    if (teamScore == null || oppScore == null || teamScore === oppScore) continue;
    const scoreWin = teamScore > oppScore;
    if (typeof us.competitor.winner === "boolean" && us.competitor.winner !== scoreWin) continue;
    const stamp = String(competition.date ?? event.date ?? "");
    const date = easternTipDate(stamp);
    if (!date) continue;
    games.push({
      date,
      opponent: them.club,
      home: us.competitor.homeAway === "home",
      teamScore,
      oppScore,
      win: scoreWin,
    });
  }
  games.sort((a, b) => a.date.localeCompare(b.date) || a.opponent.localeCompare(b.opponent));
  return {
    team,
    seasonLabel: seasonLabelFromSchedule(data),
    games,
  };
}

export function readTeamResults(data: unknown): TeamResultsPayload | null {
  if (!isRecord(data)) return null;
  const team = normalizeTeam(String(data.team ?? ""));
  if (!TEAM_NAMES[team]) return null;
  if (!Array.isArray(data.games)) return null;
  const games: DecidedGame[] = [];
  for (const raw of data.games) {
    if (!isRecord(raw)) return null;
    const date = String(raw.date ?? "");
    const opponent = opponentCode(String(raw.opponent ?? ""));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !opponent) return null;
    if (typeof raw.home !== "boolean" || typeof raw.win !== "boolean") return null;
    const teamScore = scoreOf({ score: raw.teamScore });
    const oppScore = scoreOf({ score: raw.oppScore });
    if (teamScore == null || oppScore == null || teamScore === oppScore) return null;
    if ((teamScore > oppScore) !== raw.win) return null;
    games.push({ date, opponent, home: raw.home, teamScore, oppScore, win: raw.win });
  }
  const seasonLabel = typeof data.seasonLabel === "string" && data.seasonLabel.trim() ? data.seasonLabel.trim() : null;
  return { team, seasonLabel, games };
}

export interface ArcPoint {
  axis: string;
  label: string;
  value: number;
  wins: number;
  losses: number;
}

/** Running winning percentage after each decided game. Value is 0–1. */
export function recordArc(games: DecidedGame[]): ArcPoint[] {
  let wins = 0;
  let losses = 0;
  return games.map((game) => {
    if (game.win) wins += 1;
    else losses += 1;
    const played = wins + losses;
    const where = game.home ? "vs" : "at";
    return {
      axis: `${Number(game.date.slice(5, 7))}/${Number(game.date.slice(8, 10))}`,
      label: `${game.date} ${game.win ? "W" : "L"} ${where} ${game.opponent} ${game.teamScore}-${game.oppScore}`,
      value: wins / played,
      wins,
      losses,
    };
  });
}

export function arcRecord(games: DecidedGame[]): { wins: number; losses: number } {
  const wins = games.filter((game) => game.win).length;
  return { wins, losses: games.length - wins };
}
