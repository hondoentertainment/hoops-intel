import { TEAM_NAMES, resolveTeamAbbr } from "../../client/src/lib/identity.js";
import { getGameCenterById } from "../../client/src/lib/gameCenter.js";
import { readSeasonSchedule, type SeasonSchedule } from "../../client/src/lib/seasonSchedule.js";
import { readTeamResults, type DecidedGame } from "../../client/src/lib/teamResults.js";
import type { RemainingGame } from "../../client/src/lib/playoffPicture.js";
import { handleSeasonScheduleRequest, type SeasonScheduleDeps } from "./seasonScheduleProxy.js";
import { handleTeamResultsRequest, type TeamResultsDeps } from "./teamResultsProxy.js";

export const TEAM_CALENDAR_CACHE_CONTROL = "public, max-age=300, s-maxage=3600";
export const TEAM_CALENDAR_CONTENT_TYPE = "text/calendar; charset=utf-8";

const SITE = "https://hoopsintel.net";
const PRODID = "-//Hoops Intel//NBA Schedule//EN";
const GAME_ID_RE = /^[A-Z]{2,3}-[A-Z]{2,3}-\d{8}$/;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export interface CalendarEvent {
  uid: string;
  date: string;
  summary: string;
  description: string;
  url: string;
  stamp: string;
}

export interface TeamCalendarDeps extends SeasonScheduleDeps, TeamResultsDeps {}

function calendarResponse(body: string, status: number, cache = "no-store"): Response {
  return new Response(body, {
    status,
    headers: {
      "Content-Type": TEAM_CALENDAR_CONTENT_TYPE,
      "Cache-Control": cache,
    },
  });
}

function headResponse(status: number, cache = "no-store"): Response {
  return new Response(null, {
    status,
    headers: {
      "Content-Type": TEAM_CALENDAR_CONTENT_TYPE,
      "Cache-Control": cache,
    },
  });
}

/** RFC 5545 TEXT escaping for SUMMARY, DESCRIPTION, and similar properties. */
export function escapeIcsText(value: string): string {
  return String(value ?? "")
    .replace(/\\/g, "\\\\")
    .replace(/\r\n|\n|\r/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

/** Fold a content line at 75 octets, keeping UTF-8 code points intact. */
export function foldIcsLine(line: string): string {
  const bytes = new TextEncoder().encode(line);
  if (bytes.length <= 75) return line;
  const parts: string[] = [];
  let offset = 0;
  let first = true;
  while (offset < bytes.length) {
    const limit = first ? 75 : 74;
    let end = Math.min(offset + limit, bytes.length);
    while (end > offset && (bytes[end]! & 0b1100_0000) === 0b1000_0000) end -= 1;
    if (end === offset) end = Math.min(offset + limit, bytes.length);
    const chunk = new TextDecoder().decode(bytes.slice(offset, end));
    parts.push(first ? chunk : ` ${chunk}`);
    offset = end;
    first = false;
  }
  return parts.join("\r\n");
}

export function compactIcsDate(iso: string): string | null {
  if (!ISO_DATE_RE.test(iso)) return null;
  return iso.replace(/-/g, "");
}

export function nextCalendarDate(iso: string): string | null {
  if (!ISO_DATE_RE.test(iso)) return null;
  const [year, month, day] = iso.split("-").map(Number);
  const next = new Date(Date.UTC(year!, month! - 1, day! + 1));
  const yyyy = String(next.getUTCFullYear());
  const mm = String(next.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(next.getUTCDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function gameIdForMatchup(away: string, home: string, date: string): string | null {
  const stamp = compactIcsDate(date);
  if (!stamp || !TEAM_NAMES[away] || !TEAM_NAMES[home] || away === home) return null;
  return `${away}-${home}-${stamp}`;
}

export function gameCenterPageAvailable(gameId: string): boolean {
  return Boolean(getGameCenterById(gameId));
}

export function calendarEventUrl(
  gameId: string | null | undefined,
  team?: string | null,
  available: (id: string) => boolean = gameCenterPageAvailable,
): string {
  if (gameId && GAME_ID_RE.test(gameId) && available(gameId)) return `${SITE}/game/${gameId}`;
  if (team && TEAM_NAMES[team]) return `${SITE}/team/${team.toLowerCase()}`;
  return SITE;
}

export function upcomingTeamSummary(team: string, home: boolean, opponent: string): string {
  return home ? `${team} vs ${opponent}` : `${team} @ ${opponent}`;
}

export function completedTeamSummary(team: string, teamScore: number, opponent: string, oppScore: number): string {
  return `Final: ${team} ${teamScore}, ${opponent} ${oppScore}`;
}

export function leagueMatchupSummary(away: string, home: string): string {
  return `${away} @ ${home}`;
}

function dtStamp(date: string): string {
  const compact = compactIcsDate(date);
  return compact ? `${compact}T120000Z` : "19700101T120000Z";
}

function eventLines(event: CalendarEvent): string[] {
  const start = compactIcsDate(event.date);
  const endDate = nextCalendarDate(event.date);
  const end = endDate ? compactIcsDate(endDate) : null;
  if (!start || !end) return [];
  return [
    "BEGIN:VEVENT",
    `UID:${event.uid}`,
    `DTSTAMP:${event.stamp}`,
    `DTSTART;VALUE=DATE:${start}`,
    `DTEND;VALUE=DATE:${end}`,
    `SUMMARY:${escapeIcsText(event.summary)}`,
    `DESCRIPTION:${escapeIcsText(event.description)}`,
    `URL:${event.url}`,
    "TRANSP:TRANSPARENT",
    "END:VEVENT",
  ];
}

export function buildCalendarIcs(input: {
  name: string;
  description: string;
  events: readonly CalendarEvent[];
}): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:${PRODID}`,
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeIcsText(input.name)}`,
    `X-WR-CALDESC:${escapeIcsText(input.description)}`,
    ...input.events.flatMap(eventLines),
    "END:VCALENDAR",
  ];
  return `${lines.map(foldIcsLine).join("\r\n")}\r\n`;
}

export function upcomingEventsForTeam(team: string, games: readonly RemainingGame[]): CalendarEvent[] {
  return games
    .filter((game) => game.home === team || game.away === team)
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id))
    .map((game) => {
      const home = game.home === team;
      const opponent = home ? game.away : game.home;
      const summary = upcomingTeamSummary(team, home, opponent);
      const url = calendarEventUrl(game.id, team);
      return {
        uid: `${game.id}@hoopsintel.net`,
        date: game.date,
        summary,
        description: `${summary}. ${url}`,
        url,
        stamp: dtStamp(game.date),
      };
    });
}

export function completedEventsForTeam(team: string, games: readonly DecidedGame[]): CalendarEvent[] {
  return games
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date) || a.opponent.localeCompare(b.opponent))
    .map((game) => {
      const away = game.home ? game.opponent : team;
      const home = game.home ? team : game.opponent;
      const gameId = gameIdForMatchup(away, home, game.date);
      const summary = completedTeamSummary(team, game.teamScore, game.opponent, game.oppScore);
      const url = calendarEventUrl(gameId, team);
      const uid = `${gameId ?? `${team}-${game.opponent}-${compactIcsDate(game.date) ?? game.date}`}@hoopsintel.net`;
      return {
        uid,
        date: game.date,
        summary,
        description: `${summary}. ${url}`,
        url,
        stamp: dtStamp(game.date),
      };
    });
}

export function leagueUpcomingEvents(games: readonly RemainingGame[]): CalendarEvent[] {
  return games
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id))
    .map((game) => {
      const summary = leagueMatchupSummary(game.away, game.home);
      const url = calendarEventUrl(game.id, game.home);
      return {
        uid: `${game.id}@hoopsintel.net`,
        date: game.date,
        summary,
        description: `${summary}. ${url}`,
        url,
        stamp: dtStamp(game.date),
      };
    });
}

export function buildTeamCalendarIcs(team: string, remaining: readonly RemainingGame[], decided: readonly DecidedGame[]): string | null {
  const code = resolveTeamAbbr(team);
  const fullName = code ? TEAM_NAMES[code] : "";
  if (!code || !fullName) return null;
  const completed = completedEventsForTeam(code, decided);
  const completedUids = new Set(completed.map((event) => event.uid));
  const upcoming = upcomingEventsForTeam(code, remaining).filter((event) => !completedUids.has(event.uid));
  return buildCalendarIcs({
    name: `${fullName} schedule`,
    description: `${fullName} remaining games and final scores from Hoops Intel.`,
    events: [...completed, ...upcoming],
  });
}

export function buildLeagueCalendarIcs(remaining: readonly RemainingGame[], seasonLabel = "NBA"): string {
  return buildCalendarIcs({
    name: `${seasonLabel} NBA schedule`,
    description: "League-wide remaining NBA games from Hoops Intel.",
    events: leagueUpcomingEvents(remaining),
  });
}

export function calendarTargetFromRequest(req: Request): { kind: "league" } | { kind: "team"; team: string } | { kind: "invalid" } {
  const url = new URL(req.url);
  const query = url.searchParams.get("team") || url.searchParams.get("abbr") || "";
  const path = url.pathname.replace(/\/+$/, "");
  if (query) {
    const team = resolveTeamAbbr(query);
    return team ? { kind: "team", team } : { kind: "invalid" };
  }
  const teamMatch = /^\/team\/([^/]+)\/schedule\.ics$/i.exec(path);
  if (teamMatch) {
    const team = resolveTeamAbbr(decodeURIComponent(teamMatch[1] ?? ""));
    return team ? { kind: "team", team } : { kind: "invalid" };
  }
  if (path === "/schedule.ics" || path === "/api/team-calendar") return { kind: "league" };
  return { kind: "invalid" };
}

async function loadSeasonSchedule(deps: TeamCalendarDeps): Promise<SeasonSchedule | null> {
  const response = await handleSeasonScheduleRequest(new Request(`${SITE}/api/season-schedule`), deps);
  if (!response.ok) return null;
  const payload: unknown = await response.json().catch(() => null);
  const schedule = readSeasonSchedule(payload);
  return schedule?.complete ? schedule : null;
}

async function loadTeamResults(team: string, deps: TeamCalendarDeps): Promise<DecidedGame[] | null> {
  const response = await handleTeamResultsRequest(
    new Request(`${SITE}/api/team-results?team=${encodeURIComponent(team)}`),
    deps,
  );
  if (!response.ok) return null;
  const payload: unknown = await response.json().catch(() => null);
  const parsed = readTeamResults(payload);
  return parsed && parsed.team === team ? parsed.games : null;
}

export async function handleTeamCalendarRequest(req: Request, deps: TeamCalendarDeps = {}): Promise<Response> {
  if (req.method !== "GET" && req.method !== "HEAD") {
    return calendarResponse("Method not allowed", 405);
  }
  const target = calendarTargetFromRequest(req);
  if (target.kind === "invalid") return calendarResponse("Calendar not found", 404);

  const schedule = await loadSeasonSchedule(deps);
  if (!schedule) return calendarResponse("Schedule unavailable", 503);

  let body: string | null;
  if (target.kind === "league") {
    body = buildLeagueCalendarIcs(schedule.games, schedule.seasonLabel);
  } else {
    const decided = await loadTeamResults(target.team, deps);
    if (!decided) return calendarResponse("Schedule unavailable", 503);
    body = buildTeamCalendarIcs(target.team, schedule.games, decided);
    if (!body) return calendarResponse("Calendar not found", 404);
  }

  if (req.method === "HEAD") return headResponse(200, TEAM_CALENDAR_CACHE_CONTROL);
  return calendarResponse(body, 200, TEAM_CALENDAR_CACHE_CONTROL);
}
