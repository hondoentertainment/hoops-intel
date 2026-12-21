import type { RemainingGame } from "./playoffPicture";
import type { SeasonSchedule } from "./seasonSchedule";
import {
  PLAYIN_CUTOFF_SEED,
  PLAYOFF_CUTOFF_SEED,
  TEAMS_PER_CONFERENCE,
  allStandingRows,
  type ConferenceId,
  type NbaStandings,
  type StandingRow,
} from "./standings";

/** First seed outside a guaranteed playoff berth. Magic vs this seed locks top 6. */
export const MAGIC_PLAYOFF_SEED = PLAYOFF_CUTOFF_SEED + 1;
/** First seed outside the play-in. Magic vs this seed locks a play-in spot. */
export const MAGIC_PLAYIN_SEED = PLAYIN_CUTOFF_SEED + 1;

export type SosCue = "hardest" | "easiest";

export interface TeamRace {
  team: string;
  seed: number;
  conf: ConferenceId;
  wins: number;
  losses: number;
  remaining: number | null;
  /** Games behind the 6th seed. Seeds 7–15 only. */
  gb6: number | null;
  /** Games behind the 10th seed. Seeds 11–15 only. */
  gb10: number | null;
  /** Games ahead of the 7th seed. Seeds 1–6 only. */
  cushion7: number | null;
  /** Games ahead of the 11th seed. Seeds 1–10 only. */
  cushion11: number | null;
  /** Pre-tiebreaker magic to finish with more wins than the current 7th seed. */
  magicPlayoff: number | null;
  /** Pre-tiebreaker magic to finish with more wins than the current 11th seed. */
  magicPlayIn: number | null;
  /** Pre-tiebreaker elimination number against the current 6th seed. */
  elimPlayoff: number | null;
  /** Pre-tiebreaker elimination number against the current 10th seed. */
  elimPlayIn: number | null;
  sos: number | null;
  sosCue: SosCue | null;
}

export interface ConferenceRace {
  conf: ConferenceId;
  sixth: string;
  seventh: string;
  tenth: string;
  eleventh: string;
  teams: TeamRace[];
}

export interface StandingsRace {
  east: ConferenceRace;
  west: ConferenceRace;
  remainingGames: number | null;
  scheduleReady: boolean;
}

export const STANDINGS_RACE_LEGEND =
  "Cutlines use current ESPN wins and losses. Magic and elimination numbers are pre-tiebreaker: they count wins only and do not apply NBA tiebreakers. SOS is the average current win percentage of remaining opponents.";

function gamesBehind(chaser: StandingRow, leader: StandingRow): number {
  return (leader.wins - chaser.wins + (chaser.losses - leader.losses)) / 2;
}

function remainingCounts(games: readonly RemainingGame[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const game of games) {
    counts.set(game.home, (counts.get(game.home) ?? 0) + 1);
    counts.set(game.away, (counts.get(game.away) ?? 0) + 1);
  }
  return counts;
}

function remainingOpponents(team: string, games: readonly RemainingGame[]): string[] {
  const opponents: string[] = [];
  for (const game of games) {
    if (game.home === team) opponents.push(game.away);
    else if (game.away === team) opponents.push(game.home);
  }
  return opponents;
}

function magicToFinishAhead(teamWins: number, rivalWins: number, rivalRemaining: number): number {
  return rivalWins + rivalRemaining - teamWins + 1;
}

function eliminationAgainst(teamWins: number, teamRemaining: number, rivalWins: number): number {
  return teamWins + teamRemaining - rivalWins + 1;
}

function seedRow(rows: StandingRow[], seed: number): StandingRow | null {
  return rows.find((row) => row.seed === seed) ?? null;
}

function conferenceRace(
  conf: ConferenceId,
  rows: StandingRow[],
  pctByTeam: Map<string, number>,
  games: readonly RemainingGame[] | null,
  remaining: Map<string, number> | null,
): ConferenceRace {
  const ordered = [...rows].sort((a, b) => a.seed - b.seed);
  const sixth = seedRow(ordered, PLAYOFF_CUTOFF_SEED);
  const seventh = seedRow(ordered, MAGIC_PLAYOFF_SEED);
  const tenth = seedRow(ordered, PLAYIN_CUTOFF_SEED);
  const eleventh = seedRow(ordered, MAGIC_PLAYIN_SEED);
  if (!sixth || !seventh || !tenth || !eleventh || ordered.length !== TEAMS_PER_CONFERENCE) {
    throw new Error(`Standings race needs seeds 1 through ${TEAMS_PER_CONFERENCE} in the ${conf}`);
  }

  const teams = ordered.map((row) => {
    const rem = remaining ? (remaining.get(row.team) ?? 0) : null;
    const seventhRem = remaining ? (remaining.get(seventh.team) ?? 0) : null;
    const eleventhRem = remaining ? (remaining.get(eleventh.team) ?? 0) : null;
    const opponents = games ? remainingOpponents(row.team, games) : [];
    const knownPcts = opponents
      .map((opp) => pctByTeam.get(opp))
      .filter((value): value is number => typeof value === "number" && Number.isFinite(value));
    const sos = games && knownPcts.length > 0 ? knownPcts.reduce((sum, value) => sum + value, 0) / knownPcts.length : null;

    return {
      team: row.team,
      seed: row.seed,
      conf,
      wins: row.wins,
      losses: row.losses,
      remaining: rem,
      gb6: row.seed > PLAYOFF_CUTOFF_SEED ? gamesBehind(row, sixth) : null,
      gb10: row.seed > PLAYIN_CUTOFF_SEED ? gamesBehind(row, tenth) : null,
      cushion7: row.seed <= PLAYOFF_CUTOFF_SEED ? gamesBehind(seventh, row) : null,
      cushion11: row.seed <= PLAYIN_CUTOFF_SEED ? gamesBehind(eleventh, row) : null,
      magicPlayoff:
        rem != null && seventhRem != null && row.team !== seventh.team
          ? magicToFinishAhead(row.wins, seventh.wins, seventhRem)
          : null,
      magicPlayIn:
        rem != null && eleventhRem != null && row.team !== eleventh.team
          ? magicToFinishAhead(row.wins, eleventh.wins, eleventhRem)
          : null,
      elimPlayoff:
        rem != null && row.team !== sixth.team ? eliminationAgainst(row.wins, rem, sixth.wins) : null,
      elimPlayIn:
        rem != null && row.team !== tenth.team ? eliminationAgainst(row.wins, rem, tenth.wins) : null,
      sos,
      sosCue: null,
    } satisfies TeamRace;
  });

  return {
    conf,
    sixth: sixth.team,
    seventh: seventh.team,
    tenth: tenth.team,
    eleventh: eleventh.team,
    teams,
  };
}

function applySosCues(teams: TeamRace[]): TeamRace[] {
  const scored = teams.filter((row) => row.sos != null);
  if (scored.length < 2) return teams;
  const values = scored.map((row) => row.sos as number);
  const hardest = Math.max(...values);
  const easiest = Math.min(...values);
  if (hardest === easiest) return teams;
  return teams.map((row) => {
    if (row.sos == null) return row;
    if (row.sos === hardest) return { ...row, sosCue: "hardest" };
    if (row.sos === easiest) return { ...row, sosCue: "easiest" };
    return row;
  });
}

/** Incomplete or missing slates stay unused so remaining-game math does not treat an outage as zero games left. */
export function remainingGamesForRace(schedule: SeasonSchedule | null): RemainingGame[] | null {
  if (!schedule?.complete) return null;
  return schedule.games;
}

/** Build play-in cutlines, simple magic/elimination numbers, remaining games, and SOS. */
export function computeStandingsRace(
  standings: NbaStandings,
  games: readonly RemainingGame[] | null,
): StandingsRace {
  const pctByTeam = new Map(allStandingRows(standings).map((row) => [row.team, row.pctValue]));
  const remaining = games ? remainingCounts(games) : null;
  const east = conferenceRace("east", standings.east, pctByTeam, games, remaining);
  const west = conferenceRace("west", standings.west, pctByTeam, games, remaining);
  const marked = applySosCues([...east.teams, ...west.teams]);
  const byTeam = new Map(marked.map((row) => [row.team, row]));
  return {
    east: { ...east, teams: east.teams.map((row) => byTeam.get(row.team) ?? row) },
    west: { ...west, teams: west.teams.map((row) => byTeam.get(row.team) ?? row) },
    remainingGames: games ? games.length : null,
    scheduleReady: games != null,
  };
}

export function raceRows(race: StandingsRace): TeamRace[] {
  return [...race.east.teams, ...race.west.teams];
}

export function raceForTeam(race: StandingsRace, team: string): TeamRace | null {
  return raceRows(race).find((row) => row.team === team) ?? null;
}

export function formatRaceGames(value: number | null): string {
  if (value == null || value === 0) return "—";
  const rounded = Math.round(value * 2) / 2;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

export function formatMagic(value: number | null): string {
  if (value == null) return "—";
  if (value <= 0) return "—";
  return String(value);
}

export function formatElim(value: number | null): string {
  if (value == null) return "—";
  if (value <= 0) return "E";
  return String(value);
}

export function formatRemaining(value: number | null): string {
  if (value == null) return "—";
  return String(value);
}

export function formatSos(value: number | null): string {
  if (value == null || !Number.isFinite(value)) return "—";
  const fixed = value.toFixed(3);
  return fixed.startsWith("0") ? fixed.slice(1) : fixed;
}

export function magicClinched(value: number | null): boolean {
  return value != null && value <= 0;
}

export function cutlineSummary(row: TeamRace): string {
  if (row.seed <= PLAYOFF_CUTOFF_SEED) {
    return `+7 ${formatRaceGames(row.cushion7)} · +11 ${formatRaceGames(row.cushion11)}`;
  }
  if (row.seed <= PLAYIN_CUTOFF_SEED) {
    return `GB6 ${formatRaceGames(row.gb6)} · +11 ${formatRaceGames(row.cushion11)}`;
  }
  return `GB6 ${formatRaceGames(row.gb6)} · GB10 ${formatRaceGames(row.gb10)}`;
}

export function formatWinLoss(wins: number, losses: number): string {
  return `${wins}-${losses}`;
}

function seedOrdinal(seed: number): string {
  return `${seed}th`;
}

export function formatUpOnSeed(value: number | null, seed: number): string {
  if (value == null) return "—";
  if (value === 0) return `Level with ${seedOrdinal(seed)}`;
  return `+${formatRaceGames(value)} up on ${seedOrdinal(seed)}`;
}

export function formatGbOfSeed(value: number | null, seed: number): string {
  if (value == null) return "—";
  if (value === 0) return `Level with ${seedOrdinal(seed)}`;
  return `${formatRaceGames(value)} GB of ${seedOrdinal(seed)}`;
}

/** Two plain-English cutline lines for a mobile race card. */
export function raceCutlineLines(row: TeamRace): [string, string] {
  if (row.seed <= PLAYOFF_CUTOFF_SEED) {
    return [formatUpOnSeed(row.cushion7, MAGIC_PLAYOFF_SEED), formatUpOnSeed(row.cushion11, MAGIC_PLAYIN_SEED)];
  }
  if (row.seed <= PLAYIN_CUTOFF_SEED) {
    return [formatGbOfSeed(row.gb6, PLAYOFF_CUTOFF_SEED), formatUpOnSeed(row.cushion11, MAGIC_PLAYIN_SEED)];
  }
  return [formatGbOfSeed(row.gb6, PLAYOFF_CUTOFF_SEED), formatGbOfSeed(row.gb10, PLAYIN_CUTOFF_SEED)];
}

function primaryMagic(row: TeamRace): number | null {
  return row.seed <= PLAYIN_CUTOFF_SEED ? row.magicPlayoff : row.magicPlayIn;
}

function primaryElim(row: TeamRace): number | null {
  return row.seed <= PLAYIN_CUTOFF_SEED ? row.elimPlayoff : row.elimPlayIn;
}

/** Compact mobile summary: Magic, elimination, games left, SOS. */
export function raceSummaryLine(row: TeamRace): string {
  const sos = formatSos(row.sos);
  const cue = row.sosCue === "hardest" ? " · Hardest" : row.sosCue === "easiest" ? " · Easiest" : "";
  return `Magic ${formatMagic(primaryMagic(row))} · Elim ${formatElim(primaryElim(row))} · ${formatRemaining(row.remaining)} left · ${sos} SOS${cue}`;
}

export interface RaceStackCell {
  primary: string;
  secondary: string;
}

function cushionPrimary(value: number | null): string {
  const games = formatRaceGames(value);
  return games === "—" ? "—" : `++${games} cushion`;
}

function gbPrimary(value: number | null): string {
  const games = formatRaceGames(value);
  return games === "—" ? "—" : `${games} GB`;
}

function eliminationSecondary(value: number | null): string {
  if (value == null) return "—";
  return `elimination ${formatElim(value)}`;
}

export function topSixRaceCell(row: TeamRace): RaceStackCell {
  if (row.seed <= PLAYOFF_CUTOFF_SEED) {
    return {
      primary: cushionPrimary(row.cushion7),
      secondary: row.seed === PLAYOFF_CUTOFF_SEED ? "holds 6th" : eliminationSecondary(row.elimPlayoff),
    };
  }
  return {
    primary: gbPrimary(row.gb6),
    secondary: eliminationSecondary(row.elimPlayoff),
  };
}

export function topTenRaceCell(row: TeamRace): RaceStackCell {
  if (row.seed <= PLAYIN_CUTOFF_SEED) {
    return {
      primary: cushionPrimary(row.cushion11),
      secondary: row.seed === PLAYIN_CUTOFF_SEED ? "holds 10th" : eliminationSecondary(row.elimPlayIn),
    };
  }
  return {
    primary: gbPrimary(row.gb10),
    secondary: eliminationSecondary(row.elimPlayIn),
  };
}

export function magicRaceCell(row: TeamRace): RaceStackCell {
  return {
    primary: `${formatMagic(row.magicPlayoff)} · ${formatMagic(row.magicPlayIn)}`,
    secondary: "top 6 · top 10",
  };
}

export function formatSosCell(row: TeamRace): string {
  const sos = formatSos(row.sos);
  if (row.sosCue === "hardest") return `${sos} · Hardest`;
  if (row.sosCue === "easiest") return `${sos} · Easiest`;
  return sos;
}
