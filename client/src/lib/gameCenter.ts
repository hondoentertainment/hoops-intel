import { archiveEditions } from "./archiveData.js";
import { playoffSeries, type PlayoffSeries, type PlayoffSeriesGame } from "./playoffData.js";
import { gamePreviews, gameResults, mediaReactions, narrative, pulseEdition, statLeaders, tickerItems } from "./pulseData.js";
import { deskInjuryUpdates } from "./injuryFeed.js";
import { refData } from "./refData.js";
import { watchGuideData } from "./watchGuideData.js";
import { isoToDisplayDate } from "./dataTrust.js";
import { canonicalizeTeamCode, teamName } from "./identity.js";
import { summarizeLineMovementEducation } from "./bettingLineStory.js";
import { lineMovementForMatchup, spreadMoved } from "./lineMovement.js";
import { formatLineMovementBadge } from "./spreadMovement.js";
import type { LiveGame } from "./espnApi.js";

export type GameCenterStatus = "final" | "live" | "scheduled" | "preview";

export interface GameCenterTeam {
  abbr: string;
  fullName?: string;
  record?: string;
  score: number | null;
  seed?: number;
}

export interface GameCenterInsight {
  label: string;
  value: string;
  tone?: "good" | "bad" | "neutral" | "hot";
}

export interface GameCenterResponse {
  gameId: string;
  espnGameId?: string;
  source: "playoff-sync" | "pulse-result" | "preview";
  status: GameCenterStatus;
  statusDetail?: string;
  period?: number;
  clock?: string;
  date: string;
  time?: string;
  tv?: string;
  venue?: string;
  home: GameCenterTeam;
  away: GameCenterTeam;
  title: string;
  subtitle: string;
  whyItMatters: string;
  topPerformer?: string;
  topLine?: string;
  recap?: string;
  series?: {
    seriesId: string;
    summary: string;
    round: string;
    conference: string;
    eliminationGame?: boolean;
  };
  betting?: {
    spread?: string;
    openingSpread?: string;
    overUnder?: string;
    angle?: string;
    lineMovement?: string[];
  };
  refs?: {
    crew?: string[];
    leadRef?: string;
    impact?: string;
  };
  injuries: Array<{
    player: string;
    team: string;
    status: string;
    injury: string;
    impact?: string;
    note?: string;
    timeline?: string;
    returnDate?: string;
  }>;
  injurySourceLabel?: string;
  injuryHealthHref?: string;
  relatedPlayers: string[];
  relatedTeams: string[];
  relatedStories: Array<{
    id: string;
    displayDate: string;
    headline: string;
  }>;
  insights: GameCenterInsight[];
  updatedAt: string;
  meta: {
    contractVersion: 1;
    generatedAt: string;
    sourceFetchedAt?: string;
    fallbackUsed: boolean;
    stale: boolean;
    sourceLabel: string;
  };
  unavailable?: boolean;
}

const GAME_ID_MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/** Calendar stamp from a display or ISO date. Avoids Date parsing, which shifts the day across timezones. */
export function gameDateStamp(raw: string): string {
  const iso = raw.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return `${iso[1]}${iso[2]}${iso[3]}`;
  const monthName = raw.match(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+(\d{1,2}),\s+(\d{4})/i);
  if (monthName) {
    const month = GAME_ID_MONTHS.indexOf(monthName[1].slice(0, 3).toLowerCase()) + 1;
    if (month > 0) {
      return `${monthName[3]}${String(month).padStart(2, "0")}${monthName[2].padStart(2, "0")}`;
    }
  }
  const slash = raw.match(/(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?/);
  if (slash) {
    const year = slash[3] ? (slash[3].length === 2 ? `20${slash[3]}` : slash[3]) : new Date().getFullYear().toString();
    return `${year}${slash[1].padStart(2, "0")}${slash[2].padStart(2, "0")}`;
  }
  return "";
}

/** Calendar day encoded in `AWAY-HOME-YYYYMMDD`. No Date parse, so UTC cannot shift the slate day. */
export function calendarFromGameId(gameId: string): { iso: string; display: string } | null {
  const stamp = String(gameId).toUpperCase().match(/(\d{4})(\d{2})(\d{2})$/);
  if (!stamp) return null;
  const iso = `${stamp[1]}-${stamp[2]}-${stamp[3]}`;
  const probe = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(probe.getTime()) || probe.toISOString().slice(0, 10) !== iso) return null;
  const display = isoToDisplayDate(iso);
  return display ? { iso, display } : null;
}

/** Prefer the game id's slate day over the morning edition date. */
export function gameSlateDisplayDate(gameId: string, explicit?: string): string {
  return calendarFromGameId(gameId)?.display || explicit || "";
}

function easternOffsetMinutes(instant: number): number {
  const dtf = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const parts = Object.fromEntries(dtf.formatToParts(new Date(instant)).map((part) => [part.type, part.value]));
  const asUtc = Date.UTC(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
    Number(parts.hour),
    Number(parts.minute),
    Number(parts.second),
  );
  return (asUtc - instant) / 60000;
}

/** Wall-clock time in America/New_York as ISO 8601 with a numeric offset. */
export function easternIsoDateTime(isoDate: string, hours: number, minutes: number): string | null {
  const cal = calendarFromGameId(`X-Y-${isoDate.replace(/-/g, "")}`);
  if (!cal || hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
  const [year, month, day] = cal.iso.split("-").map(Number) as [number, number, number];
  let utc = Date.UTC(year, month - 1, day, hours, minutes, 0);
  let offset = easternOffsetMinutes(utc);
  utc = Date.UTC(year, month - 1, day, hours, minutes, 0) - offset * 60000;
  offset = easternOffsetMinutes(utc);
  const sign = offset >= 0 ? "+" : "-";
  const abs = Math.abs(offset);
  const hh = String(Math.floor(abs / 60)).padStart(2, "0");
  const mm = String(abs % 60).padStart(2, "0");
  return `${cal.iso}T${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:00${sign}${hh}:${mm}`;
}

/** "4:00 PM ET" → 16:00. Missing or ambiguous clocks stay unset. */
export function parseTipClock(time?: string): { hours: number; minutes: number } | null {
  const match = String(time ?? "").match(/(\d{1,2}):(\d{2})\s*(a\.?m\.?|p\.?m\.?)/i);
  if (!match) return null;
  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours < 1 || hours > 12 || minutes > 59) return null;
  const pm = match[3]!.toLowerCase().startsWith("p");
  if (pm && hours < 12) hours += 12;
  if (!pm && hours === 12) hours = 0;
  return { hours, minutes };
}

/**
 * SportsEvent startDate. A real tip clock is combined with the game-id slate
 * day in America/New_York. With no clock, the value is that slate day at
 * 00:00 Eastern — the calendar date the id encodes, not a guessed tip.
 */
export function sportsEventStartDate(gameId: string, time?: string): string | null {
  const cal = calendarFromGameId(gameId);
  if (!cal) return null;
  const tip = parseTipClock(time);
  return easternIsoDateTime(cal.iso, tip?.hours ?? 0, tip?.minutes ?? 0);
}

export function sportsEventJsonLd(game: Pick<GameCenterResponse, "gameId" | "title" | "status" | "date" | "time" | "venue" | "whyItMatters" | "home" | "away">): Record<string, unknown> | null {
  const startDate = sportsEventStartDate(game.gameId, game.time);
  if (!startDate) return null;
  const team = (side: GameCenterResponse["home"], role: "home" | "away") => {
    const name = side.fullName || teamName(side.abbr);
    const node: Record<string, unknown> = { "@type": "SportsTeam", name };
    if (game.status === "final" && typeof side.score === "number") node.score = String(side.score);
    if (role) node.sport = "Basketball";
    return node;
  };
  const location = game.venue?.trim();
  return {
    "@context": "https://schema.org",
    "@type": "SportsEvent",
    name: game.title,
    startDate,
    eventStatus: game.status === "final"
      ? "https://schema.org/EventCompleted"
      : game.status === "live"
        ? "https://schema.org/EventInProgress"
        : "https://schema.org/EventScheduled",
    homeTeam: team(game.home, "home"),
    awayTeam: team(game.away, "away"),
    ...(location ? { location: { "@type": "Place", name: location } } : {}),
    ...(game.whyItMatters ? { description: game.whyItMatters } : {}),
    url: `https://hoopsintel.net/game/${game.gameId}`,
  };
}

export function makeGameId(awayTeam: string, homeTeam: string, date?: string) {
  const raw = date ?? pulseEdition.date ?? "today";
  const stamp = gameDateStamp(raw) || gameDateStamp(pulseEdition.date) || new Date().toISOString().slice(0, 10).replace(/-/g, "");
  return `${canonicalizeTeamCode(awayTeam)}-${canonicalizeTeamCode(homeTeam)}-${stamp}`;
}

function normalizeGameId(id: string) {
  return decodeURIComponent(id || "").toUpperCase();
}

function titleFor(away: string, home: string, status: GameCenterStatus) {
  if (status === "final") return `${away} at ${home} — Final`;
  if (status === "scheduled" || status === "preview") return `${away} at ${home}`;
  return `${away} at ${home} — Live`;
}

function matchRefAssignment(awayTeam: string, homeTeam: string) {
  const needleA = awayTeam.toUpperCase();
  const needleH = homeTeam.toUpperCase();
  return refData.tonightAssignments?.find((a) => {
    const game = a.game.toUpperCase();
    return game.includes(needleA) && game.includes(needleH);
  });
}

export function matchLiveScoreboardGame(
  awayTeam: string,
  homeTeam: string,
  games: LiveGame[] | undefined,
): LiveGame | undefined {
  if (!games?.length) return undefined;
  const away = canonicalizeTeamCode(awayTeam);
  const home = canonicalizeTeamCode(homeTeam);
  return games.find((g) => {
    const gAway = canonicalizeTeamCode(g.awayTeam);
    const gHome = canonicalizeTeamCode(g.homeTeam);
    return (gAway === away && gHome === home) || (gAway === home && gHome === away);
  });
}

export interface GameCenterLineMovementView {
  openingSpread?: string;
  closingSpread?: string;
  moveBadge: string | null;
  moved: boolean;
  education: string[];
}

export function gameCenterLineMovement(
  awayTeam: string,
  homeTeam: string,
  betting?: GameCenterResponse["betting"],
): GameCenterLineMovementView {
  const lm = lineMovementForMatchup(awayTeam, homeTeam);
  const openingSpread = betting?.openingSpread || lm?.openingSpread;
  const closingSpread = betting?.spread || lm?.closingSpread;
  const moveBadge =
    openingSpread && closingSpread ? formatLineMovementBadge(openingSpread, closingSpread) : null;
  const moved = Boolean(openingSpread && closingSpread && spreadMoved(openingSpread, closingSpread));
  const education =
    betting?.lineMovement ??
    (closingSpread
      ? summarizeLineMovementEducation({
          homeTeam,
          awayTeam,
          spread: closingSpread,
          openingSpread,
          overUnder: betting?.overUnder,
        })
      : betting?.lineMovement ?? []);
  return { openingSpread, closingSpread, moveBadge, moved, education };
}

/** Overlay ESPN live/post scores onto a Game Center payload when teams match. */
export function mergeLiveIntoGameCenter(game: GameCenterResponse, live?: LiveGame): GameCenterResponse {
  if (!live || (live.status !== "in" && live.status !== "post")) return game;
  const status: GameCenterStatus = live.status === "in" ? "live" : "final";
  return {
    ...game,
    espnGameId: live.id || game.espnGameId,
    status,
    statusDetail: live.statusDetail,
    period: live.period,
    clock: live.clock,
    tv: live.tv || game.tv,
    venue: live.venue || game.venue,
    home: {
      ...game.home,
      abbr: canonicalizeTeamCode(live.homeTeam),
      score: live.homeScore,
      record: live.homeRecord || game.home.record,
    },
    away: {
      ...game.away,
      abbr: canonicalizeTeamCode(live.awayTeam),
      score: live.awayScore,
      record: live.awayRecord || game.away.record,
    },
    title: titleFor(canonicalizeTeamCode(live.awayTeam), canonicalizeTeamCode(live.homeTeam), status),
    updatedAt: new Date().toISOString(),
    meta: {
      ...game.meta,
      sourceLabel: `${game.meta.sourceLabel} · ESPN live overlay`,
      stale: false,
    },
  };
}

export function gameCenterShareMeta(game: Pick<GameCenterResponse, "gameId" | "title" | "subtitle" | "away" | "home">) {
  const origin = "https://hoopsintel.net";
  return {
    url: `${origin}/game/${game.gameId}`,
    ogImage: `${origin}/api/og?type=game&gameId=${encodeURIComponent(game.gameId)}`,
    tweetText: `${game.title} | ${game.subtitle} ${origin.replace(/^https?:\/\//, "")}/game/${game.gameId}`,
  };
}

function relatedStoriesFor(teams: string[], players: string[]) {
  return archiveEditions
    .filter((ed: any) => {
      const edTeams = ed.teams || [];
      const edPlayers = ed.players || [];
      return teams.some((t) => edTeams.includes(t)) || players.some((p) => edPlayers.includes(p) || ed.topPlayer === p);
    })
    .slice(0, 4)
    .map((ed: any) => ({
      id: ed.id,
      displayDate: ed.displayDate,
      headline: ed.headline,
    }));
}

function gameInjuries(teams: string[]) {
  return deskInjuryUpdates
    .filter((inj: any) => teams.includes(inj.team))
    .map((inj: any) => ({
      player: inj.player,
      team: inj.team,
      status: inj.status,
      injury: inj.injury,
      timeline: inj.timeline,
      impact: inj.impact,
    }));
}

function playoffResponse(series: PlayoffSeries, game: PlayoffSeriesGame): GameCenterResponse {
  const ref = matchRefAssignment(game.awayTeam, game.homeTeam);
  const teams = [game.awayTeam, game.homeTeam];
  const players = [game.topPerformer].filter(Boolean) as string[];
  const highSeed = series.higherTeam === game.homeTeam ? series.higherSeed : series.lowerSeed;
  const awaySeed = series.higherTeam === game.awayTeam ? series.higherSeed : series.lowerSeed;

  return {
    gameId: makeGameId(game.awayTeam, game.homeTeam, game.date),
    source: "playoff-sync",
    status: game.status,
    date: gameSlateDisplayDate(makeGameId(game.awayTeam, game.homeTeam, game.date), game.date),
    time: game.time,
    tv: game.tv,
    home: { abbr: game.homeTeam, fullName: teamName(game.homeTeam), score: game.homeScore, seed: highSeed },
    away: { abbr: game.awayTeam, fullName: teamName(game.awayTeam), score: game.awayScore, seed: awaySeed },
    title: titleFor(game.awayTeam, game.homeTeam, game.status),
    subtitle: series.summary,
    whyItMatters: series.eliminationGame
      ? `${series.summary}. This is flagged as an elimination setting on the synced playoff board.`
      : `${series.summary}. Every game in this series changes the path to the next round.`,
    topPerformer: game.topPerformer,
    topLine: game.topLine,
    series: {
      seriesId: series.seriesId,
      summary: series.summary,
      round: series.round,
      conference: series.conference,
      eliminationGame: series.eliminationGame,
    },
    refs: ref ? { crew: ref.crew, leadRef: ref.leadRef, impact: ref.impact } : undefined,
    injuries: gameInjuries(teams),
    relatedPlayers: players,
    relatedTeams: teams,
    relatedStories: relatedStoriesFor(teams, players),
    insights: [
      { label: "Series", value: series.summary, tone: "hot" },
      { label: "Round", value: series.round.replace(/-/g, " "), tone: "neutral" },
      ...(series.eliminationGame ? [{ label: "Stakes", value: "Elimination game", tone: "bad" as const }] : []),
    ],
    updatedAt: pulseEdition.date,
    meta: {
      contractVersion: 1,
      generatedAt: pulseEdition.date,
      fallbackUsed: true,
      stale: false,
      sourceLabel: "ESPN playoff sync + Hoops Intel generated fallback",
    },
  };
}

function pulseResultResponse(g: any): GameCenterResponse {
  const teams = [g.awayTeam, g.homeTeam];
  const players = [g.topPerformer].filter(Boolean);
  return {
    gameId: g.gameId || makeGameId(g.awayTeam, g.homeTeam, pulseEdition.date),
    source: "pulse-result",
    status: "final",
    date: gameSlateDisplayDate(g.gameId || makeGameId(g.awayTeam, g.homeTeam, pulseEdition.date)),
    home: { abbr: g.homeTeam, fullName: teamName(g.homeTeam), score: g.homeScore },
    away: { abbr: g.awayTeam, fullName: teamName(g.awayTeam), score: g.awayScore },
    title: titleFor(g.awayTeam, g.homeTeam, "final"),
    subtitle: g.topPerformer ? `${g.topPerformer}: ${g.topLine}` : "Final score",
    whyItMatters: g.recap || narrative.subhead || narrative.headline,
    topPerformer: g.topPerformer,
    topLine: g.topLine,
    recap: g.recap,
    injuries: gameInjuries(teams),
    relatedPlayers: players,
    relatedTeams: teams,
    relatedStories: relatedStoriesFor(teams, players),
    insights: [
      { label: "Result", value: `${g.awayTeam} ${g.awayScore} @ ${g.homeTeam} ${g.homeScore}`, tone: "neutral" },
      ...(g.topLine ? [{ label: "Top line", value: g.topLine, tone: "good" as const }] : []),
    ],
    updatedAt: pulseEdition.date,
    meta: {
      contractVersion: 1,
      generatedAt: pulseEdition.date,
      fallbackUsed: true,
      stale: false,
      sourceLabel: "Generated daily edition",
    },
  };
}

function previewResponse(g: any): GameCenterResponse {
  const teams = [g.awayTeam, g.homeTeam];
  const ref = matchRefAssignment(g.awayTeam, g.homeTeam);
  const watch = watchGuideData.games?.find((wg) => wg.awayTeam === g.awayTeam && wg.homeTeam === g.homeTeam);
  const lineMove = gameCenterLineMovement(g.awayTeam, g.homeTeam, {
    spread: g.spread,
    openingSpread: g.openingSpread,
    overUnder: g.overUnder,
  });
  return {
    gameId: g.gameId || makeGameId(g.awayTeam, g.homeTeam, pulseEdition.date),
    source: "preview",
    status: "preview",
    date: gameSlateDisplayDate(g.gameId || makeGameId(g.awayTeam, g.homeTeam, pulseEdition.date)),
    time: g.time,
    tv: g.tv,
    venue: watch?.venue,
    home: { abbr: g.homeTeam, fullName: teamName(g.homeTeam), record: g.homeRecord, score: null },
    away: { abbr: g.awayTeam, fullName: teamName(g.awayTeam), record: g.awayRecord, score: null },
    title: titleFor(g.awayTeam, g.homeTeam, "preview"),
    subtitle: g.keyMatchup || g.storyline,
    whyItMatters: g.storyline || g.prediction || narrative.subhead,
    betting: {
      spread: lineMove.closingSpread || g.spread,
      openingSpread: lineMove.openingSpread || g.openingSpread,
      overUnder: g.overUnder,
      angle: ref?.bettingAngle,
      lineMovement: lineMove.education,
    },
    refs: ref ? { crew: ref.crew, leadRef: ref.leadRef, impact: ref.impact } : undefined,
    injuries: gameInjuries(teams),
    relatedPlayers: statLeaders.filter((s: any) => teams.includes(s.team)).map((s: any) => s.player).slice(0, 6),
    relatedTeams: teams,
    relatedStories: relatedStoriesFor(teams, []),
    insights: [
      { label: "Spread", value: g.spread || "TBD", tone: "neutral" },
      { label: "Total", value: g.overUnder || "TBD", tone: "neutral" },
      ...(watch ? [{ label: "Watch score", value: String(watch.watchScore), tone: "hot" as const }] : []),
    ],
    updatedAt: pulseEdition.date,
    meta: {
      contractVersion: 1,
      generatedAt: pulseEdition.date,
      fallbackUsed: true,
      stale: false,
      sourceLabel: "Generated preview + estimated market context",
    },
  };
}

export function getAllGameCenterGames(): GameCenterResponse[] {
  const playoffGames = playoffSeries.flatMap((series) => series.games.map((game) => playoffResponse(series, game)));
  const resultGames = gameResults.map(pulseResultResponse);
  const previewGames = gamePreviews.map(previewResponse);
  const seen = new Set<string>();
  return [...playoffGames, ...resultGames, ...previewGames].filter((g) => {
    const key = normalizeGameId(g.gameId);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function getGameCenterById(gameId: string) {
  const wanted = normalizeGameId(gameId);
  return getAllGameCenterGames().find((g) => normalizeGameId(g.gameId) === wanted) ?? null;
}

export function topDeskGames(limit = 4) {
  return getAllGameCenterGames()
    .sort((a, b) => {
      const aHot = a.series?.eliminationGame ? 1 : 0;
      const bHot = b.series?.eliminationGame ? 1 : 0;
      return bHot - aHot;
    })
    .slice(0, limit);
}

export function gameCenterTrustSignals() {
  return [
    { label: "Edition", value: pulseEdition.date },
    { label: "Scores", value: "ESPN synced + generated fallback" },
    { label: "Analysis", value: "Hoops Intel editorial model" },
    { label: "Validation", value: "CI checks game IDs, slugs, and generated TS" },
  ];
}
