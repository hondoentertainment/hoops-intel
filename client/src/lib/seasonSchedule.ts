import { TEAM_NAMES } from "./identity";
import { espnTeamSlug, normalizeTeam } from "./teamColors";
import type { RemainingGame } from "./playoffPicture";

export const SEASON_SCHEDULE_API_PATH = "/api/season-schedule";

export interface SeasonSchedule {
  seasonLabel: string;
  fetchedAt: number;
  complete: boolean;
  teamsReporting: number;
  games: RemainingGame[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** ESPN tip timestamps are UTC. The slate date fans use is Eastern Time. */
export function easternTipDate(iso: string): string | null {
  const time = Date.parse(iso);
  if (Number.isNaN(time)) return null;
  const formatted = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(time));
  return /^\d{4}-\d{2}-\d{2}$/.test(formatted) ? formatted : null;
}

export function scheduleDocumentOk(data: unknown): boolean {
  return isRecord(data) && data.status === "success" && Array.isArray(data.events);
}

export function seasonLabelFromSchedule(data: unknown): string | null {
  if (!isRecord(data) || !isRecord(data.season)) return null;
  const label = String(data.season.displayName ?? "").trim();
  return label || null;
}

/**
 * ESPN marks the Cup title game CC/39 and still files it on the regular-season
 * schedule. That game does not count in the standings. Same rule as
 * scripts/lib/cup-standings.mjs.
 */
export function isNbaCupChampionship(competition: unknown): boolean {
  if (!isRecord(competition)) return false;
  const type = isRecord(competition.type) ? competition.type : {};
  if (type.abbreviation === "CC" || String(type.id ?? "") === "39") return true;
  const notes = Array.isArray(competition.notes) ? competition.notes : [];
  return notes.some((note) => {
    const headline = isRecord(note) ? String(note.headline ?? "").trim() : "";
    return /^(?:emirates\s+)?nba cup\s*(?:[-–—]\s*)?(?:championship|final)$/i.test(headline);
  });
}

/** Games ESPN has not marked final. Completed results stay in the standings table instead. */
export function remainingGamesFromTeamSchedule(data: unknown): RemainingGame[] {
  if (!scheduleDocumentOk(data) || !isRecord(data)) return [];
  const games: RemainingGame[] = [];
  for (const event of data.events as unknown[]) {
    if (!isRecord(event)) continue;
    const competition = Array.isArray(event.competitions) ? event.competitions[0] : null;
    if (!isRecord(competition) || isNbaCupChampionship(competition)) continue;
    const status = isRecord(competition.status) ? competition.status : {};
    const type = isRecord(status.type) ? status.type : {};
    const state = String(type.state ?? "");
    if (state === "post" || type.completed === true) continue;
    const competitors = Array.isArray(competition.competitors) ? competition.competitors : [];
    let home = "";
    let away = "";
    for (const competitor of competitors) {
      if (!isRecord(competitor) || !isRecord(competitor.team)) continue;
      const abbr = normalizeTeam(String(competitor.team.abbreviation ?? ""));
      if (competitor.homeAway === "home") home = abbr;
      if (competitor.homeAway === "away") away = abbr;
    }
    if (!TEAM_NAMES[home] || !TEAM_NAMES[away] || home === away) continue;
    const stamp = String(competition.date ?? event.date ?? "");
    const date = easternTipDate(stamp);
    if (!date) continue;
    games.push({
      id: `${away}-${home}-${date.replace(/-/g, "")}`,
      date,
      away,
      home,
    });
  }
  return games;
}

export function dedupeRemainingGames(games: RemainingGame[]): RemainingGame[] {
  const byId = new Map<string, RemainingGame>();
  for (const game of games) {
    const existing = byId.get(game.id);
    if (!existing) {
      byId.set(game.id, game);
      continue;
    }
    if (existing.home !== game.home || existing.away !== game.away || existing.date !== game.date) {
      continue;
    }
  }
  return [...byId.values()].sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
}

export function espnScheduleTargets(): { team: string; slug: string }[] {
  return Object.keys(TEAM_NAMES)
    .map((team) => {
      const slug = espnTeamSlug(team);
      return slug ? { team, slug } : null;
    })
    .filter((row): row is { team: string; slug: string } => Boolean(row))
    .sort((a, b) => a.team.localeCompare(b.team));
}

export function readSeasonSchedule(data: unknown): SeasonSchedule | null {
  if (!isRecord(data) || !Array.isArray(data.games)) return null;
  const games: RemainingGame[] = [];
  for (const raw of data.games) {
    if (!isRecord(raw)) return null;
    const id = String(raw.id ?? "");
    const date = String(raw.date ?? "");
    const away = String(raw.away ?? "");
    const home = String(raw.home ?? "");
    if (!/^[A-Z]{2,3}-[A-Z]{2,3}-\d{8}$/.test(id)) return null;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
    if (!TEAM_NAMES[away] || !TEAM_NAMES[home]) return null;
    games.push({ id, date, away, home });
  }
  const teamsReporting = typeof data.teamsReporting === "number" ? data.teamsReporting : 0;
  return {
    seasonLabel: typeof data.seasonLabel === "string" && data.seasonLabel.trim() ? data.seasonLabel.trim() : "NBA",
    fetchedAt: typeof data.fetchedAt === "number" ? data.fetchedAt : 0,
    complete: data.complete === true && teamsReporting === 30,
    teamsReporting,
    games,
  };
}

export async function fetchSeasonSchedule(fetchImpl: typeof fetch = fetch): Promise<SeasonSchedule> {
  const res = await fetchImpl(SEASON_SCHEDULE_API_PATH, { headers: { Accept: "application/json" } });
  const data: unknown = await res.json().catch(() => null);
  const schedule = readSeasonSchedule(data);
  if (schedule && !schedule.complete && res.status === 503) return schedule;
  if (!res.ok || !schedule) {
    throw new Error("Remaining schedule is unavailable");
  }
  return schedule;
}
