import { isoToDisplayDate } from "./dataTrust";
import { normalizeTeam } from "./teamColors";
import type { MomentumData, MomentumSwing } from "./momentumData";

export const MOMENTUM_UNAVAILABLE_COPY = "Momentum unavailable for this slate.";

export type DeskFinal = {
  homeTeam: string;
  awayTeam: string;
  homeScore: number;
  awayScore: number;
  status?: string;
  gameId?: string;
};

export type VerifiedMomentumView = {
  date: string;
  games: MomentumSwing[];
  gameOfTheNight: string;
  topClutchPerformer: MomentumData["topClutchPerformer"];
  unavailable: boolean;
  unavailableReason: string;
  lastProcessed: string;
};

function lastProcessedLabel(data: MomentumData): string {
  if (data.date) return data.date;
  const iso = String(data.generatedDate ?? "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return iso ? isoToDisplayDate(data.generatedDate) ?? data.generatedDate : data.generatedDate || "";
}

function espnDateFromGameId(gameId: string | undefined): string | null {
  const match = String(gameId ?? "").match(/-(\d{8})$/);
  return match ? match[1]! : null;
}

function espnDateToIso(espnDate: string): string | null {
  const match = espnDate.match(/^(\d{4})(\d{2})(\d{2})$/);
  return match ? `${match[1]}-${match[2]}-${match[3]}` : null;
}

function winnerFromScores(homeTeam: string, awayTeam: string, homeScore: number, awayScore: number): string | null {
  if (homeScore === awayScore) return null;
  return awayScore > homeScore ? awayTeam : homeTeam;
}

function slateFromDeskFinals(gameResults: DeskFinal[]): { espnDate: string; displayDate: string } | null {
  if (!Array.isArray(gameResults) || gameResults.length === 0) return null;
  const dates = new Set(
    gameResults.map((row) => espnDateFromGameId(row.gameId)).filter((value): value is string => Boolean(value)),
  );
  if (dates.size !== 1) return null;
  const espnDate = [...dates][0]!;
  const displayDate = isoToDisplayDate(espnDateToIso(espnDate));
  if (!displayDate) return null;
  return { espnDate, displayDate };
}

function deskFinals(gameResults: DeskFinal[], slateEspnDate: string) {
  return gameResults
    .filter((row) => !row.status || row.status === "final")
    .map((row) => {
      const homeTeam = normalizeTeam(row.homeTeam);
      const awayTeam = normalizeTeam(row.awayTeam);
      const date = espnDateFromGameId(row.gameId);
      if (date !== slateEspnDate) return null;
      if (!Number.isSafeInteger(row.homeScore) || !Number.isSafeInteger(row.awayScore)) return null;
      if (row.homeScore === row.awayScore) return null;
      return {
        homeTeam,
        awayTeam,
        homeScore: row.homeScore,
        awayScore: row.awayScore,
        date,
        winner: winnerFromScores(homeTeam, awayTeam, row.homeScore, row.awayScore),
      };
    })
    .filter((row): row is NonNullable<typeof row> => Boolean(row));
}

export function momentumGameMatchesDeskFinal(game: MomentumSwing, final: ReturnType<typeof deskFinals>[number]): boolean {
  const homeTeam = normalizeTeam(game.teams.home);
  const awayTeam = normalizeTeam(game.teams.away);
  const date = espnDateFromGameId(game.gameId);
  if (homeTeam !== final.homeTeam || awayTeam !== final.awayTeam) return false;
  if (game.finalScore.home !== final.homeScore || game.finalScore.away !== final.awayScore) return false;
  if (date !== final.date) return false;
  return winnerFromScores(homeTeam, awayTeam, game.finalScore.home, game.finalScore.away) === final.winner;
}

function remainingTopClutch(
  games: MomentumSwing[],
  previous: MomentumData["topClutchPerformer"],
): MomentumData["topClutchPerformer"] {
  const teams = new Set(games.flatMap((game) => [normalizeTeam(game.teams.home), normalizeTeam(game.teams.away)]));
  if (
    previous?.player &&
    previous.team &&
    teams.has(normalizeTeam(previous.team)) &&
    games.some((game) =>
      game.clutchPlays.some(
        (play) => play.player === previous.player && normalizeTeam(play.team) === normalizeTeam(previous.team),
      ),
    )
  ) {
    return previous;
  }
  return null;
}

function closestGameId(games: MomentumSwing[]): string {
  if (!games.length) return "";
  return [...games].sort((a, b) => {
    const marginA = Math.abs(a.finalScore.home - a.finalScore.away);
    const marginB = Math.abs(b.finalScore.home - b.finalScore.away);
    return marginA - marginB;
  })[0]!.gameId;
}

export function unavailableMomentumView(
  displayDate: string,
  reason = MOMENTUM_UNAVAILABLE_COPY,
  lastProcessed = "",
): VerifiedMomentumView {
  return {
    date: displayDate,
    games: [],
    gameOfTheNight: "",
    topClutchPerformer: null,
    unavailable: true,
    unavailableReason: reason,
    lastProcessed,
  };
}

/** Keep only momentum games that match the desk/Scores finals for this slate. */
export function verifiedMomentumView(data: MomentumData, gameResults: DeskFinal[]): VerifiedMomentumView {
  const lastProcessed = lastProcessedLabel(data);
  const slate = slateFromDeskFinals(gameResults);
  if (!slate) {
    return unavailableMomentumView(data.date || "", MOMENTUM_UNAVAILABLE_COPY, lastProcessed);
  }

  const finals = deskFinals(gameResults, slate.espnDate);
  if (finals.length === 0) {
    return unavailableMomentumView(slate.displayDate, MOMENTUM_UNAVAILABLE_COPY, lastProcessed);
  }

  const games = (data.games ?? []).filter((game) => finals.some((final) => momentumGameMatchesDeskFinal(game, final)));
  if (games.length === 0) {
    return unavailableMomentumView(slate.displayDate, MOMENTUM_UNAVAILABLE_COPY, lastProcessed);
  }

  const gameOfTheNight = games.some((game) => game.gameId === data.gameOfTheNight)
    ? data.gameOfTheNight
    : closestGameId(games);

  return {
    date: slate.displayDate,
    games,
    gameOfTheNight,
    topClutchPerformer: remainingTopClutch(games, data.topClutchPerformer),
    unavailable: false,
    unavailableReason: "",
    lastProcessed,
  };
}
