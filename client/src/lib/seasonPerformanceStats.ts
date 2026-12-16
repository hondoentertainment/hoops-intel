/**
 * Grade published straight-up reads against later finals.
 * A row counts only when both were saved. No line, no ATS sample.
 * Keep PRED_WIN_RE in sync with scripts/grade-desk-record.mjs.
 */

import { isoToDisplayDate } from "./dataTrust";

export const REGULAR_SEASON_START = "2026-10-20";

/** "BOS wins" or "BOS wins 112-108 — reason". Team abbrev only. */
export const PRED_WIN_RE = /^([A-Z]{2,4})\s+wins\b/i;

const SPREAD_RE = /^([A-Z]{2,4})\s+([+-]?\d+(?:\.\d+)?)$/i;
const EVEN_RE = /^(EVEN|PK|PICK|PICKEM|PICK'EM)$/i;

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export interface DeskGradeRow {
  gameId: string;
  date: string;
  homeTeam: string;
  awayTeam: string;
  homeScore: number;
  awayScore: number;
  read: string;
  spread: string | null;
  featured: boolean;
  season: "regular" | "preseason";
}

export interface SeasonPerformanceLedger {
  graded: DeskGradeRow[];
  /** Finals on/after opening night with no saved, parseable straight-up read. */
  excludedFinalIds: string[];
  /** Saved reads on/before the last graded date that never received a final. */
  ungradedPreviewIds: string[];
}

export interface OpenDeskRead {
  gameId: string;
  date: string;
  homeTeam: string;
  awayTeam: string;
  read: string;
  spread: string | null;
  featured: boolean;
}

export type AtsMark = "cover" | "miss" | "push" | "no-line";

export interface GradedRead {
  gameId: string;
  date: string;
  season: "regular" | "preseason";
  featured: boolean;
  picked: string;
  winner: string;
  suCorrect: boolean;
  ats: AtsMark;
}

export interface RecordSplit {
  correct: number;
  total: number;
  pct: string;
}

export interface MonthSplit extends RecordSplit {
  month: string;
  key: string;
}

export interface SeasonSummary {
  season: "regular" | "preseason";
  through: string;
  throughDisplay: string;
  straightUp: RecordSplit;
  ats: RecordSplit;
  atsPushes: number;
  atsNoLine: number;
  featured: RecordSplit;
  monthly: MonthSplit[];
  grades: GradedRead[];
}

export interface PerformancePageModel {
  mode: "live" | "untracked";
  lede: string;
  disclosure: string;
  excludedNote: string;
  preseasonNote: string;
  ungradedNote: string;
  summary: SeasonSummary | null;
  preseason: SeasonSummary | null;
}

export function parseStraightUpWinner(read: string | null | undefined): string | null {
  const match = String(read ?? "").trim().match(PRED_WIN_RE);
  return match ? match[1]!.toUpperCase() : null;
}

export function gameDateFromId(gameId: string | null | undefined): string | null {
  const match = String(gameId ?? "").match(/(\d{8})$/);
  if (!match) return null;
  const stamp = match[1]!;
  const iso = `${stamp.slice(0, 4)}-${stamp.slice(4, 6)}-${stamp.slice(6, 8)}`;
  return /^\d{4}-\d{2}-\d{2}$/.test(iso) && isoToDisplayDate(iso) ? iso : null;
}

export function seasonForDate(iso: string): "regular" | "preseason" {
  return iso >= REGULAR_SEASON_START ? "regular" : "preseason";
}

interface ParsedSpread {
  favorite: string | null;
  points: number;
}

/** Negative number attaches to the listed team. EVEN / PK is a pick'em. */
export function parseRecordedSpread(
  spread: string | null | undefined,
  homeTeam: string,
  awayTeam: string,
): ParsedSpread | null {
  const raw = String(spread ?? "").trim();
  if (!raw) return null;
  if (EVEN_RE.test(raw)) return { favorite: null, points: 0 };
  const match = raw.toUpperCase().match(SPREAD_RE);
  if (!match) return null;
  const listed = match[1]!;
  const n = Number(match[2]);
  if (!Number.isFinite(n)) return null;
  const home = homeTeam.toUpperCase();
  const away = awayTeam.toUpperCase();
  const sides = new Set([home, away]);
  if (!sides.has(listed)) return null;
  if (n === 0) return { favorite: null, points: 0 };
  if (n < 0) return { favorite: listed, points: Math.abs(n) };
  const other = listed === home ? away : home;
  return { favorite: other, points: n };
}

function recordSplit(correct: number, total: number): RecordSplit {
  return {
    correct,
    total,
    pct: total === 0 ? "0.0" : ((correct / total) * 100).toFixed(1),
  };
}

export function gradeDeskRow(row: DeskGradeRow): GradedRead | null {
  const statusScores = gradeFinal(
    row.homeTeam,
    row.awayTeam,
    row.homeScore,
    row.awayScore,
    row.read,
    row.spread,
  );
  if (!statusScores) return null;
  return {
    gameId: row.gameId,
    date: row.date,
    season: row.season,
    featured: row.featured === true,
    ...statusScores,
  };
}

function gradeFinal(
  homeTeam: string,
  awayTeam: string,
  homeScore: number,
  awayScore: number,
  read: string,
  spread: string | null,
): Pick<GradedRead, "picked" | "winner" | "suCorrect" | "ats"> | null {
  const home = homeTeam.toUpperCase();
  const away = awayTeam.toUpperCase();
  const hs = Number(homeScore);
  const as = Number(awayScore);
  if (!Number.isFinite(hs) || !Number.isFinite(as) || hs === as) return null;
  const picked = parseStraightUpWinner(read);
  if (!picked || (picked !== home && picked !== away)) return null;
  const winner = hs > as ? home : away;
  const line = parseRecordedSpread(spread, home, away);
  return {
    picked,
    winner,
    suCorrect: picked === winner,
    ats: line ? atsMark(picked, home, away, hs, as, line) : "no-line",
  };
}

function atsMark(
  picked: string,
  home: string,
  away: string,
  homeScore: number,
  awayScore: number,
  line: ParsedSpread,
): AtsMark {
  const pickedScore = picked === home ? homeScore : awayScore;
  const otherScore = picked === home ? awayScore : homeScore;
  const margin = pickedScore - otherScore;
  const threshold = line.favorite === null ? 0 : line.favorite === picked ? line.points : -line.points;
  const diff = margin - threshold;
  if (Math.abs(diff) < 1e-6) return "push";
  return diff > 0 ? "cover" : "miss";
}

export function summarizeGrades(grades: GradedRead[], season: "regular" | "preseason"): SeasonSummary {
  const rows = grades.filter((g) => g.season === season);
  const through = rows.reduce((max, g) => (g.date > max ? g.date : max), "");
  const suCorrect = rows.filter((g) => g.suCorrect).length;
  const atsRows = rows.filter((g) => g.ats === "cover" || g.ats === "miss");
  const featured = rows.filter((g) => g.featured);
  const byMonth = new Map<string, GradedRead[]>();
  for (const row of rows) {
    const key = row.date.slice(0, 7);
    const list = byMonth.get(key);
    if (list) list.push(row);
    else byMonth.set(key, [row]);
  }
  const monthly = [...byMonth.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, list]) => {
      const monthIndex = Number(key.slice(5, 7)) - 1;
      const correct = list.filter((g) => g.suCorrect).length;
      return {
        key,
        month: MONTHS[monthIndex] ?? key,
        ...recordSplit(correct, list.length),
      };
    });
  return {
    season,
    through,
    throughDisplay: (through && isoToDisplayDate(through)) || through,
    straightUp: recordSplit(suCorrect, rows.length),
    ats: recordSplit(atsRows.filter((g) => g.ats === "cover").length, atsRows.length),
    atsPushes: rows.filter((g) => g.ats === "push").length,
    atsNoLine: rows.filter((g) => g.ats === "no-line").length,
    featured: recordSplit(featured.filter((g) => g.suCorrect).length, featured.length),
    monthly,
    grades: rows,
  };
}

function splitLine(split: RecordSplit): string {
  return `${split.correct}-${split.total - split.correct}`;
}

export function gradeLedger(ledger: SeasonPerformanceLedger): GradedRead[] {
  const out: GradedRead[] = [];
  for (const row of ledger.graded) {
    const grade = gradeDeskRow(row);
    if (grade) out.push(grade);
  }
  return out;
}

export function performancePageModel(ledger: SeasonPerformanceLedger): PerformancePageModel {
  const grades = gradeLedger(ledger);
  const regular = summarizeGrades(grades, "regular");
  const preseason = summarizeGrades(grades, "preseason");
  const excluded = ledger.excludedFinalIds.length;
  const ungraded = ledger.ungradedPreviewIds.length;

  if (regular.straightUp.total === 0) {
    return {
      mode: "untracked",
      lede: "2026–27 editions are publishing, and no graded desk record is stored yet.",
      disclosure:
        "A game enters the record when a straight-up read was saved in that morning’s edition and a final score was saved later. Finals with no saved read stay out of the count. The 2025–26 archive sits below this note.",
      excludedNote: excluded === 0
        ? ""
        : `${excluded} ${excluded === 1 ? "final has" : "finals have"} no saved straight-up read and ${excluded === 1 ? "is" : "are"} left out.`,
      preseasonNote: preseason.straightUp.total === 0
        ? ""
        : `Preseason before October 20, 2026: ${splitLine(preseason.straightUp)} straight-up on ${preseason.straightUp.total} graded ${preseason.straightUp.total === 1 ? "read" : "reads"}.`,
      ungradedNote: ungraded === 0
        ? ""
        : `${ungraded} saved ${ungraded === 1 ? "read has" : "reads have"} no stored final and ${ungraded === 1 ? "stays" : "stay"} out of the count.`,
      summary: null,
      preseason: preseason.straightUp.total > 0 ? preseason : null,
    };
  }

  return {
    mode: "live",
    lede: `2026–27 season · through ${regular.throughDisplay}`,
    disclosure:
      "Straight-up record of reads saved in the morning edition, graded only after a final score was saved. Against the spread uses the line recorded on that same preview. Sample sizes are the games that qualified.",
    excludedNote: excluded === 0
      ? "Every stored 2026–27 final in this ledger had a saved straight-up read."
      : `${excluded} stored ${excluded === 1 ? "final has" : "finals have"} no saved straight-up read and ${excluded === 1 ? "is" : "are"} excluded.`,
    preseasonNote: preseason.straightUp.total === 0
      ? ""
      : `Preseason before October 20, 2026 is separate: ${splitLine(preseason.straightUp)} straight-up (${preseason.straightUp.pct}%) on ${preseason.straightUp.total} graded reads.`,
    ungradedNote: ungraded === 0
      ? ""
      : `${ungraded} saved ${ungraded === 1 ? "read has" : "reads have"} no stored final and ${ungraded === 1 ? "stays" : "stay"} out of the count.`,
    summary: {
      ...regular,
      ats: regular.ats,
    },
    preseason: preseason.straightUp.total > 0 ? preseason : null,
  };
}

export function formatSplit(split: RecordSplit): string {
  return splitLine(split);
}

export function atsSubtext(summary: SeasonSummary): string {
  const base = `${summary.ats.total} with a recorded line · ${summary.ats.pct}%`;
  const extra = [
    summary.atsPushes > 0 ? `${summary.atsPushes} ${summary.atsPushes === 1 ? "push" : "pushes"} left out` : "",
    summary.atsNoLine > 0 ? `${summary.atsNoLine} with no recorded line` : "",
  ].filter(Boolean);
  return extra.length > 0 ? `${base} · ${extra.join(" · ")}` : base;
}
