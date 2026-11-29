import { parseEditionDisplayDate } from "./enhancedDesk";
import { teamName } from "./identity";
import { zoneForSeed, type ConferenceId, type StandingZone } from "./standings";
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
  return edition.match(/No\.\s*(\d+)/i)?.[1] ?? "";
}

/** Masthead line under the wordmark: SAT · NOV 28 · NO. 305 */
export function mobileMastheadKicker(display = pulseEdition.date, edition = pulseEdition.edition): string {
  const parsed = parseEditionDisplayDate(display);
  const number = editionNumber(edition);
  const no = number ? `NO. ${number}` : "";
  if (!parsed) return [display, no].filter(Boolean).join(" · ");
  const weekday = parsed.toLocaleDateString("en-US", { weekday: "short" }).toUpperCase();
  const month = parsed.toLocaleDateString("en-US", { month: "short" }).toUpperCase();
  return [`${weekday} · ${month} ${parsed.getDate()}`, no].filter(Boolean).join(" · ");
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
    : parseEditionDisplayDate();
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

export function editionStandingLines(): StandingLine[] {
  return [
    ...westStandings.map((row) => standingLine(row, "west")),
    ...eastStandings.map((row) => standingLine(row, "east")),
  ];
}

export function scoreLeaderLine(game: DeskGame): string {
  const name = performerLastName(game.topPerformer);
  const line = compactCountingLine(game.topLine).replace(/ · /g, " ");
  return line ? `${name} · ${line}` : name;
}
