import { TEAM_NAMES } from "./identity";
import { normalizeTeam } from "./teamColors";
import { PACIFIC_TZ } from "./pacificTime";
import { formatMondayWeekLabel } from "../../../shared/weekLabel";

/** Half record, 30% point differential, 20% last-10. All three come from ESPN. */
export const POWER_WEIGHTS = { record: 0.5, margin: 0.3, form: 0.2 } as const;

export const POWER_ARCHIVE_KEY = "hoops-intel-power-weeks-v1";
export const POWER_ARCHIVE_WEEKS = 20;

export interface PowerTeamInput {
  team: string;
  name: string;
  conf: "east" | "west";
  wins: number;
  losses: number;
  /** ESPN point differential per game. */
  margin: number;
  last10: string;
  last10Wins: number;
  last10Games: number;
  streak: string;
}

export interface PowerRankRow extends PowerTeamInput {
  rank: number;
  winPct: number;
  formPct: number;
  /** Margin scaled 0–1 across this week's 30 teams. */
  marginNorm: number;
  score: number;
}

export type Movement =
  | { kind: "none" }
  | { kind: "up"; spots: number }
  | { kind: "down"; spots: number }
  | { kind: "flat" }
  | { kind: "entered" };

export interface PowerWeek {
  weekKey: string;
  weekLabel: string;
  savedAt: number;
  seasonLabel: string;
  rows: PowerRankRow[];
}

export type PowerParse =
  | { ok: true; seasonLabel: string; teams: PowerTeamInput[] }
  | { ok: false; reason: string };

export type PowerFeed =
  | { ok: true; seasonLabel: string; fetchedAt: number; teams: PowerTeamInput[] }
  | { ok: false; reason: string; fetchedAt: number };

const LAST10 = /^(\d+)-(\d+)$/;
const STREAK = /^[WL]\d+$/i;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function statMap(stats: unknown): Map<string, { display: string; value: number | null }> {
  const map = new Map<string, { display: string; value: number | null }>();
  if (!Array.isArray(stats)) return map;
  for (const raw of stats) {
    if (!isRecord(raw)) continue;
    const name = typeof raw.name === "string" ? raw.name : "";
    if (!name) continue;
    const display = raw.displayValue == null ? "" : String(raw.displayValue).trim();
    const value = typeof raw.value === "number" && Number.isFinite(raw.value) ? raw.value : null;
    map.set(name, { display, value });
  }
  return map;
}

function numberStat(stats: Map<string, { display: string; value: number | null }>, name: string): number | null {
  const cell = stats.get(name);
  if (!cell) return null;
  if (typeof cell.value === "number") return cell.value;
  const parsed = Number(cell.display.replace(/^\+/, ""));
  return cell.display && Number.isFinite(parsed) ? parsed : null;
}

function conferenceId(child: Record<string, unknown>): "east" | "west" | null {
  const abbr = String(child.abbreviation ?? "").toLowerCase();
  const name = String(child.name ?? "").toLowerCase();
  if (abbr === "east" || name.includes("eastern")) return "east";
  if (abbr === "west" || name.includes("western")) return "west";
  return null;
}

function parseLast10(display: string): { last10: string; wins: number; games: number } | null {
  const match = LAST10.exec(display.trim());
  if (!match) return null;
  const wins = Number(match[1]);
  const losses = Number(match[2]);
  const games = wins + losses;
  if (!Number.isInteger(wins) || !Number.isInteger(losses) || games <= 0) return null;
  return { last10: `${wins}-${losses}`, wins, games };
}

/**
 * Read record, point differential, and last 10 off the ESPN standings document
 * the standings page already uses. A missing input holds the whole board.
 */
export function parseEspnPowerStandings(data: unknown): PowerParse {
  if (!isRecord(data) || !Array.isArray(data.children)) {
    return { ok: false, reason: "ESPN standings did not return a conference table." };
  }
  const season = isRecord(data.season) ? data.season : {};
  const seasonLabel = String(season.displayName ?? "").trim() || "NBA";
  const teams: PowerTeamInput[] = [];
  const seen = new Set<string>();
  let sawConference = false;

  for (const child of data.children) {
    if (!isRecord(child) || child.isConference === false) continue;
    const conf = conferenceId(child);
    if (!conf) continue;
    sawConference = true;
    const standings = isRecord(child.standings) ? child.standings : null;
    const entries = standings && Array.isArray(standings.entries) ? standings.entries : null;
    if (!entries) return { ok: false, reason: "ESPN standings omitted a conference table." };
    for (const entry of entries) {
      if (!isRecord(entry) || !isRecord(entry.team)) {
        return { ok: false, reason: "ESPN standings included a row without a team." };
      }
      const team = normalizeTeam(String(entry.team.abbreviation ?? ""));
      if (!TEAM_NAMES[team]) {
        return { ok: false, reason: `ESPN standings used an unknown team abbreviation "${String(entry.team.abbreviation ?? "")}".` };
      }
      if (seen.has(team)) return { ok: false, reason: `ESPN standings listed ${team} more than once.` };
      seen.add(team);
      const stats = statMap(entry.stats);
      const wins = numberStat(stats, "wins");
      const losses = numberStat(stats, "losses");
      const margin = numberStat(stats, "differential");
      const last10 = parseLast10(stats.get("Last Ten Games")?.display ?? "");
      if (wins == null || losses == null) {
        return { ok: false, reason: `ESPN standings omitted the record for ${team}.` };
      }
      if (!Number.isInteger(wins) || !Number.isInteger(losses) || wins < 0 || losses < 0) {
        return { ok: false, reason: `ESPN standings record for ${team} was not a whole number.` };
      }
      if (wins + losses === 0) {
        return { ok: false, reason: `${TEAM_NAMES[team]} has no games on the ESPN table, so the weekly board is held.` };
      }
      if (margin == null) {
        return { ok: false, reason: "ESPN standings omitted point differential, so the weekly board is held." };
      }
      if (!last10) {
        return { ok: false, reason: `ESPN standings omitted a last-10 record for ${team}, so the weekly board is held.` };
      }
      const streakRaw = (stats.get("streak")?.display ?? "").trim().toUpperCase();
      teams.push({
        team,
        name: TEAM_NAMES[team],
        conf,
        wins,
        losses,
        margin,
        last10: last10.last10,
        last10Wins: last10.wins,
        last10Games: last10.games,
        streak: STREAK.test(streakRaw) ? streakRaw : "",
      });
    }
  }

  if (!sawConference || teams.length !== 30 || seen.size !== 30) {
    return { ok: false, reason: "ESPN standings did not include all 30 teams." };
  }
  return { ok: true, seasonLabel, teams };
}

function scaleMargin(teams: PowerTeamInput[]): Map<string, number> {
  const margins = teams.map((team) => team.margin);
  const min = Math.min(...margins);
  const max = Math.max(...margins);
  const span = max - min;
  const map = new Map<string, number>();
  for (const team of teams) {
    map.set(team.team, span === 0 ? 0.5 : (team.margin - min) / span);
  }
  return map;
}

/** Rank all 30 teams. Caller must pass a complete parsed table. */
export function rankPowerTeams(teams: PowerTeamInput[]): PowerRankRow[] {
  if (teams.length !== 30) {
    throw new Error("Power rankings need all 30 teams");
  }
  const marginNorm = scaleMargin(teams);
  const scored = teams.map((team) => {
    const winPct = team.wins / (team.wins + team.losses);
    const formPct = team.last10Wins / team.last10Games;
    const score =
      POWER_WEIGHTS.record * winPct +
      POWER_WEIGHTS.margin * (marginNorm.get(team.team) ?? 0) +
      POWER_WEIGHTS.form * formPct;
    return { ...team, winPct, formPct, marginNorm: marginNorm.get(team.team) ?? 0, score, rank: 0 };
  });
  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.margin !== a.margin) return b.margin - a.margin;
    if (b.winPct !== a.winPct) return b.winPct - a.winPct;
    return a.team.localeCompare(b.team);
  });
  return scored.map((row, index) => ({ ...row, rank: index + 1 }));
}

export function formatSigned(value: number, digits = 1): string {
  const abs = Math.abs(value).toFixed(digits);
  if (value > 0) return `+${abs}`;
  if (value < 0) return `-${abs}`;
  return Number(0).toFixed(digits);
}

export function formatWinPct(winPct: number): string {
  const fixed = winPct.toFixed(3);
  return fixed.startsWith("0") ? fixed.slice(1) : fixed;
}

export function movementBetween(rank: number, previous: number | undefined, hasPrior: boolean): Movement {
  if (!hasPrior) return { kind: "none" };
  if (previous == null) return { kind: "entered" };
  if (previous === rank) return { kind: "flat" };
  if (previous > rank) return { kind: "up", spots: previous - rank };
  return { kind: "down", spots: rank - previous };
}

export function movementPhrase(movement: Movement): string {
  if (movement.kind === "up") {
    const unit = movement.spots === 1 ? "spot" : "spots";
    return ` Up ${movement.spots} ${unit} from last week.`;
  }
  if (movement.kind === "down") {
    const unit = movement.spots === 1 ? "spot" : "spots";
    return ` Down ${movement.spots} ${unit} from last week.`;
  }
  if (movement.kind === "flat") return " Unchanged from last week.";
  if (movement.kind === "entered") return " Not on last week's stored board.";
  return "";
}

/** Desk note built only from this row's ESPN numbers and stored movement. */
export function deskNote(row: PowerRankRow, movement: Movement): string {
  const record = `${row.wins}-${row.losses}`;
  const margin = `${formatSigned(row.margin)} points per game`;
  const form = `${row.last10} in the last 10`;
  const hot = row.formPct >= 0.7;
  const cold = row.formPct <= 0.3;
  let body: string;
  if (row.rank <= 5 && row.margin > 0 && row.winPct >= 0.5) {
    body = `${row.name} is No. ${row.rank} at ${record}, ${margin}, and ${form}. The record and the margin agree.`;
  } else if (row.winPct >= 0.5 && row.margin < 0) {
    body = `${row.name} is ${record} but ${margin}. The desk has them No. ${row.rank} because the wins are ahead of the point margin.`;
  } else if (row.winPct < 0.5 && row.margin > 0) {
    body = `${row.name} is ${record} with ${margin}. The margin is ahead of the record, so the desk has them No. ${row.rank}.`;
  } else if (cold) {
    body = `${row.name} is ${record} overall and ${form}, ${margin}. Recent form puts them at No. ${row.rank}.`;
  } else if (hot) {
    body = `${row.name} is ${form} and ${record} on the season, ${margin}. The desk has them No. ${row.rank}.`;
  } else {
    body = `${row.name} is ${record}, ${margin}, ${form}. Desk rank: No. ${row.rank}.`;
  }
  if (row.streak) body += ` Current streak: ${row.streak}.`;
  return body + movementPhrase(movement);
}

export function priorWeek(weeks: PowerWeek[], seasonLabel: string, weekKey: string): PowerWeek | null {
  const earlier = weeks
    .filter((week) => week.seasonLabel === seasonLabel && week.weekKey < weekKey)
    .sort((a, b) => a.weekKey.localeCompare(b.weekKey));
  return earlier.length ? earlier[earlier.length - 1] : null;
}

export function rankMap(week: PowerWeek | null): Map<string, number> {
  const map = new Map<string, number>();
  if (!week) return map;
  for (const row of week.rows) map.set(row.team, row.rank);
  return map;
}

export interface DatedParts {
  year: number;
  month: number;
  day: number;
}

export function pacificDateParts(now: Date): DatedParts {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: PACIFIC_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const read = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  const year = read("year");
  const month = read("month");
  const day = read("day");
  if (!year || !month || !day) throw new Error("Could not read the Pacific date");
  return { year, month, day };
}

/** ISO week of a Pacific calendar date. */
export function isoWeekOf(parts: DatedParts): { isoYear: number; week: number } {
  const date = new Date(Date.UTC(parts.year, parts.month - 1, parts.day));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const isoYear = date.getUTCFullYear();
  const yearStart = new Date(Date.UTC(isoYear, 0, 1));
  const week = Math.ceil(((date.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return { isoYear, week };
}

export function pacificWeekKey(now: Date): string {
  const { isoYear, week } = isoWeekOf(pacificDateParts(now));
  return `${isoYear}-W${String(week).padStart(2, "0")}`;
}

export function weekLabel(weekKey: string): string {
  const match = /^(\d{4})-W(\d{2})$/.exec(weekKey);
  if (!match) return weekKey;
  const isoYear = Number(match[1]);
  const week = Number(match[2]);
  const jan4 = new Date(Date.UTC(isoYear, 0, 4));
  const jan4Day = jan4.getUTCDay() || 7;
  const monday = new Date(jan4);
  monday.setUTCDate(jan4.getUTCDate() - (jan4Day - 1) + (week - 1) * 7);
  return formatMondayWeekLabel({
    year: monday.getUTCFullYear(),
    month: monday.getUTCMonth() + 1,
    day: monday.getUTCDate(),
  });
}

export function snapshotWeek(rows: PowerRankRow[], seasonLabel: string, now: Date): PowerWeek {
  const weekKey = pacificWeekKey(now);
  return {
    weekKey,
    weekLabel: weekLabel(weekKey),
    savedAt: now.getTime(),
    seasonLabel,
    rows,
  };
}

function isPowerRow(value: unknown): value is PowerRankRow {
  if (!isRecord(value)) return false;
  return (
    typeof value.team === "string" &&
    typeof value.name === "string" &&
    (value.conf === "east" || value.conf === "west") &&
    typeof value.wins === "number" &&
    typeof value.losses === "number" &&
    typeof value.margin === "number" &&
    typeof value.last10 === "string" &&
    typeof value.rank === "number" &&
    typeof value.score === "number"
  );
}

export function parsePowerArchive(raw: string | null): PowerWeek[] {
  if (!raw) return [];
  try {
    const data = JSON.parse(raw) as unknown;
    if (!Array.isArray(data)) return [];
    const weeks: PowerWeek[] = [];
    for (const item of data) {
      if (!isRecord(item) || typeof item.weekKey !== "string" || !Array.isArray(item.rows)) continue;
      const rows = item.rows.filter(isPowerRow);
      if (rows.length !== 30) continue;
      weeks.push({
        weekKey: item.weekKey,
        weekLabel: typeof item.weekLabel === "string" ? item.weekLabel : weekLabel(item.weekKey),
        savedAt: typeof item.savedAt === "number" ? item.savedAt : 0,
        seasonLabel: typeof item.seasonLabel === "string" ? item.seasonLabel : "",
        rows,
      });
    }
    return weeks;
  } catch {
    return [];
  }
}

/** Replace the same week, keep the newest keys, and cap the archive. */
export function upsertPowerWeek(weeks: PowerWeek[], next: PowerWeek, max = POWER_ARCHIVE_WEEKS): PowerWeek[] {
  const merged = weeks.filter((week) => week.weekKey !== next.weekKey);
  merged.push(next);
  merged.sort((a, b) => a.weekKey.localeCompare(b.weekKey));
  return merged.slice(-max);
}

export function readPowerArchive(storage: Storage | null): PowerWeek[] {
  if (!storage) return [];
  try {
    return parsePowerArchive(storage.getItem(POWER_ARCHIVE_KEY));
  } catch {
    return [];
  }
}

/** Returns false when the browser cannot keep the archive. The live board still renders. */
export function writePowerArchive(storage: Storage | null, weeks: PowerWeek[]): boolean {
  if (!storage) return false;
  try {
    storage.setItem(POWER_ARCHIVE_KEY, JSON.stringify(weeks));
    return true;
  } catch {
    return false;
  }
}
