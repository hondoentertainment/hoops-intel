import { communityPulseData } from "./communityPulseData";
import { lineupData } from "./lineupData";
import { standings as editionStandings } from "./pulseData";
import { allStandingRows, type ConferenceId, type NbaStandings, type StandingRow } from "./standings";
import { normalizeTeam } from "./teamColors";

export function formatTeamRecord(wins: number, losses: number): string {
  return `${wins}-${losses}`;
}

export type TeamRecordSource = "live" | "edition";

export interface TeamHubRecord {
  team: string;
  record: string;
  wins: number;
  losses: number;
  winPct: string;
  seed: number;
  conf: ConferenceId;
  gb: string;
  streak: string;
  last10: string;
  homeRecord: string;
  awayRecord: string;
  source: TeamRecordSource;
  sourceLabel: string;
  fetchedAt: number | null;
}

export interface EditionStandingInput {
  team: string;
  rank: number;
  wins: number;
  losses: number;
  pct: string;
  gb: string;
  streak: string;
  last10: string;
  conf: string;
}

export interface TeamPhoneSlice {
  team: string;
  conf: ConferenceId;
  rank: number;
  wins: number;
  losses: number;
  pct: string;
  gb: string;
  streak: string;
  last10: string;
  home?: string;
  away?: string;
}

export function formatStandingsUpdated(fetchedAt: number): string {
  return new Date(fetchedAt).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  });
}

export function liveStandingsSourceLabel(fetchedAt: number): string {
  return `Live ESPN · updated ${formatStandingsUpdated(fetchedAt)}`;
}

export function editionStandingsSourceLabel(editionDate?: string | null): string {
  const stamp = (editionDate ?? "").trim();
  return stamp ? `Edition snapshot · ${stamp}` : "Edition snapshot";
}

export function standingRowForTeam(board: NbaStandings | null | undefined, team: string): StandingRow | null {
  if (!board) return null;
  const code = normalizeTeam(team);
  if (!code) return null;
  return allStandingRows(board).find((row) => row.team === code) ?? null;
}

function splitOrDash(value: string | undefined): string {
  const clean = (value ?? "").trim();
  return clean || "—";
}

export function teamHubRecordFromLive(row: StandingRow, fetchedAt: number): TeamHubRecord {
  return {
    team: row.team,
    record: formatTeamRecord(row.wins, row.losses),
    wins: row.wins,
    losses: row.losses,
    winPct: row.pct,
    seed: row.seed,
    conf: row.conf,
    gb: row.gb,
    streak: row.streak,
    last10: row.last10,
    homeRecord: splitOrDash(row.home),
    awayRecord: splitOrDash(row.away),
    source: "live",
    sourceLabel: liveStandingsSourceLabel(fetchedAt),
    fetchedAt,
  };
}

export function teamHubRecordFromEdition(
  row: EditionStandingInput,
  editionDate?: string | null,
): TeamHubRecord {
  const conf: ConferenceId = row.conf === "east" ? "east" : "west";
  return {
    team: normalizeTeam(row.team) || row.team,
    record: formatTeamRecord(row.wins, row.losses),
    wins: row.wins,
    losses: row.losses,
    winPct: row.pct,
    seed: row.rank,
    conf,
    gb: row.gb,
    streak: row.streak,
    last10: row.last10,
    homeRecord: "—",
    awayRecord: "—",
    source: "edition",
    sourceLabel: editionStandingsSourceLabel(editionDate),
    fetchedAt: null,
  };
}

/** Live ESPN standings win whenever a complete table is in hand. Edition rows are the offline fallback. */
export function resolveTeamHubRecord(input: {
  team: string;
  liveBoard: NbaStandings | null | undefined;
  edition?: EditionStandingInput | null;
  editionDate?: string | null;
}): TeamHubRecord | null {
  const live = standingRowForTeam(input.liveBoard, input.team);
  if (live && input.liveBoard) return teamHubRecordFromLive(live, input.liveBoard.fetchedAt);
  if (input.edition) return teamHubRecordFromEdition(input.edition, input.editionDate);
  return null;
}

export function phoneSliceFromHubRecord(record: TeamHubRecord): TeamPhoneSlice {
  return {
    team: record.team,
    conf: record.conf,
    rank: record.seed,
    wins: record.wins,
    losses: record.losses,
    pct: record.winPct,
    gb: record.gb,
    streak: record.streak,
    last10: record.last10,
    home: record.homeRecord,
    away: record.awayRecord,
  };
}

export function phoneSliceFromStandingRow(row: StandingRow): TeamPhoneSlice {
  return {
    team: row.team,
    conf: row.conf,
    rank: row.seed,
    wins: row.wins,
    losses: row.losses,
    pct: row.pct,
    gb: row.gb,
    streak: row.streak,
    last10: row.last10,
    home: splitOrDash(row.home),
    away: splitOrDash(row.away),
  };
}

export function phoneSliceFromEdition(row: EditionStandingInput): TeamPhoneSlice {
  return {
    team: row.team,
    conf: row.conf === "east" ? "east" : "west",
    rank: row.rank,
    wins: row.wins,
    losses: row.losses,
    pct: row.pct,
    gb: row.gb,
    streak: row.streak,
    last10: row.last10,
  };
}

export function conferenceSlices(
  liveBoard: NbaStandings | null | undefined,
  conf: ConferenceId,
  editionRows: readonly EditionStandingInput[],
): TeamPhoneSlice[] {
  if (liveBoard) {
    const rows = conf === "east" ? liveBoard.east : liveBoard.west;
    return rows.map(phoneSliceFromStandingRow);
  }
  return editionRows.map(phoneSliceFromEdition);
}

export function teamRecordMap(board: NbaStandings | null | undefined): Map<string, string> {
  const map = new Map<string, string>();
  if (!board) return map;
  for (const row of [...(board.east ?? []), ...(board.west ?? [])]) {
    const team = normalizeTeam(row.team);
    if (!team || !Number.isFinite(row.wins) || !Number.isFinite(row.losses)) continue;
    map.set(team, formatTeamRecord(row.wins, row.losses));
  }
  return map;
}

/** Daily desk standings baked into pulseData. First paint uses this before ESPN returns. */
export function editionTeamRecordMap(): Map<string, string> {
  const map = new Map<string, string>();
  for (const row of editionStandings) {
    const team = normalizeTeam(row.team);
    if (!team || !Number.isFinite(row.wins) || !Number.isFinite(row.losses)) continue;
    map.set(team, formatTeamRecord(row.wins, row.losses));
  }
  return map;
}

/** Live ESPN wins. Daily edition fills gaps so prerender never flashes the weekly freeze. */
export function resolvedTeamRecordMap(board: NbaStandings | null | undefined): Map<string, string> {
  const map = editionTeamRecordMap();
  for (const [team, record] of teamRecordMap(board)) map.set(team, record);
  return map;
}

export function displayedTeamRecord(
  team: string,
  fallback: string,
  live: Map<string, string> | null | undefined,
): string {
  const hit = live?.get(normalizeTeam(team));
  return hit || fallback;
}

/** Weekly modules freeze W-L at generation time. Live standings replace those tokens. */
export function weeklyStaleRecords(): Map<string, Set<string>> {
  const map = new Map<string, Set<string>>();
  const add = (team: string, record: string) => {
    const code = normalizeTeam(team);
    if (!code || !/^\d{1,2}-\d{1,2}$/.test(record)) return;
    const set = map.get(code) ?? new Set<string>();
    set.add(record);
    map.set(code, set);
  };
  for (const row of lineupData.teams) add(row.team, row.teamRecord);
  for (const row of communityPulseData.powerRankings) add(row.team, row.record);
  return map;
}

export function hydrateRecordCopy(
  text: string,
  team: string,
  liveRecord: string | undefined,
  staleRecords: Iterable<string> = weeklyStaleRecords().get(normalizeTeam(team)) ?? [],
): string {
  if (!liveRecord || !text) return text;
  let next = text;
  for (const stale of staleRecords) {
    if (!stale || stale === liveRecord) continue;
    const token = stale.replace("-", "\\-");
    next = next.replace(new RegExp(`(?<![\\d-])${token}(?![\\d-])`, "g"), liveRecord);
  }
  return next;
}

/**
 * League-wide weekly prose can mention several clubs. Only rewrite a W-L token
 * when that frozen record belonged to exactly one team in the weekly snapshot.
 */
export function hydrateLeagueRecordCopy(
  text: string,
  live: Map<string, string> | null | undefined,
  stale: Map<string, Set<string>> = weeklyStaleRecords(),
): string {
  if (!text || !live?.size) return text;
  const owners = new Map<string, string[]>();
  for (const [team, records] of stale) {
    for (const record of records) {
      const list = owners.get(record) ?? [];
      list.push(team);
      owners.set(record, list);
    }
  }
  let next = text;
  for (const [record, teams] of owners) {
    if (teams.length !== 1) continue;
    const team = teams[0]!;
    next = hydrateRecordCopy(next, team, live.get(team), [record]);
  }
  return next;
}
