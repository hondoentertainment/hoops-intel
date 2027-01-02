// Supabase Client — Auth + Database integration
// Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env

// Lightweight Supabase-compatible client (no SDK dependency)
// This avoids adding a large dependency — uses fetch directly against the Supabase REST API

import { notifyAuthChange } from "./guestAuth";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL ?? "";
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY ?? "";

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

// ═══════════════════════════════════════════════════════════
// AUTH
// ═══════════════════════════════════════════════════════════

export interface User {
  id: string;
  email: string;
  created_at: string;
  user_metadata?: { display_name?: string; avatar_url?: string };
}

export interface AuthSession {
  access_token: string;
  refresh_token: string;
  user: User;
}

const TOKEN_KEY = "hoops-intel-auth-token";
const REFRESH_KEY = "hoops-intel-refresh-token";

function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

function storeSession(session: AuthSession): void {
  localStorage.setItem(TOKEN_KEY, session.access_token);
  localStorage.setItem(REFRESH_KEY, session.refresh_token);
  notifyAuthChange();
}

function clearSession(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_KEY);
  notifyAuthChange();
}

async function authFetch(endpoint: string, body: any): Promise<any> {
  const res = await fetch(`${SUPABASE_URL}/auth/v1${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: SUPABASE_ANON_KEY,
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err.message ?? err.msg ?? "Auth error");
  }
  return res.json();
}

export async function signUp(email: string, password: string, displayName?: string): Promise<AuthSession> {
  const data = await authFetch("/signup", {
    email,
    password,
    data: { display_name: displayName ?? email.split("@")[0] },
  });
  if (data.access_token) storeSession(data);
  return data;
}

export async function signIn(email: string, password: string): Promise<AuthSession> {
  const data = await authFetch("/token?grant_type=password", { email, password });
  storeSession(data);
  return data;
}

export async function signInWithOAuth(provider: "google" | "github"): Promise<void> {
  window.location.href = `${SUPABASE_URL}/auth/v1/authorize?provider=${provider}&redirect_to=${window.location.origin}`;
}

export async function signOut(): Promise<void> {
  const token = getStoredToken();
  if (token) {
    await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, apikey: SUPABASE_ANON_KEY },
    }).catch(() => {});
  }
  clearSession();
}

export async function getUser(): Promise<User | null> {
  const token = getStoredToken();
  if (!token) return null;
  try {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: { Authorization: `Bearer ${token}`, apikey: SUPABASE_ANON_KEY },
    });
    if (!res.ok) {
      // A newer sign-in may have replaced this token while the lookup was in flight.
      if (getStoredToken() === token) clearSession();
      return null;
    }
    return res.json();
  } catch { return null; }
}

// ═══════════════════════════════════════════════════════════
// DATABASE (PostgREST)
// ═══════════════════════════════════════════════════════════

async function dbFetch(table: string, options: {
  method?: string;
  query?: string;
  body?: any;
  token?: string | null;
} = {}): Promise<any> {
  const { method = "GET", query = "", body, token } = options;
  const headers: Record<string, string> = {
    apikey: SUPABASE_ANON_KEY,
    "Content-Type": "application/json",
    Prefer: method === "POST" ? "return=representation" : "count=exact",
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}${query ? `?${query}` : ""}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`DB error: ${res.statusText}`);
  return res.json();
}

// User favorites
export async function getFavorites(): Promise<{ teams: string[]; players: string[] }> {
  const token = getStoredToken();
  if (!token) return { teams: [], players: [] };
  try {
    const data = await dbFetch("user_favorites", { query: "select=*", token });
    return {
      teams: data.filter((f: any) => f.type === "team").map((f: any) => f.value),
      players: data.filter((f: any) => f.type === "player").map((f: any) => f.value),
    };
  } catch { return { teams: [], players: [] }; }
}

export async function toggleFavorite(type: "team" | "player", value: string): Promise<void> {
  const token = getStoredToken();
  if (!token) return;
  const existing = await dbFetch("user_favorites", {
    query: `type=eq.${type}&value=eq.${encodeURIComponent(value)}`,
    token,
  });
  if (existing.length > 0) {
    await dbFetch(`user_favorites?id=eq.${existing[0].id}`, { method: "DELETE", token });
  } else {
    await dbFetch("user_favorites", { method: "POST", body: { type, value }, token });
  }
}

// Reactions (synced)
export async function syncReaction(itemId: string, reaction: string): Promise<void> {
  const token = getStoredToken();
  if (!token) return;
  await dbFetch("reactions", { method: "POST", body: { item_id: itemId, reaction }, token });
}

export async function getReactionCounts(itemId: string): Promise<Record<string, number>> {
  try {
    const data = await dbFetch("reaction_counts", { query: `item_id=eq.${encodeURIComponent(itemId)}` });
    const counts: Record<string, number> = {};
    for (const row of data) counts[row.reaction] = row.count;
    return counts;
  } catch { return {}; }
}

// Email digest preferences
export async function updateDigestPrefs(prefs: { enabled: boolean; favoriteOnly: boolean }): Promise<void> {
  const token = getStoredToken();
  if (!token) return;
  await dbFetch("digest_preferences", { method: "POST", body: prefs, token });
}

// Web Push (see /account — topic prefs + device row in push_subscriptions)
export interface PushSubscriptionRow {
  endpoint: string;
  notify_topics: string[] | null;
  team_abbr: string | null;
  team_abbrs?: string[] | null;
  rival_abbr_a?: string | null;
  rival_abbr_b?: string | null;
  rival_pairs?: [string, string][] | null;
}

export async function getMyPushSubscriptions(): Promise<PushSubscriptionRow[]> {
  const token = getStoredToken();
  if (!token) return [];
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/push_subscriptions?select=endpoint,notify_topics,team_abbr,team_abbrs,rival_abbr_a,rival_abbr_b,rival_pairs`,
    { headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${token}` } },
  );
  if (!res.ok) return [];
  return (await res.json()) as PushSubscriptionRow[];
}

export async function upsertMyPushSubscription(row: {
  user_id: string;
  endpoint: string;
  p256dh: string;
  auth_key: string;
  team_abbr?: string | null;
  team_abbrs?: string[] | null;
  notify_topics?: string[] | null;
  rival_abbr_a?: string | null;
  rival_abbr_b?: string | null;
  rival_pairs?: [string, string][] | null;
}): Promise<void> {
  const token = getStoredToken();
  if (!token) throw new Error("Not signed in");
  const res = await fetch(`${SUPABASE_URL}/rest/v1/push_subscriptions?on_conflict=endpoint`, {
    method: "POST",
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates",
    },
    body: JSON.stringify(row),
  });
  if (!res.ok) {
    const t = await res.text().catch(() => res.statusText);
    throw new Error(t || `Push registration failed (${res.status})`);
  }
}

export async function patchMyPushSubscriptionTopics(endpoint: string, notify_topics: string[]): Promise<void> {
  return patchMyPushSubscriptionFields(endpoint, { notify_topics });
}

export async function patchMyPushSubscriptionFields(
  endpoint: string,
  fields: {
    notify_topics?: string[];
    team_abbr?: string | null;
    team_abbrs?: string[] | null;
    rival_abbr_a?: string | null;
    rival_abbr_b?: string | null;
    rival_pairs?: [string, string][] | null;
  },
): Promise<void> {
  const token = getStoredToken();
  if (!token) throw new Error("Not signed in");
  const body: Record<string, unknown> = {};
  if (fields.notify_topics !== undefined) body.notify_topics = fields.notify_topics;
  if (fields.team_abbr !== undefined) body.team_abbr = fields.team_abbr;
  if (fields.team_abbrs !== undefined) body.team_abbrs = fields.team_abbrs;
  if (fields.rival_abbr_a !== undefined) body.rival_abbr_a = fields.rival_abbr_a;
  if (fields.rival_abbr_b !== undefined) body.rival_abbr_b = fields.rival_abbr_b;
  if (fields.rival_pairs !== undefined) body.rival_pairs = fields.rival_pairs;
  if (Object.keys(body).length === 0) return;
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/push_subscriptions?endpoint=eq.${encodeURIComponent(endpoint)}`,
    {
      method: "PATCH",
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify(body),
    },
  );
  if (!res.ok) {
    const t = await res.text().catch(() => res.statusText);
    throw new Error(t || `Push prefs update failed (${res.status})`);
  }
}

export async function deleteMyPushSubscription(endpoint: string): Promise<void> {
  const token = getStoredToken();
  if (!token) throw new Error("Not signed in");
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/push_subscriptions?endpoint=eq.${encodeURIComponent(endpoint)}`,
    { method: "DELETE", headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${token}` } },
  );
  if (!res.ok && res.status !== 204) {
    const t = await res.text().catch(() => res.statusText);
    throw new Error(t || `Push remove failed (${res.status})`);
  }
}

// Pick'em settled season record (from pick_leaderboard view)
export interface PickEmStats {
  wins: number;
  losses: number;
  streak: number;
  totalSettled: number;
  accuracyPct: number | null;
}

interface PickLeaderboardRow {
  total_settled: number;
  correct_picks: number;
  accuracy_pct: number | null;
  current_streak: number;
}

/** Settled W/L for the signed-in user from Supabase pick_leaderboard. */
export async function getMyPickStats(): Promise<PickEmStats | null> {
  const token = getStoredToken();
  if (!token || !isSupabaseConfigured) return null;

  const user = await getUser();
  if (!user) return null;

  try {
    const data = (await dbFetch("pick_leaderboard", {
      query: `user_id=eq.${encodeURIComponent(user.id)}&select=total_settled,correct_picks,accuracy_pct,current_streak`,
      token,
    })) as PickLeaderboardRow[];

    const row = data[0];
    if (!row) {
      return { wins: 0, losses: 0, streak: 0, totalSettled: 0, accuracyPct: null };
    }

    const wins = row.correct_picks ?? 0;
    const totalSettled = row.total_settled ?? 0;
    return {
      wins,
      losses: Math.max(0, totalSettled - wins),
      streak: row.current_streak ?? 0,
      totalSettled,
      accuracyPct: row.accuracy_pct ?? null,
    };
  } catch {
    return null;
  }
}

// Daily trivia answers (see supabase/migrations/20261223_trivia_answers.sql)
export interface TriviaAnswerRow {
  question_date: string;
  selected_index: number | null;
  is_correct: boolean;
  answered_at: string;
}

export type TriviaAnswersRemote =
  | { ok: true; rows: TriviaAnswerRow[] }
  | { ok: false; reason: "signed-out" | "unconfigured" | "unavailable" };

function triviaTableMissing(status: number, body: string): boolean {
  if (status === 404) return true;
  return /PGRST205|42P01|Could not find the table|does not exist/i.test(body);
}

function parseTriviaAnswerRow(value: unknown): TriviaAnswerRow | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Partial<TriviaAnswerRow>;
  if (typeof row.question_date !== "string" || typeof row.is_correct !== "boolean") return null;
  const selected =
    row.selected_index === null || row.selected_index === undefined
      ? null
      : typeof row.selected_index === "number" && Number.isInteger(row.selected_index)
        ? row.selected_index
        : null;
  return {
    question_date: row.question_date,
    selected_index: selected,
    is_correct: row.is_correct,
    answered_at: typeof row.answered_at === "string" ? row.answered_at : "",
  };
}

/** Fetch the signed-in user's trivia answers. Missing table / network errors return unavailable. */
export async function fetchMyTriviaAnswers(): Promise<TriviaAnswersRemote> {
  if (!isSupabaseConfigured) return { ok: false, reason: "unconfigured" };
  const token = getStoredToken();
  if (!token) return { ok: false, reason: "signed-out" };

  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/trivia_answers?select=question_date,selected_index,is_correct,answered_at&order=question_date.asc`,
      {
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${token}`,
        },
      },
    );
    const text = await res.text();
    if (!res.ok) {
      if (triviaTableMissing(res.status, text) || res.status === 401 || res.status === 403) {
        return { ok: false, reason: res.status === 401 ? "signed-out" : "unavailable" };
      }
      return { ok: false, reason: "unavailable" };
    }
    const parsed = JSON.parse(text) as unknown;
    if (!Array.isArray(parsed)) return { ok: false, reason: "unavailable" };
    return { ok: true, rows: parsed.map(parseTriviaAnswerRow).filter((row): row is TriviaAnswerRow => row !== null) };
  } catch {
    return { ok: false, reason: "unavailable" };
  }
}

export interface TriviaAnswerWrite {
  user_id: string;
  question_date: string;
  selected_index: number | null;
  is_correct: boolean;
  answered_at?: string;
}

/** Upsert trivia answers for the signed-in user. False when the table is missing or the write fails. */
export async function upsertMyTriviaAnswers(rows: TriviaAnswerWrite[]): Promise<boolean> {
  if (!isSupabaseConfigured || rows.length === 0) return false;
  const token = getStoredToken();
  if (!token) return false;

  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/trivia_answers?on_conflict=user_id,question_date`, {
      method: "POST",
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates,return=minimal",
      },
      body: JSON.stringify(rows),
    });
    if (!res.ok) return false;
    return true;
  } catch {
    return false;
  }
}
