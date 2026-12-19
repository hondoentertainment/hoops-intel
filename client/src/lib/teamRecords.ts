import { communityPulseData } from "./communityPulseData";
import { lineupData } from "./lineupData";
import type { NbaStandings } from "./standings";
import { normalizeTeam } from "./teamColors";

export function formatTeamRecord(wins: number, losses: number): string {
  return `${wins}-${losses}`;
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
