// Anchor momentum games to the same finals the desk and Scores publish.
// A game that does not match teams, score, winner, and slate date is dropped.
// If the official slate cannot be verified, callers must fail closed.

import { canonicalNbaAbbrev, TEAM_ABBR_SET } from "./content-quality-constants.mjs";
import { isoToDisplayDate } from "./edition-date-alignment.mjs";

export const MOMENTUM_UNAVAILABLE_COPY = "Momentum unavailable for this slate.";

export function canonicalTeam(abbr) {
  return canonicalNbaAbbrev(String(abbr ?? "").trim());
}

export function espnDateFromGameId(gameId) {
  const match = String(gameId ?? "").match(/-(\d{8})$/);
  return match ? match[1] : null;
}

export function espnDateToIso(espnDate) {
  const match = String(espnDate ?? "").match(/^(\d{4})(\d{2})(\d{2})$/);
  return match ? `${match[1]}-${match[2]}-${match[3]}` : null;
}

export function displayDateFromEspn(espnDate) {
  return isoToDisplayDate(espnDateToIso(espnDate));
}

function integerScore(value) {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isSafeInteger(n) && n >= 0 ? n : null;
}

export function winnerFromScores(homeTeam, awayTeam, homeScore, awayScore) {
  if (homeScore === awayScore) return null;
  return awayScore > homeScore ? awayTeam : homeTeam;
}

export function normalizeFinal(row, slateEspnDate) {
  if (!row || typeof row !== "object") return null;
  const homeTeam = canonicalTeam(row.homeTeam ?? row.teams?.home);
  const awayTeam = canonicalTeam(row.awayTeam ?? row.teams?.away);
  const homeScore = integerScore(row.homeScore ?? row.finalScore?.home);
  const awayScore = integerScore(row.awayScore ?? row.finalScore?.away);
  if (!TEAM_ABBR_SET.has(homeTeam) || !TEAM_ABBR_SET.has(awayTeam) || homeTeam === awayTeam) {
    return null;
  }
  if (homeScore == null || awayScore == null || homeScore === awayScore) return null;
  const date = espnDateFromGameId(row.gameId) ?? slateEspnDate ?? null;
  if (!date || (slateEspnDate && date !== slateEspnDate)) return null;
  return {
    homeTeam,
    awayTeam,
    homeScore,
    awayScore,
    date,
    gameId: `${awayTeam}-${homeTeam}-${date}`,
    winner: winnerFromScores(homeTeam, awayTeam, homeScore, awayScore),
  };
}

export function finalsFromRows(rows, slateEspnDate) {
  if (!Array.isArray(rows)) return null;
  const finals = [];
  const seen = new Set();
  for (const row of rows) {
    if (row?.status && row.status !== "final") continue;
    const final = normalizeFinal(row, slateEspnDate);
    if (!final) continue;
    if (seen.has(final.gameId)) continue;
    seen.add(final.gameId);
    finals.push(final);
  }
  return finals;
}

export function deskFinalsForSlate(gameResults, slateEspnDate) {
  if (!Array.isArray(gameResults)) return null;
  if (gameResults.length === 0) return [];
  const dated = gameResults.filter((row) => espnDateFromGameId(row?.gameId) === slateEspnDate);
  if (dated.length === 0) return null;
  if (dated.length !== gameResults.length) return null;
  return finalsFromRows(dated, slateEspnDate);
}

/**
 * Prefer desk/Scores gameResults when they cover this slate.
 * Fall back to ESPN. If neither source can be verified, fail closed.
 */
export function resolveOfficialFinals({ espnGames, gameResults, slateEspnDate, espnError } = {}) {
  if (!/^\d{8}$/.test(String(slateEspnDate ?? ""))) {
    return { ok: false, reason: "slate date is missing or invalid" };
  }

  const desk = deskFinalsForSlate(gameResults, slateEspnDate);
  const espn = espnError ? null : finalsFromRows(espnGames, slateEspnDate);

  if (desk && espn) {
    const deskIds = new Set(desk.map((g) => g.gameId));
    const espnIds = new Set(espn.map((g) => g.gameId));
    const sameCount = desk.length === espn.length;
    const sameIds = sameCount && desk.every((g) => espnIds.has(g.gameId));
    const scoresMatch =
      sameIds &&
      desk.every((final) => {
        const other = espn.find((g) => g.gameId === final.gameId);
        return (
          other &&
          other.homeScore === final.homeScore &&
          other.awayScore === final.awayScore &&
          other.winner === final.winner
        );
      });
    if (!scoresMatch) {
      return { ok: false, reason: "desk finals and ESPN finals do not match" };
    }
    return { ok: true, finals: desk, source: "desk+espn" };
  }

  if (desk) return { ok: true, finals: desk, source: "desk" };
  if (espn) {
    // A 200 with zero completed games is not proof of an off night unless
    // the desk slate also confirms it. Otherwise keep the previous file.
    if (espn.length === 0) {
      return {
        ok: false,
        reason: "ESPN returned no completed games and desk finals could not confirm an empty slate",
      };
    }
    return { ok: true, finals: espn, source: "espn" };
  }
  return {
    ok: false,
    reason: espnError
      ? `real finals could not be verified (${espnError})`
      : "real finals could not be verified",
  };
}

export function momentumGameMatchesFinal(game, final) {
  if (!game || !final) return false;
  const homeTeam = canonicalTeam(game.teams?.home);
  const awayTeam = canonicalTeam(game.teams?.away);
  const homeScore = integerScore(game.finalScore?.home);
  const awayScore = integerScore(game.finalScore?.away);
  const date = espnDateFromGameId(game.gameId);
  if (homeTeam !== final.homeTeam || awayTeam !== final.awayTeam) return false;
  if (homeScore !== final.homeScore || awayScore !== final.awayScore) return false;
  if (date !== final.date) return false;
  const winner = winnerFromScores(homeTeam, awayTeam, homeScore, awayScore);
  return winner === final.winner;
}

function remainingTeams(games) {
  return new Set(games.flatMap((game) => [canonicalTeam(game.teams?.home), canonicalTeam(game.teams?.away)]));
}

function closestGameId(games) {
  if (!games.length) return "";
  return [...games].sort((a, b) => {
    const marginA = Math.abs((a.finalScore?.home ?? 0) - (a.finalScore?.away ?? 0));
    const marginB = Math.abs((b.finalScore?.home ?? 0) - (b.finalScore?.away ?? 0));
    return marginA - marginB;
  })[0].gameId;
}

function clutchFromRemaining(games, previous) {
  const teams = remainingTeams(games);
  if (
    previous?.player &&
    previous?.team &&
    teams.has(canonicalTeam(previous.team)) &&
    games.some((game) =>
      (game.clutchPlays ?? []).some(
        (play) => play.player === previous.player && canonicalTeam(play.team) === canonicalTeam(previous.team),
      ),
    )
  ) {
    return previous;
  }

  // clutchRating is a 0-100 editorial score. Do not invent one from a WP shift
  // when the original performer was on a dropped game.
  return null;
}

export function unavailableMomentum({ generatedDate, slateEspnDate, reason } = {}) {
  const date = displayDateFromEspn(slateEspnDate) ?? "";
  return {
    generatedDate: generatedDate ?? "",
    date,
    games: [],
    gameOfTheNight: "",
    topClutchPerformer: null,
    unavailable: true,
    unavailableReason: reason || MOMENTUM_UNAVAILABLE_COPY,
  };
}

export function filterMomentumAgainstFinals(data, finals, { generatedDate, slateEspnDate } = {}) {
  if (!Array.isArray(finals)) {
    return unavailableMomentum({
      generatedDate,
      slateEspnDate,
      reason: MOMENTUM_UNAVAILABLE_COPY,
    });
  }

  const kept = [];
  const dropped = [];
  for (const game of data?.games ?? []) {
    const match = finals.find((final) => momentumGameMatchesFinal(game, final));
    if (match) kept.push(game);
    else dropped.push(game);
  }

  if (kept.length === 0) {
    return {
      ...unavailableMomentum({
        generatedDate: generatedDate ?? data?.generatedDate,
        slateEspnDate,
        reason: MOMENTUM_UNAVAILABLE_COPY,
      }),
      dropped,
    };
  }

  const gameOfTheNight = kept.some((game) => game.gameId === data?.gameOfTheNight)
    ? data.gameOfTheNight
    : closestGameId(kept);

  return {
    generatedDate: generatedDate ?? data?.generatedDate ?? "",
    date: displayDateFromEspn(slateEspnDate) ?? data?.date ?? "",
    games: kept,
    gameOfTheNight,
    topClutchPerformer: clutchFromRemaining(kept, data?.topClutchPerformer),
    unavailable: false,
    dropped,
  };
}

function tsLiteral(value, indent = 0) {
  const pad = "  ".repeat(indent);
  const inner = "  ".repeat(indent + 1);
  if (value === null) return "null";
  if (typeof value === "string") return JSON.stringify(value);
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (Array.isArray(value)) {
    if (value.length === 0) return "[]";
    return `[\n${value.map((item) => `${inner}${tsLiteral(item, indent + 1)}`).join(",\n")},\n${pad}]`;
  }
  const entries = Object.entries(value).filter(([, item]) => item !== undefined);
  if (entries.length === 0) return "{}";
  return `{\n${entries
    .map(([key, item]) => `${inner}${key}: ${tsLiteral(item, indent + 1)}`)
    .join(",\n")},\n${pad}}`;
}

export function serializeMomentumModule(data) {
  const payload = {
    generatedDate: data.generatedDate,
    date: data.date,
    gameOfTheNight: data.gameOfTheNight ?? "",
    topClutchPerformer: data.topClutchPerformer ?? null,
    games: data.games ?? [],
    unavailable: Boolean(data.unavailable) || !(data.games ?? []).length,
    unavailableReason:
      data.unavailableReason ||
      (!(data.games ?? []).length ? MOMENTUM_UNAVAILABLE_COPY : undefined),
  };
  if (!payload.unavailable) delete payload.unavailableReason;

  return `// Momentum Engine — Real-time narrative momentum shifts
// Last updated: ${payload.date}
// Live at: https://hoopsintel.net/momentum

export interface MomentumSwing {
  gameId: string;
  teams: { home: string; away: string };
  finalScore: { home: number; away: number };
  swings: {
    quarter: string;
    timestamp: string;
    description: string;
    runScore: string;
    momentum: "home" | "away";
    keyPlayer: string;
    impact: "game-changing" | "significant" | "notable";
  }[];
  clutchPlays: {
    player: string;
    team: string;
    description: string;
    timeRemaining: string;
    winProbabilityShift: number;
  }[];
  narrative: string;
}

export interface MomentumData {
  generatedDate: string;
  date: string;
  games: MomentumSwing[];
  gameOfTheNight: string;
  topClutchPerformer: { player: string; team: string; clutchRating: number; description: string } | null;
  unavailable?: boolean;
  unavailableReason?: string;
}

export const momentumData: MomentumData = ${tsLiteral(payload)};
`;
}
