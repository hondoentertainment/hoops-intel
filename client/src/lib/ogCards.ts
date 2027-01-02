import { archiveEditions } from "./archiveData";
import { isoToDisplayDate } from "./dataTrust";
import {
  archiveEditionHeadline,
  editionsForDate,
  isStrictIsoDate,
  liveEditionIso,
  uniqueEditionDatesNewestFirst,
  type ArchiveEditionRecord,
} from "./editionPermalinks";
import { getGameCenterById } from "./gameCenter";
import { TEAM_NAMES, canonicalizeTeamCode, playerSlug } from "./identity";
import { clampLine } from "./morningRecap";
import { nbaDirectoryMeta } from "./nbaDirectoryMeta";
import { findPlayerBySlug, getPlayerIntelBySlug } from "./playerIntel";
import { playoffSeries } from "./playoffData";
import {
  eastStandings,
  gameResults,
  pulseEdition,
  pulseIndex,
  rookieWatch,
  standings,
  statLeaders,
  westStandings,
} from "./pulseData";
import { deskInjuryUpdates } from "./injuryFeed";
import { publishedGamePreviews as gamePreviews } from "./publishedGamePreviews";
import { drawText, fitSize, wrapText, type OgFace } from "./ogFont";
import {
  INK,
  MUTED,
  OG_WIDTH,
  RED,
  RULE,
  blit,
  createRaster,
  decodePng,
  encodePng,
  fillRect,
  parseHex,
  strokeRect,
  type Raster,
  type Rgb,
} from "./ogRaster";
import { loadOgTypefaces, type OgTypefaces } from "./ogTypefaces";
import { displayDateToIso } from "./dataTrust";
import { parseEspnPowerStandings, rankPowerTeams } from "./powerRankings";
import {
  displayDateFromYyyymmdd,
  nbaTodayYyyymmdd,
  parseDateQuery,
  type PlayerHealthGame,
  type PlayerHealthPayload,
  type PlayerHealthTeamSide,
} from "./playerHealth";
import { parseEspnStandings, STANDINGS_SOURCE_URL } from "./standings";
import {
  ESPN_STATISTICS_URL,
  LEADER_QUERIES,
  byAthleteUrl,
  parseLeaderBoard,
  parseSeasonStamp,
} from "./leagueLeaders";
import { getTeamColor, teamLogoUrlSized } from "./teamColors";

export const FLAGSHIP_OG_TYPES = [
  "power-rankings",
  "awards",
  "league-leaders",
  "playoff-picture",
  "standings",
  "playoffs",
  "injuries",
  "tonight",
  "scores",
  "archive",
] as const;

export type FlagshipOgType = (typeof FLAGSHIP_OG_TYPES)[number];

export type OgLine = { label?: string; text: string };

export type OgCardModel = {
  kicker: string;
  title: string;
  meta: string;
  lines: OgLine[];
  footer: string;
  teams: string[];
  dense?: boolean;
};

const SAFE_LEFT = 80;
const SAFE_RIGHT = 1120;
const CONTENT_WIDTH = SAFE_RIGHT - SAFE_LEFT;

function standingLine(row: { rank: number; team: string; wins: number; losses: number; pct: string; streak: string }): string {
  return `${row.rank}. ${row.team}  ${row.wins}-${row.losses}  ${row.pct}  ${row.streak}`;
}

function repoPowerRows() {
  return [...standings]
    .map((row) => ({
      team: row.team,
      wins: row.wins,
      losses: row.losses,
      pct: Number(row.pct),
      last10: row.last10,
      streak: row.streak,
    }))
    .sort((a, b) => b.pct - a.pct || b.wins - a.wins || a.team.localeCompare(b.team))
    .map((row, index) => ({ ...row, rank: index + 1 }));
}

export function flagshipCardModel(type: FlagshipOgType): OgCardModel {
  const date = pulseEdition.date;
  if (type === "power-rankings") {
    const rows = repoPowerRows().slice(0, 5);
    return {
      kicker: "POWER RANKINGS",
      title: rows[0] ? `${rows[0].team} leads the desk board` : "NBA Power Rankings",
      meta: `${date} · ranked from the published conference records`,
      lines: rows.map((row) => ({ text: `${row.rank}. ${row.team}  ${row.wins}-${row.losses}  last 10 ${row.last10}` })),
      footer: "hoopsintel.net/power-rankings",
      teams: rows.map((row) => row.team),
    };
  }
  if (type === "awards") {
    const mvp = pulseIndex[0];
    const rookie = rookieWatch[0];
    return {
      kicker: "AWARD RACES",
      title: mvp ? `${mvp.player} leads the Pulse desk` : "MVP and Rookie boards",
      meta: date,
      lines: [
        mvp ? { label: "PULSE / MVP DESK", text: `${mvp.player} · ${mvp.team} · ${mvp.keyStats}` } : { text: "Pulse Index is empty in this edition." },
        rookie ? { label: "ROOKIE WATCH", text: `${rookie.player} · ${rookie.team} · ${rookie.statLine}` } : { text: "Rookie watch is empty in this edition." },
        rookieWatch[1] ? { text: `2. ${rookieWatch[1].player} · ${rookieWatch[1].team} · ${rookieWatch[1].statLine}` } : { text: "" },
      ].filter((line) => line.text),
      footer: "hoopsintel.net/awards",
      teams: [mvp?.team, rookie?.team].filter((team): team is string => Boolean(team)),
    };
  }
  if (type === "league-leaders") {
    const rows = statLeaders.slice(0, 5);
    return {
      kicker: "LEAGUE LEADERS",
      title: rows[0] ? `${rows[0].player} · ${rows[0].value} ${rows[0].category.toLowerCase()}` : "NBA League Leaders",
      meta: `${date} · slate leaders from the published edition`,
      lines: rows.map((row) => ({ text: `${row.category}: ${row.player} (${row.team}) ${row.value}` })),
      footer: "hoopsintel.net/league-leaders",
      teams: rows.map((row) => row.team),
    };
  }
  if (type === "playoff-picture") {
    const east = eastStandings.slice(0, 4);
    const west = westStandings.slice(0, 4);
    return {
      kicker: "PLAYOFF PICTURE",
      title: `${east[0]?.team ?? "East"} and ${west[0]?.team ?? "West"} sit first`,
      meta: `${date} · seeds 1-6 in, 7-10 play-in`,
      lines: [
        { label: "EAST", text: east.map((row) => `${row.rank} ${row.team} ${row.wins}-${row.losses}`).join("   ") },
        { label: "WEST", text: west.map((row) => `${row.rank} ${row.team} ${row.wins}-${row.losses}`).join("   ") },
      ],
      footer: "hoopsintel.net/tools/playoff-picture",
      teams: [east[0]?.team, west[0]?.team].filter((team): team is string => Boolean(team)),
    };
  }
  if (type === "standings") {
    return {
      kicker: "STANDINGS",
      title: `${eastStandings[0]?.team ?? "East"} ${eastStandings[0]?.wins ?? ""}-${eastStandings[0]?.losses ?? ""} · ${westStandings[0]?.team ?? "West"} ${westStandings[0]?.wins ?? ""}-${westStandings[0]?.losses ?? ""}`,
      meta: date,
      lines: [
        { label: "EAST", text: eastStandings.slice(0, 5).map(standingLine).join("    ") },
        { label: "WEST", text: westStandings.slice(0, 5).map(standingLine).join("    ") },
      ],
      footer: "hoopsintel.net/standings",
      teams: [eastStandings[0]?.team, westStandings[0]?.team].filter((team): team is string => Boolean(team)),
    };
  }
  if (type === "playoffs") {
    if (playoffSeries.length === 0) {
      return {
        kicker: "PLAYOFFS",
        title: "Regular season · picture from the desk standings",
        meta: date,
        lines: [
          { label: "EAST 1", text: eastStandings[0] ? `${eastStandings[0].team} ${eastStandings[0].wins}-${eastStandings[0].losses}` : "East board empty" },
          { label: "WEST 1", text: westStandings[0] ? `${westStandings[0].team} ${westStandings[0].wins}-${westStandings[0].losses}` : "West board empty" },
        ],
        footer: "hoopsintel.net/playoffs",
        teams: [eastStandings[0]?.team, westStandings[0]?.team].filter((team): team is string => Boolean(team)),
      };
    }
    const featured = playoffSeries[0]!;
    return {
      kicker: "PLAYOFFS",
      title: `${featured.higherTeam} vs ${featured.lowerTeam}`,
      meta: featured.summary,
      lines: playoffSeries.slice(0, 4).map((series) => ({
        text: `${series.higherTeam} ${series.higherWins}-${series.lowerWins} ${series.lowerTeam} · ${series.status}`,
      })),
      footer: "hoopsintel.net/playoffs",
      teams: [featured.higherTeam, featured.lowerTeam],
    };
  }
  if (type === "injuries") {
    const rows = deskInjuryUpdates.slice(0, 5);
    return {
      kicker: "INJURY WIRE",
      title: rows[0] ? `${rows[0].player} · ${rows[0].status}` : "NBA Injury Report",
      meta: date,
      lines: rows.map((row) => ({ text: `${row.player} (${row.team}) · ${row.status} · ${row.injury}` })),
      footer: "hoopsintel.net/injuries",
      teams: rows.map((row) => row.team),
    };
  }
  if (type === "tonight") {
    const rows = gamePreviews.slice(0, 5);
    return {
      kicker: "TONIGHT",
      title: rows[0] ? `${rows[0].awayTeam} at ${rows[0].homeTeam}` : "No games on tonight's slate",
      meta: `${date} · ${gamePreviews.length} games on the published slate`,
      lines: rows.map((row) => ({
        text: `${row.awayTeam} ${row.awayRecord} at ${row.homeTeam} ${row.homeRecord} · ${row.time}${row.tv ? ` · ${row.tv}` : ""}`,
      })),
      footer: "hoopsintel.net/tonight",
      teams: rows[0] ? [rows[0].awayTeam, rows[0].homeTeam] : [],
    };
  }
  if (type === "scores") {
    const rows = gameResults.slice(0, 4);
    return {
      kicker: "SCORES",
      title: rows[0] ? `${rows[0].awayTeam} ${rows[0].awayScore}, ${rows[0].homeTeam} ${rows[0].homeScore}` : "No finals in this edition",
      meta: date,
      lines: rows.map((row) => ({
        text: `${row.awayTeam} ${row.awayScore}, ${row.homeTeam} ${row.homeScore}${row.topPerformer ? ` · ${row.topPerformer}` : ""}`,
      })),
      footer: "hoopsintel.net/scores",
      teams: rows[0] ? [rows[0].awayTeam, rows[0].homeTeam] : [],
    };
  }
  const latest = archiveEditions[0];
  return {
    kicker: "ARCHIVE",
    title: latest?.headline ? latest.headline : "NBA Edition Archive",
    meta: latest ? `${latest.displayDate} · ${archiveEditions.length} editions` : "Archive",
    lines: archiveEditions.slice(0, 3).map((edition) => ({
      text: `${edition.displayDate} · ${edition.topPlayer ?? "Desk"} · ${edition.headline}`,
    })),
    footer: "hoopsintel.net/archive",
    teams: [],
  };
}

const TEAM_SCORE_TOKENS: Array<{ token: string; abbr: string }> = [
  { token: "trail blazers", abbr: "POR" },
  { token: "golden state", abbr: "GSW" },
  { token: "oklahoma city", abbr: "OKC" },
  { token: "san antonio", abbr: "SAS" },
  { token: "new orleans", abbr: "NOP" },
  { token: "timberwolves", abbr: "MIN" },
  { token: "philadelphia", abbr: "PHI" },
  { token: "sacramento", abbr: "SAC" },
  { token: "washington", abbr: "WAS" },
  { token: "charlotte", abbr: "CHA" },
  { token: "cleveland", abbr: "CLE" },
  { token: "minnesota", abbr: "MIN" },
  { token: "mavericks", abbr: "DAL" },
  { token: "cavaliers", abbr: "CLE" },
  { token: "grizzlies", abbr: "MEM" },
  { token: "pelicans", abbr: "NOP" },
  { token: "clippers", abbr: "LAC" },
  { token: "warriors", abbr: "GSW" },
  { token: "blazers", abbr: "POR" },
  { token: "rockets", abbr: "HOU" },
  { token: "celtics", abbr: "BOS" },
  { token: "pistons", abbr: "DET" },
  { token: "nuggets", abbr: "DEN" },
  { token: "raptors", abbr: "TOR" },
  { token: "wizards", abbr: "WAS" },
  { token: "hornets", abbr: "CHA" },
  { token: "pacers", abbr: "IND" },
  { token: "lakers", abbr: "LAL" },
  { token: "knicks", abbr: "NYK" },
  { token: "sixers", abbr: "PHI" },
  { token: "76ers", abbr: "PHI" },
  { token: "thunder", abbr: "OKC" },
  { token: "hawks", abbr: "ATL" },
  { token: "bulls", abbr: "CHI" },
  { token: "spurs", abbr: "SAS" },
  { token: "bucks", abbr: "MIL" },
  { token: "wolves", abbr: "MIN" },
  { token: "atlanta", abbr: "ATL" },
  { token: "boston", abbr: "BOS" },
  { token: "brooklyn", abbr: "BRK" },
  { token: "chicago", abbr: "CHI" },
  { token: "dallas", abbr: "DAL" },
  { token: "denver", abbr: "DEN" },
  { token: "detroit", abbr: "DET" },
  { token: "houston", abbr: "HOU" },
  { token: "indiana", abbr: "IND" },
  { token: "memphis", abbr: "MEM" },
  { token: "miami", abbr: "MIA" },
  { token: "milwaukee", abbr: "MIL" },
  { token: "orlando", abbr: "ORL" },
  { token: "phoenix", abbr: "PHX" },
  { token: "portland", abbr: "POR" },
  { token: "toronto", abbr: "TOR" },
  { token: "utah", abbr: "UTA" },
  { token: "nets", abbr: "BRK" },
  { token: "cavs", abbr: "CLE" },
  { token: "mavs", abbr: "DAL" },
  { token: "heat", abbr: "MIA" },
  { token: "magic", abbr: "ORL" },
  { token: "suns", abbr: "PHX" },
  { token: "kings", abbr: "SAC" },
  { token: "jazz", abbr: "UTA" },
].sort((a, b) => b.token.length - a.token.length);

function latestEditionIso(): string {
  return liveEditionIso() || uniqueEditionDatesNewestFirst()[0] || "";
}

function editionExists(iso: string): boolean {
  return editionsForDate(iso).length > 0 || liveEditionIso() === iso;
}

/** Resolve `date` for `/api/og?type=edition`. Invalid or unknown dates use the latest edition. */
export function resolveEditionOgDate(dateParam: string | null | undefined): string {
  const latest = latestEditionIso();
  if (!dateParam) return latest;
  if (!isStrictIsoDate(dateParam) || !editionExists(dateParam)) return latest;
  return dateParam;
}

function teamMentions(text: string): Array<{ abbr: string; index: number }> {
  const lower = text.toLowerCase();
  const found: Array<{ index: number; abbr: string }> = [];
  const used = new Set<string>();
  for (const { token, abbr } of TEAM_SCORE_TOKENS) {
    if (used.has(abbr)) continue;
    const re = new RegExp(`\\b${token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
    const match = re.exec(lower);
    if (!match) continue;
    found.push({ index: match.index, abbr });
    used.add(abbr);
  }
  return found.sort((a, b) => a.index - b.index);
}

function teamsInText(text: string): string[] {
  return teamMentions(text).map((row) => row.abbr);
}

function nearestTeam(mentions: Array<{ abbr: string; index: number }>, index: number): string | null {
  let best: { abbr: string; dist: number } | null = null;
  for (const mention of mentions) {
    const dist = Math.abs(mention.index - index);
    if (!best || dist < best.dist) best = { abbr: mention.abbr, dist };
  }
  return best?.abbr ?? null;
}

function teamsNearestScore(text: string, scoreIndex: number): string[] {
  const mentions = teamMentions(text);
  if (mentions.length < 2) return [];
  if (mentions.length === 2) return mentions.map((row) => row.abbr);
  return [...mentions]
    .sort((a, b) => Math.abs(a.index - scoreIndex) - Math.abs(b.index - scoreIndex) || a.index - b.index)
    .slice(0, 2)
    .sort((a, b) => a.index - b.index)
    .map((row) => row.abbr);
}

const WIN_VERB =
  /\b(win|wins|won|beat|beats|defeated|defeat|topped|tops|edged|edges|escaped|escapes|held off|holds off|routed|routs|stunned|stuns|blasted|sank|downed|handled|handles|cruised|survived|survives|past|over)\b/gi;
const LOSS_WORD = /\b(loss|lost|fell)\b/i;

/** Winner from published result wording. Null means the card should omit the score. */
function winnerFromWording(segment: string, teams: string[]): string | null {
  if (teams.length !== 2) return null;
  const mentions = teamMentions(segment).filter((row) => teams.includes(row.abbr));
  const lower = segment.toLowerCase();
  const loss = LOSS_WORD.exec(lower);
  if (loss) {
    const loser = nearestTeam(mentions, loss.index);
    if (loser) return teams.find((team) => team !== loser) ?? null;
  }
  const possessive = /([A-Za-z][A-Za-z .'-]{1,24})'s\s+\d{2,3}\s*[-–]\s*\d{2,3}/.exec(segment);
  if (possessive) {
    const owned = teamsInText(possessive[1] ?? "");
    if (owned.length === 1 && teams.includes(owned[0]!)) return owned[0]!;
  }
  const scoreIndex = segment.search(/\d{2,3}\s*[-–]\s*\d{2,3}/);
  let lastWin: { index: number } | null = null;
  WIN_VERB.lastIndex = 0;
  let verb: RegExpExecArray | null;
  while ((verb = WIN_VERB.exec(segment))) {
    if (scoreIndex >= 0 && verb.index > scoreIndex) break;
    lastWin = { index: verb.index };
  }
  if (lastWin) {
    const before = mentions.filter((row) => row.index < lastWin!.index);
    const winner = before[before.length - 1]?.abbr;
    if (winner && teams.includes(winner)) return winner;
  }
  return null;
}

function isNbaScorePair(left: number, right: number): boolean {
  return left >= 70 && left <= 180 && right >= 70 && right <= 180;
}

function archiveClauses(edition: ArchiveEditionRecord): string[] {
  return [edition.headline, edition.subheadline, edition.topStory]
    .filter(Boolean)
    .join(". ")
    .split(/(?<=[.;·])\s+/)
    .map((clause) => clause.trim())
    .filter(Boolean);
}

function scoreSegment(clause: string, matchIndex: number, matchLen: number, prevEnd: number, nextStart: number): string {
  const start = Math.max(prevEnd, matchIndex - 90);
  const end = Math.min(nextStart, matchIndex + matchLen + 40);
  return clause.slice(start, end);
}

/** Pull published score lines from archive copy. Records such as 22-6 are ignored. */
export function extractArchiveScoreLines(edition: ArchiveEditionRecord, limit = 3): string[] {
  const lines: string[] = [];
  const seen = new Set<string>();
  const re = /\b(\d{2,3})\s*[-–]\s*(\d{2,3})\b/g;
  for (const clause of archiveClauses(edition)) {
    const matches = [...clause.matchAll(re)].filter((match) => isNbaScorePair(Number(match[1]), Number(match[2])));
    for (let i = 0; i < matches.length && lines.length < limit; i += 1) {
      const match = matches[i]!;
      const left = Number(match[1]);
      const right = Number(match[2]);
      const prevEnd = i === 0 ? 0 : (matches[i - 1]!.index ?? 0) + matches[i - 1]![0].length;
      const nextStart = i === matches.length - 1 ? clause.length : (matches[i + 1]!.index ?? clause.length);
      const local = scoreSegment(clause, match.index ?? 0, match[0].length, prevEnd, nextStart);
      const partition = clause.slice(prevEnd, nextStart);
      let teams = teamsNearestScore(local, Math.max(0, local.indexOf(match[0])));
      let wording = local;
      if (teams.length < 2 && teamsInText(partition).length === 2) {
        teams = teamsInText(partition);
        wording = partition;
      }
      const winner = winnerFromWording(wording, teams);
      if (!winner) continue;
      const loser = teams.find((team) => team !== winner);
      if (!loser) continue;
      const high = Math.max(left, right);
      const low = Math.min(left, right);
      const line = `${winner} ${high}, ${loser} ${low}`;
      const key = `${[winner, loser].sort().join("-")}-${high}-${low}`;
      if (seen.has(key) || seen.has(line)) continue;
      seen.add(key);
      seen.add(line);
      lines.push(line);
    }
    if (lines.length >= limit) break;
  }
  return lines;
}

function liveScoreLines(limit = 3): string[] {
  return gameResults.slice(0, limit).map((game) => `${game.awayTeam} ${game.awayScore}, ${game.homeTeam} ${game.homeScore}`);
}

function editionRecordForDate(iso: string): ArchiveEditionRecord | undefined {
  return editionsForDate(iso)[0];
}

export function editionCardModel(dateParam?: string | null): OgCardModel {
  const iso = resolveEditionOgDate(dateParam);
  const record = editionRecordForDate(iso);
  const live = liveEditionIso() === iso;
  const display = record?.displayDate || isoToDisplayDate(iso) || iso || pulseEdition.date;
  const headline = record
    ? archiveEditionHeadline(record)
    : live
      ? pulseEdition.subtitle || "Hoops Intel edition"
      : "Hoops Intel edition";
  const scores = live && gameResults.length > 0 ? liveScoreLines() : record ? extractArchiveScoreLines(record) : [];
  const games = live ? gameResults.length : (record?.gamesCount ?? record?.gamesPlayed ?? scores.length);
  const standoutPlayer = live ? pulseIndex[0]?.player || record?.topPlayer : record?.topPlayer;
  const standoutLine = live ? pulseIndex[0]?.keyStats || record?.topStatLine : record?.topStatLine;
  const highlight = record?.topStory || record?.subheadline || "";
  const lines: OgLine[] = [];
  if (scores.length > 0) {
    for (const score of scores) lines.push({ label: lines.length === 0 ? "TOP RESULTS" : undefined, text: score });
  } else {
    lines.push({
      label: "TOP RESULTS",
      text: "No finals in this edition.",
    });
  }
  if (standoutPlayer) {
    lines.push({
      label: "STANDOUT",
      text: standoutLine ? `${standoutPlayer} · ${standoutLine}` : standoutPlayer,
    });
  }
  if (highlight && scores.length < 2) lines.push({ label: "RECAP", text: clampLine(highlight, 96) });
  const teams = scores
    .flatMap((line) => line.split(/[^A-Z]+/).filter((token) => TEAM_NAMES[token]))
    .slice(0, 2);
  return {
    kicker: "EDITION RECAP",
    title: headline,
    meta: [display, record?.edition, games ? `${games} games` : ""].filter(Boolean).join(" · "),
    lines,
    footer: iso ? `hoopsintel.net/edition/${iso}` : "hoopsintel.net/archive",
    teams,
  };
}

async function fetchJson(fetchImpl: typeof fetch, url: string): Promise<unknown> {
  const response = await fetchImpl(url, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(4000),
  });
  if (!response.ok) throw new Error(`OG data ${response.status}`);
  return response.json();
}

/** Live ESPN boards when the public feed answers; otherwise the committed edition. */
export async function liveFlagshipCardModel(
  type: FlagshipOgType,
  fetchImpl: typeof fetch = fetch,
): Promise<OgCardModel> {
  const fallback = flagshipCardModel(type);
  try {
    if (type === "standings" || type === "playoff-picture" || type === "playoffs" || type === "power-rankings") {
      const payload = await fetchJson(fetchImpl, STANDINGS_SOURCE_URL);
      if (type === "power-rankings") {
        const parsed = parseEspnPowerStandings(payload);
        if (!parsed.ok) return fallback;
        const rows = rankPowerTeams(parsed.teams).slice(0, 5);
        return {
          kicker: "POWER RANKINGS",
          title: `${rows[0]!.team} leads this week's board`,
          meta: `${parsed.seasonLabel} · ESPN record, margin, and last 10`,
          lines: rows.map((row) => ({
            text: `${row.rank}. ${row.team}  ${row.wins}-${row.losses}  last 10 ${row.last10}  ${row.margin > 0 ? "+" : ""}${row.margin.toFixed(1)}`,
          })),
          footer: fallback.footer,
          teams: rows.slice(0, 2).map((row) => row.team),
        };
      }
      const board = parseEspnStandings(payload);
      if (type === "standings") {
        return {
          kicker: "STANDINGS",
          title: `${board.east[0]?.team ?? "East"} ${board.east[0]?.wins ?? ""}-${board.east[0]?.losses ?? ""} · ${board.west[0]?.team ?? "West"} ${board.west[0]?.wins ?? ""}-${board.west[0]?.losses ?? ""}`,
          meta: board.seasonLabel || pulseEdition.date,
          lines: [
            { label: "EAST", text: board.east.slice(0, 5).map((row) => `${row.seed}. ${row.team}  ${row.wins}-${row.losses}`).join("    ") },
            { label: "WEST", text: board.west.slice(0, 5).map((row) => `${row.seed}. ${row.team}  ${row.wins}-${row.losses}`).join("    ") },
          ],
          footer: fallback.footer,
          teams: [board.east[0]?.team, board.west[0]?.team].filter((team): team is string => Boolean(team)),
        };
      }
      if (type === "playoff-picture" || (type === "playoffs" && playoffSeries.length === 0)) {
        return {
          kicker: type === "playoffs" ? "PLAYOFFS" : "PLAYOFF PICTURE",
          title: `${board.east[0]?.team ?? "East"} and ${board.west[0]?.team ?? "West"} sit first`,
          meta: `${board.seasonLabel || pulseEdition.date} · seeds 1-6 in, 7-10 play-in`,
          lines: [
            { label: "EAST", text: board.east.slice(0, 6).map((row) => `${row.seed} ${row.team} ${row.wins}-${row.losses}`).join("   ") },
            { label: "WEST", text: board.west.slice(0, 6).map((row) => `${row.seed} ${row.team} ${row.wins}-${row.losses}`).join("   ") },
          ],
          footer: fallback.footer,
          teams: [board.east[0]?.team, board.west[0]?.team].filter((team): team is string => Boolean(team)),
        };
      }
    }
    if (type === "league-leaders") {
      const season = parseSeasonStamp(await fetchJson(fetchImpl, ESPN_STATISTICS_URL));
      if (!season) return fallback;
      const points = LEADER_QUERIES[0]!;
      const leaders = parseLeaderBoard(await fetchJson(fetchImpl, byAthleteUrl(season.year, season.type, points.sort, 5)), points);
      if (leaders.length === 0) return fallback;
      return {
        kicker: "LEAGUE LEADERS",
        title: `${leaders[0]!.name} · ${leaders[0]!.value} PPG`,
        meta: `${season.label} · qualified ESPN per-game leaders`,
        lines: leaders.map((row) => ({ text: `${row.rank}. ${row.name} (${row.team}) ${row.value}` })),
        footer: fallback.footer,
        teams: leaders.slice(0, 2).map((row) => row.team).filter(Boolean),
      };
    }
  } catch {
    return fallback;
  }
  return fallback;
}

export function gameCardModel(gameId: string): OgCardModel {
  const game = getGameCenterById(gameId);
  if (!game) {
    const [away = "NBA", home = "GAME"] = gameId.split("-");
    return {
      kicker: "GAME CENTER",
      title: `${away} at ${home}`,
      meta: gameId,
      lines: [{ text: "This game is not on the current desk slate." }],
      footer: `hoopsintel.net/game/${gameId}`,
      teams: [canonicalizeTeamCode(away), canonicalizeTeamCode(home)].filter((team) => TEAM_NAMES[team]),
    };
  }
  const score =
    game.away.score != null && game.home.score != null
      ? `${game.away.abbr} ${game.away.score}, ${game.home.abbr} ${game.home.score}`
      : `${game.away.abbr} at ${game.home.abbr}`;
  const lines: OgLine[] = [
    { text: score },
    game.away.record || game.home.record
      ? { text: `${game.away.abbr} ${game.away.record ?? ""} · ${game.home.abbr} ${game.home.record ?? ""}`.trim() }
      : { text: game.subtitle || game.status },
  ];
  if (game.topPerformer && game.topLine) lines.push({ label: "TOP LINE", text: `${game.topPerformer} · ${game.topLine}` });
  if (game.time) lines.push({ text: `${game.time}${game.tv ? ` · ${game.tv}` : ""}` });
  return {
    kicker: "GAME CENTER",
    title: game.title,
    meta: `${game.date} · ${game.status}`,
    lines,
    footer: `hoopsintel.net/game/${game.gameId}`,
    teams: [game.away.abbr, game.home.abbr],
  };
}

export function teamCardModel(rawTeam: string): OgCardModel {
  const abbr = canonicalizeTeamCode(rawTeam);
  const name = TEAM_NAMES[abbr];
  if (!name) {
    return {
      kicker: "TEAM DESK",
      title: "Team not on the desk",
      meta: rawTeam,
      lines: [{ text: "This franchise page is not part of Hoops Intel." }],
      footer: "hoopsintel.net",
      teams: [],
    };
  }
  const row = standings.find((item) => item.team === abbr);
  const pulse = pulseIndex.filter((item) => item.team === abbr).slice(0, 2);
  const injuries = deskInjuryUpdates.filter((item) => item.team === abbr).slice(0, 2);
  const last = gameResults.find((game) => game.homeTeam === abbr || game.awayTeam === abbr);
  const next = gamePreviews.find((game) => game.homeTeam === abbr || game.awayTeam === abbr);
  const lines: OgLine[] = [];
  if (row) lines.push({ label: "STANDING", text: `${row.conf.toUpperCase()} ${row.rank} · ${row.wins}-${row.losses} · ${row.streak} · last 10 ${row.last10}` });
  if (last) lines.push({ label: "LAST", text: `${last.awayTeam} ${last.awayScore}, ${last.homeTeam} ${last.homeScore}` });
  if (next) lines.push({ label: "NEXT", text: `${next.awayTeam} at ${next.homeTeam} · ${next.time}` });
  if (pulse[0]) lines.push({ label: "PULSE", text: `${pulse[0].player} · ${pulse[0].keyStats}` });
  if (injuries[0]) lines.push({ label: "INJURY", text: `${injuries[0].player} · ${injuries[0].status} · ${injuries[0].injury}` });
  if (lines.length === 0) lines.push({ text: `${name} desk notes, scores, and Pulse coverage.` });
  return {
    kicker: "TEAM DESK",
    title: name,
    meta: pulseEdition.date,
    lines,
    footer: `hoopsintel.net/team/${abbr.toLowerCase()}`,
    teams: [abbr],
  };
}

export function playerCardModel(slug: string): OgCardModel {
  const player = findPlayerBySlug(slug);
  const intel = getPlayerIntelBySlug(slug);
  if (!player || !intel) {
    return {
      kicker: "PLAYER DESK",
      title: "Player not on the desk",
      meta: slug,
      lines: [{ text: "This profile is not part of Hoops Intel." }],
      footer: "hoopsintel.net/players",
      teams: [],
    };
  }
  const pulse = intel.pulse;
  const team = pulseIndex.find((row) => row.player === player.name)?.team || intel.teams[0] || "";
  const lines: OgLine[] = [];
  if (pulse) {
    lines.push({ label: "PULSE", text: `#${pulse.rank} · ${pulse.indexScore} · ${pulse.keyStats}` });
    if (pulse.note) lines.push({ text: pulse.note });
  } else if (intel.archiveTimeline[0]) {
    lines.push({ label: "ARCHIVE", text: intel.archiveTimeline[0].headline });
  } else {
    lines.push({ text: `Desk coverage for ${player.name}.` });
  }
  if (intel.injury) lines.push({ label: "INJURY", text: `${intel.injury.status} · ${intel.injury.injury}` });
  const leader = statLeaders.find((row) => row.player === player.name);
  if (leader) lines.push({ label: "SLATE", text: `${leader.value} ${leader.category.toLowerCase()}` });
  return {
    kicker: pulse ? `PULSE INDEX #${pulse.rank}` : "PLAYER DESK",
    title: player.name,
    meta: [team, pulseIndex.find((row) => row.player === player.name)?.teamRecord, pulseEdition.date].filter(Boolean).join(" · "),
    lines,
    footer: `hoopsintel.net/player/${playerSlug(player.name)}`,
    teams: team ? [canonicalizeTeamCode(team)] : [],
  };
}

function sideHealthBit(side: PlayerHealthTeamSide): string {
  return `${side.abbr} ${side.outCount} out · ${side.dtdCount} DTD`;
}

function gameHealthLine(game: PlayerHealthGame): OgLine {
  return {
    text: `${game.away.abbr} at ${game.home.abbr}  ·  ${sideHealthBit(game.away)}  ·  ${sideHealthBit(game.home)}`,
  };
}

export function isPlayerHealthPayload(value: unknown): value is PlayerHealthPayload {
  if (typeof value !== "object" || value === null) return false;
  const body = value as Partial<PlayerHealthPayload>;
  return Boolean(body.summary && Array.isArray(body.games) && Array.isArray(body.players));
}

export function playerHealthCardModel(payload: PlayerHealthPayload): OgCardModel {
  const dateLabel = displayDateFromYyyymmdd(payload.slateDate || payload.requestedDate);
  const games = payload.games;
  const featured = games[0];
  const title = featured
    ? `${featured.away.abbr} at ${featured.home.abbr}`
    : "No games on this ESPN slate";
  const summary = payload.summary;
  return {
    kicker: "PLAYER HEALTH",
    title,
    meta: `${dateLabel} · ${summary.totalActive} active · ${summary.listed} listed · ${summary.out} out · ${summary.dayToDay} day-to-day`,
    lines: games.length
      ? games.slice(0, 10).map(gameHealthLine)
      : [{ text: payload.slateNotice || "ESPN has no games on this date. Availability still comes from the live rosters." }],
    footer: "hoopsintel.net/player-health",
    teams: featured ? [featured.away.abbr, featured.home.abbr] : [],
    dense: true,
  };
}

function repoTeamCounts(abbr: string): { outCount: number; dtdCount: number } {
  const rows = deskInjuryUpdates.filter((row) => canonicalizeTeamCode(row.team) === abbr);
  return {
    outCount: rows.filter((row) => row.status === "Out").length,
    dtdCount: rows.filter((row) => row.status !== "Out").length,
  };
}

function publishedPlayerHealthDate(): string {
  const fromGame = String(gamePreviews[0]?.gameId ?? "").slice(-8);
  if (/^\d{8}$/.test(fromGame)) return fromGame;
  return parseDateQuery(displayDateToIso(pulseEdition.date)) ?? nbaTodayYyyymmdd();
}

function directoryLeaderLines(): OgLine[] {
  return statLeaders.slice(0, 4).map((row) => ({
    label: row.category.toUpperCase(),
    text: `${row.player} · ${row.team} · ${row.value}`,
  }));
}

export function playersCardModel(payload: PlayerHealthPayload): OgCardModel {
  const summary = payload.summary;
  const leaders = directoryLeaderLines();
  const listedTeams = payload.teams
    .filter((team) => team.injuredCount > 0)
    .sort((a, b) => b.injuredCount - a.injuredCount || a.abbr.localeCompare(b.abbr))
    .slice(0, 3)
    .map((team) => ({
      text: `${team.abbr} ${team.healthyCount} healthy · ${team.outCount} out · ${team.dtdCount} DTD`,
    }));
  return {
    kicker: "PLAYER DIRECTORY",
    title: `${summary.totalActive} active NBA players`,
    meta: `${summary.healthy} healthy · ${summary.listed} listed · ${summary.out} out · ${summary.dayToDay} day-to-day`,
    lines: [...listedTeams, ...leaders].slice(0, 8),
    footer: "hoopsintel.net/players",
    teams: [...new Set(statLeaders.slice(0, 3).map((row) => row.team))],
    dense: true,
  };
}

export function repoPlayersCardModel(): OgCardModel {
  const listed = deskInjuryUpdates.length;
  const out = deskInjuryUpdates.filter((row) => row.status === "Out").length;
  const dayToDay = deskInjuryUpdates.filter((row) => row.status !== "Out").length;
  const leaders = directoryLeaderLines();
  return {
    kicker: "PLAYER DIRECTORY",
    title: `${nbaDirectoryMeta.activeCount} active NBA players`,
    meta: `${nbaDirectoryMeta.season} ESPN roster · ${listed} listed on the desk injury wire · ${out} out · ${dayToDay} day-to-day`,
    lines: leaders.length ? leaders : [{ text: "Active ESPN rosters and the all-time NBA directory." }],
    footer: "hoopsintel.net/players",
    teams: [...new Set(statLeaders.slice(0, 3).map((row) => row.team))],
    dense: true,
  };
}

export function repoPlayerHealthCardModel(date = nbaTodayYyyymmdd()): OgCardModel {
  const requested = parseDateQuery(date) ?? nbaTodayYyyymmdd();
  const published = publishedPlayerHealthDate();
  const games = gamePreviews;
  const featured = games[0];
  const listed = deskInjuryUpdates.length;
  const out = deskInjuryUpdates.filter((row) => row.status === "Out").length;
  const dayToDay = deskInjuryUpdates.filter((row) => row.status !== "Out").length;
  const lines = games.slice(0, 10).map((game) => {
    const away = repoTeamCounts(game.awayTeam);
    const home = repoTeamCounts(game.homeTeam);
    return {
      text: `${game.awayTeam} at ${game.homeTeam}  ·  ${game.awayTeam} ${away.outCount} out · ${away.dtdCount} DTD  ·  ${game.homeTeam} ${home.outCount} out · ${home.dtdCount} DTD`,
    };
  });
  const publishedLabel = displayDateFromYyyymmdd(published);
  const meta =
    requested === published
      ? `${publishedLabel} · ${listed} listed on the desk injury wire · ${out} out · ${dayToDay} day-to-day`
      : `${publishedLabel} desk slate · live data for ${displayDateFromYyyymmdd(requested)} unavailable · ${listed} listed · ${out} out · ${dayToDay} day-to-day`;
  return {
    kicker: "PLAYER HEALTH",
    title: featured ? `${featured.awayTeam} at ${featured.homeTeam}` : "Tonight's slate health",
    meta,
    lines: lines.length ? lines : [{ text: "The published edition has no games on tonight's slate." }],
    footer: "hoopsintel.net/player-health",
    teams: featured ? [featured.awayTeam, featured.homeTeam] : [],
    dense: true,
  };
}

async function loadLogo(team: string, fetchImpl: typeof fetch): Promise<Raster | null> {
  const url = teamLogoUrlSized(team, 128);
  if (!url) return null;
  try {
    const response = await fetchImpl(url, { signal: AbortSignal.timeout(2500) });
    if (!response.ok) return null;
    return decodePng(new Uint8Array(await response.arrayBuffer()));
  } catch {
    return null;
  }
}

function paintMark(raster: Raster, team: string, x: number, y: number, size: number, logo: Raster | null) {
  const color = parseHex(getTeamColor(team));
  fillRect(raster, x, y, size, size, color[0] + color[1] + color[2] > 700 ? RULE : color);
  if (logo) blit(raster, logo, x + 6, y + 6, size - 12, size - 12);
}

function paintFrame(raster: Raster) {
  fillRect(raster, 0, 0, OG_WIDTH, 14, RED);
  strokeRect(raster, 48, 40, 1104, 548, RULE, 2);
}

function drawWrapped(
  raster: Raster,
  face: OgFace,
  text: string,
  x: number,
  baseline: number,
  size: number,
  color: Rgb,
  maxWidth: number,
  maxLines: number,
  lineGap: number,
): number {
  const lines = wrapText(face, text, size, maxWidth).slice(0, maxLines);
  let y = baseline;
  for (const line of lines) {
    drawText(raster, face, line, x, y, size, color);
    y += lineGap;
  }
  return y;
}

export async function paintOgCard(
  model: OgCardModel,
  faces: OgTypefaces,
  fetchImpl: typeof fetch = fetch,
): Promise<Raster> {
  const raster = createRaster();
  paintFrame(raster);
  const logos = await Promise.all(model.teams.slice(0, 2).map((team) => loadLogo(team, fetchImpl)));
  model.teams.slice(0, 2).forEach((team, index) => {
    paintMark(raster, team, 1040 - index * 78, 64, 64, logos[index] ?? null);
  });

  drawText(raster, faces.semibold, model.kicker, SAFE_LEFT, 92, 20, RED);
  const titleSize = fitSize(faces.bold, model.title, CONTENT_WIDTH - (model.teams.length ? 180 : 0), 44, 26);
  let y = drawWrapped(raster, faces.bold, model.title, SAFE_LEFT, 148, titleSize, INK, CONTENT_WIDTH - (model.teams.length ? 180 : 0), 2, titleSize + 8);
  drawText(raster, faces.regular, model.meta, SAFE_LEFT, y + 8, 22, MUTED);
  y += 48;
  fillRect(raster, SAFE_LEFT, y, 120, 4, RED);
  y += 36;

  const maxLines = model.dense ? 10 : 5;
  const lineSize = model.dense ? 18 : 24;
  const lineGap = model.dense ? 20 : 30;
  const cutoff = model.dense ? 548 : 500;
  for (const line of model.lines.slice(0, maxLines)) {
    if (y > cutoff) break;
    if (line.label) {
      drawText(raster, faces.semibold, line.label, SAFE_LEFT, y, 16, MUTED);
      y += 26;
    }
    y = drawWrapped(raster, faces.regular, line.text, SAFE_LEFT, y, lineSize, INK, CONTENT_WIDTH, model.dense ? 1 : 2, lineGap);
    y += model.dense ? 4 : 10;
  }

  drawText(raster, faces.regular, model.footer, SAFE_LEFT, 560, 20, INK);
  return raster;
}

export async function renderOgCardPng(
  model: OgCardModel,
  origin?: string,
  fetchImpl: typeof fetch = fetch,
): Promise<Uint8Array<ArrayBuffer>> {
  const faces = await loadOgTypefaces(origin);
  const raster = await paintOgCard(model, faces, fetchImpl);
  return encodePng(raster);
}

export function cardHasRealData(model: OgCardModel): boolean {
  const blob = [model.title, model.meta, ...model.lines.map((line) => line.text)].join(" ");
  return blob.replace(/\s+/g, " ").trim().length > 12 && !/not on the desk|not part of Hoops Intel/i.test(blob);
}
