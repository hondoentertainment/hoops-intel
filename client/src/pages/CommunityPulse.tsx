// Community Pulse Vote Page — Your Rankings vs. AI
// Route: /community-pulse

import { useState, useCallback, useEffect, useMemo } from "react";
import ToolPageLayout from "../components/ToolPageLayout";
import { WeeklyCadence } from "../components/WeeklyCadence";
import {
  communityPulseData,
  MVP_LADDER_SCORE_NOTE,
  NO_MEANINGFUL_DISAGREEMENT,
  scoreRanks,
  voteKey,
  votesByCommunityRank,
  type CommunityBiggestDisagreement,
} from "../lib/communityPulseView";
import { ratablePlayers } from "../lib/communityRatablePlayers";
import { hydrateLeagueRecordCopy, resolvedTeamRecordMap } from "../lib/teamRecords";
import { useStandings } from "../lib/useStandings";
import { weeklyCadence } from "../lib/weeklyCadence";
import { weeklyPageChrome } from "../lib/weeklySnapshot";

// ═══════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════

interface UserVote {
  player: string;
  score: number; // 1-10
}

const VOTE_STORAGE_KEY = "hoops-intel-community-votes";

function loadVotes(): UserVote[] {
  try {
    if (typeof localStorage === "undefined") return [];
    const raw = localStorage.getItem(VOTE_STORAGE_KEY);
    if (raw) return JSON.parse(raw) as UserVote[];
  } catch { /* ignore */ }
  return [];
}

function saveVotes(votes: UserVote[]) {
  try {
    localStorage.setItem(VOTE_STORAGE_KEY, JSON.stringify(votes));
  } catch { /* ignore */ }
}

// ═══════════════════════════════════════════════════════════
// GAP INDICATOR
// ═══════════════════════════════════════════════════════════

function GapIndicator({ gap }: { gap: number }) {
  const absGap = Math.abs(gap);
  const color = gap > 0
    ? "var(--hi-success,#1B7A45)"
    : gap < 0
      ? "var(--hi-danger,#9B2C2C)"
      : "var(--hi-muted,#686359)";
  const label = gap > 0 ? `+${gap.toFixed(1)}` : gap < 0 ? gap.toFixed(1) : "0";
  const barWidth = Math.min(100, absGap * 8);

  return (
    <div className="flex items-center gap-2">
      <div
        className="flex-1 rounded-full overflow-hidden relative"
        style={{ height: "4px", background: "var(--hi-surface-2,#EFECE4)" }}
      >
        <div
          className="absolute top-0 h-full w-px"
          style={{ left: "50%", background: "var(--hi-control-border,#827C70)" }}
        />
        {/* Gap bar */}
        <div
          className="absolute top-0 h-full rounded-full transition-all"
          style={{
            left: gap >= 0 ? "50%" : `${50 - barWidth / 2}%`,
            width: `${barWidth / 2}%`,
            background: color,
          }}
        />
      </div>
      <span
        className="text-xs font-bold tabular-nums w-10 text-right"
        style={{ color, fontFamily: "var(--hi-font-mono)" }}
      >
        {label}
      </span>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// SCORE BAR
// ═══════════════════════════════════════════════════════════

function ScoreBar({ value, max, color, label }: { value: number; max: number; color: string; label: string }) {
  const pct = Math.round((value / max) * 100);
  return (
    <div className="flex items-center gap-2">
      <span
        className="text-xs w-24 text-right uppercase tracking-wider"
        style={{ color: "var(--hi-muted,#686359)", fontFamily: "var(--hi-font-body)" }}
      >
        {label}
      </span>
      <div
        className="flex-1 rounded-full overflow-hidden"
        style={{ height: "6px", background: "var(--hi-surface-2,#EFECE4)" }}
      >
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
      <span
        className="text-xs font-bold tabular-nums w-10 text-right"
        style={{ color: "var(--hi-text,#14120B)", fontFamily: "var(--hi-font-mono)" }}
      >
        {value.toFixed(1)}
      </span>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// VOTING SECTION
// ═══════════════════════════════════════════════════════════

function VotingSection({ onSubmit }: { onSubmit: () => void }) {
  const [scores, setScores] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const existing = loadVotes();
    if (!existing.length) return;
    const initialScores: Record<string, number> = {};
    for (const v of existing) initialScores[v.player] = v.score;
    setScores(initialScores);
    setSubmitted(true);
  }, []);

  const handleScore = useCallback((player: string, score: number) => {
    setScores((prev) => ({ ...prev, [player]: Math.max(1, Math.min(10, score)) }));
  }, []);

  const handleSubmit = () => {
    const votes: UserVote[] = Object.entries(scores)
      .filter(([, s]) => s > 0)
      .map(([player, score]) => ({ player, score }));
    saveVotes(votes);
    setSubmitted(true);
    onSubmit();
  };

  const votedCount = Object.keys(scores).filter((k) => scores[k] > 0).length;

  if (submitted) {
    return (
      <div
        className="enhanced-card text-center"
        style={{ borderColor: "var(--hi-control-border,#827C70)", padding: "24px" }}
      >
        <h3
          className="text-base font-bold"
          style={{ color: "var(--hi-success,#1B7A45)", fontFamily: "var(--hi-font-body)", marginBottom: "4px" }}
        >
          Vote Submitted
        </h3>
        <p
          className="text-sm"
          style={{ color: "var(--hi-muted,#686359)", fontFamily: "var(--hi-font-body)", marginBottom: "12px" }}
        >
          You rated {votedCount} player{votedCount !== 1 ? "s" : ""}. Your ratings stay in this browser.
        </p>
        <button
          onClick={() => setSubmitted(false)}
          type="button"
          className="text-sm font-semibold rounded-lg transition-all hover:opacity-80 min-h-11"
          style={{
            background: "var(--hi-surface-2,#EFECE4)",
            color: "var(--hi-text,#14120B)",
            border: "1px solid var(--hi-control-border,#827C70)",
            fontFamily: "var(--hi-font-body)",
            padding: "0 16px",
          }}
        >
          Update Votes
        </button>
      </div>
    );
  }

  return (
    <div
      className="enhanced-card overflow-hidden"
      style={{ borderColor: "var(--hi-control-border,#827C70)" }}
    >
      <div
        className="border-b"
        style={{ borderColor: "var(--hi-hairline,#E4E0D6)", padding: "16px 20px" }}
      >
        <h2
          className="text-sm font-bold uppercase tracking-wider"
          style={{ color: "var(--hi-brand,#C8102E)", fontFamily: "var(--hi-font-display)" }}
        >
          Rate Players (1-10)
        </h2>
        <p
          className="text-sm"
          style={{ color: "var(--hi-muted,#686359)", fontFamily: "var(--hi-font-body)", marginTop: "4px" }}
        >
          Rate each player's current form. 10 = elite, 1 = struggling.
        </p>
      </div>

      <div className="divide-y" style={{ borderColor: "var(--hi-hairline,#E4E0D6)" }}>
        {ratablePlayers.map((p) => (
          <div
            key={p.player}
            className="flex flex-col gap-2"
            style={{ borderColor: "var(--hi-hairline,#E4E0D6)", padding: "12px 20px" }}
          >
            <div>
              <div
                className="text-sm font-semibold"
                style={{ color: "var(--hi-text,#14120B)", fontFamily: "var(--hi-font-body)" }}
              >
                {p.player}
              </div>
              <div
                className="text-xs"
                style={{ color: "var(--hi-muted,#686359)", fontFamily: "var(--hi-font-mono)" }}
              >
                {p.team}
              </div>
            </div>

            <div className="grid grid-cols-5 gap-1">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => {
                const isSelected = scores[p.player] === n;
                return (
                  <button
                    key={n}
                    type="button"
                    onClick={() => handleScore(p.player, n)}
                    className="min-h-11 w-full rounded text-xs font-bold transition-all"
                    style={{
                      background: isSelected
                        ? n >= 8 ? "rgba(16,185,129,0.18)" : n >= 5 ? "rgba(142,200,240,0.22)" : "rgba(244,63,94,0.16)"
                        : "transparent",
                      color: isSelected
                        ? n >= 8 ? "#047857" : n >= 5 ? "var(--hi-accent-text,#146a8c)" : "#BE123C"
                        : "var(--hi-text,#0a0a0a)",
                      border: `1px solid ${isSelected
                        ? n >= 8 ? "rgba(16,185,129,0.4)" : n >= 5 ? "rgba(20,106,140,0.35)" : "rgba(244,63,94,0.4)"
                        : "var(--hi-pill-border, rgba(10,10,10,0.16))"
                      }`,
                      fontFamily: "var(--hi-font-mono)",
                    }}
                  >
                    {n}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div
        className="flex items-center justify-between border-t"
        style={{ borderColor: "var(--hi-hairline,#E4E0D6)", padding: "16px 20px" }}
      >
        <span
          className="text-sm"
          style={{ color: "var(--hi-muted,#686359)", fontFamily: "var(--hi-font-body)" }}
        >
          {votedCount} of {ratablePlayers.length} rated
        </span>
        <button
          onClick={handleSubmit}
          disabled={votedCount === 0}
          type="button"
          className="rounded-lg text-sm font-bold uppercase tracking-wider transition-all min-h-11"
          style={{
            background: votedCount > 0 ? "var(--hi-brand,#C8102E)" : "var(--hi-surface-2,#EFECE4)",
            color: votedCount > 0 ? "var(--hi-cta-ink,#F6F4EF)" : "var(--hi-muted,#686359)",
            border: "1px solid var(--hi-control-border,#827C70)",
            fontFamily: "var(--hi-font-display)",
            cursor: votedCount > 0 ? "pointer" : "not-allowed",
            padding: "0 24px",
          }}
        >
          Submit Vote
        </button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════

function BiggestDisagreementCard({ pick }: { pick: CommunityBiggestDisagreement | null }) {
  return (
    <section
      className="enhanced-card"
      data-testid="biggest-disagreement"
      aria-label="Biggest disagreement"
      style={{ borderColor: "var(--hi-control-border,#827C70)", padding: "20px 24px" }}
    >
      <h2
        className="text-sm font-bold uppercase tracking-wider"
        style={{ color: "var(--hi-brand,#C8102E)", fontFamily: "var(--hi-font-display)", marginBottom: "8px" }}
      >
        Biggest Disagreement
      </h2>
      {pick ? (
        <>
          <p
            className="text-base font-bold"
            data-testid="biggest-disagreement-player"
            style={{ color: "var(--hi-text,#14120B)", fontFamily: "var(--hi-font-body)", marginBottom: "4px" }}
          >
            {pick.player}
          </p>
          <p
            className="text-sm leading-relaxed"
            data-testid="biggest-disagreement-copy"
            style={{ color: "var(--hi-muted,#686359)", fontFamily: "var(--hi-font-body)" }}
          >
            Community rank: <span className="font-bold" style={{ color: "var(--hi-text,#14120B)" }}>#{pick.communityRank}</span>
            {" \u00B7 "}
            AI rank: <span className="font-bold" style={{ color: "var(--hi-text,#14120B)" }}>#{pick.aiRank}</span>
            {" \u00B7 "}
            {pick.direction}
          </p>
        </>
      ) : (
        <p
          className="text-sm leading-relaxed"
          data-testid="biggest-disagreement-empty"
          style={{ color: "var(--hi-muted,#686359)", fontFamily: "var(--hi-font-body)" }}
        >
          {NO_MEANINGFUL_DISAGREEMENT}
        </p>
      )}
    </section>
  );
}

export default function CommunityPulse() {
  const [, setRefresh] = useState(0);
  const data = communityPulseData;
  const { weekLabel } = weeklyPageChrome(data.generatedDate, data.weekLabel);
  const { data: standings } = useStandings();
  const liveRecords = useMemo(() => resolvedTeamRecordMap(standings), [standings]);
  const narrative = hydrateLeagueRecordCopy(data.narrative, liveRecords);
  const snapshotShort = weeklyCadence(data.generatedDate)?.snapshotShort ?? data.displayDate;
  const spursRecord = liveRecords.get("SAS");
  const sortedByCommunity = votesByCommunityRank(data.votes);
  const communityRanks = scoreRanks(data.votes, "communityScore");
  const aiRanks = scoreRanks(data.votes, "aiScore");

  return (
    <ToolPageLayout
      subtitle="COMMUNITY PULSE"
      sectionLabel="Community Pulse"
      title="Your rankings vs. AI"
      description={`${weekLabel} · ${MVP_LADDER_SCORE_NOTE}`}
      maxWidth="md"
    >
      <div className="flex flex-col gap-6">
        <WeeklyCadence
          generatedDate={data.generatedDate}
          liveRecord={spursRecord ? `SAS ${spursRecord}` : null}
        />
        <p
          className="text-sm m-0"
          style={{ color: "var(--hi-muted,#686359)", fontFamily: "var(--hi-font-body)" }}
        >
          This board is not a vote count.
        </p>

        <VotingSection onSubmit={() => setRefresh((r) => r + 1)} />

        <BiggestDisagreementCard pick={data.biggestDisagreement} />

        <div>
          <h2
            className="text-sm font-bold uppercase tracking-wider"
            style={{ color: "var(--hi-brand,#C8102E)", fontFamily: "var(--hi-font-display)", marginBottom: "8px" }}
          >
            Community vs. AI Rankings
          </h2>
          <p
            className="text-sm leading-relaxed"
            style={{ color: "var(--hi-muted,#686359)", fontFamily: "var(--hi-font-body)", marginBottom: "16px" }}
          >
            Ladder scores are estimated from the weekly MVP rank, not from votes. Tied scores share a rank.
          </p>

          <div className="flex flex-col gap-2">
            {sortedByCommunity.map((vote) => {
              const key = voteKey(vote);
              const communityRank = communityRanks.get(key) ?? 0;
              const aiRank = aiRanks.get(key) ?? 0;
              const rankDiff = aiRank - communityRank;

              return (
                <div
                  key={key}
                  className="enhanced-card"
                  style={{ borderColor: "var(--hi-control-border,#827C70)", padding: "16px 20px" }}
                >
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1" style={{ marginBottom: "8px" }}>
                    <div
                      className="flex-shrink-0 min-h-11 min-w-11 rounded-lg flex items-center justify-center font-bold text-sm"
                      style={{
                        background: "var(--hi-surface-2,#EFECE4)",
                        color: "var(--hi-text,#14120B)",
                        fontFamily: "var(--hi-font-display)",
                        border: "1px solid var(--hi-control-border,#827C70)",
                      }}
                    >
                      {communityRank}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className="text-sm font-semibold"
                          style={{ color: "var(--hi-text,#14120B)", fontFamily: "var(--hi-font-body)" }}
                        >
                          {vote.player}
                        </span>
                        <span
                          className="text-xs"
                          style={{ color: "var(--hi-muted,#686359)", fontFamily: "var(--hi-font-mono)" }}
                        >
                          {vote.team}
                        </span>
                      </div>
                    </div>

                    {rankDiff !== 0 && (
                      <span
                        className="text-xs font-bold rounded shrink-0"
                        style={{
                          background: rankDiff > 0 ? "var(--hi-canvas-soft,#FBF9F4)" : "var(--hi-brand-soft,#F8E6E8)",
                          color: rankDiff > 0 ? "var(--hi-success,#1B7A45)" : "var(--hi-danger,#9B2C2C)",
                          fontFamily: "var(--hi-font-display)",
                          border: "1px solid var(--hi-control-border,#827C70)",
                          padding: "4px 8px",
                        }}
                      >
                        {rankDiff > 0 ? `\u2191${rankDiff}` : `\u2193${Math.abs(rankDiff)}`} vs AI
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col gap-1">
                    <ScoreBar value={vote.communityScore} max={100} color="var(--hi-amber-display,#8A5A00)" label="MVP ladder" />
                    <ScoreBar value={vote.aiScore} max={100} color="var(--hi-brand,#C8102E)" label="AI Pulse" />
                  </div>

                  <div style={{ marginTop: "8px" }}>
                    <GapIndicator gap={vote.gap} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <section
          className="enhanced-card"
          style={{ borderColor: "var(--hi-control-border,#827C70)", padding: "20px 24px" }}
        >
          <h2
            className="text-sm font-bold uppercase tracking-wider"
            style={{ color: "var(--hi-brand,#C8102E)", fontFamily: "var(--hi-font-display)", marginBottom: "12px" }}
          >
            Weekly Narrative
          </h2>
          <p
            className="hi-weekly-snapshot-badge"
            data-testid="weekly-narrative-badge"
          >
            Weekly snapshot · Generated {snapshotShort}
          </p>
          <p
            className="text-sm leading-relaxed"
            data-testid="weekly-narrative"
            style={{ color: "var(--hi-muted,#686359)", fontFamily: "var(--hi-font-body)" }}
          >
            {narrative}
          </p>
        </section>
      </div>
    </ToolPageLayout>
  );
}
