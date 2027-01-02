import { canonicalizeTeamCode, playerSlug, TEAM_NAMES, teamName } from "./identity";
import { dedupeInjuryRows } from "./injuryFeed";
import { normalizeTeam } from "./teamColors";

export const ESPN_NBA_BASE = "https://site.api.espn.com/apis/site/v2/sports/basketball/nba";
export const PLAYER_HEALTH_CACHE_CONTROL = "public, max-age=60, s-maxage=300, stale-while-revalidate=600";

export const EAST_TEAMS = [
  "ATL",
  "BOS",
  "BRK",
  "CHA",
  "CHI",
  "CLE",
  "DET",
  "IND",
  "MIA",
  "MIL",
  "NYK",
  "ORL",
  "PHI",
  "TOR",
  "WAS",
] as const;

export const WEST_TEAMS = [
  "DAL",
  "DEN",
  "GSW",
  "HOU",
  "LAC",
  "LAL",
  "MEM",
  "MIN",
  "NOP",
  "OKC",
  "PHX",
  "POR",
  "SAC",
  "SAS",
  "UTA",
] as const;

export type ConferenceId = "East" | "West";
export type PlayerHealthStatus =
  | "Healthy"
  | "Out"
  | "Day-to-Day"
  | "Questionable"
  | "Probable"
  | "Doubtful";

export interface PlayerHealthPlayer {
  id: string;
  name: string;
  slug: string;
  teamAbbr: string;
  teamName: string;
  conference: ConferenceId;
  position: string;
  status: PlayerHealthStatus;
  injuryType: string | null;
  shortComment: string | null;
  returnDate: string | null;
}

export interface PlayerHealthTeamSide {
  abbr: string;
  name: string;
  conference: ConferenceId;
  healthyCount: number;
  injuredCount: number;
  outCount: number;
  dtdCount: number;
  listedPlayers: PlayerHealthPlayer[];
  healthyPlayers: PlayerHealthPlayer[];
}

export interface PlayerHealthGame {
  id: string;
  espnId: string;
  away: PlayerHealthTeamSide;
  home: PlayerHealthTeamSide;
  status: string;
  tipoff: string | null;
  broadcast: string | null;
}

export interface PlayerHealthTeamRow {
  abbr: string;
  name: string;
  conference: ConferenceId;
  availabilityPct: number;
  healthyCount: number;
  injuredCount: number;
  outCount: number;
  dtdCount: number;
  activeCount: number;
}

export interface PlayerHealthSummary {
  totalActive: number;
  healthy: number;
  listed: number;
  out: number;
  dayToDay: number;
  statusCounts: Record<string, number>;
  injuryTypeCounts: Record<string, number>;
}

export interface PlayerHealthPayload {
  updatedAt: string;
  requestedDate: string;
  slateDate: string;
  slateNotice: string | null;
  games: PlayerHealthGame[];
  summary: PlayerHealthSummary;
  teams: PlayerHealthTeamRow[];
  players: PlayerHealthPlayer[];
  warnings: string[];
}

export interface EspnTeamRef {
  id: string;
  abbr: string;
  name: string;
  conference: ConferenceId;
}

export interface MergePlayerHealthInput {
  teams: EspnTeamRef[];
  rosters: Record<string, unknown>;
  injuries: unknown;
  scoreboard: unknown;
  requestedDate: string;
  slateDate: string;
  slateNotice?: string | null;
  updatedAt?: string;
  warnings?: string[];
}

const EAST_SET = new Set<string>(EAST_TEAMS);

export function conferenceForTeam(abbr: string): ConferenceId {
  return EAST_SET.has(canonicalTeam(abbr)) ? "East" : "West";
}

export function canonicalTeam(value: string): string {
  return canonicalizeTeamCode(normalizeTeam(value));
}

export function espnScoreboardUrl(dateYyyymmdd?: string): string {
  return dateYyyymmdd
    ? `${ESPN_NBA_BASE}/scoreboard?dates=${dateYyyymmdd}`
    : `${ESPN_NBA_BASE}/scoreboard`;
}

export const PLAYER_HEALTH_VIEWS = ["games", "teams", "players"] as const;
export type PlayerHealthView = (typeof PLAYER_HEALTH_VIEWS)[number];

export function parsePlayerHealthView(raw: string | null | undefined): PlayerHealthView {
  const value = String(raw ?? "").trim().toLowerCase();
  if (value === "teams" || value === "team") return "teams";
  if (value === "players" || value === "player") return "players";
  return "games";
}

export function playerHealthSearch(date: string, view: PlayerHealthView): string {
  const params = new URLSearchParams();
  params.set("date", date);
  params.set("view", view);
  return `?${params.toString()}`;
}

export function parseDateQuery(raw: string | null | undefined): string | null {
  const value = String(raw ?? "").trim();
  if (/^\d{8}$/.test(value)) return value;
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (iso) return `${iso[1]}${iso[2]}${iso[3]}`;
  return null;
}

export function nbaTodayYyyymmdd(now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const year = parts.find((part) => part.type === "year")?.value ?? "1970";
  const month = parts.find((part) => part.type === "month")?.value ?? "01";
  const day = parts.find((part) => part.type === "day")?.value ?? "01";
  return `${year}${month}${day}`;
}

export function shiftYyyymmdd(date: string, days: number): string {
  const year = Number(date.slice(0, 4));
  const month = Number(date.slice(4, 6));
  const day = Number(date.slice(6, 8));
  const next = new Date(Date.UTC(year, month - 1, day + days));
  const y = next.getUTCFullYear();
  const m = String(next.getUTCMonth() + 1).padStart(2, "0");
  const d = String(next.getUTCDate()).padStart(2, "0");
  return `${y}${m}${d}`;
}

export function isoFromYyyymmdd(date: string): string {
  return `${date.slice(0, 4)}-${date.slice(4, 6)}-${date.slice(6, 8)}`;
}

export function displayDateFromYyyymmdd(date: string): string {
  const iso = isoFromYyyymmdd(date);
  const parsed = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function normalizeInjuryStatus(raw: string | null | undefined): PlayerHealthStatus | null {
  const value = String(raw ?? "")
    .trim()
    .toLowerCase()
    .replace(/[_]+/g, "-")
    .replace(/\s+/g, "-");
  if (!value) return null;
  if (value === "out" || value === "o" || value.includes("out-for-season") || value === "ofs") return "Out";
  if (value === "day-to-day" || value === "dtd" || value === "gtd" || value === "daytoday") return "Day-to-Day";
  if (value === "questionable" || value === "q") return "Questionable";
  if (value === "probable" || value === "p") return "Probable";
  if (value === "doubtful" || value === "d") return "Doubtful";
  if (value === "healthy" || value === "active" || value === "available") return "Healthy";
  return null;
}

export function isListedStatus(status: PlayerHealthStatus): boolean {
  return status !== "Healthy";
}

export function isOutStatus(status: PlayerHealthStatus): boolean {
  return status === "Out";
}

export function isDayToDayStatus(status: PlayerHealthStatus): boolean {
  return status === "Day-to-Day" || status === "Questionable" || status === "Doubtful" || status === "Probable";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : value == null ? "" : String(value).trim();
}

function athleteIdFromLinks(athlete: Record<string, unknown>): string {
  const links = Array.isArray(athlete.links) ? athlete.links : [];
  for (const link of links) {
    if (!isRecord(link)) continue;
    const href = asString(link.href);
    const match = /\/id\/(\d+)\//.exec(href);
    if (match?.[1]) return match[1];
  }
  return "";
}

export function parseEspnTeams(doc: unknown): EspnTeamRef[] {
  if (!isRecord(doc)) return [];
  const sports = Array.isArray(doc.sports) ? doc.sports : [];
  const league = isRecord(sports[0]) && Array.isArray(sports[0].leagues) ? sports[0].leagues[0] : null;
  const rows = isRecord(league) && Array.isArray(league.teams) ? league.teams : [];
  const teams: EspnTeamRef[] = [];
  for (const row of rows) {
    const team = isRecord(row) && isRecord(row.team) ? row.team : isRecord(row) ? row : null;
    if (!team) continue;
    const id = asString(team.id);
    const abbr = canonicalTeam(asString(team.abbreviation));
    if (!id || !TEAM_NAMES[abbr]) continue;
    teams.push({
      id,
      abbr,
      name: asString(team.displayName) || teamName(abbr),
      conference: conferenceForTeam(abbr),
    });
  }
  return teams;
}

interface RosterAthlete {
  id: string;
  name: string;
  position: string;
  rosterStatus: string | null;
}

export function parseEspnRoster(doc: unknown): RosterAthlete[] {
  if (!isRecord(doc)) return [];
  const groups = Array.isArray(doc.athletes) ? doc.athletes : [];
  const athletes: RosterAthlete[] = [];
  for (const group of groups) {
    const items = isRecord(group) && Array.isArray(group.items)
      ? group.items
      : isRecord(group) && (group.displayName || group.fullName)
        ? [group]
        : [];
    for (const item of items) {
      if (!isRecord(item)) continue;
      const id = asString(item.id);
      const name = asString(item.displayName) || asString(item.fullName);
      if (!id || !name) continue;
      const position = isRecord(item.position)
        ? asString(item.position.abbreviation) || asString(item.position.displayName)
        : asString(item.position);
      const injuries = Array.isArray(item.injuries) ? item.injuries : [];
      const firstInjury = injuries.find(isRecord);
      athletes.push({
        id,
        name,
        position,
        rosterStatus: firstInjury ? asString(firstInjury.status) || null : null,
      });
    }
  }
  return athletes;
}

interface InjuryHit {
  id: string;
  name: string;
  teamAbbr: string;
  status: PlayerHealthStatus;
  injuryType: string | null;
  shortComment: string | null;
  returnDate: string | null;
  date: string | null;
}

function teamAbbrFromInjuryGroup(group: Record<string, unknown>, teams: EspnTeamRef[]): string {
  if (isRecord(group.team)) {
    const abbr = canonicalTeam(asString(group.team.abbreviation));
    if (TEAM_NAMES[abbr]) return abbr;
    const display = asString(group.team.displayName);
    const byName = teams.find((team) => team.name.toLowerCase() === display.toLowerCase());
    if (byName) return byName.abbr;
  }
  const display = asString(group.displayName);
  const byName = teams.find((team) => team.name.toLowerCase() === display.toLowerCase());
  return byName?.abbr ?? "";
}

export function parseEspnInjuries(doc: unknown, teams: EspnTeamRef[]): InjuryHit[] {
  if (!isRecord(doc)) return [];
  const groups = Array.isArray(doc.injuries) ? doc.injuries : [];
  const hits: InjuryHit[] = [];
  for (const group of groups) {
    if (!isRecord(group)) continue;
    const teamAbbr = teamAbbrFromInjuryGroup(group, teams);
    const entries = Array.isArray(group.injuries) ? group.injuries : [];
    for (const entry of entries) {
      if (!isRecord(entry)) continue;
      const athlete = isRecord(entry.athlete) ? entry.athlete : {};
      const name = asString(athlete.displayName) || asString(athlete.fullName);
      const id = asString(athlete.id) || athleteIdFromLinks(athlete);
      const status = normalizeInjuryStatus(asString(entry.status) || asString(isRecord(entry.type) ? entry.type.description : ""));
      if (!name || !status || status === "Healthy") continue;
      const details = isRecord(entry.details) ? entry.details : {};
      hits.push({
        id,
        name,
        teamAbbr,
        status,
        injuryType: asString(details.type) || null,
        shortComment: asString(entry.shortComment) || asString(entry.longComment) || null,
        returnDate: asString(details.returnDate) || null,
        date: asString(entry.date) || null,
      });
    }
  }
  return dedupeInjuryRows(
    hits.map((hit) => ({
      ...hit,
      player: hit.name,
      team: hit.teamAbbr,
      injury: hit.injuryType || undefined,
      timeline: hit.shortComment || undefined,
      updatedAt: hit.date,
    })),
  ).map((hit) => ({
    id: hit.id,
    name: hit.name,
    teamAbbr: hit.teamAbbr,
    status: hit.status,
    injuryType: hit.injuryType,
    shortComment: hit.shortComment,
    returnDate: hit.returnDate,
    date: hit.date,
  }));
}

function nameKey(name: string): string {
  return playerSlug(name);
}

function listedSort(a: PlayerHealthPlayer, b: PlayerHealthPlayer): number {
  const rank = (status: PlayerHealthStatus) => {
    if (status === "Out") return 0;
    if (status === "Doubtful") return 1;
    if (status === "Questionable") return 2;
    if (status === "Day-to-Day") return 3;
    if (status === "Probable") return 4;
    return 5;
  };
  return rank(a.status) - rank(b.status) || a.name.localeCompare(b.name);
}

function healthySort(a: PlayerHealthPlayer, b: PlayerHealthPlayer): number {
  return a.name.localeCompare(b.name);
}

function emptySide(abbr: string): PlayerHealthTeamSide {
  const code = canonicalTeam(abbr);
  return {
    abbr: code,
    name: teamName(code),
    conference: conferenceForTeam(code),
    healthyCount: 0,
    injuredCount: 0,
    outCount: 0,
    dtdCount: 0,
    listedPlayers: [],
    healthyPlayers: [],
  };
}

function sideFromPlayers(abbr: string, players: PlayerHealthPlayer[]): PlayerHealthTeamSide {
  const listedPlayers = players.filter((player) => isListedStatus(player.status)).sort(listedSort);
  const healthyPlayers = players.filter((player) => player.status === "Healthy").sort(healthySort);
  return {
    abbr: canonicalTeam(abbr),
    name: teamName(abbr),
    conference: conferenceForTeam(abbr),
    healthyCount: healthyPlayers.length,
    injuredCount: listedPlayers.length,
    outCount: listedPlayers.filter((player) => isOutStatus(player.status)).length,
    dtdCount: listedPlayers.filter((player) => isDayToDayStatus(player.status)).length,
    listedPlayers,
    healthyPlayers,
  };
}

function parseBroadcast(comp: Record<string, unknown>): string | null {
  const broadcasts = Array.isArray(comp.broadcasts) ? comp.broadcasts : [];
  const names = broadcasts.flatMap((row) => (isRecord(row) && Array.isArray(row.names) ? row.names.map(asString) : []));
  const unique = [...new Set(names.filter(Boolean))];
  if (unique.length) return unique.join(", ");
  const single = asString(comp.broadcast);
  return single || null;
}

export function parseEspnScoreboard(doc: unknown, slateDate: string): Array<{
  espnId: string;
  away: string;
  home: string;
  status: string;
  tipoff: string | null;
  broadcast: string | null;
}> {
  if (!isRecord(doc)) return [];
  const events = Array.isArray(doc.events) ? doc.events : [];
  const games = [];
  for (const event of events) {
    if (!isRecord(event)) continue;
    const comp = Array.isArray(event.competitions) && isRecord(event.competitions[0]) ? event.competitions[0] : null;
    if (!comp) continue;
    const competitors = Array.isArray(comp.competitors) ? comp.competitors : [];
    const home = competitors.find((row) => isRecord(row) && row.homeAway === "home");
    const away = competitors.find((row) => isRecord(row) && row.homeAway === "away");
    const homeAbbr = isRecord(home) && isRecord(home.team) ? canonicalTeam(asString(home.team.abbreviation)) : "";
    const awayAbbr = isRecord(away) && isRecord(away.team) ? canonicalTeam(asString(away.team.abbreviation)) : "";
    if (!homeAbbr || !awayAbbr) continue;
    const statusType = isRecord(comp.status) && isRecord(comp.status.type) ? comp.status.type : {};
    const status = asString(statusType.shortDetail) || asString(statusType.detail) || asString(statusType.description) || "Scheduled";
    games.push({
      espnId: asString(event.id),
      away: awayAbbr,
      home: homeAbbr,
      status,
      tipoff: asString(event.date) || asString(comp.date) || asString(comp.startDate) || null,
      broadcast: parseBroadcast(comp),
    });
  }
  void slateDate;
  return games;
}

export function scoreboardEventCount(doc: unknown): number {
  return isRecord(doc) && Array.isArray(doc.events) ? doc.events.length : 0;
}

function makeGameId(away: string, home: string, slateDate: string): string {
  return `${canonicalTeam(away)}-${canonicalTeam(home)}-${slateDate}`;
}

function countBy(values: Array<string | null | undefined>): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const value of values) {
    const key = String(value ?? "").trim();
    if (!key) continue;
    counts[key] = (counts[key] ?? 0) + 1;
  }
  return counts;
}

export function mergePlayerHealth(input: MergePlayerHealthInput): PlayerHealthPayload {
  const warnings = [...(input.warnings ?? [])];
  const injuries = parseEspnInjuries(input.injuries, input.teams);
  const injuryById = new Map<string, InjuryHit>();
  const injuryByNameTeam = new Map<string, InjuryHit>();
  for (const hit of injuries) {
    if (hit.id) injuryById.set(hit.id, hit);
    if (hit.teamAbbr) injuryByNameTeam.set(`${nameKey(hit.name)}|${hit.teamAbbr}`, hit);
  }

  const players: PlayerHealthPlayer[] = [];
  const seenIds = new Set<string>();

  for (const team of input.teams) {
    const roster = parseEspnRoster(input.rosters[team.id] ?? input.rosters[team.abbr]);
    if (roster.length === 0) warnings.push(`Roster unavailable for ${team.abbr}`);
    for (const athlete of roster) {
      const hit =
        injuryById.get(athlete.id) ??
        injuryByNameTeam.get(`${nameKey(athlete.name)}|${team.abbr}`) ??
        null;
      const rosterStatus = normalizeInjuryStatus(athlete.rosterStatus);
      const status = hit?.status ?? (rosterStatus && rosterStatus !== "Healthy" ? rosterStatus : "Healthy");
      const player: PlayerHealthPlayer = {
        id: athlete.id,
        name: athlete.name,
        slug: playerSlug(athlete.name),
        teamAbbr: team.abbr,
        teamName: team.name,
        conference: team.conference,
        position: athlete.position,
        status,
        injuryType: hit?.injuryType ?? null,
        shortComment: hit?.shortComment ?? null,
        returnDate: hit?.returnDate ?? null,
      };
      players.push(player);
      seenIds.add(athlete.id);
    }
  }

  for (const hit of injuries) {
    if (hit.id && seenIds.has(hit.id)) continue;
    if (players.some((player) => player.slug === playerSlug(hit.name) && player.teamAbbr === hit.teamAbbr)) continue;
    if (!hit.teamAbbr || !TEAM_NAMES[hit.teamAbbr]) continue;
    players.push({
      id: hit.id || `${hit.teamAbbr}-${playerSlug(hit.name)}`,
      name: hit.name,
      slug: playerSlug(hit.name),
      teamAbbr: hit.teamAbbr,
      teamName: teamName(hit.teamAbbr),
      conference: conferenceForTeam(hit.teamAbbr),
      position: "",
      status: hit.status,
      injuryType: hit.injuryType,
      shortComment: hit.shortComment,
      returnDate: hit.returnDate,
    });
  }

  const uniquePlayers = dedupeInjuryRows(
    players.map((player) => ({
      ...player,
      player: player.name,
      team: player.teamAbbr,
      injury: player.injuryType || undefined,
      timeline: player.shortComment || undefined,
    })),
  ).map((player) => ({
    id: player.id,
    name: player.name,
    slug: player.slug,
    teamAbbr: player.teamAbbr,
    teamName: player.teamName,
    conference: player.conference,
    position: player.position,
    status: player.status,
    injuryType: player.injuryType,
    shortComment: player.shortComment,
    returnDate: player.returnDate,
  }));
  players.length = 0;
  players.push(...uniquePlayers);

  players.sort((a, b) => {
    const listed = Number(isListedStatus(b.status)) - Number(isListedStatus(a.status));
    return listed || a.teamAbbr.localeCompare(b.teamAbbr) || a.name.localeCompare(b.name);
  });

  const byTeam = new Map<string, PlayerHealthPlayer[]>();
  for (const player of players) {
    const list = byTeam.get(player.teamAbbr) ?? [];
    list.push(player);
    byTeam.set(player.teamAbbr, list);
  }

  const teams: PlayerHealthTeamRow[] = input.teams
    .map((team) => {
      const roster = byTeam.get(team.abbr) ?? [];
      const listed = roster.filter((player) => isListedStatus(player.status));
      const healthyCount = roster.length - listed.length;
      return {
        abbr: team.abbr,
        name: team.name,
        conference: team.conference,
        availabilityPct: roster.length ? Math.round((healthyCount / roster.length) * 1000) / 10 : 0,
        healthyCount,
        injuredCount: listed.length,
        outCount: listed.filter((player) => isOutStatus(player.status)).length,
        dtdCount: listed.filter((player) => isDayToDayStatus(player.status)).length,
        activeCount: roster.length,
      };
    })
    .sort((a, b) => a.availabilityPct - b.availabilityPct || b.injuredCount - a.injuredCount || a.abbr.localeCompare(b.abbr));

  const parsedGames = parseEspnScoreboard(input.scoreboard, input.slateDate);
  const games: PlayerHealthGame[] = parsedGames.map((game) => ({
    id: makeGameId(game.away, game.home, input.slateDate),
    espnId: game.espnId,
    away: byTeam.has(game.away) ? sideFromPlayers(game.away, byTeam.get(game.away) ?? []) : emptySide(game.away),
    home: byTeam.has(game.home) ? sideFromPlayers(game.home, byTeam.get(game.home) ?? []) : emptySide(game.home),
    status: game.status,
    tipoff: game.tipoff,
    broadcast: game.broadcast,
  }));

  const listed = players.filter((player) => isListedStatus(player.status));
  const summary: PlayerHealthSummary = {
    totalActive: players.length,
    healthy: players.length - listed.length,
    listed: listed.length,
    out: listed.filter((player) => isOutStatus(player.status)).length,
    dayToDay: listed.filter((player) => player.status === "Day-to-Day").length,
    statusCounts: countBy(players.map((player) => player.status)),
    injuryTypeCounts: countBy(listed.map((player) => player.injuryType)),
  };

  return {
    updatedAt: input.updatedAt ?? new Date().toISOString(),
    requestedDate: input.requestedDate,
    slateDate: input.slateDate,
    slateNotice: input.slateNotice ?? null,
    games,
    summary,
    teams,
    players,
    warnings: [...new Set(warnings)],
  };
}

export function gameHasKeyInjuries(game: PlayerHealthGame): boolean {
  return game.away.outCount + game.home.outCount > 0 || game.away.injuredCount + game.home.injuredCount >= 3;
}

export function gameMatchesQuery(game: PlayerHealthGame, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  const hay = [
    game.away.abbr,
    game.away.name,
    game.home.abbr,
    game.home.name,
    ...game.away.listedPlayers.map((player) => player.name),
    ...game.home.listedPlayers.map((player) => player.name),
    ...game.away.healthyPlayers.map((player) => player.name),
    ...game.home.healthyPlayers.map((player) => player.name),
  ]
    .join(" ")
    .toLowerCase();
  return hay.includes(needle);
}

export function playerMatchesQuery(player: PlayerHealthPlayer, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return [player.name, player.teamAbbr, player.teamName, player.injuryType, player.shortComment, player.status, player.position]
    .filter(Boolean)
    .join(" ")
    .toLowerCase()
    .includes(needle);
}
