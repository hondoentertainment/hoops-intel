import { useEffect, useState, useMemo } from "react";
import { getPlayerTrends, getBiggestMovers, moverDirection, type PlayerTrend } from "../lib/pulseHistory";
import { slugify } from "../lib/searchUtils";
import ToolPageLayout from "../components/ToolPageLayout";
import { DeskFilterChip } from "../components/enhanced/EnhancedUi";
import MobilePulse from "../components/mobile/MobilePulse";
import PreferencesSetup from "../components/PreferencesSetup";
import { useToast } from "../contexts/ToastContext";
import { pulseBoardRows, pulseIndexKicker } from "../lib/mobileDesk";
import { pulseIndex } from "../lib/pulseData";
import { hasPreferences } from "../lib/userPreferences";

// ═══════════════════════════════════════════════════════════
// TREND CHART — SVG sparkline with labels
// ═══════════════════════════════════════════════════════════

function TrendChart({ history, width = 200, height = 50 }: {
  history: { date: string; rank: number | null; score: number | null }[];
  width?: number;
  height?: number;
}) {
  const points = history
    .filter((h) => h.score !== null)
    .slice(0, 10)
    .reverse();
  if (points.length < 2) return null;

  const scores = points.map((p) => p.score!);
  const min = Math.min(...scores) - 5;
  const max = Math.max(...scores) + 5;
  const range = max - min || 1;

  const pathPoints = points.map((p, i) => {
    const x = (i / (points.length - 1)) * width;
    const y = height - ((p.score! - min) / range) * height;
    return `${x},${y}`;
  });

  const isUp = scores[scores.length - 1] >= scores[0];

  return (
    <svg width={width} height={height} className="flex-shrink-0">
      <defs>
        <linearGradient id={`grad-${isUp}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isUp ? "#10B981" : "#EF4444"} stopOpacity="0.3" />
          <stop offset="100%" stopColor={isUp ? "#10B981" : "#EF4444"} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon
        points={`0,${height} ${pathPoints.join(" ")} ${width},${height}`}
        fill={`url(#grad-${isUp})`}
      />
      <polyline
        points={pathPoints.join(" ")}
        fill="none"
        stroke={isUp ? "#10B981" : "#EF4444"}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx={width}
        cy={height - ((scores[scores.length - 1] - min) / range) * height}
        r="3"
        fill={isUp ? "#10B981" : "#EF4444"}
      />
    </svg>
  );
}

// ═══════════════════════════════════════════════════════════
// MOVER CARD
// ═══════════════════════════════════════════════════════════

function MoverCard({ trend }: { trend: PlayerTrend }) {
  const direction = moverDirection(trend.weeklyChange);
  if (direction === "flat") return null;
  return (
    <div
      className="glass-card rounded-lg p-4 flex items-center gap-4"
      style={{ borderLeft: `3px solid ${direction === "up" ? "#10B981" : "#EF4444"}` }}
    >
      <div
        className="w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold"
        style={{ background: direction === "up" ? "rgba(16,185,129,0.1)" : "rgba(239,68,68,0.1)", color: direction === "up" ? "#10B981" : "#EF4444" }}
      >
        {direction === "up" ? "\u2191" : "\u2193"}
      </div>
      <div className="flex-1 min-w-0">
        <a href={`/player/${slugify(trend.player)}`} className="text-sm font-semibold text-white hover:text-[var(--hi-text)] transition-colors">
          {trend.player}
        </a>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="section-label text-xs">{trend.team}</span>
          <span className="mono-data text-xs" style={{ color: direction === "up" ? "#10B981" : "#EF4444" }}>
            {direction === "up" ? "+" : ""}{Math.abs(trend.weeklyChange)} ranks
          </span>
        </div>
      </div>
      <div className="text-right">
        <div className="mono-data text-lg font-bold" style={{ color: "var(--hi-accent-text,#146a8c)" }}>#{trend.currentRank}</div>
        <div className="mono-data text-xs" style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>{trend.currentScore.toFixed(1)}</div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// PULSE HISTORY PAGE
// ═══════════════════════════════════════════════════════════

export default function PulseHistory() {
  const { toast } = useToast();
  const [sortBy, setSortBy] = useState<"rank" | "score" | "change">("rank");
  const [showMyPulse, setShowMyPulse] = useState(false);
  const [showPrefsSetup, setShowPrefsSetup] = useState(false);
  const trends = useMemo(() => getPlayerTrends(), []);
  const { risers, fallers } = useMemo(() => getBiggestMovers(), []);
  const board = useMemo(() => pulseBoardRows(pulseIndex), []);

  useEffect(() => {
    setShowMyPulse(hasPreferences());
  }, []);

  const sorted = useMemo(() => {
    const copy = [...trends];
    switch (sortBy) {
      case "rank": return copy.sort((a, b) => a.currentRank - b.currentRank);
      case "score": return copy.sort((a, b) => b.currentScore - a.currentScore);
      case "change": return copy.sort((a, b) => a.weeklyChange - b.weeklyChange);
    }
  }, [trends, sortBy]);

  return (
    <ToolPageLayout
      subtitle="PULSE INDEX HISTORY"
      sectionLabel="Rankings over time"
      title="Pulse Index History"
      description="Track how player rankings shift day to day. Trends based on recent edition data."
      shellClassName="hi-mobile-pulse"
    >
      <div className="hi-wide-only">
        {/* Biggest Movers */}
        {(risers.length > 0 || fallers.length > 0) && (
          <div className="mb-8">
            <p className="enhanced-kicker mb-3">Biggest movers this week</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="text-xs font-medium mb-2" style={{ color: "#10B981" }}>RISING</div>
                <div className="space-y-2">
                  {risers.map((t) => <MoverCard key={t.player} trend={t} />)}
                </div>
              </div>
              <div>
                <div className="text-xs font-medium mb-2" style={{ color: "#EF4444" }}>FALLING</div>
                <div className="space-y-2">
                  {fallers.map((t) => <MoverCard key={t.player} trend={t} />)}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Sort controls */}
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <span className="enhanced-kicker">Sort by</span>
          {(["rank", "score", "change"] as const).map((s) => (
            <DeskFilterChip key={s} active={sortBy === s} onClick={() => setSortBy(s)}>
              {s === "rank" ? "Rank" : s === "score" ? "Score" : "Weekly Change"}
            </DeskFilterChip>
          ))}
        </div>

        {/* Player Table */}
        <div className="space-y-3">
          {sorted.map((trend) => {
            const direction = moverDirection(trend.weeklyChange);
            return (
              <div key={trend.player} className="glass-card rounded-lg p-4">
                <div className="flex items-center gap-4">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center font-bold text-lg"
                    style={{ background: "rgba(142,200,240,0.1)", color: "var(--hi-accent-text,#146a8c)" }}
                  >
                    {trend.currentRank}
                  </div>
                  <div className="flex-1 min-w-0">
                    <a href={`/player/${slugify(trend.player)}`} className="text-sm font-semibold text-white hover:text-[var(--hi-text)] transition-colors">
                      {trend.player}
                    </a>
                    <div className="flex items-center gap-3 mt-0.5">
                      <a href={`/team/${trend.team}`} className="section-label text-xs hover:text-[var(--hi-text)]">{trend.team}</a>
                      <span className="mono-data text-xs" style={{ color: "var(--hi-accent-text,#146a8c)" }}>{trend.currentScore.toFixed(1)}</span>
                      {direction !== "flat" && (
                        <span
                          className="mono-data text-xs"
                          style={{ color: direction === "up" ? "#10B981" : "#EF4444" }}
                        >
                          {direction === "up" ? "\u2191" : "\u2193"}{Math.abs(trend.weeklyChange)}
                        </span>
                      )}
                    </div>
                  </div>
                  <TrendChart history={trend.history} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="hi-narrow-only">
        <MobilePulse
          kicker={pulseIndexKicker()}
          rows={board}
          risers={risers}
          fallers={fallers}
          trends={trends}
          showMyPulse={showMyPulse}
          onSetMyPulse={() => setShowPrefsSetup(true)}
        />
      </div>
      {showPrefsSetup && (
        <PreferencesSetup
          onClose={() => setShowPrefsSetup(false)}
          onSave={() => {
            setShowPrefsSetup(false);
            setShowMyPulse(true);
            toast("My Pulse preferences saved");
          }}
        />
      )}
    </ToolPageLayout>
  );
}
