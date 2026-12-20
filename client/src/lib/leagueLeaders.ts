import { normalizeTeam } from "./teamColors";

const ORIGIN = "https://hoopsintel.net";

export const ESPN_STATISTICS_URL = "https://site.api.espn.com/apis/site/v2/sports/basketball/nba/statistics";
export const ESPN_BY_ATHLETE_URL =
  "https://site.api.espn.com/apis/common/v3/sports/basketball/nba/statistics/byathlete";

export const LEADER_LIMIT = 25;
export const LEADER_PREVIEW = 10;

export const LEADER_QUERIES = [
  { id: "points", label: "Points per game", sort: "offensive.avgPoints:desc", category: "offensive", stat: "avgPoints" },
  { id: "rebounds", label: "Rebounds per game", sort: "general.avgRebounds:desc", category: "general", stat: "avgRebounds" },
  { id: "assists", label: "Assists per game", sort: "offensive.avgAssists:desc", category: "offensive", stat: "avgAssists" },
  { id: "steals", label: "Steals per game", sort: "defensive.avgSteals:desc", category: "defensive", stat: "avgSteals" },
  { id: "blocks", label: "Blocks per game", sort: "defensive.avgBlocks:desc", category: "defensive", stat: "avgBlocks" },
] as const;

export type LeaderQuery = (typeof LEADER_QUERIES)[number];

export interface LeaderRow {
  rank: number;
  name: string;
  team: string;
  value: string;
  games: string;
}

export interface LeaderBoard {
  id: LeaderQuery["id"];
  label: string;
  leaders: LeaderRow[];
}

export interface LeagueLeadersPayload {
  seasonLabel: string;
  seasonType: string;
  qualified: true;
  source: "ESPN";
  fetchedAt: number;
  categories: LeaderBoard[];
}

export interface SeasonStamp {
  year: number;
  type: number;
  label: string;
  typeName: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseSeasonStamp(payload: unknown): SeasonStamp | null {
  if (!isRecord(payload) || !isRecord(payload.season)) return null;
  const year = Number(payload.season.year);
  const type = Number(payload.season.type);
  const label = String(payload.season.displayName ?? "").trim();
  const typeName = String(payload.season.name ?? "").trim();
  if (!Number.isInteger(year) || year < 1946 || year > 2100) return null;
  if (!Number.isInteger(type) || type < 1) return null;
  if (!label) return null;
  return { year, type, label, typeName: typeName || "Season" };
}

export function byAthleteUrl(year: number, seasonType: number, sort: string, limit = LEADER_LIMIT): string {
  const params = new URLSearchParams({
    region: "us",
    lang: "en",
    contentorigin: "espn",
    isqualified: "true",
    page: "1",
    limit: String(limit),
    sort,
    season: String(year),
    seasontype: String(seasonType),
  });
  return `${ESPN_BY_ATHLETE_URL}?${params.toString()}`;
}

function categoryNames(payload: Record<string, unknown>, category: string): string[] {
  if (!Array.isArray(payload.categories)) return [];
  for (const cat of payload.categories) {
    if (!isRecord(cat) || cat.name !== category) continue;
    if (!Array.isArray(cat.names)) return [];
    return cat.names.map((name) => String(name));
  }
  return [];
}

function displayAt(row: Record<string, unknown>, category: string, index: number): string | null {
  if (!Array.isArray(row.categories) || index < 0) return null;
  for (const cat of row.categories) {
    if (!isRecord(cat) || cat.name !== category) continue;
    if (!Array.isArray(cat.totals) || index >= cat.totals.length) return null;
    const display = cat.totals[index];
    if (display == null) return null;
    const text = String(display).trim();
    return text || null;
  }
  return null;
}

function teamAbbr(athlete: Record<string, unknown>): string {
  if (!Array.isArray(athlete.teams) || !isRecord(athlete.teams[0])) return "";
  const raw = String(athlete.teams[0].abbreviation ?? "").trim();
  return raw ? normalizeTeam(raw) : "";
}

export function displayedValuesTie(left: string, right: string): boolean {
  const a = left.trim();
  const b = right.trim();
  if (!a || !b) return false;
  if (a === b) return true;
  const na = Number(a);
  const nb = Number(b);
  return Number.isFinite(na) && Number.isFinite(nb) && na === nb;
}

export function applyCompetitionRanks(rows: Array<Omit<LeaderRow, "rank">>): LeaderRow[] {
  const ranked: LeaderRow[] = [];
  for (let index = 0; index < rows.length; index += 1) {
    const row = rows[index];
    const previous = ranked[index - 1];
    const rank = previous && displayedValuesTie(row.value, previous.value) ? previous.rank : index + 1;
    ranked.push({ ...row, rank });
  }
  return ranked;
}

export function parseLeaderBoard(payload: unknown, query: LeaderQuery): LeaderRow[] {
  if (!isRecord(payload) || !Array.isArray(payload.athletes)) return [];
  const names = categoryNames(payload, query.category);
  const statIndex = names.indexOf(query.stat);
  const gameNames = categoryNames(payload, "general");
  const gamesIndex = gameNames.indexOf("gamesPlayed");
  if (statIndex < 0) return [];

  const leaders: Array<Omit<LeaderRow, "rank">> = [];
  for (const raw of payload.athletes) {
    if (!isRecord(raw) || !isRecord(raw.athlete)) continue;
    const name = String(raw.athlete.displayName ?? "").trim();
    const value = displayAt(raw, query.category, statIndex);
    if (!name || !value) continue;
    const games = gamesIndex < 0 ? "—" : (displayAt(raw, "general", gamesIndex) ?? "—");
    leaders.push({
      name,
      team: teamAbbr(raw.athlete),
      value,
      games,
    });
    if (leaders.length >= LEADER_LIMIT) break;
  }
  return applyCompetitionRanks(leaders);
}

export function isLeagueLeadersPayload(value: unknown): value is LeagueLeadersPayload {
  if (!isRecord(value)) return false;
  if (typeof value.seasonLabel !== "string" || !value.seasonLabel.trim()) return false;
  if (typeof value.seasonType !== "string" || !value.seasonType.trim()) return false;
  if (value.qualified !== true || value.source !== "ESPN") return false;
  if (typeof value.fetchedAt !== "number" || !Number.isFinite(value.fetchedAt)) return false;
  if (!Array.isArray(value.categories) || value.categories.length === 0) return false;
  return value.categories.every((board) => {
    if (!isRecord(board) || typeof board.id !== "string" || typeof board.label !== "string") return false;
    if (!Array.isArray(board.leaders) || board.leaders.length === 0) return false;
    return board.leaders.every((row) => {
      if (!isRecord(row)) return false;
      return (
        typeof row.rank === "number" &&
        typeof row.name === "string" &&
        row.name.trim().length > 0 &&
        typeof row.team === "string" &&
        typeof row.value === "string" &&
        row.value.trim().length > 0 &&
        typeof row.games === "string"
      );
    });
  });
}

export const LEAGUE_LEADERS_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "NBA League Leaders",
  url: `${ORIGIN}/league-leaders`,
  description:
    "Qualified NBA per-game leaders for points, rebounds, assists, steals, and blocks from ESPN's public statistics feed. The top 25 in each category are listed.",
  numberOfItems: LEADER_QUERIES.length,
  itemListElement: LEADER_QUERIES.map((query, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: query.label,
    url: `${ORIGIN}/league-leaders`,
  })),
};

export function leagueLeadersJsonLd(payload: LeagueLeadersPayload): Record<string, unknown> {
  const items = payload.categories.flatMap((board) =>
    board.leaders.map((row) => ({
      "@type": "ListItem",
      position: row.rank,
      name: row.name,
      description: `${board.label}: ${row.value}${row.team ? ` (${row.team})` : ""}`,
    })),
  );
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${payload.seasonLabel} qualified leaders`,
    url: `${ORIGIN}/league-leaders`,
    description: `${payload.seasonLabel} ${payload.seasonType} qualified per-game leaders from ESPN.`,
    numberOfItems: items.length,
    itemListElement: items,
  };
}
