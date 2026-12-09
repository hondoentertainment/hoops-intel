import { editionNumber as chromeEditionNumber, mobileMastheadKicker as chromeMastheadKicker, parseEditionDisplayDate } from "./editionChrome";
import { playerSlug, teamName } from "./identity";
import { playerHasSubstantiveDeskCard } from "./playerRosterStatus";
import {
  PLAYIN_CUTOFF_SEED,
  PLAYOFF_CUTOFF_SEED,
  zoneForSeed,
  type ConferenceId,
  type StandingZone,
} from "./standings";
import {
  eastStandings,
  gamePreviews,
  gameResults,
  pulseEdition,
  westStandings,
} from "./pulseData";

type DeskGame = (typeof gameResults)[number];
type DeskPreview = (typeof gamePreviews)[number];
type DeskStanding = (typeof eastStandings)[number];

export interface ScoreChip {
  id: string;
  href: string;
  away: string;
  awayScore: string;
  home: string;
  homeScore: string;
  winner: "away" | "home" | "tie";
  caption: string;
}

export interface EditionStory {
  id: string;
  href: string;
  indexLabel: string;
  meta: string;
  title: string;
  deck: string;
}

export interface StandingLine {
  seed: number;
  abbr: string;
  name: string;
  record: string;
  pct: string;
  gb: string;
  streak: string;
  last10: string;
  conf: ConferenceId;
  zone: StandingZone;
}

export function editionNumber(edition = pulseEdition.edition): string {
  return chromeEditionNumber(edition);
}

/** Masthead line under the wordmark: SAT · NOV 28 · NO. 305 */
export function mobileMastheadKicker(display = pulseEdition.date, edition = pulseEdition.edition): string {
  return chromeMastheadKicker(display, edition);
}

export function teamNickname(abbr: string): string {
  const full = teamName(abbr);
  if (full === "Portland Trail Blazers") return "Blazers";
  const parts = full.split(" ");
  return parts[parts.length - 1] || abbr;
}

function clip(text: string, max: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const space = cut.lastIndexOf(" ");
  return `${(space > 24 ? cut.slice(0, space) : cut).replace(/[.,;:]$/, "").trim()}…`;
}

export function compactCountingLine(line: string, parts = 3): string {
  return line
    .split("·")
    .map((part) => part.trim())
    .filter(Boolean)
    .slice(0, parts)
    .join(" · ");
}

export function performerLastName(name: string): string {
  const parts = name.trim().split(/\s+/);
  return parts[parts.length - 1] || name;
}

function winnerOf(game: DeskGame): "away" | "home" | "tie" {
  if (game.awayScore === game.homeScore) return "tie";
  return game.awayScore > game.homeScore ? "away" : "home";
}

export function finalScoreChips(games: DeskGame[] = gameResults): ScoreChip[] {
  return games.map((game) => ({
    id: game.gameId,
    href: `/game/${game.gameId}`,
    away: game.awayTeam,
    awayScore: String(game.awayScore),
    home: game.homeTeam,
    homeScore: String(game.homeScore),
    winner: winnerOf(game),
    caption: "",
  }));
}

function tipClock(time?: string): string {
  return time?.match(/(\d{1,2}:\d{2})/)?.[1] ?? "";
}

export function tonightScoreChips(previews: DeskPreview[] = gamePreviews): ScoreChip[] {
  return previews.map((game) => ({
    id: game.gameId,
    href: `/game/${game.gameId}`,
    away: game.awayTeam,
    awayScore: "",
    home: game.homeTeam,
    homeScore: "",
    winner: "tie" as const,
    caption: tipClock(game.time),
  }));
}

export function finalsPagerLabel(games: DeskGame[] = gameResults): string {
  const stamp = games[0]?.gameId?.match(/(\d{4})(\d{2})(\d{2})$/);
  const when = stamp
    ? new Date(Number(stamp[1]), Number(stamp[2]) - 1, Number(stamp[3]), 12)
    : parseEditionDisplayDate(pulseEdition.date);
  const count = `${games.length} final${games.length === 1 ? "" : "s"}`;
  if (!when || Number.isNaN(when.getTime())) return count;
  const weekday = when.toLocaleDateString("en-US", { weekday: "short" });
  const month = when.toLocaleDateString("en-US", { month: "short" });
  return `${weekday}, ${month} ${when.getDate()} · ${count}`;
}

export function editionStories(games: DeskGame[] = gameResults, limit = 3): EditionStory[] {
  return games.slice(0, limit).map((game, index) => {
    const sentences = game.recap
      .split(/(?<=[.!?])\s+/)
      .map((sentence) => sentence.trim())
      .filter(Boolean);
    const homeWon = game.homeScore > game.awayScore;
    const tied = game.homeScore === game.awayScore;
    const meta = tied
      ? `FINAL · ${game.awayTeam} ${game.awayScore}, ${game.homeTeam} ${game.homeScore}`
      : homeWon
        ? `FINAL · ${game.homeTeam} ${game.homeScore}, ${game.awayTeam} ${game.awayScore}`
        : `FINAL · ${game.awayTeam} ${game.awayScore}, ${game.homeTeam} ${game.homeScore}`;
    return {
      id: game.gameId,
      href: `/game/${game.gameId}`,
      indexLabel: String(index + 1).padStart(2, "0"),
      meta,
      title: clip(sentences[0] ?? `${game.topPerformer} leads ${game.homeTeam}`, 88),
      deck: clip(sentences[1] ?? "", 130),
    };
  });
}

function standingLine(row: DeskStanding, conf: ConferenceId): StandingLine {
  return {
    seed: row.rank,
    abbr: row.team,
    name: teamNickname(row.team),
    record: `${row.wins}-${row.losses}`,
    pct: row.pct,
    gb: row.gb,
    streak: row.streak,
    last10: row.last10,
    conf,
    zone: zoneForSeed(row.rank),
  };
}

export function editionStandingLines(
  west: readonly DeskStanding[] = westStandings,
  east: readonly DeskStanding[] = eastStandings,
): StandingLine[] {
  return [
    ...west.map((row) => standingLine(row, "west")),
    ...east.map((row) => standingLine(row, "east")),
  ];
}

export function scoreLeaderLine(game: DeskGame): string {
  const name = performerLastName(game.topPerformer);
  const line = compactCountingLine(game.topLine).replace(/ · /g, " ");
  return line ? `${name} · ${line}` : name;
}

export interface CountingStat {
  value: string;
  label: string;
}

export interface PulseBoardRow {
  rank: number;
  player: string;
  team: string;
  teamLabel: string;
  record: string;
  score: string;
  trend: "up" | "down" | "flat";
  stats: CountingStat[];
  line: string;
  note: string;
  plusMinus?: string;
  href: string;
}

export interface PulseBoardSource {
  rank: number;
  player: string;
  team: string;
  teamRecord?: string;
  indexScore: number;
  trend?: string;
  keyStats?: string;
  note?: string;
}

export interface MobileGameLeader {
  name: string;
  team: string;
  line: string;
  plusMinus?: string;
  href: string;
}

export interface LineFact {
  label: string;
  value: string;
}

/** Pull counting stats out of an edition line. A bare +/− token is plus-minus, not a category. */
export function splitStatLine(line: string): { stats: CountingStat[]; plusMinus?: string } {
  const stats: CountingStat[] = [];
  let plusMinus: string | undefined;
  for (const part of line.split("·").map((piece) => piece.trim()).filter(Boolean)) {
    if (/^[+-]\d+(?:\.\d+)?$/.test(part)) {
      plusMinus = part;
      continue;
    }
    const match = part.match(/^([+-]?\d+(?:\.\d+)?)\s+([A-Za-z0-9]{2,5})$/);
    if (!match?.[1] || !match[2]) continue;
    stats.push({ value: match[1], label: match[2].toUpperCase() });
  }
  return { stats, plusMinus };
}

function trendOf(trend?: string): PulseBoardRow["trend"] {
  if (trend === "down") return "down";
  if (trend === "up") return "up";
  return "flat";
}

export function pulseBoardRows(rows: readonly PulseBoardSource[]): PulseBoardRow[] {
  return [...rows]
    .sort((a, b) => a.rank - b.rank)
    .map((row) => {
      const split = splitStatLine(row.keyStats ?? "");
      return {
        rank: row.rank,
        player: row.player,
        team: row.team,
        teamLabel: teamName(row.team),
        record: row.teamRecord ?? "",
        score: Number(row.indexScore).toFixed(1),
        trend: trendOf(row.trend),
        stats: split.stats.slice(0, 5),
        line: split.stats.slice(0, 3).map((stat) => `${stat.value} ${stat.label}`).join(" · "),
        note: (row.note ?? "").replace(/\s+/g, " ").trim(),
        plusMinus: split.plusMinus,
        href: `/player/${playerSlug(row.player)}`,
      };
    });
}

/** PULSE INDEX · DEC 4 · NO. 311 */
export function pulseIndexKicker(display = pulseEdition.date, edition = pulseEdition.edition): string {
  const parsed = parseEditionDisplayDate(display);
  const number = editionNumber(edition);
  const when = parsed
    ? `${parsed.toLocaleDateString("en-US", { month: "short" }).toUpperCase()} ${parsed.getDate()}`
    : display;
  return ["PULSE INDEX", when, number ? `NO. ${number}` : ""].filter(Boolean).join(" · ");
}

/** Fri, Dec 4 — calendar day from a display date, noon-local so the weekday does not shift. */
export function shortSlateDate(display: string): string {
  const parsed = parseEditionDisplayDate(display);
  if (!parsed) return display;
  const weekday = parsed.toLocaleDateString("en-US", { weekday: "short" });
  const month = parsed.toLocaleDateString("en-US", { month: "short" });
  return `${weekday}, ${month} ${parsed.getDate()}`;
}

export function editionChipLabel(display: string): string {
  const parsed = parseEditionDisplayDate(display);
  if (!parsed) return "Today’s edition";
  const month = parsed.toLocaleDateString("en-US", { month: "short" });
  return `${month} ${parsed.getDate()} edition`;
}

export function gameStatusLabel(status: string): string {
  if (status === "final") return "Final";
  if (status === "live") return "Live";
  if (status === "preview") return "Preview";
  return "Scheduled";
}

export function scoreWinner(away: number | null, home: number | null): "away" | "home" | "tie" | "none" {
  if (away == null || home == null) return "none";
  if (away === home) return "tie";
  return away > home ? "away" : "home";
}

/** Pulse Index rows describe the edition's finals, not every game those teams ever play. */
export function editionBoxCoversGame(
  gameId: string,
  status: string,
  results: readonly { gameId?: string }[] = gameResults,
): boolean {
  if (status !== "final") return false;
  const wanted = gameId.toUpperCase();
  return results.some((game) => (game.gameId || "").toUpperCase() === wanted);
}

function leaderFromLine(name: string, line: string | undefined, team = ""): MobileGameLeader {
  const split = splitStatLine(line ?? "");
  return {
    name,
    team,
    line: split.stats.slice(0, 4).map((stat) => `${stat.value} ${stat.label}`).join(" · ") || (line ?? "").trim(),
    plusMinus: split.plusMinus,
    href: `/player/${playerSlug(name)}`,
  };
}

export function leadersForMatchup(
  teams: readonly string[],
  index: readonly PulseBoardSource[],
  top?: { name?: string; line?: string },
  includeEditionBox = false,
): MobileGameLeader[] {
  const wanted = new Set(teams.map((team) => team.toUpperCase()));
  const leaders: MobileGameLeader[] = includeEditionBox
    ? pulseBoardRows(index.filter((row) => wanted.has(row.team.toUpperCase()))).map((row) => ({
        name: row.player,
        team: row.team,
        line: row.line,
        plusMinus: row.plusMinus,
        href: row.href,
      }))
    : [];
  const topName = top?.name?.trim();
  if (!topName) return leaders;
  const known = includeEditionBox
    ? index.find((row) => row.player === topName && wanted.has(row.team.toUpperCase()))
    : undefined;
  const fromGame = leaderFromLine(topName, top?.line, known?.team ?? "");
  const existing = leaders.findIndex((leader) => leader.name === topName);
  if (existing >= 0) {
    const [leader] = leaders.splice(existing, 1);
    if (leader) {
      leaders.unshift(top?.line ? { ...leader, line: fromGame.line, plusMinus: fromGame.plusMinus } : leader);
    }
    return leaders;
  }
  leaders.unshift(fromGame);
  return leaders;
}

export function lineFacts(betting?: { spread?: string; openingSpread?: string; overUnder?: string }): LineFact[] {
  if (!betting) return [];
  const facts: LineFact[] = [];
  if (betting.spread) facts.push({ label: "Spread", value: betting.spread });
  if (betting.openingSpread && betting.openingSpread !== betting.spread) {
    facts.push({ label: "Opened", value: betting.openingSpread });
  }
  if (betting.overUnder) facts.push({ label: "Total", value: betting.overUnder });
  return facts;
}

export interface PhoneStandingsRow {
  seed: number;
  abbr: string;
  name: string;
  record: string;
  gb: string;
  last10: string;
  streak: string;
  zone: StandingZone;
  href: string;
  /** Playoff cut sits on seed 6. Play-in cut sits on seed 10. Seed order only. */
  cutAfter: "playoff" | "play-in" | null;
}

export interface PhoneConferenceSource {
  seed: number;
  team: string;
  wins: number;
  losses: number;
  gb: string;
  last10: string;
  streak: string;
  zone: StandingZone;
}

/**
 * One conference, seed order, columns a 390px table can hold: rank, team,
 * W-L, GB, last 10, streak. Cuts follow the same seeds as the desktop board.
 */
export function phoneConferenceRows(rows: readonly PhoneConferenceSource[]): PhoneStandingsRow[] {
  return [...rows]
    .sort((a, b) => a.seed - b.seed || a.team.localeCompare(b.team))
    .map((row) => ({
      seed: row.seed,
      abbr: row.team,
      name: teamNickname(row.team),
      record: `${row.wins}-${row.losses}`,
      gb: row.gb || "—",
      last10: row.last10 || "—",
      streak: row.streak || "—",
      zone: row.zone,
      href: `/team/${row.team.toLowerCase()}`,
      cutAfter:
        row.seed === PLAYOFF_CUTOFF_SEED ? "playoff" : row.seed === PLAYIN_CUTOFF_SEED ? "play-in" : null,
    }));
}

export function phoneCutLabel(cut: "playoff" | "play-in"): string {
  return cut === "playoff" ? "Playoff cut" : "Play-in cut";
}

export interface PhonePulseCard {
  score: string;
  rank: number;
  trend: PulseBoardRow["trend"];
  stats: CountingStat[];
  note: string;
}

/** Pulse card for a phone profile. Missing counting line, note, or score stays empty. */
export function phonePulseCard(
  card?: {
    rank?: number;
    indexScore?: number | null;
    trend?: string;
    keyStats?: string | null;
    note?: string | null;
  } | null,
): PhonePulseCard | null {
  if (!card || typeof card.rank !== "number" || !playerHasSubstantiveDeskCard(card)) return null;
  const split = splitStatLine(card.keyStats ?? "");
  const stats = split.stats.slice(0, 6);
  if (split.plusMinus) stats.push({ value: split.plusMinus, label: "+/-" });
  return {
    score: Number(card.indexScore).toFixed(1),
    rank: card.rank,
    trend: trendOf(card.trend),
    stats,
    note: (card.note ?? "").replace(/\s+/g, " ").trim(),
  };
}

/** First sentence as the deck headline. A clipped sentence keeps its tail in the body. */
export function splitRecap(text: string): { headline: string; body: string } {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return { headline: "", body: "" };
  const sentences = clean.split(/(?<=[.!?])\s+/).filter(Boolean);
  const first = sentences[0] ?? clean;
  const headline = clip(first, 110);
  if (headline.endsWith("…")) {
    const kept = headline.slice(0, -1).trim();
    const restOfFirst = first.startsWith(kept) ? first.slice(kept.length).trim() : "";
    return { headline, body: [restOfFirst, ...sentences.slice(1)].filter(Boolean).join(" ") };
  }
  return { headline, body: sentences.slice(1).join(" ") };
}
