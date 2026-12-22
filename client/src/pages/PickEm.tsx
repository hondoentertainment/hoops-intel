// PickEm Page — Daily Pick'em full page
// Layout follows PulseHistory pattern: sticky header, container, navy background

import { useState, useEffect } from "react";
import { gamePreviews, gameResults, pulseEdition } from "../lib/pulseData";
import PickEmShareCard from "../components/PickEmShareCard";
import BeatTheDeskPanel from "../components/BeatTheDeskPanel";
import { computeBeatTheDesk } from "../lib/beatTheDesk";
import {
  editionDateFromPulse,
  getPickWinLoss,
  localPickWinLoss,
  type PickWinLoss,
} from "../lib/pickEmEngagement";
import {
  fetchPickLeaderboard,
  leaderboardAccuracyColor,
  truncateLeaderboardUserId,
  type PickLeaderboardRow,
} from "../lib/pickLeaderboard";
import PickEmWidget from "../components/PickEm";
import BracketPicker from "../components/BracketPicker";
import { isPlayoffsActive, playoffSeries } from "../lib/playoffData";
import { playoffSnapshot, todayISOLocal } from "../lib/playoffAnalytics";
import ToolPageLayout from "../components/ToolPageLayout";
import PulseAccountabilityPanel from "../components/PulseAccountabilityPanel";
import EditorialShell from "../components/EditorialShell";
import { GuestNotice, SignedInNextNotice } from "../components/GuestNotice";
import { CampDeskEmpty } from "../components/enhanced/CampDeskUi";
import { ForFunChip, GamePreviewCard, SectionHeader, StatCard } from "../components/enhanced/EnhancedUi";
import { lastUpdatedStamp } from "../lib/dataTrust";
import { liveWireMonthGateClosed } from "../lib/deskMode";
import { SAMPLE_LOCKS } from "../lib/enhancedDesk";
import { hasLocalAuthToken } from "../lib/guestAuth";
import MobilePickEm from "../components/mobile/MobilePickEm";
import AuthModal from "../components/AuthModal";
import PrivateLeagueDesk from "../components/PrivateLeagueDesk";

// ═══════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════

interface BracketLbRow {
  user_id: string;
  total_settled: number;
  correct_series: number;
  accuracy_pct: number | null;
}

// ═══════════════════════════════════════════════════════════
// LEADERBOARD SECTION
// ═══════════════════════════════════════════════════════════

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL ?? "";
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY ?? "";

async function anonDbFetch(table: string, query: string): Promise<unknown> {
  if (!SUPABASE_URL) return [];
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${query}`, {
    headers: { apikey: SUPABASE_ANON_KEY, "Content-Type": "application/json" },
  });
  if (!res.ok) throw new Error(`Leaderboard fetch failed: ${res.statusText}`);
  return res.json();
}

function LeaderboardSkeleton() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="rounded-lg p-3 flex items-center gap-3 animate-pulse"
          style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}
        >
          <div className="w-6 h-4 rounded" style={{ background: "rgba(255,255,255,0.08)" }} />
          <div className="flex-1 h-4 rounded" style={{ background: "rgba(255,255,255,0.06)" }} />
          <div className="w-12 h-4 rounded" style={{ background: "rgba(255,255,255,0.06)" }} />
          <div className="w-16 h-4 rounded" style={{ background: "rgba(255,255,255,0.06)" }} />
        </div>
      ))}
    </div>
  );
}

function LeaderboardTable({ rows }: { rows: PickLeaderboardRow[] }) {
  if (rows.length === 0) {
    return (
      <div
        className="rounded-lg px-5 py-8 text-center text-sm"
        style={{
          background: "rgba(255,255,255,0.02)",
          border: "1px solid rgba(255,255,255,0.06)",
          color: "var(--hi-text-secondary,#5c5c58)",
          fontFamily: "var(--hi-font-body)",
        }}
      >
        No picks settled yet. Check back after tonight&apos;s games conclude.
      </div>
    );
  }

  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{ border: "1px solid rgba(255,255,255,0.06)" }}
    >
      {/* Header */}
        <div
          className="grid grid-cols-12 gap-2 px-4 py-2 text-xs font-semibold hi-th"
        style={{
          background: "var(--hi-surface-2,#f3f3f0)",
          color: "var(--hi-text,#0a0a0a)",
          fontFamily: "var(--hi-font-display)",
          letterSpacing: "0.06em",
        }}
      >
        <div className="col-span-1">#</div>
        <div className="col-span-3">USER</div>
        <div className="col-span-2 text-right">ACCURACY</div>
        <div className="col-span-2 text-right">STREAK</div>
        <div className="col-span-2 text-right">CORRECT</div>
        <div className="col-span-2 text-right">TOTAL</div>
      </div>

      {/* Rows */}
      {rows.map((row, idx) => {
        const rank = idx + 1;
        const isTop3 = rank <= 3;
        const rankColors = ["#F59E0B", "#94A3B8", "#CD7F32"];
        const rankColor = isTop3 ? rankColors[rank - 1] : "rgba(255,255,255,0.3)";

        return (
          <div
            key={row.user_id}
            className="grid grid-cols-12 gap-2 px-4 py-3 items-center transition-colors"
            style={{
              borderTop: "1px solid rgba(255,255,255,0.04)",
              background: idx % 2 === 0 ? "rgba(255,255,255,0.015)" : "transparent",
            }}
          >
            {/* Rank */}
            <div
              className="col-span-1 text-sm font-bold"
              style={{ color: rankColor, fontFamily: "var(--hi-font-display)" }}
            >
              {rank}
            </div>

            {/* User ID */}
            <div className="col-span-3 flex items-center gap-2">
              <div
                className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                style={{
                  background: isTop3
                    ? `rgba(${rank === 1 ? "245,158,11" : rank === 2 ? "148,163,184" : "205,127,50"},0.15)`
                    : "rgba(142,200,240,0.1)",
                  color: isTop3 ? rankColor : "var(--hi-accent-text,#146a8c)",
                  fontFamily: "var(--hi-font-display)",
                }}
              >
                {truncateLeaderboardUserId(row.user_id).slice(0, 1)}
              </div>
              <span
                className="text-xs font-medium truncate"
                style={{
                  color: "var(--hi-muted,#5c5c58)",
                  fontFamily: "var(--hi-font-mono)",
                  fontSize: "0.7rem",
                }}
              >
                {truncateLeaderboardUserId(row.user_id)}
              </span>
            </div>

            {/* Accuracy */}
            <div className="col-span-2 text-right">
              <span
                className="text-sm font-bold"
                style={{
                  color: leaderboardAccuracyColor(row.accuracy_pct),
                  fontFamily: "var(--hi-font-mono)",
                }}
              >
                {row.accuracy_pct !== null ? `${row.accuracy_pct}%` : "—"}
              </span>
            </div>

            {/* Streak */}
            <div
              className="col-span-2 text-right text-sm font-semibold"
              style={{
                color: row.current_streak > 0 ? "#F59E0B" : "var(--hi-muted,#5c5c58)",
                fontFamily: "var(--hi-font-mono)",
              }}
            >
              {row.current_streak > 0 ? `${row.current_streak}W` : "—"}
            </div>

            {/* Correct */}
            <div
              className="col-span-2 text-right text-sm font-semibold"
              style={{ color: "#10B981", fontFamily: "var(--hi-font-mono)" }}
            >
              {row.correct_picks}
            </div>

            {/* Total */}
            <div
              className="col-span-2 text-right text-sm"
              style={{ color: "var(--hi-text-secondary,#5c5c58)", fontFamily: "var(--hi-font-mono)" }}
            >
              {row.total_settled}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function BracketLeaderboardSection() {
  const [rows, setRows] = useState<BracketLbRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!SUPABASE_URL) {
      setLoading(false);
      return;
    }
    anonDbFetch(
      "bracket_leaderboard",
      "select=user_id,total_settled,correct_series,accuracy_pct&order=accuracy_pct.desc.nullslast,correct_series.desc&limit=10",
    )
      .then((data) => setRows(data as BracketLbRow[]))
      .catch((err: unknown) => {
        const msg = err instanceof Error ? err.message : "Failed to load bracket leaderboard";
        setError(msg);
      })
      .finally(() => setLoading(false));
  }, []);

  if (!SUPABASE_URL) return null;

  return (
    <section className="mb-10">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div
            className="text-xs font-semibold mb-1"
            style={{
              color: "#F43F5E",
              fontFamily: "var(--hi-font-display)",
              letterSpacing: "0.1em",
            }}
          >
            PLAYOFF BRACKET BOARD
          </div>
          <h2
            className="text-2xl font-bold"
            style={{ color: "var(--hi-text,#0a0a0a)", fontFamily: "var(--hi-font-display)" }}
          >
            Series Pick Accuracy
          </h2>
        </div>
      </div>
      {loading && <LeaderboardSkeleton />}
      {error && !loading && (
        <div
          className="rounded-lg px-4 py-3 text-sm"
          style={{
            background: "rgba(244,63,94,0.06)",
            border: "1px solid rgba(244,63,94,0.15)",
            color: "rgba(244,63,94,0.8)",
            fontFamily: "var(--hi-font-body)",
          }}
        >
          Bracket leaderboard: {error}
        </div>
      )}
      {!loading && !error && rows.length === 0 && (
        <div
          className="rounded-lg px-5 py-8 text-center text-sm"
          style={{
            background: "rgba(255,255,255,0.02)",
            border: "1px solid rgba(255,255,255,0.06)",
            color: "var(--hi-text-secondary,#5c5c58)",
            fontFamily: "var(--hi-font-body)",
          }}
        >
          No bracket results settled yet. Check back as series finish.
        </div>
      )}
      {!loading && !error && rows.length > 0 && (
        <div
          className="rounded-xl overflow-hidden"
          style={{ border: "1px solid rgba(255,255,255,0.06)" }}
        >
          <div
            className="grid grid-cols-12 gap-2 px-4 py-2 text-xs font-semibold"
            style={{
              background: "rgba(255,255,255,0.04)",
              color: "var(--hi-text-secondary,#5c5c58)",
              fontFamily: "var(--hi-font-display)",
              letterSpacing: "0.06em",
            }}
          >
            <div className="col-span-1">#</div>
            <div className="col-span-5">USER</div>
            <div className="col-span-3 text-right">ACCURACY</div>
            <div className="col-span-3 text-right">CORRECT</div>
          </div>
          {rows.map((row, idx) => {
            const rank = idx + 1;
            const rankColors = ["#F59E0B", "#94A3B8", "#CD7F32"];
            const rankColor = rank <= 3 ? rankColors[rank - 1] : "rgba(255,255,255,0.3)";
            return (
              <div
                key={row.user_id}
                className="grid grid-cols-12 gap-2 px-4 py-3 items-center"
                style={{
                  borderTop: "1px solid rgba(255,255,255,0.04)",
                  background: idx % 2 === 0 ? "rgba(255,255,255,0.015)" : "transparent",
                }}
              >
                <div className="col-span-1 text-sm font-bold" style={{ color: rankColor, fontFamily: "var(--hi-font-display)" }}>
                  {rank}
                </div>
                <div className="col-span-5 text-xs font-medium" style={{ color: "var(--hi-muted,#5c5c58)", fontFamily: "var(--hi-font-mono)", fontSize: "0.7rem" }}>
                  {truncateLeaderboardUserId(row.user_id)}
                </div>
                <div className="col-span-3 text-right">
                  <span className="text-sm font-bold" style={{ color: row.accuracy_pct !== null ? "#10B981" : "var(--hi-muted,#5c5c58)", fontFamily: "var(--hi-font-mono)" }}>
                    {row.accuracy_pct !== null ? `${row.accuracy_pct}%` : "—"}
                  </span>
                </div>
                <div className="col-span-3 text-right text-sm font-semibold" style={{ color: "#10B981", fontFamily: "var(--hi-font-mono)" }}>
                  {row.correct_series}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function LeaderboardSection() {
  const [rows, setRows] = useState<PickLeaderboardRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPickLeaderboard(10)
      .then(setRows)
      .catch((err: unknown) => {
        const msg = err instanceof Error ? err.message : "Failed to load leaderboard";
        setError(msg);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="mb-10">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div
            className="text-xs font-semibold mb-1"
            style={{
              color: "#F59E0B",
              fontFamily: "var(--hi-font-display)",
              letterSpacing: "0.1em",
            }}
          >
            SEASON STANDINGS
          </div>
          <h2
            className="text-2xl font-bold"
            style={{ color: "var(--hi-text,#0a0a0a)", fontFamily: "var(--hi-font-display)" }}
          >
            Season Pick&apos;em Leaders
          </h2>
        </div>
        <div
          className="text-xs px-3 py-1.5 rounded-full"
          style={{
            background: "rgba(245,158,11,0.08)",
            color: "rgba(245,158,11,0.7)",
            border: "1px solid rgba(245,158,11,0.15)",
            fontFamily: "var(--hi-font-body)",
          }}
        >
          Top 10 · All Season
        </div>
      </div>

      {loading && <LeaderboardSkeleton />}
      {error && !loading && (
        <div
          className="rounded-lg px-4 py-3 text-sm"
          style={{
            background: "rgba(244,63,94,0.06)",
            border: "1px solid rgba(244,63,94,0.15)",
            color: "rgba(244,63,94,0.8)",
            fontFamily: "var(--hi-font-body)",
          }}
        >
          Could not load leaderboard: {error}
        </div>
      )}
      {!loading && !error && <LeaderboardTable rows={rows} />}
    </section>
  );
}

// ═══════════════════════════════════════════════════════════
// HOW IT WORKS SECTION
// ═══════════════════════════════════════════════════════════

function HowItWorksSection() {
  const steps = [
    {
      icon: "1",
      color: "var(--hi-accent-text,#1D4E89)",
      wash: "var(--hi-accent-soft,#E7EEF6)",
      title: "Pick Tonight's Winners",
      body: "Before tip-off, select which team you think will win each game. You can pick as many or as few games as you want.",
    },
    {
      icon: "2",
      color: "var(--hi-success,#1B7A45)",
      wash: "#E5F4EC",
      title: "Lock In Your Picks",
      body: "Submit your picks to lock them in. Once locked, picks are final — no changes after the buzzer.",
    },
    {
      icon: "3",
      color: "var(--hi-warn,#7C2D12)",
      wash: "#F8EDE6",
      title: "Track Your Accuracy",
      body: "After games conclude, results are settled automatically. Your season accuracy is tracked all year on the leaderboard.",
    },
  ];

  return (
    <section className="mb-8">
      <div
        className="text-xs font-semibold mb-4"
        style={{
          color: "var(--hi-text-secondary,#5c5c58)",
          fontFamily: "var(--hi-font-display)",
          letterSpacing: "0.1em",
        }}
      >
        HOW IT WORKS
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {steps.map((step) => (
          <div
            key={step.icon}
            className="enhanced-card p-4"
          >
            <div
              className="w-11 h-11 rounded-full flex items-center justify-center text-sm font-bold mb-3"
              style={{
                background: step.wash,
                color: step.color,
                fontFamily: "var(--hi-font-display)",
              }}
            >
              {step.icon}
            </div>
            <div
              className="text-sm font-semibold mb-1.5"
              style={{ color: "var(--hi-text,#0a0a0a)", fontFamily: "var(--hi-font-display)", letterSpacing: "0.02em" }}
            >
              {step.title}
            </div>
            <div
              className="text-xs leading-relaxed"
              style={{ color: "var(--hi-text-secondary,#5c5c58)", fontFamily: "var(--hi-font-body)" }}
            >
              {step.body}
            </div>
          </div>
        ))}
      </div>
      <div
        className="mt-4 rounded-lg px-4 py-3 text-sm"
        style={{
          background: "rgba(142,200,240,0.05)",
          border: "1px solid rgba(142,200,240,0.12)",
          color: "var(--hi-muted,#5c5c58)",
          fontFamily: "var(--hi-font-body)",
        }}
      >
        Pick tonight&apos;s winners before tip-off.{" "}
        <span style={{ color: "var(--hi-accent-text,#146a8c)" }}>Accuracy tracked all season.</span>
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════
// PICK'EM PAGE
// ═══════════════════════════════════════════════════════════

function ClosedBoardPickEm({
  pickStats,
  signedIn,
  onSignIn,
  editionDate,
}: {
  pickStats: PickWinLoss;
  signedIn: boolean;
  onSignIn: () => void;
  editionDate: string;
}) {
  const record =
    pickStats.wins + pickStats.losses > 0 ? `${pickStats.wins}–${pickStats.losses}` : "0–0";
  const streak = pickStats.streak > 0 ? String(pickStats.streak) : "—";
  const closedBody = liveWireMonthGateClosed()
    ? "Nothing on tonight’s ESPN slate, so Pick ’Em stays locked. Scores return ~Oct 1 — we never invent tip-offs. Desk, tools, archive, and Ask stay live."
    : "Nothing on tonight’s ESPN slate, so Pick ’Em stays locked. The scores wire is in season — we still never invent tip-offs.";

  return (
    <EditorialShell mainClassName="desk-page-stack hi-mobile-pickem">
        <div className="hi-narrow-only">
          <MobilePickEm
            games={[]}
            editionDate=""
            signedIn={signedIn}
            onSignIn={onSignIn}
            authEpoch={0}
            closed
            closedBody={closedBody}
            pickStats={pickStats}
          />
        </div>
        <div className="hi-wide-only">
        <SectionHeader
          eyebrow="PICK 'EM"
          title="Lock tonight’s slate"
          action="Season board →"
          actionHref="/pick-em#season-board"
          badge={<ForFunChip />}
        />
        {!hasLocalAuthToken() ? (
          <GuestNotice page="pick-em" />
        ) : (
          <SignedInNextNotice page="pick-em" />
        )}
        <CampDeskEmpty
          title="Board closed."
          body={
            liveWireMonthGateClosed()
              ? "Nothing on tonight’s ESPN slate, so Pick ’Em stays locked. Scores return ~Oct 1 — we never invent tip-offs. Desk, tools, archive, and Ask stay live."
              : "Nothing on tonight’s ESPN slate, so Pick ’Em stays locked. The scores wire is in season — we still never invent tip-offs."
          }
          pill="NOT TONIGHT"
        />
        <div id="season-board" className="grid grid-cols-2 xl:grid-cols-4 gap-2.5 md:gap-3">
          <StatCard kicker="SEASON RECORD" value={record} sub="No settled picks yet" />
          <StatCard
            kicker="DESK RECORD"
            value="—"
            sub={liveWireMonthGateClosed() ? "The desk waits on October" : "Waiting on a posted slate"}
          />
          <StatCard kicker="STREAK" value={streak} sub="First lock of 2026-27" />
          <StatCard kicker="BRACKET" value="Open" sub="Playoff tooling idle" />
        </div>
        <SectionHeader
          eyebrow="WHEN GAMES RETURN"
          title="How a lock looks"
          action="Scoring rules →"
          actionHref="#how-it-works"
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {SAMPLE_LOCKS.map((lock) => (
            <GamePreviewCard
              key={`${lock.away}-${lock.home}`}
              status="SAMPLE LOCK"
              when={lock.when}
              away={lock.away}
              home={lock.home}
              network={lock.lean}
              note={lock.note}
            />
          ))}
        </div>
        <div id="how-it-works" className="pt-2">
          <HowItWorksSection />
        </div>
        </div>
        <PrivateLeagueDesk record={pickStats} asOf={editionDate} />
    </EditorialShell>
  );
}

// Derive today's edition date string (YYYY-MM-DD) from pulseEdition
function parseEditionDate(dateStr: string): string {
  return editionDateFromPulse(dateStr);
}

export default function PickEmPage() {
  const editionDate = parseEditionDate(pulseEdition.date);
  const [pickStats, setPickStats] = useState<PickWinLoss>(() => localPickWinLoss());
  const [showAuth, setShowAuth] = useState(false);
  const [authEpoch, setAuthEpoch] = useState(0);
  const signedIn = hasLocalAuthToken();
  const beatDesk = computeBeatTheDesk(gamePreviews, editionDate, gameResults);
  const slateSettled = beatDesk.userWins + beatDesk.userLosses;
  const playoffSnap = isPlayoffsActive()
    ? playoffSnapshot(playoffSeries, todayISOLocal())
    : null;
  const boardClosed = gamePreviews.length === 0 && !isPlayoffsActive();

  useEffect(() => {
    let cancelled = false;
    getPickWinLoss().then((stats) => {
      if (!cancelled) setPickStats(stats);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const authModal = showAuth ? (
    <AuthModal
      onClose={() => setShowAuth(false)}
      onAuth={() => {
        setShowAuth(false);
        setAuthEpoch((epoch) => epoch + 1);
      }}
    />
  ) : null;

  if (boardClosed) {
    return (
      <>
        <ClosedBoardPickEm
          pickStats={pickStats}
          signedIn={signedIn}
          onSignIn={() => setShowAuth(true)}
          editionDate={editionDate}
        />
        {authModal}
      </>
    );
  }

  return (
    <ToolPageLayout
      subtitle="PICK EM"
      sectionLabel={`${pulseEdition.edition} · ${pulseEdition.date}`}
      title="Daily Pick 'Em"
      description={`${gamePreviews.length} games on the slate tonight. Pick your winners before tip-off.`}
      heroMeta={lastUpdatedStamp()}
      shellClassName="hi-mobile-pickem"
    >
        <div className="hi-narrow-only">
          <MobilePickEm
            games={gamePreviews}
            editionDate={editionDate}
            signedIn={signedIn}
            onSignIn={() => setShowAuth(true)}
            authEpoch={authEpoch}
            closed={false}
            closedBody=""
            pickStats={pickStats}
            bracket={
              isPlayoffsActive() ? (
                <section style={{ minWidth: 0 }}>
                  <h2
                    style={{
                      margin: "22px 0 12px",
                      fontFamily: "var(--hi-font-display)",
                      fontSize: 22,
                      lineHeight: "26px",
                      color: "var(--hi-text,#14120B)",
                    }}
                  >
                    Playoff bracket
                  </h2>
                  <BracketPicker />
                </section>
              ) : undefined
            }
          />
        </div>
        <div className="hi-wide-only">
        {!hasLocalAuthToken() ? (
          <GuestNotice page="pick-em" />
        ) : (
          <SignedInNextNotice page="pick-em" />
        )}

        {(pickStats.wins + pickStats.losses > 0 || pickStats.streak > 0 || slateSettled > 0) && (
          <PickEmShareCard
            wins={pickStats.wins}
            losses={pickStats.losses}
            streak={pickStats.streak}
            seasonRecord={pickStats.source === "server"}
            slateWins={beatDesk.userWins}
            slateLosses={beatDesk.userLosses}
            beatDesk={{
              userBeatDesk: beatDesk.userBeatDesk,
              deskBeatUser: beatDesk.deskBeatUser,
            }}
          />
        )}

        {playoffSnap && (
          <div
            className="mb-8 rounded-xl px-4 py-3 text-sm"
            style={{
              background: "rgba(142,200,240,0.06)",
              border: "1px solid rgba(142,200,240,0.15)",
              color: "var(--hi-muted,#5c5c58)",
              fontFamily: "var(--hi-font-body)",
            }}
          >
            Playoff bracket picks use the same ESPN-synced series as the command center (
            <span className="text-white/80">{playoffSeries.length}</span> series ·{" "}
            <span className="text-white/80">{playoffSnap.seriesActive}</span> active ·{" "}
            <span className="text-white/80">{playoffSnap.seriesComplete}</span> complete).{" "}
            {playoffSnap.nextMilestone}.{" "}
            <a href="/playoffs" style={{ color: "rgba(142,200,240,0.95)" }}>
              Open playoff board →
            </a>
          </div>
        )}

        {/* Bracket Picks (during playoffs) */}
        {isPlayoffsActive() && (
          <section className="mb-10">
            <div
              className="text-xs font-semibold mb-4"
              style={{
                color: "#F43F5E",
                fontFamily: "var(--hi-font-display)",
                letterSpacing: "0.1em",
              }}
            >
              PLAYOFF BRACKET &middot; PICK EVERY SERIES
            </div>
            <BracketPicker />
          </section>
        )}

        {/* Pick'em Widget */}
        <section className="mb-10">
          <div
            className="text-xs font-semibold mb-4"
            style={{
              color: "var(--hi-text-secondary,#5c5c58)",
              fontFamily: "var(--hi-font-display)",
              letterSpacing: "0.1em",
            }}
          >
            TONIGHT&apos;S GAMES &middot; {gamePreviews.length} MATCHUPS
          </div>
          <PickEmWidget games={gamePreviews} editionDate={editionDate} />
        </section>

        {/* Divider */}
        <div
          className="mb-10"
          style={{ height: "1px", background: "rgba(255,255,255,0.06)" }}
        />

        <PulseAccountabilityPanel />

        <BeatTheDeskPanel games={gamePreviews} editionDate={editionDate} results={gameResults} />

        {/* Leaderboard */}
        <LeaderboardSection />

        {/* Bracket leaderboard (playoffs) */}
        {isPlayoffsActive() && (
          <>
            <div
              className="mb-10"
              style={{ height: "1px", background: "rgba(255,255,255,0.06)" }}
            />
            <BracketLeaderboardSection />
          </>
        )}

        {/* Divider */}
        <div
          className="mb-8"
          style={{ height: "1px", background: "rgba(255,255,255,0.06)" }}
        />

        {/* How It Works */}
        <HowItWorksSection />
        </div>
        <PrivateLeagueDesk record={pickStats} asOf={editionDate} />
        {authModal}
    </ToolPageLayout>
  );
}
