import { TEAM_NAMES } from "./identity";
import { zoneForSeed, type ConferenceId, type NbaStandings, type StandingZone } from "./standings";

/** Seeds 1–6 are a berth, 7–10 the play-in, 11–15 out. Shares are simulation frequencies, not prices. */
export const PLAYOFF_PICTURE_RUNS = 2000;

export const PLAYOFF_PICTURE_METHOD = [
  "Current wins and losses are the ESPN standings table: 15 teams in each conference.",
  "Remaining games are regular-season events ESPN still lists as not final. Each game is kept once. The date is the Eastern Time tip date. The NBA Cup championship is left out, because that game does not count in the standings.",
  "A pin forces that game’s winner. Every unpinned game is an independent draw.",
  "The home team’s win probability is Bill James’ log5 of the two clubs’ current winning percentages. When both clubs have a home record and a road record on the standings feed, the home club uses its home percentage and the road club uses its road percentage. Otherwise both use their overall percentage. A club with no games played is treated as .500.",
  "Each run adds those results to the standings record. Conferences are seeded separately by winning percentage, then wins, then team abbreviation. The abbreviation is only a stable sort. It is not the NBA tiebreaker. Head-to-head, division title, and conference record are not in this feed, so they are not applied.",
  "Seeds 1–6 count as a playoff berth, 7–10 as the play-in, and 11–15 as out. The share is how often the team finished in that group across the runs, rounded to the nearest percent.",
  "This is a seeding picture for the rest of the regular season. It is not a betting line and it is not a pick.",
] as const;

export interface PictureTeam {
  team: string;
  name: string;
  conf: ConferenceId;
  wins: number;
  losses: number;
  homeWins: number | null;
  homeLosses: number | null;
  awayWins: number | null;
  awayLosses: number | null;
}

export interface RemainingGame {
  id: string;
  date: string;
  away: string;
  home: string;
}

export interface SeedShare {
  team: string;
  name: string;
  conf: ConferenceId;
  wins: number;
  losses: number;
  meanWins: number;
  modalSeed: number;
  zone: StandingZone;
  playoff: number;
  playIn: number;
  out: number;
}

export interface PictureResult {
  iterations: number;
  gamesUsed: number;
  pinsApplied: number;
  east: SeedShare[];
  west: SeedShare[];
}

export function parseWlRecord(value: string): { wins: number; losses: number } | null {
  const match = /^(\d+)-(\d+)$/.exec(value.trim());
  if (!match) return null;
  return { wins: Number(match[1]), losses: Number(match[2]) };
}

export function winPct(wins: number, losses: number): number {
  const games = wins + losses;
  if (games <= 0) return 0.5;
  return wins / games;
}

/** P(home beats away) from two winning percentages. */
export function log5(homePct: number, awayPct: number): number {
  const home = clamp01(homePct);
  const away = clamp01(awayPct);
  const favor = home * (1 - away);
  const against = away * (1 - home);
  const total = favor + against;
  if (total === 0) return 0.5;
  return favor / total;
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0.5;
  return Math.max(0, Math.min(1, value));
}

export function homeWinProbability(home: PictureTeam, away: PictureTeam): number {
  const homeSplit =
    home.homeWins != null && home.homeLosses != null && home.homeWins + home.homeLosses > 0
      ? home.homeWins / (home.homeWins + home.homeLosses)
      : null;
  const awaySplit =
    away.awayWins != null && away.awayLosses != null && away.awayWins + away.awayLosses > 0
      ? away.awayWins / (away.awayWins + away.awayLosses)
      : null;
  if (homeSplit != null && awaySplit != null) return log5(homeSplit, awaySplit);
  return log5(winPct(home.wins, home.losses), winPct(away.wins, away.losses));
}

export function teamsFromStandings(board: NbaStandings): PictureTeam[] | null {
  const rows = [...board.east, ...board.west];
  if (rows.length !== 30) return null;
  const seen = new Set<string>();
  const teams: PictureTeam[] = [];
  for (const row of rows) {
    if (!TEAM_NAMES[row.team] || seen.has(row.team)) return null;
    seen.add(row.team);
    const home = parseWlRecord(row.home);
    const away = parseWlRecord(row.away);
    teams.push({
      team: row.team,
      name: row.name || TEAM_NAMES[row.team],
      conf: row.conf,
      wins: row.wins,
      losses: row.losses,
      homeWins: home?.wins ?? null,
      homeLosses: home?.losses ?? null,
      awayWins: away?.wins ?? null,
      awayLosses: away?.losses ?? null,
    });
  }
  const east = teams.filter((team) => team.conf === "east").length;
  const west = teams.filter((team) => team.conf === "west").length;
  if (east !== 15 || west !== 15) return null;
  return teams;
}

export interface RankedTeam {
  team: string;
  wins: number;
  losses: number;
  seed: number;
  zone: StandingZone;
}

export function rankConference(rows: { team: string; wins: number; losses: number }[]): RankedTeam[] {
  const sorted = [...rows].sort((a, b) => {
    const pct = winPct(b.wins, b.losses) - winPct(a.wins, a.losses);
    if (pct !== 0) return pct;
    if (b.wins !== a.wins) return b.wins - a.wins;
    return a.team.localeCompare(b.team);
  });
  return sorted.map((row, index) => {
    const seed = index + 1;
    return { ...row, seed, zone: zoneForSeed(seed) };
  });
}

export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pictureSeed(teams: PictureTeam[], games: RemainingGame[], pins: Record<string, string>): number {
  const text = [
    ...teams.map(
      (team) =>
        `${team.team}:${team.wins}-${team.losses}:${team.homeWins ?? ""}-${team.homeLosses ?? ""}:${team.awayWins ?? ""}-${team.awayLosses ?? ""}`,
    ),
    ...games.map((game) => game.id),
    ...Object.keys(pins)
      .sort()
      .map((id) => `${id}=${pins[id]}`),
  ].join("|");
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function encodePins(pins: Record<string, string>): string {
  return Object.entries(pins)
    .filter(([, winner]) => winner)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([id, winner]) => `${id}:${winner}`)
    .join(",");
}

export function decodePins(raw: string, games: RemainingGame[]): Record<string, string> {
  const byId = new Map(games.map((game) => [game.id, game]));
  const pins: Record<string, string> = {};
  if (!raw.trim()) return pins;
  for (const part of raw.split(",")) {
    const splitAt = part.lastIndexOf(":");
    if (splitAt <= 0) continue;
    const id = part.slice(0, splitAt).trim();
    const winner = part.slice(splitAt + 1).trim().toUpperCase();
    const game = byId.get(id);
    if (!game) continue;
    if (winner !== game.home && winner !== game.away) continue;
    pins[id] = winner;
  }
  return pins;
}

export function encodePictureSearch(team: string, pins: Record<string, string>): string {
  const params = new URLSearchParams();
  const code = team.trim().toUpperCase();
  if (TEAM_NAMES[code]) params.set("team", code);
  const pin = encodePins(pins);
  if (pin) params.set("pin", pin);
  const query = params.toString();
  return query ? `?${query}` : "";
}

export function readPictureTeam(search: string): string {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const team = (params.get("team") ?? "").trim().toUpperCase();
  return TEAM_NAMES[team] ? team : "";
}

export function readPicturePinParam(search: string): string {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  return params.get("pin") ?? "";
}

function emptyCounts(): number[] {
  return Array.from({ length: 16 }, () => 0);
}

export function simulatePlayoffPicture(input: {
  teams: PictureTeam[];
  games: RemainingGame[];
  pins: Record<string, string>;
  iterations?: number;
  seed?: number;
}): PictureResult | null {
  const teams = input.teams;
  if (teams.length !== 30) return null;
  const byTeam = new Map(teams.map((team) => [team.team, team]));
  const eastTeams = teams.filter((team) => team.conf === "east");
  const westTeams = teams.filter((team) => team.conf === "west");
  if (eastTeams.length !== 15 || westTeams.length !== 15) return null;

  const games = input.games.filter((game) => byTeam.has(game.home) && byTeam.has(game.away) && game.home !== game.away);
  const probabilities = games.map((game) => homeWinProbability(byTeam.get(game.home)!, byTeam.get(game.away)!));
  const iterations = input.iterations ?? PLAYOFF_PICTURE_RUNS;
  if (!Number.isInteger(iterations) || iterations < 1) return null;

  let pinsApplied = 0;
  const winners = games.map((game) => {
    const pin = input.pins[game.id];
    if (pin === game.home || pin === game.away) {
      pinsApplied += 1;
      return pin;
    }
    return "";
  });

  const rng = mulberry32(input.seed ?? pictureSeed(teams, games, input.pins));
  const seedCounts = new Map(teams.map((team) => [team.team, emptyCounts()]));
  const winSums = new Map(teams.map((team) => [team.team, 0]));

  for (let run = 0; run < iterations; run += 1) {
    const wins = new Map(teams.map((team) => [team.team, team.wins]));
    const losses = new Map(teams.map((team) => [team.team, team.losses]));
    for (let i = 0; i < games.length; i += 1) {
      const game = games[i]!;
      const pinned = winners[i];
      const homeWins = pinned ? pinned === game.home : rng() < probabilities[i]!;
      if (homeWins) {
        wins.set(game.home, (wins.get(game.home) ?? 0) + 1);
        losses.set(game.away, (losses.get(game.away) ?? 0) + 1);
      } else {
        wins.set(game.away, (wins.get(game.away) ?? 0) + 1);
        losses.set(game.home, (losses.get(game.home) ?? 0) + 1);
      }
    }
    for (const side of [eastTeams, westTeams]) {
      const ranked = rankConference(
        side.map((team) => ({
          team: team.team,
          wins: wins.get(team.team) ?? 0,
          losses: losses.get(team.team) ?? 0,
        })),
      );
      for (const row of ranked) {
        const bucket = seedCounts.get(row.team);
        if (bucket) bucket[row.seed] += 1;
      }
    }
    for (const team of teams) {
      winSums.set(team.team, (winSums.get(team.team) ?? 0) + (wins.get(team.team) ?? 0));
    }
  }

  const share = (team: PictureTeam): SeedShare => {
    const counts = seedCounts.get(team.team) ?? emptyCounts();
    let modalSeed = 1;
    for (let seed = 2; seed <= 15; seed += 1) {
      if (counts[seed]! > counts[modalSeed]!) modalSeed = seed;
    }
    const sum = (from: number, to: number) => {
      let total = 0;
      for (let seed = from; seed <= to; seed += 1) total += counts[seed] ?? 0;
      return total / iterations;
    };
    return {
      team: team.team,
      name: team.name,
      conf: team.conf,
      wins: team.wins,
      losses: team.losses,
      meanWins: (winSums.get(team.team) ?? 0) / iterations,
      modalSeed,
      zone: zoneForSeed(modalSeed),
      playoff: sum(1, 6),
      playIn: sum(7, 10),
      out: sum(11, 15),
    };
  };

  const order = (rows: SeedShare[]) =>
    [...rows].sort((a, b) => a.modalSeed - b.modalSeed || b.playoff - a.playoff || a.team.localeCompare(b.team));

  return {
    iterations,
    gamesUsed: games.length,
    pinsApplied,
    east: order(eastTeams.map(share)),
    west: order(westTeams.map(share)),
  };
}

export function formatShare(value: number): string {
  if (!Number.isFinite(value)) return "—";
  return `${Math.round(value * 100)}%`;
}

export function formatMeanWins(value: number): string {
  if (!Number.isFinite(value)) return "—";
  return value.toFixed(1);
}
