import {
  deskRaceScore,
  MVP_MIN_GAMES,
  RACE_LIMIT,
  type AwardPlayerInput,
  type RaceCandidate,
} from "./awardRaces";
import { LEADER_QUERIES, type LeaderQuery } from "./leagueLeaders";

export const POWER_COUNT_OPTIONS = [5, 10, 15, 30] as const;
export type PowerCount = (typeof POWER_COUNT_OPTIONS)[number];

export const AWARD_LADDER_RACES = [
  { id: "mvp", label: "MVP" },
  { id: "roy", label: "ROY" },
  { id: "dpoy", label: "DPOY" },
] as const;
export type AwardLadderRace = (typeof AWARD_LADDER_RACES)[number]["id"];

export const STANDINGS_CONFERENCES = [
  { id: "east", label: "East" },
  { id: "west", label: "West" },
  { id: "both", label: "Both" },
] as const;
export type StandingsConference = (typeof STANDINGS_CONFERENCES)[number]["id"];

export type LeaderCategory = LeaderQuery["id"];

export interface EmbedExtras {
  count?: PowerCount;
  race?: AwardLadderRace;
  category?: LeaderCategory;
  conference?: StandingsConference;
}

export const SEASON_WIDGET_IDS = [
  "power-rankings",
  "awards-ladder",
  "league-leaders",
  "conference-standings",
  "playoff-picture",
] as const;

export type SeasonWidgetId = (typeof SEASON_WIDGET_IDS)[number];

export const SEASON_WIDGET_FLAGSHIP: Record<SeasonWidgetId, string> = {
  "power-rankings": "/power-rankings",
  "awards-ladder": "/awards",
  "league-leaders": "/league-leaders",
  "conference-standings": "/standings",
  "playoff-picture": "/tools/playoff-picture",
};

export const DPOY_MIN_GAMES = MVP_MIN_GAMES;

export function isSeasonWidgetId(value: string | undefined): value is SeasonWidgetId {
  return SEASON_WIDGET_IDS.includes(value as SeasonWidgetId);
}

export function widgetsPageHref(id: SeasonWidgetId | "player-health"): string {
  return `/widgets?widget=${id}`;
}

export function parsePowerCount(raw: string | null | undefined): PowerCount {
  const value = Number(raw);
  return POWER_COUNT_OPTIONS.includes(value as PowerCount) ? (value as PowerCount) : 10;
}

export function parseAwardRace(raw: string | null | undefined): AwardLadderRace {
  return raw === "roy" || raw === "dpoy" || raw === "mvp" ? raw : "mvp";
}

export function parseLeaderCategory(raw: string | null | undefined): LeaderCategory {
  return LEADER_QUERIES.some((query) => query.id === raw) ? (raw as LeaderCategory) : "points";
}

export function parseStandingsConference(raw: string | null | undefined): StandingsConference {
  return raw === "east" || raw === "west" || raw === "both" ? raw : "both";
}

export function extrasFromSearch(id: string, search: string): EmbedExtras {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  if (id === "power-rankings") return { count: parsePowerCount(params.get("count")) };
  if (id === "awards-ladder") return { race: parseAwardRace(params.get("race")) };
  if (id === "league-leaders") return { category: parseLeaderCategory(params.get("category")) };
  if (id === "conference-standings") return { conference: parseStandingsConference(params.get("conference")) };
  return {};
}

export function extrasSearchParams(extras: EmbedExtras | undefined): URLSearchParams {
  const params = new URLSearchParams();
  if (!extras) return params;
  if (extras.count != null) params.set("count", String(extras.count));
  if (extras.race) params.set("race", extras.race);
  if (extras.category) params.set("category", extras.category);
  if (extras.conference) params.set("conference", extras.conference);
  return params;
}

export function extrasDataAttributes(extras: EmbedExtras | undefined): string {
  if (!extras) return "";
  const parts: string[] = [];
  if (extras.count != null) parts.push(`data-count="${extras.count}"`);
  if (extras.race) parts.push(`data-race="${extras.race}"`);
  if (extras.category) parts.push(`data-category="${extras.category}"`);
  if (extras.conference) parts.push(`data-conference="${extras.conference}"`);
  return parts.length ? ` ${parts.join(" ")}` : "";
}

/** Desk DPOY board from ESPN rebounds, steals, and blocks. Missing team records stay off. */
export function dpoyBox(player: Pick<AwardPlayerInput, "rpg" | "spg" | "bpg">): number {
  return player.rpg + player.spg * 2 + player.bpg * 2;
}

export function dpoyLine(player: Pick<AwardPlayerInput, "rpg" | "spg" | "bpg">): string {
  return `${player.rpg.toFixed(1)} rebounds, ${player.spg.toFixed(1)} steals, ${player.bpg.toFixed(1)} blocks per game`;
}

export function rankDpoy(
  players: AwardPlayerInput[],
  winPct: Map<string, number>,
  minGames = DPOY_MIN_GAMES,
): { ranked: RaceCandidate[]; omittedTeam: number } {
  let omittedTeam = 0;
  const pool: RaceCandidate[] = [];
  for (const player of players) {
    if (player.games < minGames) continue;
    const pct = winPct.get(player.team);
    if (pct == null) {
      omittedTeam += 1;
      continue;
    }
    const box = dpoyBox(player);
    pool.push({
      id: player.id,
      name: player.name,
      team: player.team,
      games: player.games,
      ppg: player.ppg,
      rpg: player.rpg,
      apg: player.apg,
      spg: player.spg,
      bpg: player.bpg,
      tov: player.tov,
      winPct: pct,
      box,
      score: deskRaceScore(box, pct),
      rank: 0,
      line: dpoyLine(player),
    });
  }
  pool.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.bpg !== a.bpg) return b.bpg - a.bpg;
    if (b.spg !== a.spg) return b.spg - a.spg;
    return a.name.localeCompare(b.name);
  });
  return {
    ranked: pool.slice(0, RACE_LIMIT).map((row, index) => ({ ...row, rank: index + 1 })),
    omittedTeam,
  };
}
