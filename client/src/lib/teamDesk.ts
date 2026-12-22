/** Team-page copy. Records, injuries, and the picture are passed in. Nothing is estimated here. */

import { playerSlug } from "./identity";
import {
  encodePictureSearch,
  formatMeanWins,
  formatShare,
  PLAYOFF_PICTURE_RUNS,
  type SeedShare,
} from "./playoffPicture";
import type { ScheduleDifficulty } from "./scheduleDifficulty";
import { arcRecord, recordArc, type ArcPoint, type DecidedGame } from "./teamResults";

export type FeedStatus = "loading" | "ready" | "error";

export interface EditionRecord {
  wins: number;
  losses: number;
  rank: number | null;
  conf: "east" | "west" | null;
  streak: string | null;
  last10: string | null;
  source?: "live" | "edition";
}

export interface DeskInjuryRow {
  player: string;
  status: string;
  injury: string;
  href: string;
}

export interface TeamDeskModel {
  paragraphs: string[];
  arc: ArcPoint[] | null;
  arcSummary: string | null;
  arcGames: { label: string }[];
  difficulty: ScheduleDifficulty | null;
  picture: {
    sentence: string;
    playoff: number;
    playIn: number;
    out: number;
    href: string;
  } | null;
  injuries: { sentence: string; rows: DeskInjuryRow[] };
  source: string;
}

export const TEAM_DESK_SOURCE =
  "The edition record is today's standings table. The arc is decided games on the ESPN regular-season schedule, without the NBA Cup championship. Opponent records are the ESPN standings table. The picture is the same log5 run as the playoff picture tool, with no games pinned. It is not a betting line.";

export const TEAM_DESK_LIVE_SOURCE =
  "The record is the live ESPN standings table. The arc is decided games on the ESPN regular-season schedule, without the NBA Cup championship. Opponent records are the ESPN standings table. The picture is the same log5 run as the playoff picture tool, with no games pinned. It is not a betting line.";

function ordinal(n: number): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

export function editionRecordSentence(name: string, edition: EditionRecord | null): string {
  if (!edition) return `Today's edition does not list a standings row for ${name}.`;
  const conf = edition.conf === "east" ? "East" : edition.conf === "west" ? "West" : null;
  const place = edition.rank != null && conf ? `, ${ordinal(edition.rank)} in the ${conf}` : "";
  const table = edition.source === "live" ? "live ESPN standings" : "today's edition";
  let text = `${name} are ${edition.wins}-${edition.losses} on ${table}${place}.`;
  if (edition.streak?.trim()) text += ` The standings streak is ${edition.streak.trim()}.`;
  if (edition.last10?.trim()) text += ` The last 10 on that table are ${edition.last10.trim()}.`;
  return text;
}

export function arcSentence(name: string, games: DecidedGame[], seasonLabel: string | null): string {
  const label = seasonLabel ? `${seasonLabel} ` : "";
  if (games.length === 0) return `The ESPN ${label}schedule has no decided regular-season games for ${name}.`;
  const record = arcRecord(games);
  return `The ESPN ${label}schedule lists ${games.length} decided regular-season game${games.length === 1 ? "" : "s"}: ${record.wins}-${record.losses}. The NBA Cup championship is not included.`;
}

export function arcMismatchSentence(edition: EditionRecord | null, games: DecidedGame[]): string | null {
  if (!edition || games.length === 0) return null;
  const record = arcRecord(games);
  if (record.wins === edition.wins && record.losses === edition.losses) return null;
  const table = edition.source === "live" ? "live ESPN standings" : "today's edition table";
  return `That schedule record does not match ${table} (${edition.wins}-${edition.losses}). Both are shown as reported. This page does not change either number.`;
}

export function pictureSentence(name: string, row: SeedShare, iterations = PLAYOFF_PICTURE_RUNS): string {
  const runs = String(iterations).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `In ${runs} runs of the log5 picture, ${name} finished in the top six ${formatShare(row.playoff)} of the time, the play-in ${formatShare(row.playIn)}, and out ${formatShare(row.out)}. The usual seed was ${row.modalSeed}. Average wins in those runs: ${formatMeanWins(row.meanWins)}. No games are pinned. This is a seeding picture, not a betting line.`;
}

export function injurySentence(name: string, count: number, source: "live" | "morning-wire" = "morning-wire"): string {
  if (source === "live") {
    if (count <= 0) return `Live ESPN availability does not list anyone for the ${name}.`;
    return `Live ESPN availability lists ${count} player${count === 1 ? "" : "s"}.`;
  }
  if (count <= 0) return `Today's injury wire does not list anyone for the ${name}.`;
  return `Today's injury wire lists ${count} player${count === 1 ? "" : "s"}.`;
}

export function buildTeamDeskModel(input: {
  name: string;
  abbr: string;
  edition: EditionRecord | null;
  arcStatus: FeedStatus;
  arcGames: DecidedGame[];
  arcSeasonLabel: string | null;
  slateStatus: FeedStatus | "incomplete";
  boardStatus: FeedStatus;
  difficulty: ScheduleDifficulty | null;
  picture: SeedShare | null;
  /** Feeds are in, and the seeding run has not finished yet. */
  picturePending?: boolean;
  injuries: { player: string; status: string; injury: string }[];
  injurySource?: "live" | "morning-wire";
}): TeamDeskModel {
  const name = input.name.trim() || "This club";
  const paragraphs: string[] = [];
  paragraphs.push(editionRecordSentence(name, input.edition));

  let arc: ArcPoint[] | null = null;
  let arcSummary: string | null = null;
  if (input.arcStatus === "loading") {
    paragraphs.push("Checking the ESPN schedule for the season arc.");
  } else if (input.arcStatus === "error") {
    paragraphs.push("The ESPN schedule is unavailable, so the season arc is not shown.");
  } else {
    paragraphs.push(arcSentence(name, input.arcGames, input.arcSeasonLabel));
    const mismatch = arcMismatchSentence(input.edition, input.arcGames);
    if (mismatch) paragraphs.push(mismatch);
    const points = recordArc(input.arcGames);
    if (points.length >= 2) {
      arc = points;
      const last = points[points.length - 1]!;
      arcSummary = `Winning percentage after each decided game, ending ${last.wins}-${last.losses}.`;
    }
  }

  const feedsLoading = input.slateStatus === "loading" || input.boardStatus === "loading";
  const feedsBlocked =
    input.slateStatus === "error" || input.slateStatus === "incomplete" || input.boardStatus === "error";

  let difficulty = input.difficulty;
  if (feedsLoading) {
    paragraphs.push("Checking standings and the remaining slate.");
    difficulty = null;
  } else if (feedsBlocked) {
    paragraphs.push(
      "Remaining schedule difficulty needs the ESPN standings table and a complete remaining slate. One of those is unavailable, so this page is not averaging opponents.",
    );
    difficulty = null;
  } else if (!difficulty) {
    paragraphs.push("This club is not on the standings table, so remaining opponents are not averaged.");
  }

  let picture: TeamDeskModel["picture"] = null;
  if (input.picture && !feedsLoading && !feedsBlocked) {
    picture = {
      sentence: pictureSentence(name, input.picture),
      playoff: input.picture.playoff,
      playIn: input.picture.playIn,
      out: input.picture.out,
      href: `/tools/playoff-picture${encodePictureSearch(input.abbr, {})}`,
    };
  } else if (input.picturePending) {
    paragraphs.push("Running the seeding picture from the standings and the remaining slate.");
  } else if (feedsBlocked) {
    paragraphs.push(
      "The playoff picture needs the full ESPN standings table and the remaining schedule. One of those is unavailable, so this page is not estimating a seed.",
    );
  } else if (!feedsLoading) {
    paragraphs.push("The standings table is not a full 30-team board, so this page is not running the playoff picture.");
  }

  const rows: DeskInjuryRow[] = input.injuries
    .filter((row) => row.player.trim())
    .map((row) => ({
      player: row.player.trim(),
      status: row.status.trim(),
      injury: row.injury.trim(),
      href: `/player/${playerSlug(row.player)}`,
    }));

  return {
    paragraphs,
    arc,
    arcSummary,
    arcGames: input.arcStatus === "ready" ? recordArc(input.arcGames).map((point) => ({ label: point.label })) : [],
    difficulty,
    picture,
    injuries: { sentence: injurySentence(name, rows.length, input.injurySource), rows },
    source: input.edition?.source === "live" ? TEAM_DESK_LIVE_SOURCE : TEAM_DESK_SOURCE,
  };
}
