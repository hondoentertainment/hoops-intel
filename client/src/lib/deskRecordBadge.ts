/**
 * Straight-up desk record for the badge next to a published call.
 * Counts come only from graded regular-season reads. A missing split is omitted.
 */

import {
  gradeLedger,
  parseStraightUpWinner,
  type GradedRead,
  type SeasonPerformanceLedger,
} from "./seasonPerformanceStats";

export const DESK_RECORD_HREF = "/performance";

const TEAM_RE = /^[A-Z]{2,4}$/;

export interface RecordLine {
  correct: number;
  incorrect: number;
  total: number;
  line: string;
}

export interface DeskRecordIndex {
  season: RecordLine | null;
  featured: RecordLine | null;
  calling: ReadonlyMap<string, RecordLine>;
}

export interface DeskCallContext {
  picked: string | null;
  featured: boolean;
}

export interface DeskRecordBadgeModel {
  href: typeof DESK_RECORD_HREF;
  text: string;
  season: RecordLine;
  featured: RecordLine | null;
  calling: { team: string; record: RecordLine } | null;
}

export function recordLine(correct: number, total: number): RecordLine | null {
  if (!Number.isInteger(correct) || !Number.isInteger(total)) return null;
  if (total <= 0 || correct < 0 || correct > total) return null;
  return {
    correct,
    incorrect: total - correct,
    total,
    line: `${correct}-${total - correct}`,
  };
}

function countLine(rows: readonly GradedRead[]): RecordLine | null {
  return recordLine(rows.filter((row) => row.suCorrect).length, rows.length);
}

/** Regular season only. Preseason grades stay off the "this season" line. */
export function indexDeskRecord(grades: readonly GradedRead[]): DeskRecordIndex {
  const regular = grades.filter((row) => row.season === "regular");
  const calling = new Map<string, RecordLine>();
  const byTeam = new Map<string, GradedRead[]>();
  for (const row of regular) {
    const team = row.picked.toUpperCase();
    if (!TEAM_RE.test(team)) continue;
    const list = byTeam.get(team);
    if (list) list.push(row);
    else byTeam.set(team, [row]);
  }
  for (const [team, rows] of byTeam) {
    const line = countLine(rows);
    if (line) calling.set(team, line);
  }
  return {
    season: countLine(regular),
    featured: countLine(regular.filter((row) => row.featured)),
    calling,
  };
}

export function indexDeskLedger(ledger: SeasonPerformanceLedger): DeskRecordIndex {
  return indexDeskRecord(gradeLedger(ledger));
}

/**
 * Season line always. Featured and calling clauses only when this call
 * has that split in the graded index.
 */
export function deskRecordBadgeModel(
  index: DeskRecordIndex,
  call?: DeskCallContext | null,
): DeskRecordBadgeModel | null {
  if (!index.season) return null;
  const featured = call?.featured && index.featured ? index.featured : null;
  const team = call?.picked?.toUpperCase() ?? "";
  const callingRecord = TEAM_RE.test(team) ? index.calling.get(team) ?? null : null;
  const parts = [`Desk is ${index.season.line} straight up this season`];
  if (featured) parts.push(`Featured picks ${featured.line}`);
  if (callingRecord) parts.push(`Calling ${team} ${callingRecord.line}`);
  return {
    href: DESK_RECORD_HREF,
    text: parts.join(" · "),
    season: index.season,
    featured,
    calling: callingRecord ? { team, record: callingRecord } : null,
  };
}

/** Winner abbreviation when the read names a side in this game. */
export function straightUpSide(
  prediction: string | null | undefined,
  homeTeam?: string | null,
  awayTeam?: string | null,
): string | null {
  const picked = parseStraightUpWinner(prediction);
  if (!picked || !TEAM_RE.test(picked)) return null;
  const sides = [homeTeam, awayTeam]
    .map((team) => String(team ?? "").trim().toUpperCase())
    .filter((team) => TEAM_RE.test(team));
  if (sides.length === 0) return null;
  return sides.includes(picked) ? picked : null;
}
