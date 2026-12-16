/** ESPN regular-season averages. Numbers come from the athlete overview feed, never from the desk. */

export const SEASON_STAT_FIELDS = [
  { key: "pts", label: "Points", espn: "avgPoints", kind: "average" },
  { key: "reb", label: "Rebounds", espn: "avgRebounds", kind: "average" },
  { key: "ast", label: "Assists", espn: "avgAssists", kind: "average" },
  { key: "stl", label: "Steals", espn: "avgSteals", kind: "average" },
  { key: "blk", label: "Blocks", espn: "avgBlocks", kind: "average" },
  { key: "to", label: "Turnovers", espn: "avgTurnovers", kind: "average" },
  { key: "min", label: "Minutes", espn: "avgMinutes", kind: "average" },
  { key: "fg", label: "Field goal %", espn: "fieldGoalPct", kind: "percent" },
  { key: "tp", label: "3-point %", espn: "threePointPct", kind: "percent" },
  { key: "ft", label: "Free throw %", espn: "freeThrowPct", kind: "percent" },
  { key: "gp", label: "Games", espn: "gamesPlayed", kind: "count" },
  { key: "pf", label: "Fouls", espn: "avgFouls", kind: "average" },
] as const;

export type SeasonStatKey = (typeof SEASON_STAT_FIELDS)[number]["key"];
export type SeasonStatKind = (typeof SEASON_STAT_FIELDS)[number]["kind"];

export type SeasonStatLine = Record<SeasonStatKey, number | null>;

export interface SeasonStatPayload {
  espnId: number;
  split: "Regular Season" | null;
  seasonLabel: string | null;
  stats: SeasonStatLine | null;
}

const ESPN_TO_KEY = new Map<string, SeasonStatKey>(SEASON_STAT_FIELDS.map((field) => [field.espn, field.key]));

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function emptyLine(): SeasonStatLine {
  return {
    pts: null,
    reb: null,
    ast: null,
    stl: null,
    blk: null,
    to: null,
    min: null,
    fg: null,
    tp: null,
    ft: null,
    gp: null,
    pf: null,
  };
}

function parseStatNumber(raw: unknown): number | null {
  if (typeof raw === "number" && Number.isFinite(raw)) return raw;
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed === "—" || trimmed === "-") return null;
  const value = Number(trimmed);
  return Number.isFinite(value) ? value : null;
}

/** "2027" on an ESPN event is the season ending in 2027, displayed as 2026-27. */
export function seasonLabelFromYear(year: unknown): string | null {
  if (typeof year !== "number" || !Number.isInteger(year) || year < 1947 || year > 2100) return null;
  return `${year - 1}-${String(year).slice(-2)}`;
}

function lineFromNames(names: unknown, values: unknown): SeasonStatLine | null {
  if (!Array.isArray(names) || !Array.isArray(values) || names.length === 0) return null;
  const line = emptyLine();
  let found = 0;
  for (let i = 0; i < names.length; i += 1) {
    const key = ESPN_TO_KEY.get(String(names[i]));
    if (!key) continue;
    line[key] = parseStatNumber(values[i]);
    found += 1;
  }
  return found > 0 ? line : null;
}

function seasonYearFromOverview(data: Record<string, unknown>): string | null {
  const nextGame = isRecord(data.nextGame) ? data.nextGame : null;
  const league = nextGame && isRecord(nextGame.league) ? nextGame.league : null;
  const events = league && Array.isArray(league.events) ? league.events : [];
  for (const event of events) {
    if (!isRecord(event)) continue;
    const label = seasonLabelFromYear(event.season);
    if (label) return label;
  }
  return null;
}

/** Pull the regular-season split out of an ESPN athlete overview document. */
export function parseAthleteOverview(data: unknown, espnId: number): SeasonStatPayload {
  const payload: SeasonStatPayload = {
    espnId,
    split: null,
    seasonLabel: null,
    stats: null,
  };
  if (!isRecord(data)) return payload;
  payload.seasonLabel = seasonYearFromOverview(data);
  const statistics = isRecord(data.statistics) ? data.statistics : null;
  const splits = statistics && Array.isArray(statistics.splits) ? statistics.splits : [];
  const regular = splits.find(
    (split) => isRecord(split) && String(split.displayName ?? "").toLowerCase() === "regular season",
  );
  if (!isRecord(regular)) return payload;
  payload.split = "Regular Season";
  payload.stats = lineFromNames(statistics?.names, regular.stats);
  return payload;
}

export function readSeasonStatPayload(data: unknown): SeasonStatPayload | null {
  if (!isRecord(data)) return null;
  const espnId = data.espnId;
  if (typeof espnId !== "number" || !Number.isInteger(espnId) || espnId <= 0) return null;
  const split = data.split === "Regular Season" ? "Regular Season" : data.split == null ? null : null;
  if (data.split != null && data.split !== "Regular Season") return null;
  const seasonLabel = typeof data.seasonLabel === "string" && data.seasonLabel.trim() ? data.seasonLabel.trim() : null;
  if (data.stats == null) return { espnId, split, seasonLabel, stats: null };
  if (!isRecord(data.stats)) return null;
  const stats = emptyLine();
  for (const field of SEASON_STAT_FIELDS) {
    const value = data.stats[field.key];
    stats[field.key] = value == null ? null : parseStatNumber(value);
  }
  return { espnId, split, seasonLabel, stats };
}

export function formatStat(value: number | null, kind: SeasonStatKind): string {
  if (value == null) return "—";
  if (kind === "count") return String(Math.round(value));
  if (kind === "percent") return value.toFixed(1);
  return value.toFixed(1);
}

/** Bar widths for one stat. Percentages use 0–100. Counting stats use the larger of the two values. */
export function compareBarWidths(
  a: number | null,
  b: number | null,
  kind: SeasonStatKind,
): { aPct: number; bPct: number } {
  const left = a ?? 0;
  const right = b ?? 0;
  if (kind === "percent") {
    return {
      aPct: clampPct(left),
      bPct: clampPct(right),
    };
  }
  const max = Math.max(left, right, 0);
  if (max <= 0) return { aPct: 0, bPct: 0 };
  return {
    aPct: a == null ? 0 : clampPct((left / max) * 100),
    bPct: b == null ? 0 : clampPct((right / max) * 100),
  };
}

function clampPct(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, value));
}

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function readCompareSlugs(search: string): { a: string; b: string } {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const a = (params.get("a") ?? "").trim().toLowerCase();
  const b = (params.get("b") ?? "").trim().toLowerCase();
  return {
    a: SLUG.test(a) ? a : "",
    b: SLUG.test(b) ? b : "",
  };
}

export function writeCompareSearch(a: string, b: string): string {
  const params = new URLSearchParams();
  if (SLUG.test(a)) params.set("a", a);
  if (SLUG.test(b)) params.set("b", b);
  const query = params.toString();
  return query ? `?${query}` : "";
}
