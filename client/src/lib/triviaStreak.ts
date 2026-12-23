/** Daily Hoops IQ streak. Local cache in localStorage; signed-in sync lives in triviaSync. */

const STREAK_KEY = "hoops-iq-streak";
const RESULT_KEY = "hoops-iq-result";
const OWNER_KEY = "hoops-iq-streak-owner";
const HISTORY_CAP = 120;

export interface TriviaHistoryEntry {
  date: string;
  correct: boolean;
  selectedIndex?: number;
}

/** Account row shape after the client maps question_date → date. */
export interface TriviaRemoteAnswer {
  date: string;
  selectedIndex: number | null;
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

function normalizeHistory(value: unknown, cap = HISTORY_CAP): TriviaHistoryEntry[] {
  if (!Array.isArray(value)) return [];
  const entries: TriviaHistoryEntry[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const row = item as Partial<TriviaHistoryEntry>;
    if (typeof row.date !== "string" || !isIsoDate(row.date) || typeof row.correct !== "boolean") continue;
    const selectedIndex = wholeIndex(row.selectedIndex);
    entries.push(selectedIndex === null ? { date: row.date, correct: row.correct } : { date: row.date, correct: row.correct, selectedIndex });
  }
  const ordered = dedupeHistory(entries);
  return cap > 0 ? ordered.slice(-cap) : ordered;
}

function capStoredHistory(history: TriviaHistoryEntry[]): TriviaHistoryEntry[] {
  return history.slice(-HISTORY_CAP);
}

function wholeIndex(value: unknown): number | null {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 3 ? value : null;
}

function dedupeHistory(entries: TriviaHistoryEntry[]): TriviaHistoryEntry[] {
  const byDate = new Map<string, TriviaHistoryEntry>();
  for (const entry of entries) byDate.set(entry.date, entry);
  return [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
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
export function applyTriviaAnswer(
  prev: TriviaStreak,
  date: string,
  correct: boolean,
  selectedIndex?: number,
): TriviaStreak {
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

  const index = wholeIndex(selectedIndex);
  const entry: TriviaHistoryEntry = index === null ? { date, correct } : { date, correct, selectedIndex: index };

  return {
    lastDate: date,
    streak,
    longest: Math.max(prev.longest, streak),
    totalCorrect: prev.totalCorrect + (correct ? 1 : 0),
    totalAnswered: prev.totalAnswered + 1,
    history: [...prev.history, entry].slice(-HISTORY_CAP),
  };
}

function historyExplainsTotals(streak: TriviaStreak): boolean {
  return streak.history.length > 0 && streak.history.length >= streak.totalAnswered;
}

function preservePeaks(base: TriviaStreak, ...others: TriviaStreak[]): TriviaStreak {
  let longest = base.longest;
  let totalCorrect = base.totalCorrect;
  let totalAnswered = base.totalAnswered;
  for (const other of others) {
    longest = Math.max(longest, other.longest, other.streak);
    totalCorrect = Math.max(totalCorrect, other.totalCorrect);
    totalAnswered = Math.max(totalAnswered, other.totalAnswered);
  }
  return { ...base, longest, totalCorrect, totalAnswered };
}

/** Replay dated answers in calendar order. Duplicate dates keep the last write. */
export function rebuildTriviaStreakFromHistory(history: TriviaHistoryEntry[]): TriviaStreak {
  const ordered = dedupeHistory(normalizeHistory(history, 0));
  let next = emptyTriviaStreak();
  for (const entry of ordered) {
    next = applyTriviaAnswer(next, entry.date, entry.correct, entry.selectedIndex);
  }
  return { ...next, history: capStoredHistory(ordered) };
}

function remoteToHistory(remote: TriviaRemoteAnswer[]): TriviaHistoryEntry[] {
  const entries: TriviaHistoryEntry[] = [];
  for (const row of remote) {
    if (!isIsoDate(row.date) || typeof row.correct !== "boolean") continue;
    const selectedIndex = wholeIndex(row.selectedIndex);
    entries.push(
      selectedIndex === null
        ? { date: row.date, correct: row.correct }
        : { date: row.date, correct: row.correct, selectedIndex },
    );
  }
  return entries;
}

function mergeHistoryEntries(local: TriviaHistoryEntry[], remote: TriviaRemoteAnswer[]): TriviaHistoryEntry[] {
  const byDate = new Map<string, TriviaHistoryEntry>();
  for (const entry of normalizeHistory(local)) byDate.set(entry.date, entry);
  for (const entry of remoteToHistory(remote)) {
    const existing = byDate.get(entry.date);
    if (!existing) {
      byDate.set(entry.date, entry);
      continue;
    }
    // Account row wins on a date both sides already locked.
    const selectedIndex = entry.selectedIndex ?? existing.selectedIndex;
    byDate.set(
      entry.date,
      selectedIndex === undefined
        ? { date: entry.date, correct: entry.correct }
        : { date: entry.date, correct: entry.correct, selectedIndex },
    );
  }
  return [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
}

function applyLaterDays(prefix: TriviaStreak, history: TriviaHistoryEntry[]): TriviaStreak {
  let next = { ...prefix, history: prefix.history };
  for (const entry of history) {
    if (prefix.lastDate && entry.date <= prefix.lastDate) continue;
    next = applyTriviaAnswer(next, entry.date, entry.correct, entry.selectedIndex);
  }
  return { ...next, history };
}

/**
 * Union local browser history with account history, then rebuild the streak.
 * Legacy local streaks with empty history keep their count unless a later
 * merged day actually breaks or extends them.
 */
export function mergeTriviaHistories(local: TriviaStreak, remote: TriviaRemoteAnswer[]): TriviaStreak {
  const localNorm = normalizeTriviaStreak(local);
  const mergedHistory = mergeHistoryEntries(localNorm.history, remote);
  const rebuilt = rebuildTriviaStreakFromHistory(mergedHistory);
  const remoteOnly = rebuildTriviaStreakFromHistory(remoteToHistory(remote));

  const storedHistory = capStoredHistory(mergedHistory);

  if (mergedHistory.length === 0) {
    return preservePeaks(localNorm, remoteOnly);
  }

  if (historyExplainsTotals(localNorm) || localNorm.totalAnswered === 0) {
    return preservePeaks({ ...rebuilt, history: storedHistory }, localNorm, remoteOnly);
  }

  if (!localNorm.lastDate) {
    return preservePeaks({ ...rebuilt, history: storedHistory }, localNorm, remoteOnly);
  }

  const extended = applyLaterDays(localNorm, mergedHistory);
  const lastMerged = mergedHistory[mergedHistory.length - 1]?.date ?? "";
  if (lastMerged && localNorm.lastDate > lastMerged) {
    return preservePeaks({ ...localNorm, history: storedHistory }, rebuilt, remoteOnly);
  }

  return preservePeaks(
    {
      ...extended,
      history: storedHistory,
      lastDate: lastMerged && lastMerged > localNorm.lastDate ? extended.lastDate : localNorm.lastDate,
      streak: lastMerged && localNorm.lastDate > lastMerged ? localNorm.streak : extended.streak,
    },
    rebuilt,
    remoteOnly,
    localNorm,
  );
}

export function triviaStatusCopy(status: "guest" | "synced" | "signed-in-local"): {
  body: string;
  showAccountLink: boolean;
} {
  if (status === "synced") {
    return {
      body: "A correct answer on the next calendar day extends the streak. A wrong answer or a skipped day resets it. This streak is synced to your Hoops Intel account.",
      showAccountLink: false,
    };
  }
  if (status === "signed-in-local") {
    return {
      body: "A correct answer on the next calendar day extends the streak. A wrong answer or a skipped day resets it. This streak saves on this device.",
      showAccountLink: false,
    };
  }
  return {
    body: "A correct answer on the next calendar day extends the streak. A wrong answer or a skipped day resets it. This streak saves on this device. Sign in to sync it across devices.",
    showAccountLink: true,
  };
}

/** Attach today's saved result to history without changing totals. */
export function repairTriviaHistory(streak: TriviaStreak, result: TriviaDayResult | null): TriviaStreak {
  if (!result || !isIsoDate(result.date)) return streak;
  if (streak.lastDate !== result.date) return streak;
  if (streak.history.some((entry) => entry.date === result.date)) return streak;
  return {
    ...streak,
    history: [...streak.history, { date: result.date, correct: result.correct, selectedIndex: result.selectedIndex }].slice(-HISTORY_CAP),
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
    if (wholeIndex(parsed.selectedIndex) === null || typeof parsed.correct !== "boolean") return null;
    return { date: parsed.date, selectedIndex: parsed.selectedIndex as number, correct: parsed.correct };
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

export function loadTriviaCacheOwner(): string {
  if (typeof localStorage === "undefined") return "";
  try {
    return localStorage.getItem(OWNER_KEY) ?? "";
  } catch {
    return "";
  }
}

export function saveTriviaCacheOwner(owner: string): void {
  if (typeof localStorage === "undefined") return;
  try {
    if (owner) localStorage.setItem(OWNER_KEY, owner);
    else localStorage.removeItem(OWNER_KEY);
  } catch {
    // ignore
  }
}

export function clearTriviaDayResult(): void {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.removeItem(RESULT_KEY);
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
