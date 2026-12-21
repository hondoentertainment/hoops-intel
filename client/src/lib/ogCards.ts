import { archiveEditions } from "./archiveData";
import { getGameCenterById } from "./gameCenter";
import { TEAM_NAMES, canonicalizeTeamCode, playerSlug } from "./identity";
import { findPlayerBySlug, getPlayerIntelBySlug } from "./playerIntel";
import { playoffSeries } from "./playoffData";
import {
  eastStandings,
  gamePreviews,
  gameResults,
  injuryUpdates,
  pulseEdition,
  pulseIndex,
  rookieWatch,
  standings,
  statLeaders,
  westStandings,
} from "./pulseData";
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
    const rows = injuryUpdates.slice(0, 5);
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
  const injuries = injuryUpdates.filter((item) => item.team === abbr).slice(0, 2);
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
  const rows = injuryUpdates.filter((row) => canonicalizeTeamCode(row.team) === abbr);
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

export function repoPlayerHealthCardModel(date = nbaTodayYyyymmdd()): OgCardModel {
  const requested = parseDateQuery(date) ?? nbaTodayYyyymmdd();
  const published = publishedPlayerHealthDate();
  const games = gamePreviews;
  const featured = games[0];
  const listed = injuryUpdates.length;
  const out = injuryUpdates.filter((row) => row.status === "Out").length;
  const dayToDay = injuryUpdates.filter((row) => row.status !== "Out").length;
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
  const cutoff = model.dense ? 548 : 540;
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
