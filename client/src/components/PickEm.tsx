// PickEm Component — Daily Pick'em widget
// Self-contained: inlines Supabase REST fetch, handles auth, localStorage fallback

import { useState, useEffect, useCallback, type ReactNode } from "react";
import { DeskCallRecord } from "./DeskRecordBadge";

// ═══════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════

export interface GamePreview {
  homeTeam: string;
  homeRecord: string;
  awayTeam: string;
  awayRecord: string;
  time: string;
  tv: string;
  spread?: string;
  overUnder?: string;
  keyMatchup?: string;
  storyline?: string;
  prediction?: string;
  featured?: boolean;
  /** Unique game identifier, e.g. "LAL-HOU-20260318" */
  gameId?: string;
}

export interface PickEmProps {
  games: GamePreview[];
  editionDate: string; // "2026-03-18"
  variant?: "desk" | "phone";
  authEpoch?: number;
  children?: ReactNode;
}

type SubmitState = "idle" | "loading" | "locked" | "error";

interface UserPick {
  gameId: string;
  pickedTeam: string;
}

interface LeaderboardEntry {
  user_id: string;
  total_settled: number;
  correct_picks: number;
  accuracy_pct: number | null;
  current_streak: number;
}

// ═══════════════════════════════════════════════════════════
// INLINE SUPABASE REST HELPER
// ═══════════════════════════════════════════════════════════

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL ?? "";
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY ?? "";

function getStoredToken(): string | null {
  return localStorage.getItem("hoops-intel-auth-token");
}

async function picksDbFetch(
  table: string,
  options: {
    method?: string;
    query?: string;
    body?: unknown;
    token?: string | null;
  } = {}
): Promise<unknown> {
  const { method = "GET", query = "", body, token } = options;
  const headers: Record<string, string> = {
    apikey: SUPABASE_ANON_KEY,
    "Content-Type": "application/json",
    Prefer: method === "POST" ? "return=representation" : "count=exact",
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const url = `${SUPABASE_URL}/rest/v1/${table}${query ? `?${query}` : ""}`;
  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => res.statusText);
    throw new Error(`DB error ${res.status}: ${errText}`);
  }
  return res.json();
}

async function getCurrentUser(): Promise<{ id: string } | null> {
  const token = getStoredToken();
  if (!token || !SUPABASE_URL) return null;
  try {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: {
        Authorization: `Bearer ${token}`,
        apikey: SUPABASE_ANON_KEY,
      },
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

// ═══════════════════════════════════════════════════════════
// LOCAL STORAGE HELPERS
// ═══════════════════════════════════════════════════════════

function getLocalStorageKey(editionDate: string): string {
  return `hoops-intel-picks-${editionDate}`;
}

function loadLocalPicks(editionDate: string): Record<string, string> {
  try {
    const raw = localStorage.getItem(getLocalStorageKey(editionDate));
    return raw ? (JSON.parse(raw) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

function saveLocalPicks(editionDate: string, picks: Record<string, string>): void {
  try {
    localStorage.setItem(getLocalStorageKey(editionDate), JSON.stringify(picks));
  } catch {
    // Ignore storage errors
  }
}

function isLockedLocally(editionDate: string): boolean {
  try {
    return localStorage.getItem(`hoops-intel-picks-locked-${editionDate}`) === "true";
  } catch {
    return false;
  }
}

function setLockedLocally(editionDate: string): void {
  try {
    localStorage.setItem(`hoops-intel-picks-locked-${editionDate}`, "true");
  } catch {
    // Ignore storage errors
  }
}

// ═══════════════════════════════════════════════════════════
// GAME CARD
// ═══════════════════════════════════════════════════════════

interface GameCardProps {
  game: GamePreview;
  gameId: string;
  pickedTeam: string | null;
  locked: boolean;
  onPick: (gameId: string, team: string) => void;
}

function GameCard({ game, gameId, pickedTeam, locked, onPick }: GameCardProps) {
  const awayPicked = pickedTeam === game.awayTeam;
  const homePicked = pickedTeam === game.homeTeam;

  return (
    <div
      className="rounded-xl p-4 relative overflow-hidden"
      style={{
        background: "rgba(255,255,255,0.03)",
        border: `1px solid ${game.featured ? "rgba(142,200,240,0.25)" : "rgba(255,255,255,0.06)"}`,
        boxShadow: game.featured ? "0 0 20px rgba(142,200,240,0.08)" : "none",
      }}
    >
      {game.featured && (
        <div
          className="absolute top-0 right-0 px-2 py-0.5 text-xs font-semibold rounded-bl-lg"
          style={{
            background: "rgba(142,200,240,0.2)",
            color: "var(--hi-accent-text,#146a8c)",
            fontFamily: "var(--hi-font-display)",
            letterSpacing: "0.05em",
          }}
        >
          FEATURED
        </div>
      )}

      {/* Time / TV */}
      <div className="flex items-center gap-2 mb-3">
        <span
          className="text-xs font-medium"
          style={{ color: "var(--hi-text-secondary,#5c5c58)", fontFamily: "var(--hi-font-mono)" }}
        >
          {game.time}
        </span>
        {game.tv && (
          <span
            className="px-1.5 py-0.5 rounded text-xs font-semibold"
            style={{
              background: "rgba(142,200,240,0.1)",
              color: "var(--hi-accent-text,#146a8c)",
              fontFamily: "var(--hi-font-display)",
              letterSpacing: "0.04em",
            }}
          >
            {game.tv}
          </span>
        )}
        {game.spread && (
          <span
            className="text-xs"
            style={{ color: "var(--hi-text-secondary,#5c5c58)", fontFamily: "var(--hi-font-mono)" }}
          >
            {game.spread}
          </span>
        )}
      </div>

      {/* Team Buttons */}
      <div className="flex items-center gap-2">
        {/* Away Team */}
        <button
          onClick={() => !locked && onPick(gameId, game.awayTeam)}
          disabled={locked}
          className="flex-1 rounded-lg py-3 px-4 text-center transition-colors min-h-11"
          style={{
            background: awayPicked ? "var(--hi-brand-soft,#F8E6E8)" : "var(--hi-surface,#ffffff)",
            border: `2px solid ${awayPicked ? "var(--hi-brand,#C8102E)" : "var(--hi-control-border,#827C70)"}`,
            cursor: locked ? "default" : "pointer",
            transform: awayPicked && !locked ? "scale(1.02)" : "scale(1)",
          }}
        >
          <div
            className="text-lg font-bold leading-none mb-0.5"
            style={{
              color: awayPicked ? "var(--hi-accent-text,#146a8c)" : "var(--hi-text,#0a0a0a)",
              fontFamily: "var(--hi-font-display)",
              letterSpacing: "0.04em",
            }}
          >
            {game.awayTeam}
          </div>
          <div
            className="text-xs"
            style={{
              color: "var(--hi-muted,#686359)",
              fontFamily: "var(--hi-font-mono)",
            }}
          >
            {game.awayRecord}
          </div>
          {awayPicked && (
            <div
              className="text-xs font-semibold mt-1"
              style={{ color: "var(--hi-accent-text,#146a8c)", fontFamily: "var(--hi-font-display)" }}
            >
              YOUR PICK
            </div>
          )}
        </button>

        <div
          className="text-xs font-bold px-2"
          style={{ color: "var(--hi-text-secondary,#5c5c58)", fontFamily: "var(--hi-font-display)" }}
        >
          @
        </div>

        {/* Home Team */}
        <button
          onClick={() => !locked && onPick(gameId, game.homeTeam)}
          disabled={locked}
          className="flex-1 rounded-lg py-3 px-4 text-center transition-colors min-h-11"
          style={{
            background: homePicked ? "var(--hi-brand-soft,#F8E6E8)" : "var(--hi-surface,#ffffff)",
            border: `2px solid ${homePicked ? "var(--hi-brand,#C8102E)" : "var(--hi-control-border,#827C70)"}`,
            cursor: locked ? "default" : "pointer",
          }}
        >
          <div
            className="text-lg font-bold leading-none mb-0.5"
            style={{
              color: homePicked ? "var(--hi-accent-text,#146a8c)" : "var(--hi-text,#0a0a0a)",
              fontFamily: "var(--hi-font-display)",
              letterSpacing: "0.04em",
            }}
          >
            {game.homeTeam}
          </div>
          <div
            className="text-xs"
            style={{
              color: "var(--hi-muted,#686359)",
              fontFamily: "var(--hi-font-mono)",
            }}
          >
            {game.homeRecord}
          </div>
          {homePicked && (
            <div
              className="text-xs font-semibold mt-1"
              style={{ color: "var(--hi-accent-text,#146a8c)", fontFamily: "var(--hi-font-display)" }}
            >
              YOUR PICK
            </div>
          )}
        </button>
      </div>

      {/* Key Matchup */}
      {game.keyMatchup && (
        <div
          className="mt-2 text-xs"
          style={{ color: "var(--hi-text-secondary,#5c5c58)", fontFamily: "var(--hi-font-body)" }}
        >
          {game.keyMatchup}
        </div>
      )}
      <DeskCallRecord
        prediction={game.prediction}
        homeTeam={game.homeTeam}
        awayTeam={game.awayTeam}
        featured={Boolean(game.featured)}
      />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// ACCURACY DISPLAY
// ═══════════════════════════════════════════════════════════

interface AccuracyDisplayProps {
  userId: string;
}

function AccuracyDisplay({ userId }: AccuracyDisplayProps) {
  const [entry, setEntry] = useState<LeaderboardEntry | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!SUPABASE_URL) { setLoading(false); return; }
    picksDbFetch("pick_leaderboard", {
      query: `user_id=eq.${encodeURIComponent(userId)}&select=*`,
    })
      .then((data) => {
        const rows = data as LeaderboardEntry[];
        setEntry(rows[0] ?? null);
      })
      .catch(() => setEntry(null))
      .finally(() => setLoading(false));
  }, [userId]);

  if (loading) {
    return (
      <div
        className="rounded-lg px-4 py-3 mt-4 animate-pulse"
        style={{ background: "rgba(142,200,240,0.06)", border: "1px solid rgba(142,200,240,0.15)" }}
      >
        <div className="h-3 w-32 rounded" style={{ background: "rgba(255,255,255,0.08)" }} />
      </div>
    );
  }

  if (!entry || entry.total_settled === 0) {
    return (
      <div
        className="rounded-lg px-4 py-3 mt-4 text-xs"
        style={{
          background: "rgba(142,200,240,0.06)",
          border: "1px solid rgba(142,200,240,0.15)",
          color: "var(--hi-muted,#5c5c58)",
          fontFamily: "var(--hi-font-body)",
        }}
      >
        No settled picks yet — check back after games conclude.
      </div>
    );
  }

  return (
    <div
      className="rounded-lg px-4 py-3 mt-4 flex items-center gap-6"
      style={{ background: "rgba(142,200,240,0.06)", border: "1px solid rgba(142,200,240,0.15)" }}
    >
      <div className="text-center">
        <div
          className="text-2xl font-bold leading-none"
          style={{ color: "var(--hi-accent-text,#146a8c)", fontFamily: "var(--hi-font-display)" }}
        >
          {entry.accuracy_pct !== null ? `${entry.accuracy_pct}%` : "—"}
        </div>
        <div
          className="text-xs mt-0.5"
          style={{ color: "var(--hi-text-secondary,#5c5c58)", fontFamily: "var(--hi-font-body)" }}
        >
          Season Accuracy
        </div>
      </div>
      <div className="text-center">
        <div
          className="text-2xl font-bold leading-none"
          style={{ color: "#10B981", fontFamily: "var(--hi-font-display)" }}
        >
          {entry.correct_picks}
          <span style={{ color: "var(--hi-text-secondary,#5c5c58)", fontSize: "1rem" }}>
            /{entry.total_settled}
          </span>
        </div>
        <div
          className="text-xs mt-0.5"
          style={{ color: "var(--hi-text-secondary,#5c5c58)", fontFamily: "var(--hi-font-body)" }}
        >
          Correct / Total
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// MAIN PICKEM COMPONENT
// ═══════════════════════════════════════════════════════════

const phoneFocus =
  "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--hi-focus,#1D4E89)]";

function PhoneGameCard({ game, gameId, pickedTeam, locked, onPick }: GameCardProps) {
  const blurb = (game.keyMatchup || game.storyline || "").replace(/\s+/g, " ").trim();
  const when = [game.time, game.tv].filter(Boolean).join(" · ");
  const sides = [
    { team: game.awayTeam, record: game.awayRecord, picked: pickedTeam === game.awayTeam },
    { team: game.homeTeam, record: game.homeRecord, picked: pickedTeam === game.homeTeam },
  ] as const;

  return (
    <article
      data-testid="mobile-pick-card"
      style={{
        border: "1px solid var(--hi-hairline,#E4E0D6)",
        borderRadius: 16,
        background: "var(--hi-surface,#fff)",
        padding: 15,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, minHeight: 24, minWidth: 0 }}>
        {game.featured ? (
          <span
            style={{
              flex: "0 0 auto",
              padding: "4px 8px",
              borderRadius: 999,
              background: "var(--hi-text,#14120B)",
              color: "#fff",
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
            }}
          >
            Featured
          </span>
        ) : null}
        <p style={{ margin: 0, minWidth: 0, fontSize: 13, lineHeight: "18px", color: "var(--hi-muted,#686359)" }}>{when}</p>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12 }}>
        {sides.map((side, index) => (
          <button
            key={side.team}
            type="button"
            disabled={locked}
            aria-pressed={side.picked}
            className={phoneFocus}
            onClick={() => !locked && onPick(gameId, side.team)}
            style={{
              order: index === 0 ? 0 : 2,
              flex: "1 1 0",
              display: "flex",
              alignItems: "center",
              gap: 8,
              minHeight: 56,
              minWidth: 0,
              padding: "8px 12px",
              borderRadius: 12,
              border: `2px solid ${side.picked ? "var(--hi-text,#14120B)" : "var(--hi-control-border,#827C70)"}`,
              background: "var(--hi-surface,#fff)",
              color: "var(--hi-text,#14120B)",
              cursor: locked ? "default" : "pointer",
            }}
          >
            <span aria-hidden style={{ width: 18, height: 18, flex: "0 0 18px" }}>
              {side.picked ? (
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <circle cx="9" cy="9" r="9" fill="var(--hi-text,#14120B)" />
                  <path d="M5 9.2 7.6 12 13 6.5" stroke="#fff" strokeWidth="1.7" />
                </svg>
              ) : null}
            </span>
            <span style={{ fontFamily: "var(--hi-font-display)", fontSize: 18, fontWeight: 700, letterSpacing: "0.02em" }}>
              {side.team}
            </span>
            {side.record ? (
              <span style={{ marginLeft: "auto", fontSize: 13, color: "var(--hi-muted,#686359)" }}>{side.record}</span>
            ) : null}
            <span className="sr-only">{side.picked ? `Selected ${side.team}` : `Pick ${side.team}`}</span>
          </button>
        ))}
        <span aria-hidden style={{ order: 1, flex: "0 0 auto", color: "var(--hi-muted,#686359)", fontSize: 14 }}>
          @
        </span>
      </div>
      {blurb ? (
        <p
          style={{
            margin: "12px 0 0",
            fontSize: 14,
            lineHeight: "20px",
            color: "var(--hi-ink-secondary,#3F3C36)",
            display: "-webkit-box",
            WebkitLineClamp: 3,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {blurb}
        </p>
      ) : null}
      <DeskCallRecord
        prediction={game.prediction}
        homeTeam={game.homeTeam}
        awayTeam={game.awayTeam}
        featured={Boolean(game.featured)}
      />
    </article>
  );
}

export default function PickEm({ games, editionDate, variant = "desk", authEpoch = 0, children }: PickEmProps) {
  const [picks, setPicks] = useState<Record<string, string>>(() =>
    loadLocalPicks(editionDate)
  );
  const [submitState, setSubmitState] = useState<SubmitState>(() =>
    isLockedLocally(editionDate) ? "locked" : "idle"
  );
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [userId, setUserId] = useState<string | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  // Derive a stable gameId from the game object
  const getGameId = useCallback(
    (game: GamePreview): string => {
      if (game.gameId) return game.gameId;
      // Fallback: construct from teams + editionDate (strip dashes)
      const dateCompact = editionDate.replace(/-/g, "");
      return `${game.awayTeam}-${game.homeTeam}-${dateCompact}`;
    },
    [editionDate]
  );

  // Check auth on mount
  useEffect(() => {
    getCurrentUser()
      .then((u) => setUserId(u?.id ?? null))
      .finally(() => setAuthChecked(true));
  }, [authEpoch]);

  const handlePick = useCallback(
    (gameId: string, team: string) => {
      setPicks((prev) => {
        const next = { ...prev, [gameId]: team };
        saveLocalPicks(editionDate, next);
        return next;
      });
    },
    [editionDate]
  );

  const pickedCount = Object.keys(picks).length;
  const totalGames = games.length;

  const handleSubmit = async () => {
    if (pickedCount === 0) return;
    setSubmitState("loading");
    setErrorMsg("");

    const token = getStoredToken();
    const pickRows: UserPick[] = Object.entries(picks).map(([gameId, pickedTeam]) => ({
      gameId,
      pickedTeam,
    }));

    // If authenticated, persist to Supabase
    if (token && userId && SUPABASE_URL) {
      try {
        const rows = pickRows.map(({ gameId, pickedTeam }) => ({
          user_id: userId,
          edition_date: editionDate,
          game_id: gameId,
          picked_team: pickedTeam,
        }));

        // Upsert each pick (unique on user_id + edition_date + game_id)
        await picksDbFetch("picks", {
          method: "POST",
          body: rows,
          token,
          query: "on_conflict=user_id,edition_date,game_id",
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Failed to save picks";
        setErrorMsg(msg);
        setSubmitState("error");
        return;
      }
    }

    // Always lock locally regardless of auth
    setLockedLocally(editionDate);
    setSubmitState("locked");
  };

  const isLocked = submitState === "locked";
  const isLoading = submitState === "loading";

  if (variant === "phone") {
    return (
      <div data-testid="mobile-pickem-slate">
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {games.map((game) => {
            const gameId = getGameId(game);
            return (
              <PhoneGameCard
                key={gameId}
                game={game}
                gameId={gameId}
                pickedTeam={picks[gameId] ?? null}
                locked={isLocked}
                onPick={handlePick}
              />
            );
          })}
        </div>
        {children}
        {submitState === "error" ? (
          <p role="alert" style={{ margin: "12px 0 0", fontSize: 14, lineHeight: "20px", color: "var(--hi-danger,#9B2C2C)" }}>
            {errorMsg || "Failed to save picks. Please try again."}
          </p>
        ) : null}
        {isLocked ? (
          <p role="status" style={{ margin: "16px 0 0", fontSize: 15, lineHeight: "22px", color: "var(--hi-success,#1B7A45)" }}>
            Locked in — {pickedCount} of {totalGames} picks submitted.
            {userId ? " Accuracy updates after games conclude." : " Sign in to track them across the season."}
          </p>
        ) : (
          <div
            data-testid="mobile-pick-lock"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              marginTop: 16,
              padding: "12px 14px",
              borderRadius: 18,
              background: "var(--hi-text,#14120B)",
              color: "#fff",
            }}
          >
            <div style={{ minWidth: 0 }}>
              <p style={{ margin: 0, fontSize: 15, lineHeight: "20px", fontWeight: 700 }}>
                {pickedCount} of {totalGames} picked
              </p>
              <p style={{ margin: 0, fontSize: 12, lineHeight: "16px", color: "#F6F4EF" }}>
                Locks at each tip-off
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handleSubmit()}
              disabled={isLoading || pickedCount === 0}
              className={phoneFocus}
              style={{
                flex: "0 0 auto",
                minHeight: 44,
                padding: "0 16px",
                border: 0,
                borderRadius: 999,
                background: "#fff",
                color: "var(--hi-text,#14120B)",
                fontSize: 15,
                fontWeight: 700,
                cursor: pickedCount === 0 || isLoading ? "not-allowed" : "pointer",
              }}
            >
              {isLoading ? "Locking…" : "Lock picks"}
            </button>
          </div>
        )}
        {isLocked && userId ? <AccuracyDisplay userId={userId} /> : null}
      </div>
    );
  }

  return (
    <div>
      {/* Auth Notice */}
      {authChecked && !userId && (
        <div
          className="rounded-lg px-4 py-3 mb-4 text-sm flex items-center gap-2"
          style={{
            background: "rgba(245,158,11,0.08)",
            border: "1px solid rgba(245,158,11,0.2)",
            color: "var(--hi-warn,#7C2D12)",
            fontFamily: "var(--hi-font-body)",
          }}
        >
          <span>&#9888;</span>
          <span>
            Sign in to save your picks and appear on the leaderboard. Picks are saved locally for now.
          </span>
        </div>
      )}

      {/* Locked Banner */}
      {isLocked && (
        <div
          className="rounded-lg px-4 py-3 mb-4 flex items-center gap-3"
          style={{
            background: "rgba(16,185,129,0.08)",
            border: "1px solid rgba(16,185,129,0.25)",
          }}
        >
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-base font-bold flex-shrink-0"
            style={{ background: "rgba(16,185,129,0.15)", color: "#10B981" }}
          >
            &#10003;
          </div>
          <div>
            <div
              className="font-semibold text-sm"
              style={{ color: "#10B981", fontFamily: "var(--hi-font-display)", letterSpacing: "0.04em" }}
            >
              LOCKED IN — {pickedCount} of {totalGames} picks submitted
            </div>
            <div
              className="text-xs mt-0.5"
              style={{ color: "var(--hi-text-secondary,#5c5c58)", fontFamily: "var(--hi-font-body)" }}
            >
              {userId
                ? "Your picks are saved. Accuracy updates after games conclude."
                : "Sign in to track your picks across the season."}
            </div>
          </div>
        </div>
      )}

      {/* Game Cards */}
      <div className="space-y-3 mb-5">
        {games.map((game) => {
          const gameId = getGameId(game);
          return (
            <GameCard
              key={gameId}
              game={game}
              gameId={gameId}
              pickedTeam={picks[gameId] ?? null}
              locked={isLocked}
              onPick={handlePick}
            />
          );
        })}
      </div>

      {/* Error */}
      {submitState === "error" && (
        <div
          className="rounded-lg px-4 py-3 mb-4 text-sm"
          style={{
            background: "rgba(244,63,94,0.08)",
            border: "1px solid rgba(244,63,94,0.2)",
            color: "rgba(244,63,94,0.9)",
            fontFamily: "var(--hi-font-body)",
          }}
        >
          {errorMsg || "Failed to save picks. Please try again."}
        </div>
      )}

      {/* Submit Button */}
      {!isLocked && (
        <div className="flex items-center gap-3">
          <button
            onClick={handleSubmit}
            disabled={isLoading || pickedCount === 0}
            className="flex-1 py-3 rounded-xl font-semibold text-sm transition-all duration-200"
            style={{
              background:
                pickedCount === 0
                  ? "rgba(255,255,255,0.06)"
                  : isLoading
                  ? "rgba(142,200,240,0.3)"
                  : "linear-gradient(135deg, var(--hi-accent), #0284C7)",
              color:
                pickedCount === 0 ? "rgba(255,255,255,0.3)" : "#fff",
              cursor: pickedCount === 0 || isLoading ? "not-allowed" : "pointer",
              fontFamily: "var(--hi-font-display)",
              letterSpacing: "0.06em",
              fontSize: "0.95rem",
            }}
          >
            {isLoading
              ? "LOCKING IN..."
              : pickedCount === 0
              ? "SELECT YOUR PICKS"
              : `LOCK IN ${pickedCount} PICK${pickedCount > 1 ? "S" : ""}`}
          </button>
          {pickedCount > 0 && pickedCount < totalGames && (
            <div
              className="text-xs"
              style={{ color: "var(--hi-text-secondary,#5c5c58)", fontFamily: "var(--hi-font-mono)" }}
            >
              {totalGames - pickedCount} remaining
            </div>
          )}
        </div>
      )}

      {/* Season Accuracy (post-lock, authenticated) */}
      {isLocked && userId && <AccuracyDisplay userId={userId} />}
    </div>
  );
}
