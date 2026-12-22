import type { RaceCandidate } from "./awardRaces";
import type { GameStory } from "./gameNarrative";
import type { LeaderBoard } from "./leagueLeaders";
import type { PlayoffSeries } from "./playoffData";
import {
  displayDateFromYyyymmdd,
  isoFromYyyymmdd,
  type PlayerHealthPayload,
} from "./playerHealth";
import {
  encodePictureSearch,
  formatMeanWins,
  formatShare,
  type RemainingGame,
  type SeedShare,
} from "./playoffPicture";
import type { PowerRankRow } from "./powerRankings";
import type { NbaStandings, StandingRow } from "./standings";
import {
  cutlineSummary,
  formatElim,
  formatMagic,
  formatRemaining,
  formatSos,
  raceForTeam,
  type StandingsRace,
} from "./standingsRace";
import {
  SEASON_STAT_FIELDS,
  formatStat,
  writeCompareSearch,
  type SeasonStatLine,
} from "./playerSeasonStats";

export const SHARE_ORIGIN = "https://hoopsintel.net";
export const X_CHAR_LIMIT = 280;
export const X_URL_WEIGHT = 23;

export interface ShareTable {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface ShareKitPayload {
  title: string;
  route: string;
  tables: ShareTable[];
  xHeadline: string;
  xLines: string[];
  filename: string;
  ogPath: string;
}

const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

export function normalizeShareRoute(route: string): string {
  const trimmed = String(route ?? "").trim() || "/";
  const withSlash = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  const withoutHash = withSlash.split("#")[0] ?? "/";
  const queryIndex = withoutHash.indexOf("?");
  const rawPath = queryIndex >= 0 ? withoutHash.slice(0, queryIndex) : withoutHash;
  const query = queryIndex >= 0 ? withoutHash.slice(queryIndex + 1) : "";
  const path = rawPath.length > 1 && rawPath.endsWith("/") ? rawPath.slice(0, -1) : rawPath || "/";
  return query ? `${path}?${query}` : path;
}

export function canonicalShareUrl(route: string): string {
  return `${SHARE_ORIGIN}${normalizeShareRoute(route)}`;
}

export function redditAttribution(route: string): string {
  return `Source: [Hoops Intel](${canonicalShareUrl(route)})`;
}

export function escapeMarkdownCell(value: string): string {
  return String(value ?? "")
    .replace(/\r\n|\r|\n/g, " ")
    .replace(/\\/g, "\\\\")
    .replace(/\|/g, "\\|")
    .replace(/\s+/g, " ")
    .trim();
}

export function formatMarkdownTable(table: ShareTable): string {
  const headers = table.headers.map(escapeMarkdownCell);
  const divider = headers.map(() => "---");
  const rows = table.rows.map((row) => headers.map((_, index) => escapeMarkdownCell(row[index] ?? "")));
  const lines = [
    `| ${headers.join(" | ")} |`,
    `| ${divider.join(" | ")} |`,
    ...rows.map((row) => `| ${row.join(" | ")} |`),
  ];
  if (table.caption) return `${escapeMarkdownCell(table.caption)}\n\n${lines.join("\n")}`;
  return lines.join("\n");
}

export function formatRedditShare(payload: ShareKitPayload): string {
  const blocks = [`**${escapeMarkdownCell(payload.title)}**`];
  for (const table of payload.tables) {
    if (table.headers.length === 0) continue;
    blocks.push(formatMarkdownTable(table));
  }
  blocks.push(redditAttribution(payload.route));
  return `${blocks.join("\n\n")}\n`;
}

export function xWeightedLength(text: string): number {
  return text.replace(/https?:\/\/\S+/g, "x".repeat(X_URL_WEIGHT)).length;
}

export function formatXShare(payload: ShareKitPayload, limit = X_CHAR_LIMIT): string {
  const url = canonicalShareUrl(payload.route);
  const headline = payload.xHeadline.trim() || payload.title.trim();
  const bullets = payload.xLines.map((line) => line.trim()).filter(Boolean);
  const assemble = (lines: string[]) => [headline, ...lines, url].filter(Boolean).join("\n");

  let kept = [...bullets];
  let text = assemble(kept);
  while (kept.length > 0 && xWeightedLength(text) > limit) {
    kept = kept.slice(0, -1);
    text = assemble(kept);
  }
  if (xWeightedLength(text) <= limit) return text;

  const budget = Math.max(0, limit - X_URL_WEIGHT - 1);
  const clipped = headline.length > budget ? `${headline.slice(0, Math.max(0, budget - 1)).trimEnd()}…` : headline;
  return `${clipped}\n${url}`;
}

export function shareFilename(slug: string): string {
  const clean = String(slug ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `hoops-intel-${clean || "share"}.png`;
}

export function isPngBytes(bytes: Uint8Array): boolean {
  if (bytes.length < PNG_MAGIC.length) return false;
  return PNG_MAGIC.every((value, index) => bytes[index] === value);
}

export function looksLikeSvg(contentType: string, text: string): boolean {
  const type = contentType.toLowerCase();
  if (type.includes("image/svg+xml") || type.includes("svg")) return true;
  const start = text.trimStart().slice(0, 200).toLowerCase();
  return start.startsWith("<svg") || (start.startsWith("<?xml") && start.includes("<svg"));
}

export type OgKind = "png" | "svg" | "other";

export function classifyOgPayload(contentType: string, bytes: Uint8Array, text = ""): OgKind {
  if (isPngBytes(bytes) || contentType.toLowerCase().includes("image/png")) {
    return isPngBytes(bytes) ? "png" : "other";
  }
  const body = text || new TextDecoder().decode(bytes);
  if (looksLikeSvg(contentType, body)) return "svg";
  return "other";
}

function signedMargin(value: number): string {
  return `${value > 0 ? "+" : ""}${value.toFixed(1)}`;
}

function record(wins: number, losses: number): string {
  return `${wins}-${losses}`;
}

export function powerRankingsShare(rows: PowerRankRow[], seasonLabel = ""): ShareKitPayload {
  const title = seasonLabel ? `Hoops Intel power rankings · ${seasonLabel}` : "Hoops Intel power rankings";
  return {
    title,
    route: "/power-rankings",
    tables: [
      {
        headers: ["Rank", "Team", "Record", "Diff", "Last 10", "Streak"],
        rows: rows.map((row) => [
          String(row.rank),
          row.name,
          record(row.wins, row.losses),
          signedMargin(row.margin),
          row.last10,
          row.streak || "—",
        ]),
      },
    ],
    xHeadline: title,
    xLines: rows.slice(0, 10).map((row) => `${row.rank}. ${row.team} ${record(row.wins, row.losses)} (${signedMargin(row.margin)})`),
    filename: shareFilename("power-rankings"),
    ogPath: "/api/og?type=power-rankings",
  };
}

function raceTable(caption: string, rows: RaceCandidate[]): ShareTable {
  return {
    caption,
    headers: ["Rank", "Player", "Team", "Line", "Score"],
    rows: rows.map((row) => [String(row.rank), row.name, row.team, row.line, row.score.toFixed(1)]),
  };
}

export function awardsShare(input: {
  mvp: RaceCandidate[];
  rookie: RaceCandidate[];
  seasonLabel?: string;
}): ShareKitPayload {
  const season = input.seasonLabel ? ` · ${input.seasonLabel}` : "";
  const title = `Hoops Intel award races${season}`;
  const tables: ShareTable[] = [];
  if (input.mvp.length) tables.push(raceTable("MVP race", input.mvp));
  if (input.rookie.length) tables.push(raceTable("Rookie of the Year race", input.rookie));
  const xLines = [
    ...input.mvp.slice(0, 5).map((row) => `MVP ${row.rank}. ${row.name} (${row.team}) ${row.line}`),
    ...input.rookie.slice(0, 3).map((row) => `ROY ${row.rank}. ${row.name} (${row.team}) ${row.line}`),
  ];
  return {
    title,
    route: "/awards",
    tables,
    xHeadline: title,
    xLines,
    filename: shareFilename("awards"),
    ogPath: "/api/og?type=awards",
  };
}

function pictureTable(caption: string, rows: SeedShare[]): ShareTable {
  return {
    caption,
    headers: ["Team", "Record", "Seed", "Top 6", "Play-in", "Out", "Avg wins"],
    rows: rows.map((row) => [
      row.team,
      record(row.wins, row.losses),
      String(row.modalSeed),
      formatShare(row.playoff),
      formatShare(row.playIn),
      formatShare(row.out),
      formatMeanWins(row.meanWins),
    ]),
  };
}

function pinnedResultLines(pins: Record<string, string>, games: RemainingGame[]): string[] {
  return Object.entries(pins)
    .filter(([, winner]) => winner)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([id, winner]) => {
      const game = games.find((row) => row.id === id);
      if (!game) return `${winner} wins ${id}`;
      const loser = winner === game.home ? game.away : game.home;
      return `${winner} wins over ${loser}`;
    });
}

export function playoffPictureShare(input: {
  east: SeedShare[];
  west: SeedShare[];
  seasonLabel?: string;
  pins?: Record<string, string>;
  games?: RemainingGame[];
  team?: string;
}): ShareKitPayload {
  const pins = input.pins ?? {};
  const games = input.games ?? [];
  const pinned = pinnedResultLines(pins, games);
  const season = input.seasonLabel ? ` · ${input.seasonLabel}` : "";
  const pinNote = pinned.length ? ` · ${pinned.length} pinned` : "";
  const title = `Hoops Intel playoff picture${season}${pinNote}`;
  const search = encodePictureSearch(input.team ?? "", pins);
  const top = (rows: SeedShare[]) =>
    [...rows]
      .sort((a, b) => b.playoff - a.playoff || a.modalSeed - b.modalSeed)
      .slice(0, 4)
      .map((row) => `${row.team} ${formatShare(row.playoff)} top 6`);
  const tables = [pictureTable("East", input.east), pictureTable("West", input.west)];
  if (pinned.length) {
    tables.unshift({
      caption: "Pinned results",
      headers: ["Forced winner", "Game"],
      rows: Object.entries(pins)
        .filter(([, winner]) => winner)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([id, winner]) => {
          const game = games.find((row) => row.id === id);
          return [winner, game ? `${game.away} at ${game.home}` : id];
        }),
    });
  }
  return {
    title,
    route: `/tools/playoff-picture${search}`,
    tables,
    xHeadline: `${title} (shares, not odds)`,
    xLines: [
      ...(pinned.length ? [`Pinned: ${pinned.join(", ")}`] : []),
      `East: ${top(input.east).join(", ")}`,
      `West: ${top(input.west).join(", ")}`,
    ],
    filename: shareFilename("playoff-picture"),
    ogPath: "/api/og?type=playoff-picture",
  };
}

function seedTable(caption: string, rows: StandingRow[]): ShareTable {
  return {
    caption,
    headers: ["Seed", "Team", "Record", "GB", "Zone"],
    rows: [...rows]
      .sort((a, b) => a.seed - b.seed)
      .map((row) => [String(row.seed), row.team, record(row.wins, row.losses), row.gb, row.zone]),
  };
}

function standingsRaceTable(caption: string, rows: StandingRow[], race: StandingsRace | null): ShareTable {
  return {
    caption,
    headers: race
      ? ["Seed", "Team", "Record", "GB", "Cut", "M7", "M11", "E6", "E10", "REM", "SOS"]
      : ["Seed", "Team", "Record", "GB", "Zone"],
    rows: [...rows]
      .sort((a, b) => a.seed - b.seed)
      .map((row) => {
        const teamRace = race ? raceForTeam(race, row.team) : null;
        if (!teamRace) return [String(row.seed), row.team, record(row.wins, row.losses), row.gb, row.zone];
        return [
          String(row.seed),
          row.team,
          record(row.wins, row.losses),
          row.gb,
          cutlineSummary(teamRace),
          formatMagic(teamRace.magicPlayoff),
          formatMagic(teamRace.magicPlayIn),
          formatElim(teamRace.elimPlayoff),
          formatElim(teamRace.elimPlayIn),
          formatRemaining(teamRace.remaining),
          formatSos(teamRace.sos),
        ];
      }),
  };
}

export function standingsShare(standings: NbaStandings, race: StandingsRace | null = null): ShareKitPayload {
  const title = `Hoops Intel standings · ${standings.seasonLabel}`;
  const east6 = standings.east.find((row) => row.seed === 6);
  const east7 = standings.east.find((row) => row.seed === 7);
  const east10 = standings.east.find((row) => row.seed === 10);
  const east11 = standings.east.find((row) => row.seed === 11);
  const west6 = standings.west.find((row) => row.seed === 6);
  const west7 = standings.west.find((row) => row.seed === 7);
  const west10 = standings.west.find((row) => row.seed === 10);
  const west11 = standings.west.find((row) => row.seed === 11);
  const snapshot = (label: string, sixth?: StandingRow, seventh?: StandingRow, tenth?: StandingRow, eleventh?: StandingRow) => {
    if (!sixth || !seventh || !tenth || !eleventh) return `${label} race`;
    const seventhRace = race ? raceForTeam(race, seventh.team) : null;
    const eleventhRace = race ? raceForTeam(race, eleventh.team) : null;
    const gb6 = seventhRace?.gb6 != null ? ` ${seventhRace.gb6} GB of 6th` : "";
    const gb10 = eleventhRace?.gb10 != null ? ` ${eleventhRace.gb10} GB of 10th` : "";
    return `${label}: 6th ${sixth.team} ${sixth.wins}-${sixth.losses}, 7th ${seventh.team}${gb6}; 10th ${tenth.team}, 11th ${eleventh.team}${gb10}`;
  };
  return {
    title,
    route: "/standings",
    tables: [standingsRaceTable("East", standings.east, race), standingsRaceTable("West", standings.west, race)],
    xHeadline: `${title} · play-in cutlines`,
    xLines: [
      snapshot("East", east6, east7, east10, east11),
      snapshot("West", west6, west7, west10, west11),
      race?.scheduleReady ? "Magic/elim numbers are pre-tiebreaker." : "Cutlines from ESPN wins and losses.",
    ],
    filename: shareFilename("standings"),
    ogPath: "/api/og?type=standings",
  };
}

export function playoffSeedsShare(standings: NbaStandings): ShareKitPayload {
  const title = `Hoops Intel playoff seeds · ${standings.seasonLabel}`;
  return {
    title,
    route: "/playoffs",
    tables: [seedTable("East", standings.east), seedTable("West", standings.west)],
    xHeadline: title,
    xLines: [
      `East: ${standings.east
        .slice()
        .sort((a, b) => a.seed - b.seed)
        .slice(0, 8)
        .map((row) => `${row.seed}. ${row.team}`)
        .join(", ")}`,
      `West: ${standings.west
        .slice()
        .sort((a, b) => a.seed - b.seed)
        .slice(0, 8)
        .map((row) => `${row.seed}. ${row.team}`)
        .join(", ")}`,
    ],
    filename: shareFilename("playoffs"),
    ogPath: "/api/og?type=playoffs",
  };
}

export function playoffSeriesShare(series: readonly PlayoffSeries[]): ShareKitPayload {
  const title = "Hoops Intel playoff board";
  return {
    title,
    route: "/playoffs",
    tables: [
      {
        headers: ["Series", "Round", "Score", "Status"],
        rows: series.map((row) => [
          `${row.higherTeam} vs ${row.lowerTeam}`,
          row.round,
          `${row.higherTeam} ${row.higherWins}-${row.lowerWins} ${row.lowerTeam}`,
          row.status,
        ]),
      },
    ],
    xHeadline: title,
    xLines: series.slice(0, 8).map((row) => `${row.higherTeam} ${row.higherWins}-${row.lowerWins} ${row.lowerTeam} · ${row.status}`),
    filename: shareFilename("playoffs"),
    ogPath: "/api/og?type=playoffs",
  };
}

export function leagueLeadersShare(input: {
  categories: LeaderBoard[];
  seasonLabel?: string;
  selected?: string;
}): ShareKitPayload {
  const selected = input.categories.find((board) => board.id === input.selected);
  const boards = selected ? [selected] : input.categories;
  const season = input.seasonLabel ? ` · ${input.seasonLabel}` : "";
  const title = selected
    ? `Hoops Intel ${selected.label.toLowerCase()}${season}`
    : `Hoops Intel league leaders${season}`;
  const route = "/league-leaders";
  return {
    title,
    route,
    tables: boards.map((board) => ({
      caption: board.label,
      headers: ["Rank", "Player", "Team", "Value", "GP"],
      rows: board.leaders.map((row) => [String(row.rank), row.name, row.team || "—", row.value, row.games]),
    })),
    xHeadline: title,
    xLines: boards.flatMap((board) =>
      board.leaders.slice(0, selected ? 8 : 3).map((row) => `${board.label.split(" ")[0]} ${row.rank}. ${row.name} ${row.value}`),
    ),
    filename: shareFilename(selected ? `league-leaders-${selected.id}` : "league-leaders"),
    ogPath: "/api/og?type=league-leaders",
  };
}

export function teamShare(input: {
  abbr: string;
  name: string;
  record?: string;
  seed?: string;
  recent?: { date: string; opponent: string; home: boolean; teamScore: number; oppScore: number; win: boolean }[];
  upcoming?: { date: string; opponent: string; home: boolean; restLabel: string }[];
}): ShareKitPayload {
  const abbr = input.abbr.toUpperCase();
  const route = `/team/${abbr.toLowerCase()}`;
  const title = `${input.name} team snapshot`;
  const tables: ShareTable[] = [];
  if (input.record || input.seed) {
    tables.push({
      caption: "Desk standing",
      headers: ["Team", "Record", "Seed"],
      rows: [[input.name, input.record || "—", input.seed || "—"]],
    });
  }
  if (input.recent?.length) {
    tables.push({
      caption: "Recent results",
      headers: ["Date", "Opponent", "Score", "Result"],
      rows: input.recent.map((game) => [
        game.date,
        `${game.home ? "vs" : "at"} ${game.opponent}`,
        `${game.teamScore}-${game.oppScore}`,
        game.win ? "W" : "L",
      ]),
    });
  }
  if (input.upcoming?.length) {
    tables.push({
      caption: "Upcoming schedule",
      headers: ["Date", "Opponent", "Rest"],
      rows: input.upcoming.map((game) => [
        game.date,
        `${game.home ? "vs" : "at"} ${game.opponent}`,
        game.restLabel,
      ]),
    });
  }
  const xLines = [
    input.record ? `${abbr} ${input.record}${input.seed ? ` · ${input.seed}` : ""}` : "",
    ...(input.recent ?? []).slice(0, 3).map((game) => `${game.win ? "W" : "L"} ${game.home ? "vs" : "at"} ${game.opponent} ${game.teamScore}-${game.oppScore}`),
    ...(input.upcoming ?? []).slice(0, 3).map((game) => `${game.date} ${game.home ? "vs" : "at"} ${game.opponent} · ${game.restLabel}`),
  ].filter(Boolean);
  return {
    title,
    route,
    tables,
    xHeadline: title,
    xLines,
    filename: shareFilename(`team-${abbr.toLowerCase()}`),
    ogPath: `/api/og?type=team&team=${encodeURIComponent(abbr)}`,
  };
}

export function gameStoryShare(story: GameStory, gameId: string): ShareKitPayload {
  const route = `/game/${gameId}`;
  const title = `How ${story.away} at ${story.home} turned`;
  const tables: ShareTable[] = [];
  if (story.quarters.length) {
    tables.push({
      caption: "Quarter scores",
      headers: ["Quarter", story.away, story.home],
      rows: story.quarters.map((quarter) => [quarter.label, String(quarter.away), String(quarter.home)]),
    });
  }
  if (story.runs.length) {
    tables.push({
      caption: "Runs",
      headers: ["Team", "Points", "When", "Score"],
      rows: story.runs.map((run) => [run.team, String(run.points), `${run.startWhen}–${run.endWhen}`, `${run.fromScore} → ${run.toScore}`]),
    });
  }
  if (story.leadChangeMoments.length) {
    tables.push({
      caption: "Lead changes",
      headers: ["When", "Leader", "Score", "Play"],
      rows: story.leadChangeMoments.map((moment) => [moment.when, moment.leader, moment.score, moment.text || "—"]),
    });
  }
  const xLines = [
    story.swingNote,
    story.largestLeadNote,
    ...story.runs.slice(0, 3).map((run) => run.note),
    ...story.leadChangeMoments.slice(-2).map((moment) => `${moment.when}: ${moment.leader} led ${moment.score}`),
  ].filter((line): line is string => Boolean(line && line.trim()));
  return {
    title,
    route,
    tables,
    xHeadline: title,
    xLines,
    filename: shareFilename(`game-${gameId}`),
    ogPath: `/api/og?type=game&gameId=${encodeURIComponent(gameId)}`,
  };
}

export function playerShare(input: {
  name: string;
  slug: string;
  team?: string;
  availability?: string | null;
  pulseRank?: number | null;
  pulseStats?: string | null;
  season?: SeasonStatLine | null;
  seasonLabel?: string | null;
  games?: Array<{ date: string; opponent: string; home: boolean | null; result: "W" | "L" | null; pts: number | null; reb: number | null; ast: number | null }>;
}): ShareKitPayload {
  const team = input.team?.trim() || "";
  const season = input.seasonLabel ? ` · ${input.seasonLabel}` : "";
  const title = `${input.name}${team ? ` · ${team}` : ""} player card`;
  const rows: string[][] = [];
  if (team) rows.push(["Team", team]);
  if (input.availability?.trim()) rows.push(["Availability", input.availability.trim()]);
  if (typeof input.pulseRank === "number") rows.push(["Pulse rank", `#${input.pulseRank}`]);
  if (input.pulseStats?.trim()) rows.push(["Pulse line", input.pulseStats.trim()]);
  if (input.season) {
    for (const field of SEASON_STAT_FIELDS) {
      const value = input.season[field.key];
      if (value == null) continue;
      rows.push([field.label, formatStat(value, field.kind)]);
    }
  }
  const tables: ShareTable[] = [];
  if (rows.length > 0) {
    tables.push({
      caption: input.season ? `Desk card and ESPN regular-season averages${season}` : "Desk card",
      headers: ["Field", "Value"],
      rows,
    });
  }
  const games = (input.games ?? []).slice(-10);
  if (games.length > 0) {
    tables.push({
      caption: "ESPN regular-season game log",
      headers: ["Date", "Opp", "Result", "PTS", "REB", "AST"],
      rows: [...games].reverse().map((game) => [
        game.date,
        game.home === true ? `vs ${game.opponent}` : game.home === false ? `at ${game.opponent}` : game.opponent,
        game.result ?? "—",
        game.pts == null ? "—" : formatStat(game.pts, "average"),
        game.reb == null ? "—" : formatStat(game.reb, "average"),
        game.ast == null ? "—" : formatStat(game.ast, "average"),
      ]),
    });
  }
  const xLines = [
    input.availability?.trim() || "",
    input.pulseStats?.trim() || "",
    input.season
      ? `${formatStat(input.season.pts, "average")} PPG, ${formatStat(input.season.reb, "average")} RPG, ${formatStat(input.season.ast, "average")} APG`
      : "",
  ].filter(Boolean);
  return {
    title,
    route: `/player/${input.slug}`,
    tables,
    xHeadline: `${input.name}${team ? ` (${team})` : ""}`,
    xLines,
    filename: shareFilename(input.slug),
    ogPath: `/api/og?type=player&player=${encodeURIComponent(input.slug)}`,
  };
}

export function seasonCompareShare(input: {
  aName: string;
  bName: string;
  aSlug: string;
  bSlug: string;
  aStats: SeasonStatLine | null;
  bStats: SeasonStatLine | null;
  seasonLabel?: string | null;
}): ShareKitPayload {
  const season = input.seasonLabel ? ` · ${input.seasonLabel}` : "";
  const title = `${input.aName} vs ${input.bName} season stats${season}`;
  const route = `/tools/compare${writeCompareSearch(input.aSlug, input.bSlug)}`;
  const cell = (stats: SeasonStatLine | null, key: (typeof SEASON_STAT_FIELDS)[number]["key"], kind: (typeof SEASON_STAT_FIELDS)[number]["kind"]) =>
    formatStat(stats ? stats[key] : null, kind);
  const lineFor = (name: string, stats: SeasonStatLine | null) => {
    const pts = formatStat(stats?.pts ?? null, "average");
    const reb = formatStat(stats?.reb ?? null, "average");
    const ast = formatStat(stats?.ast ?? null, "average");
    return `${name} ${pts} PPG, ${reb} RPG, ${ast} APG`;
  };
  return {
    title,
    route,
    tables: [
      {
        caption: season ? `ESPN regular-season averages${season}` : "ESPN regular-season averages",
        headers: ["Stat", input.aName, input.bName],
        rows: SEASON_STAT_FIELDS.map((field) => [
          field.label,
          cell(input.aStats, field.key, field.kind),
          cell(input.bStats, field.key, field.kind),
        ]),
      },
    ],
    xHeadline: `${input.aName} vs ${input.bName}`,
    xLines: [lineFor(input.aName, input.aStats), lineFor(input.bName, input.bStats)],
    filename: shareFilename(`${input.aSlug}-vs-${input.bSlug}`),
    ogPath: `/api/og?type=compare&a=${encodeURIComponent(input.aSlug)}&b=${encodeURIComponent(input.bSlug)}`,
  };
}

export function playerHealthShare(payload: PlayerHealthPayload): ShareKitPayload {
  const date = payload.slateDate || payload.requestedDate;
  const iso = isoFromYyyymmdd(date);
  const dateLabel = displayDateFromYyyymmdd(date);
  const title = `Hoops Intel player health · ${dateLabel}`;
  const gameRows = payload.games.flatMap((game) => [
    [
      `${game.away.abbr} @ ${game.home.abbr}`,
      game.away.abbr,
      String(game.away.outCount),
      String(game.away.dtdCount),
      String(game.away.injuredCount),
      String(game.away.healthyCount),
    ],
    [
      `${game.away.abbr} @ ${game.home.abbr}`,
      game.home.abbr,
      String(game.home.outCount),
      String(game.home.dtdCount),
      String(game.home.injuredCount),
      String(game.home.healthyCount),
    ],
  ]);
  const listedRows = payload.games.flatMap((game) =>
    [...game.away.listedPlayers, ...game.home.listedPlayers].map((player) => [
      player.name,
      player.teamAbbr,
      player.status,
      player.injuryType || player.shortComment || "Listed",
    ]),
  );
  const tables: ShareTable[] = [];
  if (gameRows.length) {
    tables.push({
      caption: `Tonight's slate · ${dateLabel}`,
      headers: ["Game", "Team", "Out", "Day-to-Day", "Listed", "Healthy"],
      rows: gameRows,
    });
  }
  if (listedRows.length) {
    tables.push({
      caption: "Listed players on tonight's slate",
      headers: ["Player", "Team", "Status", "Injury"],
      rows: listedRows,
    });
  }
  if (tables.length === 0) {
    tables.push({
      caption: `Availability · ${dateLabel}`,
      headers: ["Active", "Healthy", "Listed", "Out", "Day-to-Day"],
      rows: [[
        String(payload.summary.totalActive),
        String(payload.summary.healthy),
        String(payload.summary.listed),
        String(payload.summary.out),
        String(payload.summary.dayToDay),
      ]],
    });
  }
  return {
    title,
    route: `/player-health?date=${iso}&view=games`,
    tables,
    xHeadline: title,
    xLines: [
      `${payload.summary.totalActive} active · ${payload.summary.listed} listed · ${payload.summary.out} out · ${payload.summary.dayToDay} day-to-day`,
      ...payload.games.slice(0, 6).map(
        (game) =>
          `${game.away.abbr} @ ${game.home.abbr}: ${game.away.abbr} ${game.away.outCount} out/${game.away.dtdCount} DTD, ${game.home.abbr} ${game.home.outCount} out/${game.home.dtdCount} DTD`,
      ),
    ],
    filename: shareFilename(`player-health-${iso}`),
    ogPath: `/api/og?type=player-health&date=${iso}`,
  };
}

export async function copyShareText(value: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // Fall through to the textarea path used when clipboard permission is blocked.
  }
  const el = document.createElement("textarea");
  el.value = value;
  el.setAttribute("readonly", "");
  el.style.position = "fixed";
  el.style.left = "-9999px";
  document.body.appendChild(el);
  el.select();
  const ok = document.execCommand("copy");
  document.body.removeChild(el);
  return ok;
}

function triggerDownload(blob: Blob, filename: string) {
  const href = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = href;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(href);
}

export async function rasterizeSvgToPng(svgText: string): Promise<Blob> {
  const blob = new Blob([svgText], { type: "image/svg+xml" });
  const url = URL.createObjectURL(blob);
  try {
    const image = new Image();
    image.decoding = "async";
    const loaded = new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("SVG graphic could not be drawn."));
    });
    image.src = url;
    await loaded;
    const width = image.naturalWidth || 1200;
    const height = image.naturalHeight || 630;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("PNG canvas is unavailable.");
    context.fillStyle = "#F6F4EF";
    context.fillRect(0, 0, width, height);
    context.drawImage(image, 0, 0, width, height);
    const png = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!png) throw new Error("PNG conversion failed.");
    return png;
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function pngFromResponse(response: Response): Promise<Blob> {
  const buffer = new Uint8Array(await response.arrayBuffer());
  const type = response.headers.get("content-type") ?? "";
  const text = new TextDecoder().decode(buffer);
  const kind = classifyOgPayload(type, buffer, text);
  if (kind === "png") return new Blob([buffer], { type: "image/png" });
  if (kind === "svg") return rasterizeSvgToPng(text);
  throw new Error("The graphic endpoint did not return a PNG.");
}

export async function downloadSharePng(ogPath: string, filename: string): Promise<"png" | "fallback"> {
  const primary = await fetch(ogPath, { headers: { Accept: "image/png,image/svg+xml,image/*" } });
  if (primary.ok) {
    try {
      const png = await pngFromResponse(primary);
      triggerDownload(png, filename);
      return "png";
    } catch {
      // HTML, JSON, or a failed SVG rasterize falls through to the desk PNG.
    }
  }
  const fallback = await fetch("/og/desk.png", { headers: { Accept: "image/png" } });
  if (!fallback.ok) throw new Error("The share graphic is unavailable.");
  const png = await pngFromResponse(fallback);
  triggerDownload(png, filename);
  return "fallback";
}
