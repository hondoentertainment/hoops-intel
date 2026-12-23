import { hasLocalAuthToken } from "./guestAuth";
import {
  fetchMyTriviaAnswers,
  getUser,
  isSupabaseConfigured,
  upsertMyTriviaAnswers,
  type TriviaAnswerRow,
} from "./supabaseClient";
import {
  applyTriviaAnswer,
  clearTriviaDayResult,
  emptyTriviaStreak,
  loadTriviaCacheOwner,
  loadTriviaResult,
  loadTriviaStreak,
  mergeTriviaHistories,
  repairTriviaHistory,
  saveTriviaCacheOwner,
  saveTriviaResult,
  saveTriviaStreak,
  type TriviaDayResult,
  type TriviaRemoteAnswer,
  type TriviaStreak,
} from "./triviaStreak";

export type TriviaSyncStatus = "guest" | "synced" | "signed-in-local";

export interface TriviaSyncState {
  streak: TriviaStreak;
  todayResult: TriviaDayResult | null;
  status: TriviaSyncStatus;
}

function rowsToRemote(rows: TriviaAnswerRow[]): TriviaRemoteAnswer[] {
  return rows.map((row) => ({
    date: row.question_date,
    selectedIndex: row.selected_index,
    correct: row.is_correct,
  }));
}

function localAnswersForUpload(streak: TriviaStreak, today: TriviaDayResult | null): TriviaRemoteAnswer[] {
  const byDate = new Map<string, TriviaRemoteAnswer>();
  for (const entry of streak.history) {
    byDate.set(entry.date, {
      date: entry.date,
      selectedIndex: typeof entry.selectedIndex === "number" ? entry.selectedIndex : null,
      correct: entry.correct,
    });
  }
  if (today) {
    byDate.set(today.date, {
      date: today.date,
      selectedIndex: today.selectedIndex,
      correct: today.correct,
    });
  }
  return [...byDate.values()];
}

function todayFromRemote(questionId: string, remote: TriviaRemoteAnswer[]): TriviaDayResult | null {
  const hit = remote.find((row) => row.date === questionId);
  if (!hit || hit.selectedIndex === null) return null;
  if (hit.selectedIndex < 0 || hit.selectedIndex > 3) return null;
  return { date: questionId, selectedIndex: hit.selectedIndex, correct: hit.correct };
}

function persistLocal(streak: TriviaStreak, today: TriviaDayResult | null, owner?: string): void {
  saveTriviaStreak(streak);
  if (today) saveTriviaResult(today);
  else clearTriviaDayResult();
  if (owner !== undefined) saveTriviaCacheOwner(owner);
}

function cacheBelongsToOtherAccount(userId: string): boolean {
  const owner = loadTriviaCacheOwner();
  return Boolean(owner) && owner !== userId;
}

/**
 * Load local trivia state, then merge account history when the signed-in
 * table is reachable. Signed-out, unconfigured, and missing-table cases
 * keep localStorage and never throw.
 */
export async function hydrateTriviaState(questionId: string): Promise<TriviaSyncState> {
  const localResult = loadTriviaResult(questionId);
  const localStreak = repairTriviaHistory(loadTriviaStreak(), localResult);

  if (!hasLocalAuthToken()) {
    persistLocal(localStreak, localResult);
    return { streak: localStreak, todayResult: localResult, status: "guest" };
  }

  if (!isSupabaseConfigured) {
    persistLocal(localStreak, localResult);
    return { streak: localStreak, todayResult: localResult, status: "signed-in-local" };
  }

  const remote = await fetchMyTriviaAnswers();
  if (!remote.ok) {
    const user = await getUser();
    if (user && cacheBelongsToOtherAccount(user.id)) {
      return { streak: emptyTriviaStreak(), todayResult: null, status: "signed-in-local" };
    }
    persistLocal(localStreak, localResult);
    return {
      streak: localStreak,
      todayResult: localResult,
      status: remote.reason === "signed-out" ? "guest" : "signed-in-local",
    };
  }

  const user = await getUser();
  if (!user) {
    persistLocal(localStreak, localResult);
    return { streak: localStreak, todayResult: localResult, status: "guest" };
  }

  const importLocal = !cacheBelongsToOtherAccount(user.id);
  const sourceStreak = importLocal ? localStreak : emptyTriviaStreak();
  const sourceResult = importLocal ? localResult : null;

  const remoteAnswers = rowsToRemote(remote.rows);
  const merged = mergeTriviaHistories(sourceStreak, remoteAnswers);
  const todayResult = todayFromRemote(questionId, remoteAnswers) ?? sourceResult;
  const repaired = repairTriviaHistory(merged, todayResult);
  persistLocal(repaired, todayResult, user.id);

  const remoteDates = new Set(remoteAnswers.map((row) => row.date));
  const missing = localAnswersForUpload(repaired, todayResult).filter((row) => !remoteDates.has(row.date));
  if (missing.length > 0) {
    const uploaded = await upsertMyTriviaAnswers(
      missing.map((row) => ({
        user_id: user.id,
        question_date: row.date,
        selected_index: row.selectedIndex,
        is_correct: row.correct,
      })),
    );
    if (!uploaded) {
      return { streak: repaired, todayResult, status: "signed-in-local" };
    }
  }

  return { streak: repaired, todayResult, status: "synced" };
}

/** Save locally first, then upsert to the account when sync is available. */
export async function persistTriviaAnswer(
  questionId: string,
  selectedIndex: number,
  correct: boolean,
): Promise<TriviaSyncState> {
  const updated = applyTriviaAnswer(loadTriviaStreak(), questionId, correct, selectedIndex);
  const todayResult: TriviaDayResult = { date: questionId, selectedIndex, correct };
  persistLocal(updated, todayResult);

  if (!hasLocalAuthToken()) {
    return { streak: updated, todayResult, status: "guest" };
  }
  if (!isSupabaseConfigured) {
    return { streak: updated, todayResult, status: "signed-in-local" };
  }

  const user = await getUser();
  if (!user) {
    return { streak: updated, todayResult, status: "guest" };
  }

  saveTriviaCacheOwner(user.id);
  const wrote = await upsertMyTriviaAnswers([
    {
      user_id: user.id,
      question_date: questionId,
      selected_index: selectedIndex,
      is_correct: correct,
    },
  ]);

  return { streak: updated, todayResult, status: wrote ? "synced" : "signed-in-local" };
}
