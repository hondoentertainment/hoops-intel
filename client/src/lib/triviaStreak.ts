/** Daily Hoops IQ streak. Lives in localStorage — there is no trivia table. */

const STREAK_KEY = "hoops-iq-streak";
const RESULT_KEY = "hoops-iq-result";
const HISTORY_CAP = 120;

export interface TriviaHistoryEntry {
  date: string;
  correct: boolean;
}

export interface TriviaStreak {
  lastDate: string;
  streak: number;
  longest: number;
  totalCorrect: number;
  totalAnswered: number;
  history: TriviaHistoryEntry[];
}

export interface TriviaDayResult {
  date: string;
  selectedIndex: number;
  correct: boolean;
}

export type TriviaWeekState = "correct" | "wrong" | "open" | "blank";

export interface TriviaWeekCell {
  date: string;
  weekday: string;
  state: TriviaWeekState;
}

export function emptyTriviaStreak(): TriviaStreak {
  return { lastDate: "", streak: 0, longest: 0, totalCorrect: 0, totalAnswered: 0, history: [] };
}

export function isIsoDate(value: string): boolean {
  return parseIsoDate(value) !== null;
}

function parseIsoDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return date;
}

function whole(value: unknown): number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value < 100000 ? value : 0;
}

function normalizeHistory(value: unknown): TriviaHistoryEntry[] {
  if (!Array.isArray(value)) return [];
  const entries: TriviaHistoryEntry[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const row = item as Partial<TriviaHistoryEntry>;
    if (typeof row.date !== "string" || !isIsoDate(row.date) || typeof row.correct !== "boolean") continue;
    entries.push({ date: row.date, correct: row.correct });
  }
  return entries.slice(-HISTORY_CAP);
}

export function normalizeTriviaStreak(value: unknown): TriviaStreak {
  if (!value || typeof value !== "object") return emptyTriviaStreak();
  const row = value as Partial<TriviaStreak>;
  const streak = whole(row.streak);
  const lastDate = typeof row.lastDate === "string" && (row.lastDate === "" || isIsoDate(row.lastDate)) ? row.lastDate : "";
  return {
    lastDate,
    streak,
    longest: Math.max(whole(row.longest), streak),
    totalCorrect: whole(row.totalCorrect),
    totalAnswered: whole(row.totalAnswered),
    history: normalizeHistory(row.history),
  };
}

/** Calendar days from earlier to later. Null when either date is invalid. */
export function calendarDaysBetween(earlier: string, later: string): number | null {
  const start = parseIsoDate(earlier);
  const end = parseIsoDate(later);
  if (!start || !end) return null;
  return Math.round((end.getTime() - start.getTime()) / 86400000);
}

export function addCalendarDays(iso: string, delta: number): string | null {
  const date = parseIsoDate(iso);
  if (!date) return null;
  date.setDate(date.getDate() + delta);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function formatTriviaDate(iso: string): string {
  const date = parseIsoDate(iso);
  if (!date) return iso;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function weekdayLabel(iso: string): string {
  const date = parseIsoDate(iso);
  if (!date) return "";
  return date.toLocaleDateString("en-US", { weekday: "short" });
}

/**
 * Apply one day's answer. Same date is a no-op. A date older than lastDate
 * is ignored so a late write cannot rewrite the streak.
 */
export function applyTriviaAnswer(prev: TriviaStreak, date: string, correct: boolean): TriviaStreak {
  if (!isIsoDate(date)) return prev;
  if (prev.lastDate === date || prev.history.some((entry) => entry.date === date)) return prev;
  if (prev.lastDate) {
    const diff = calendarDaysBetween(prev.lastDate, date);
    if (diff === null || diff <= 0) return prev;
  }

  let streak = correct ? 1 : 0;
  if (prev.lastDate) {
    const diff = calendarDaysBetween(prev.lastDate, date)!;
    if (diff === 1) streak = correct ? prev.streak + 1 : 0;
    else streak = correct ? 1 : 0;
  }

  return {
    lastDate: date,
    streak,
    longest: Math.max(prev.longest, streak),
    totalCorrect: prev.totalCorrect + (correct ? 1 : 0),
    totalAnswered: prev.totalAnswered + 1,
    history: [...prev.history, { date, correct }].slice(-HISTORY_CAP),
  };
}

/** Attach today's saved result to history without changing totals. */
export function repairTriviaHistory(streak: TriviaStreak, result: TriviaDayResult | null): TriviaStreak {
  if (!result || !isIsoDate(result.date)) return streak;
  if (streak.lastDate !== result.date) return streak;
  if (streak.history.some((entry) => entry.date === result.date)) return streak;
  return {
    ...streak,
    history: [...streak.history, { date: result.date, correct: result.correct }].slice(-HISTORY_CAP),
  };
}

export function triviaAccuracy(totalCorrect: number, totalAnswered: number): number | null {
  if (totalAnswered <= 0) return null;
  return Math.round((totalCorrect / totalAnswered) * 100);
}

export function triviaWeek(today: string, history: TriviaHistoryEntry[]): TriviaWeekCell[] {
  if (!isIsoDate(today)) return [];
  const cells: TriviaWeekCell[] = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = addCalendarDays(today, -offset);
    if (!date) continue;
    const hit = history.find((entry) => entry.date === date);
    let state: TriviaWeekState = "blank";
    if (hit) state = hit.correct ? "correct" : "wrong";
    else if (date === today) state = "open";
    cells.push({ date, weekday: weekdayLabel(date), state: state });
  }
  return cells;
}

export function triviaShareText(dateLabel: string, correct: boolean, streak: number): string {
  const result = correct ? "Correct" : "Wrong";
  const streakPart = streak > 0 ? ` · ${streak}-day streak` : "";
  return `Hoops IQ · ${dateLabel} · ${result}${streakPart} · hoopsintel.net/trivia`;
}

export function loadTriviaStreak(): TriviaStreak {
  if (typeof localStorage === "undefined") return emptyTriviaStreak();
  try {
    const raw = localStorage.getItem(STREAK_KEY);
    if (!raw) return emptyTriviaStreak();
    return normalizeTriviaStreak(JSON.parse(raw));
  } catch {
    return emptyTriviaStreak();
  }
}

export function saveTriviaStreak(streak: TriviaStreak): void {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(STREAK_KEY, JSON.stringify(streak));
  } catch {
    // Quota or private mode — the in-memory desk still updates.
  }
}

export function loadTriviaResult(questionId: string): TriviaDayResult | null {
  if (typeof localStorage === "undefined") return null;
  try {
    const raw = localStorage.getItem(RESULT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<TriviaDayResult>;
    if (parsed.date !== questionId) return null;
    if (typeof parsed.selectedIndex !== "number" || typeof parsed.correct !== "boolean") return null;
    return { date: parsed.date, selectedIndex: parsed.selectedIndex, correct: parsed.correct };
  } catch {
    return null;
  }
}

export function saveTriviaResult(result: TriviaDayResult): void {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(RESULT_KEY, JSON.stringify(result));
  } catch {
    // ignore
  }
}

export function triviaAceProgress(streak = loadTriviaStreak().streak): number {
  return Math.min(100, Math.round((streak / 5) * 100));
}

export function triviaMasterProgress(totalCorrect = loadTriviaStreak().totalCorrect): number {
  return Math.min(100, Math.round((totalCorrect / 50) * 100));
}
