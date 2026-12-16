import { TEAM_NAMES } from "./identity";
import { normalizeTeam } from "./teamColors";

/** ESPN qualified players under this many games stay off the board. */
export const MVP_MIN_GAMES = 10;
export const ROOKIE_MIN_GAMES = 10;
export const RACE_LIMIT = 10;
export const AWARD_ARCHIVE_KEY = "hoops-intel-award-weeks-v1";
export const AWARD_ARCHIVE_WEEKS = 20;

export type RaceId = "mvp" | "rookie";

export interface AwardPlayerInput {
  id: string;
  name: string;
  team: string;
  games: number;
  ppg: number;
  rpg: number;
  apg: number;
  spg: number;
  bpg: number;
  tov: number;
  /** ESPN roster experience.years. Null when this id was not on a loaded roster. */
  experienceYears: number | null;
}

export interface RaceCandidate {
  id: string;
  name: string;
  team: string;
  games: number;
  ppg: number;
  rpg: number;
  apg: number;
  spg: number;
  bpg: number;
  tov: number;
  winPct: number;
  box: number;
  score: number;
  rank: number;
  line: string;
}

export interface RaceSnapshot {
  weekKey: string;
  weekLabel: string;
  savedAt: number;
  seasonLabel: string;
  race: RaceId;
  leader: string;
  leaderScore: number;
  leaderLine: string;
  runnerUp: string;
  runnerUpScore: number;
  order: string[];
}

export interface RaceBeat {
  weekKey: string;
  weekLabel: string;
  text: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function indexByName(names: unknown): Map<string, number> {
  const map = new Map<string, number>();
  if (!Array.isArray(names)) return map;
  names.forEach((name, index) => {
    if (typeof name === "string" && name) map.set(name, index);
  });
  return map;
}

function readValue(values: unknown, index: number | undefined): number | null {
  if (index == null || !Array.isArray(values)) return null;
  const value = values[index];
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function categoryIndexes(page: Record<string, unknown>): Map<string, Map<string, number>> {
  const out = new Map<string, Map<string, number>>();
  if (!Array.isArray(page.categories)) return out;
  for (const category of page.categories) {
    if (!isRecord(category) || typeof category.name !== "string") continue;
    out.set(category.name, indexByName(category.names));
  }
  return out;
}

function athleteCategories(row: Record<string, unknown>): Map<string, unknown> {
  const map = new Map<string, unknown>();
  if (!Array.isArray(row.categories)) return map;
  for (const category of row.categories) {
    if (!isRecord(category) || typeof category.name !== "string") continue;
    map.set(category.name, category.values);
  }
  return map;
}

function teamAbbr(athlete: Record<string, unknown>): string {
  if (Array.isArray(athlete.teams)) {
    for (const team of athlete.teams) {
      if (isRecord(team) && typeof team.abbreviation === "string") {
        const code = normalizeTeam(team.abbreviation);
        if (TEAM_NAMES[code]) return code;
      }
    }
  }
  const short = typeof athlete.teamShortName === "string" ? athlete.teamShortName : "";
  const fromShort = short.split(/\s+/).pop() ?? "";
  const code = normalizeTeam(fromShort);
  return TEAM_NAMES[code] ? code : "";
}

/** One page of ESPN's by-athlete season statistics. */
export function parseAthleteStatsPage(data: unknown): { players: AwardPlayerInput[]; pages: number } | { error: string } {
  if (!isRecord(data) || !Array.isArray(data.athletes)) {
    return { error: "ESPN did not return a season statistics table." };
  }
  const indexes = categoryIndexes(data);
  const general = indexes.get("general");
  const offense = indexes.get("offensive");
  const defense = indexes.get("defensive");
  const gamesIndex = general?.get("gamesPlayed");
  const pointsIndex = offense?.get("avgPoints");
  const reboundsIndex = general?.get("avgRebounds");
  const assistsIndex = offense?.get("avgAssists");
  const stealsIndex = defense?.get("avgSteals");
  const blocksIndex = defense?.get("avgBlocks");
  const turnoversIndex = offense?.get("avgTurnovers");
  if (
    gamesIndex == null ||
    pointsIndex == null ||
    reboundsIndex == null ||
    assistsIndex == null ||
    stealsIndex == null ||
    blocksIndex == null ||
    turnoversIndex == null
  ) {
    return { error: "ESPN season statistics omitted a counting category the desk score needs." };
  }
  const players: AwardPlayerInput[] = [];
  for (const raw of data.athletes) {
    if (!isRecord(raw) || !isRecord(raw.athlete)) continue;
    const athlete = raw.athlete;
    const id = athlete.id == null ? "" : String(athlete.id);
    const name = typeof athlete.displayName === "string" ? athlete.displayName.trim() : "";
    const team = teamAbbr(athlete);
    if (!id || !name || !team) continue;
    const values = athleteCategories(raw);
    const games = readValue(values.get("general"), gamesIndex);
    const ppg = readValue(values.get("offensive"), pointsIndex);
    const rpg = readValue(values.get("general"), reboundsIndex);
    const apg = readValue(values.get("offensive"), assistsIndex);
    const spg = readValue(values.get("defensive"), stealsIndex);
    const bpg = readValue(values.get("defensive"), blocksIndex);
    const tov = readValue(values.get("offensive"), turnoversIndex);
    if (games == null || ppg == null || rpg == null || apg == null || spg == null || bpg == null || tov == null) {
      continue;
    }
    if (games <= 0) continue;
    players.push({
      id,
      name,
      team,
      games,
      ppg,
      rpg,
      apg,
      spg,
      bpg,
      tov,
      experienceYears: null,
    });
  }
  const pages = isRecord(data.pagination) && typeof data.pagination.pages === "number" ? data.pagination.pages : 1;
  return { players, pages: Number.isFinite(pages) && pages > 0 ? pages : 1 };
}

export function parseTeamIds(data: unknown): { id: string; abbreviation: string }[] | { error: string } {
  if (!isRecord(data)) return { error: "ESPN did not return a team list." };
  const sports = Array.isArray(data.sports) ? data.sports : [];
  const first = sports.find(isRecord);
  const leagues = first && Array.isArray(first.leagues) ? first.leagues : [];
  const league = leagues.find(isRecord);
  const teams = league && Array.isArray(league.teams) ? league.teams : [];
  const rows: { id: string; abbreviation: string }[] = [];
  for (const item of teams) {
    if (!isRecord(item) || !isRecord(item.team)) continue;
    const id = item.team.id == null ? "" : String(item.team.id);
    const abbreviation = typeof item.team.abbreviation === "string" ? item.team.abbreviation : "";
    if (id && abbreviation) rows.push({ id, abbreviation });
  }
  if (rows.length !== 30) return { error: "ESPN did not return all 30 team rosters to check." };
  return rows;
}

/** Map athlete id → ESPN experience.years from one roster payload. */
export function parseRosterExperience(data: unknown): Map<string, number> | null {
  if (!isRecord(data) || !Array.isArray(data.athletes)) return null;
  const map = new Map<string, number>();
  for (const athlete of data.athletes) {
    if (!isRecord(athlete) || athlete.id == null) continue;
    const experience = isRecord(athlete.experience) ? athlete.experience.years : null;
    if (typeof experience === "number" && Number.isFinite(experience)) {
      map.set(String(athlete.id), experience);
    }
  }
  return map.size ? map : null;
}

export function applyExperience(players: AwardPlayerInput[], experience: Map<string, number>): AwardPlayerInput[] {
  return players.map((player) => ({
    ...player,
    experienceYears: experience.has(player.id) ? experience.get(player.id)! : null,
  }));
}

/** A qualified player with no roster experience cannot be classified as a rookie or a veteran. */
export function experienceCoversPlayers(players: AwardPlayerInput[]): boolean {
  return players.length > 0 && players.every((player) => typeof player.experienceYears === "number");
}

/** Box score per game: points + rebounds + assists + steals + blocks − turnovers. */
export function boxPerGame(player: Pick<AwardPlayerInput, "ppg" | "rpg" | "apg" | "spg" | "bpg" | "tov">): number {
  return player.ppg + player.rpg + player.apg + player.spg + player.bpg - player.tov;
}

/** Team record scales the box. A .500 club multiplies by 1. A missing record is not guessed. */
export function deskRaceScore(box: number, winPct: number): number {
  return box * (0.5 + winPct);
}

export function statLine(player: Pick<AwardPlayerInput, "ppg" | "rpg" | "apg">): string {
  return `${player.ppg.toFixed(1)} points, ${player.rpg.toFixed(1)} rebounds, ${player.apg.toFixed(1)} assists per game`;
}

export function rankRace(
  players: AwardPlayerInput[],
  winPct: Map<string, number>,
  options: { minGames: number; rookiesOnly: boolean },
): { ranked: RaceCandidate[]; omittedTeam: number } {
  let omittedTeam = 0;
  const pool: RaceCandidate[] = [];
  for (const player of players) {
    if (player.games < options.minGames) continue;
    if (options.rookiesOnly && player.experienceYears !== 0) continue;
    const pct = winPct.get(player.team);
    if (pct == null) {
      omittedTeam += 1;
      continue;
    }
    const box = boxPerGame(player);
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
      line: statLine(player),
    });
  }
  pool.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.ppg !== a.ppg) return b.ppg - a.ppg;
    return a.name.localeCompare(b.name);
  });
  return {
    ranked: pool.slice(0, RACE_LIMIT).map((row, index) => ({ ...row, rank: index + 1 })),
    omittedTeam,
  };
}

function statNumber(stats: unknown, name: string): number | null {
  if (!Array.isArray(stats)) return null;
  for (const raw of stats) {
    if (typeof raw !== "object" || raw === null) continue;
    const cell = raw as { name?: unknown; value?: unknown; displayValue?: unknown };
    if (cell.name !== name) continue;
    if (typeof cell.value === "number" && Number.isFinite(cell.value)) return cell.value;
    const parsed = Number(String(cell.displayValue ?? "").replace(/^\+/, ""));
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

/**
 * Team win percentage for the race score. Record is enough — point differential
 * is a power-rankings input and is not required here.
 */
export function standingsWinPct(data: unknown): { seasonLabel: string; winPct: Map<string, number> } | { error: string } {
  if (typeof data !== "object" || data === null || !Array.isArray((data as { children?: unknown }).children)) {
    return { error: "ESPN standings did not return a conference table." };
  }
  const record = data as { season?: { displayName?: unknown }; children: unknown[] };
  const seasonLabel = typeof record.season?.displayName === "string" && record.season.displayName.trim()
    ? record.season.displayName.trim()
    : "NBA";
  const winPct = new Map<string, number>();
  for (const child of record.children) {
    if (typeof child !== "object" || child === null) continue;
    const node = child as { name?: unknown; abbreviation?: unknown; isConference?: unknown; standings?: { entries?: unknown } };
    if (node.isConference === false) continue;
    const label = `${node.abbreviation ?? ""} ${node.name ?? ""}`.toLowerCase();
    if (!label.includes("east") && !label.includes("west")) continue;
    const entries = node.standings?.entries;
    if (!Array.isArray(entries)) return { error: "ESPN standings omitted a conference table." };
    for (const entry of entries) {
      if (typeof entry !== "object" || entry === null) continue;
      const row = entry as { team?: { abbreviation?: unknown }; stats?: unknown };
      const team = normalizeTeam(String(row.team?.abbreviation ?? ""));
      if (!TEAM_NAMES[team]) return { error: `ESPN standings used an unknown team abbreviation "${String(row.team?.abbreviation ?? "")}".` };
      const wins = statNumber(row.stats, "wins");
      const losses = statNumber(row.stats, "losses");
      if (wins == null || losses == null || wins + losses <= 0) {
        return { error: `${TEAM_NAMES[team]} has no record on the ESPN table, so the award races are held.` };
      }
      winPct.set(team, wins / (wins + losses));
    }
  }
  if (winPct.size !== 30) return { error: "ESPN standings did not include all 30 teams, so the award races are held." };
  return { seasonLabel, winPct };
}

function gapText(leader: number, next: number): string {
  const gap = Math.abs(leader - next);
  const unit = gap === 1 ? "desk point" : "desk points";
  return `${gap.toFixed(1)} ${unit}`;
}

/** One beat per stored week. The first week is an opening, not a reconstructed season. */
export function raceThread(weeks: RaceSnapshot[]): RaceBeat[] {
  const ordered = [...weeks].sort((a, b) => a.weekKey.localeCompare(b.weekKey));
  return ordered.map((week, index) => {
    const prev = ordered[index - 1];
    let text: string;
    if (!week.runnerUp) {
      text = `${week.weekLabel}: ${week.leader} is the only candidate at the games minimum, at ${week.leaderScore.toFixed(1)} (${week.leaderLine}).`;
    } else if (!prev) {
      text = `${week.weekLabel}: ${week.leader} leads at ${week.leaderScore.toFixed(1)} (${week.leaderLine}). ${week.runnerUp} is next, ${gapText(week.leaderScore, week.runnerUpScore)} back.`;
    } else if (prev.leader === week.leader) {
      text = `${week.weekLabel}: ${week.leader} still leads at ${week.leaderScore.toFixed(1)}. ${week.runnerUp} is next, ${gapText(week.leaderScore, week.runnerUpScore)} back.`;
    } else {
      text = `${week.weekLabel}: ${week.leader} takes the lead from ${prev.leader}. The desk score is ${week.leaderScore.toFixed(1)}, ${gapText(week.leaderScore, week.runnerUpScore)} ahead of ${week.runnerUp}.`;
    }
    return { weekKey: week.weekKey, weekLabel: week.weekLabel, text };
  });
}

export function snapshotRace(
  race: RaceId,
  ranked: RaceCandidate[],
  seasonLabel: string,
  weekKey: string,
  weekLabelText: string,
  savedAt: number,
): RaceSnapshot | null {
  const leader = ranked[0];
  if (!leader) return null;
  const next = ranked[1];
  return {
    weekKey,
    weekLabel: weekLabelText,
    savedAt,
    seasonLabel,
    race,
    leader: leader.name,
    leaderScore: leader.score,
    leaderLine: leader.line,
    runnerUp: next?.name ?? "",
    runnerUpScore: next?.score ?? 0,
    order: ranked.slice(0, 5).map((row) => row.name),
  };
}

function isSnapshot(value: unknown): value is RaceSnapshot {
  if (!isRecord(value)) return false;
  return (
    typeof value.weekKey === "string" &&
    typeof value.weekLabel === "string" &&
    typeof value.seasonLabel === "string" &&
    (value.race === "mvp" || value.race === "rookie") &&
    typeof value.leader === "string" &&
    typeof value.leaderScore === "number" &&
    typeof value.leaderLine === "string" &&
    typeof value.runnerUp === "string" &&
    typeof value.runnerUpScore === "number" &&
    Array.isArray(value.order)
  );
}

export function parseAwardArchive(raw: string | null): RaceSnapshot[] {
  if (!raw) return [];
  try {
    const data = JSON.parse(raw) as unknown;
    if (!Array.isArray(data)) return [];
    return data.filter(isSnapshot);
  } catch {
    return [];
  }
}

export function upsertRaceSnapshot(weeks: RaceSnapshot[], next: RaceSnapshot, max = AWARD_ARCHIVE_WEEKS): RaceSnapshot[] {
  const merged = weeks.filter((week) => !(week.race === next.race && week.weekKey === next.weekKey && week.seasonLabel === next.seasonLabel));
  merged.push(next);
  const byRace = (race: RaceId) =>
    merged
      .filter((week) => week.race === race)
      .sort((a, b) => a.weekKey.localeCompare(b.weekKey))
      .slice(-max);
  return [...byRace("mvp"), ...byRace("rookie")];
}

export function readAwardArchive(storage: Storage | null): RaceSnapshot[] {
  if (!storage) return [];
  try {
    return parseAwardArchive(storage.getItem(AWARD_ARCHIVE_KEY));
  } catch {
    return [];
  }
}

export function writeAwardArchive(storage: Storage | null, weeks: RaceSnapshot[]): boolean {
  if (!storage) return false;
  try {
    storage.setItem(AWARD_ARCHIVE_KEY, JSON.stringify(weeks));
    return true;
  } catch {
    return false;
  }
}

export function threadFor(weeks: RaceSnapshot[], race: RaceId, seasonLabel: string): RaceBeat[] {
  return raceThread(weeks.filter((week) => week.race === race && week.seasonLabel === seasonLabel));
}

export interface AwardFeed {
  ok: true;
  seasonLabel: string | null;
  fetchedAt: number;
  /** Set when the standings table cannot supply a team win percentage. */
  standingsReason: string | null;
  winPct: Record<string, number> | null;
  players: AwardPlayerInput[];
  /** False when any roster's experience field did not load. Rookie race stays held. */
  rookieRosterComplete: boolean;
}

export interface AwardFeedHold {
  ok: false;
  reason: string;
  fetchedAt: number;
}
