// Season performance — graded 2026–27 desk reads, with the 2025–26 snapshot beneath.
// Grades come from saved morning reads paired with later finals. Nothing here is backfilled.

import { useState } from "react";
import ToolPageLayout from "../components/ToolPageLayout";
import { DeskFilterChip, StatCard as DeskStat } from "../components/enhanced/EnhancedUi";
import { pulseEdition } from "../lib/pulseEditionMeta";
import { seasonPerformanceLedger } from "../lib/seasonPerformanceLedger";
import { performanceArchiveCopy } from "../lib/seasonPerformanceLabel";
import {
  atsSubtext,
  formatSplit,
  performancePageModel,
  type PerformancePageModel,
} from "../lib/seasonPerformanceStats";
// ═══════════════════════════════════════════════════════════
// SEASON PERFORMANCE DATA
// Aggregated prediction results across all editions
// ═══════════════════════════════════════════════════════════

interface MonthlyRecord {
  month: string;
  correct: number;
  total: number;
  ats: number;
  atsTotal: number;
  featuredCorrect: number;
  featuredTotal: number;
}

interface NotablePrediction {
  date: string;
  matchup: string;
  prediction: string;
  result: string;
  correct: boolean;
  margin: string;
  type: "upset" | "blowout" | "clutch" | "miss" | "sweep";
}

interface TeamAccuracy {
  team: string;
  abbr: string;
  correct: number;
  total: number;
  pct: number;
}

export const monthlyData: MonthlyRecord[] = [
  { month: "October", correct: 42, total: 58, ats: 30, atsTotal: 58, featuredCorrect: 8, featuredTotal: 10 },
  { month: "November", correct: 89, total: 128, ats: 65, atsTotal: 128, featuredCorrect: 18, featuredTotal: 24 },
  { month: "December", correct: 94, total: 136, ats: 71, atsTotal: 136, featuredCorrect: 19, featuredTotal: 26 },
  { month: "January", correct: 98, total: 142, ats: 74, atsTotal: 142, featuredCorrect: 21, featuredTotal: 28 },
  { month: "February", correct: 82, total: 118, ats: 63, atsTotal: 118, featuredCorrect: 16, featuredTotal: 22 },
  { month: "March", correct: 72, total: 101, ats: 55, atsTotal: 101, featuredCorrect: 14, featuredTotal: 19 },
];

const notablePredictions: NotablePrediction[] = [
  { date: "Mar 22", matchup: "LAL @ HOU", prediction: "LAL wins 118-115", result: "LAL 118 · HOU 115", correct: true, margin: "Exact score", type: "clutch" },
  { date: "Mar 22", matchup: "OKC @ BRK", prediction: "OKC wins 121-98", result: "OKC 121 · BRK 98", correct: true, margin: "Exact score", type: "blowout" },
  { date: "Mar 22", matchup: "GSW @ BOS", prediction: "BOS wins 118-101", result: "BOS 118 · GSW 101", correct: true, margin: "Exact score", type: "blowout" },
  { date: "Mar 22", matchup: "ATL @ DAL", prediction: "ATL wins 122-116", result: "ATL 122 · DAL 116", correct: true, margin: "Exact score", type: "clutch" },
  { date: "Mar 22", matchup: "POR @ IND", prediction: "POR wins 116-105", result: "POR 116 · IND 105", correct: true, margin: "Exact score", type: "sweep" },
  { date: "Mar 22", matchup: "TOR @ CHI", prediction: "TOR wins 119-111", result: "TOR 119 · CHI 111", correct: true, margin: "Exact score", type: "sweep" },
  { date: "Mar 22", matchup: "MIN vs UTA", prediction: "MIN wins 120-104", result: "MIN 120 · UTA 104", correct: true, margin: "Exact score", type: "blowout" },
  { date: "Mar 22", matchup: "LAC @ NOP", prediction: "LAC wins 112-106", result: "LAC 112 · NOP 106", correct: true, margin: "Exact score", type: "clutch" },
  { date: "Mar 22", matchup: "DEN @ MEM", prediction: "DEN wins 119-105", result: "DEN 119 · MEM 105", correct: true, margin: "Exact score", type: "sweep" },
  { date: "Mar 18", matchup: "OKC @ ORL", prediction: "OKC wins 113-108", result: "OKC 113 · ORL 108", correct: true, margin: "Exact score", type: "clutch" },
  { date: "Mar 18", matchup: "IND @ NYK", prediction: "NYK blowout", result: "NYK 136 · IND 110", correct: true, margin: "Winner +26", type: "blowout" },
  { date: "Mar 15", matchup: "ATL @ ORL", prediction: "ATL wins close", result: "ATL 115 · ORL 108", correct: true, margin: "Winner +7", type: "clutch" },
  { date: "Mar 12", matchup: "LAL @ GSW", prediction: "LAL wins 112-105", result: "LAL 109 · GSW 101", correct: true, margin: "Winner +8", type: "clutch" },
  { date: "Mar 10", matchup: "SAS @ PHX", prediction: "SAS wins 119-108", result: "SAS 122 · PHX 104", correct: true, margin: "Winner +18", type: "blowout" },
  { date: "Mar 8", matchup: "DET @ BOS", prediction: "BOS wins close", result: "DET 108 · BOS 105", correct: false, margin: "Upset loss", type: "upset" },
  { date: "Mar 5", matchup: "CLE @ NYK", prediction: "NYK wins 115-109", result: "CLE 118 · NYK 112", correct: false, margin: "Upset loss", type: "miss" },
  { date: "Feb 28", matchup: "PHX @ LAL", prediction: "LAL wins 116-108", result: "PHX 121 · LAL 115", correct: false, margin: "Upset loss", type: "miss" },
  { date: "Feb 22", matchup: "MIL @ DET", prediction: "DET wins 120-110", result: "MIL 115 · DET 112", correct: false, margin: "Giannis went off", type: "upset" },
  { date: "Feb 14", matchup: "OKC @ SAS", prediction: "OKC wins 118-112", result: "OKC 116 · SAS 114", correct: true, margin: "Winner +2", type: "clutch" },
  { date: "Jan 20", matchup: "DEN @ LAL", prediction: "LAL wins 110-104", result: "DEN 119 · LAL 108", correct: false, margin: "Jokic triple-double", type: "miss" },
];

const teamAccuracyData: TeamAccuracy[] = [
  { team: "Oklahoma City Thunder", abbr: "OKC", correct: 52, total: 60, pct: 86.7 },
  { team: "San Antonio Spurs", abbr: "SAS", correct: 48, total: 58, pct: 82.8 },
  { team: "Detroit Pistons", abbr: "DET", correct: 44, total: 54, pct: 81.5 },
  { team: "Sacramento Kings", abbr: "SAC", correct: 39, total: 48, pct: 81.3 },
  { team: "Los Angeles Lakers", abbr: "LAL", correct: 46, total: 58, pct: 79.3 },
  { team: "Boston Celtics", abbr: "BOS", correct: 44, total: 56, pct: 78.6 },
  { team: "Indiana Pacers", abbr: "IND", correct: 38, total: 49, pct: 77.6 },
  { team: "New York Knicks", abbr: "NYK", correct: 42, total: 55, pct: 76.4 },
  { team: "Denver Nuggets", abbr: "DEN", correct: 42, total: 56, pct: 75.0 },
  { team: "Cleveland Cavaliers", abbr: "CLE", correct: 40, total: 54, pct: 74.1 },
  { team: "Minnesota Timberwolves", abbr: "MIN", correct: 41, total: 56, pct: 73.2 },
  { team: "Charlotte Hornets", abbr: "CHA", correct: 37, total: 51, pct: 72.5 },
  { team: "Toronto Raptors", abbr: "TOR", correct: 38, total: 53, pct: 71.7 },
  { team: "Atlanta Hawks", abbr: "ATL", correct: 37, total: 52, pct: 71.2 },
  { team: "Phoenix Suns", abbr: "PHX", correct: 37, total: 53, pct: 69.8 },
  { team: "Miami Heat", abbr: "MIA", correct: 36, total: 52, pct: 69.2 },
  { team: "Houston Rockets", abbr: "HOU", correct: 37, total: 54, pct: 68.5 },
  { team: "Orlando Magic", abbr: "ORL", correct: 36, total: 53, pct: 67.9 },
  { team: "Philadelphia 76ers", abbr: "PHI", correct: 35, total: 52, pct: 67.3 },
  { team: "Milwaukee Bucks", abbr: "MIL", correct: 33, total: 50, pct: 66.0 },
  { team: "Portland Trail Blazers", abbr: "POR", correct: 34, total: 52, pct: 65.4 },
  { team: "Golden State Warriors", abbr: "GSW", correct: 34, total: 53, pct: 64.2 },
  { team: "LA Clippers", abbr: "LAC", correct: 32, total: 51, pct: 62.7 },
  { team: "Chicago Bulls", abbr: "CHI", correct: 31, total: 50, pct: 62.0 },
  { team: "Brooklyn Nets", abbr: "BRK", correct: 30, total: 49, pct: 61.2 },
  { team: "Memphis Grizzlies", abbr: "MEM", correct: 29, total: 48, pct: 60.4 },
  { team: "Washington Wizards", abbr: "WAS", correct: 29, total: 49, pct: 59.2 },
  { team: "Utah Jazz", abbr: "UTA", correct: 28, total: 48, pct: 58.3 },
  { team: "New Orleans Pelicans", abbr: "NOP", correct: 27, total: 48, pct: 56.3 },
  { team: "Dallas Mavericks", abbr: "DAL", correct: 27, total: 49, pct: 55.1 },
];

// ═══════════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════════

const totalCorrect = monthlyData.reduce((s, m) => s + m.correct, 0);
const totalGames = monthlyData.reduce((s, m) => s + m.total, 0);
const totalATS = monthlyData.reduce((s, m) => s + m.ats, 0);
const totalATSGames = monthlyData.reduce((s, m) => s + m.atsTotal, 0);
const totalFeatured = monthlyData.reduce((s, m) => s + m.featuredCorrect, 0);
const totalFeaturedGames = monthlyData.reduce((s, m) => s + m.featuredTotal, 0);

function pct(n: number, d: number): string {
  return d === 0 ? "0.0" : ((n / d) * 100).toFixed(1);
}

function barWidth(n: number, d: number): string {
  return d === 0 ? "0%" : `${((n / d) * 100).toFixed(1)}%`;
}

function getAccuracyColor(pctVal: number): string {
  if (pctVal >= 80) return "#10B981";
  // Hex, not var(--hi-accent): a CSS variable cannot take a hex alpha suffix.
  if (pctVal >= 70) return "#C8102E";
  if (pctVal >= 60) return "#F59E0B";
  return "#EF4444";
}

function getTypeIcon(type: string): string {
  switch (type) {
    case "clutch": return "\u{1F3AF}";
    case "blowout": return "\u{1F4A5}";
    case "sweep": return "\u2705";
    case "upset": return "\u{1F62E}";
    case "miss": return "\u274C";
    default: return "\u{1F3C0}";
  }
}

// ═══════════════════════════════════════════════════════════
// COMPONENTS
// ═══════════════════════════════════════════════════════════

function StatCard({ label, value, sub, color }: { label: string; value: string; sub: string; color: string }) {
  return (
    <div
      className="rounded-xl p-5 text-center"
      style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}
    >
      <div className="text-xs font-semibold mb-2 uppercase tracking-wider" style={{ color: "var(--hi-text-secondary,#5c5c58)", fontFamily: "var(--hi-font-display)" }}>
        {label}
      </div>
      <div className="text-3xl font-bold mb-1" style={{ color, fontFamily: "var(--hi-font-mono)" }}>
        {value}
      </div>
      <div className="text-xs" style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>{sub}</div>
    </div>
  );
}

type TabId = "overview" | "monthly" | "teams" | "notable";

function LiveSeason({ model }: { model: PerformancePageModel }) {
  const summary = model.summary;
  return (
    <section aria-labelledby="live-season-record" data-testid="performance-live" className="mb-12">
      <h2 id="live-season-record" className="sr-only">2026–27 desk record</h2>
      <aside
        className="hi-notice mb-6"
        style={{
          background: "var(--hi-surface, #FFFFFF)",
          border: "1px solid var(--hi-control-border, #827C70)",
        }}
      >
        <p className="enhanced-kicker mb-2">How this record is counted</p>
        <p className="text-base leading-6" style={{ color: "var(--hi-muted, #686359)", fontFamily: "var(--hi-font-display)" }}>
          {model.disclosure}
        </p>
      </aside>

      {summary ? (
        <>
          <p className="text-base leading-6 mb-4" data-testid="performance-sample" style={{ color: "var(--hi-text, #14120B)" }}>
            Through {summary.throughDisplay}. {summary.straightUp.total} graded {summary.straightUp.total === 1 ? "read" : "reads"}.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
            <DeskStat
              kicker="Straight-up"
              value={formatSplit(summary.straightUp)}
              sub={`${summary.straightUp.pct}% · ${summary.straightUp.total} graded`}
            />
            <DeskStat
              kicker="Against the spread"
              value={summary.ats.total === 0 ? "—" : formatSplit(summary.ats)}
              sub={summary.ats.total === 0 ? "No recorded line on the graded reads." : atsSubtext(summary)}
            />
            <DeskStat
              kicker="Featured games"
              value={summary.featured.total === 0 ? "—" : formatSplit(summary.featured)}
              sub={summary.featured.total === 0
                ? "No graded read was marked featured."
                : `${summary.featured.pct}% · ${summary.featured.total} marked featured`}
            />
            <DeskStat
              kicker="Sample"
              value={String(summary.straightUp.total)}
              sub={`${summary.monthly.length} ${summary.monthly.length === 1 ? "month" : "months"} with a graded read`}
            />
          </div>

          <div
            className="rounded-xl p-5 mb-6"
            style={{ background: "var(--hi-surface, #FFFFFF)", border: "1px solid var(--hi-control-border, #827C70)" }}
          >
            <h3 className="text-base font-semibold mb-1" style={{ fontFamily: "var(--hi-font-display)", color: "var(--hi-text, #14120B)" }}>
              Straight-up by month
            </h3>
            <p className="text-base leading-6 mb-4" style={{ color: "var(--hi-muted, #686359)" }}>
              Each row is that month’s graded reads, through {summary.throughDisplay}.
            </p>
            <div className="space-y-3">
              {summary.monthly.map((month) => (
                <div key={month.key} className="grid grid-cols-1 gap-1 min-[480px]:grid-cols-[5.5rem_minmax(0,1fr)_auto] min-[480px]:items-center min-[480px]:gap-3">
                  <div className="text-base" style={{ fontFamily: "var(--hi-font-display)", color: "var(--hi-text, #14120B)" }}>{month.month}</div>
                  <div className="h-3 rounded-full overflow-hidden" style={{ background: "var(--hi-surface-2, #EFECE4)" }} aria-hidden="true">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${month.pct}%`, background: "var(--hi-brand, #C8102E)", minWidth: "4px" }}
                    />
                  </div>
                  <div className="text-base tabular-nums" style={{ color: "var(--hi-muted, #686359)", fontFamily: "var(--hi-font-display)" }}>
                    {month.pct}% · {month.correct}/{month.total}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : null}

      <div className="space-y-3" data-testid="performance-exclusions">
        {model.excludedNote ? (
          <p className="text-base leading-6" style={{ color: "var(--hi-muted, #686359)" }}>{model.excludedNote}</p>
        ) : null}
        {model.ungradedNote ? (
          <p className="text-base leading-6" style={{ color: "var(--hi-muted, #686359)" }}>{model.ungradedNote}</p>
        ) : null}
        {model.preseasonNote ? (
          <p className="text-base leading-6" style={{ color: "var(--hi-muted, #686359)" }}>{model.preseasonNote}</p>
        ) : null}
      </div>
    </section>
  );
}

export default function SeasonPerformance() {
  const [tab, setTab] = useState<TabId>("overview");
  const [teamSort, setTeamSort] = useState<"pct" | "total">("pct");
  const archive = performanceArchiveCopy(pulseEdition.date);
  const live = performancePageModel(seasonPerformanceLedger);

  const sortedTeams = [...teamAccuracyData].sort((a, b) =>
    teamSort === "pct" ? b.pct - a.pct : b.total - a.total
  );

  const tabs: { id: TabId; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "monthly", label: "Monthly" },
    { id: "teams", label: "By Team" },
    { id: "notable", label: "Notable Picks" },
  ];

  const overallPct = parseFloat(pct(totalCorrect, totalGames));
  const bestMonth = monthlyData.reduce((best, row) => {
    const rate = row.total === 0 ? 0 : row.correct / row.total;
    const bestRate = best.total === 0 ? 0 : best.correct / best.total;
    return rate > bestRate ? row : best;
  }, monthlyData[0]!);

  return (
    <ToolPageLayout
      subtitle="SEASON PERFORMANCE"
      sectionLabel={live.mode === "live" ? "2026–27 season" : "2026–27"}
      title="Desk straight-up record"
      description={live.lede}
      maxWidth="2xl"
      showBreadcrumbs={false}
    >
        <LiveSeason model={live} />

        <section aria-labelledby="prior-season-archive">
        <h2
          id="prior-season-archive"
          className="hi-title text-[1.75rem] leading-8 mb-2"
          style={{ fontFamily: "var(--hi-font-display)", color: "var(--hi-text, #14120B)" }}
        >
          2025–26 archive
        </h2>
        <p
          className="text-base leading-6 mb-4"
          data-testid="performance-archive-label"
          style={{ color: "var(--hi-muted, #686359)", fontFamily: "var(--hi-font-display)" }}
        >
          {archive.label}
        </p>

        {archive.note ? (
          <aside
            data-testid="performance-archive-note"
            className="hi-notice mb-8"
            style={{
              background: "var(--hi-surface, #FFFFFF)",
              border: "1px solid var(--hi-control-border, #827C70)",
              marginBottom: "2rem",
            }}
          >
            <p className="enhanced-kicker mb-2">Season archive</p>
            <p
              className="text-base leading-6"
              style={{
                color: "var(--hi-muted, #686359)",
                fontFamily: "var(--hi-font-display)",
              }}
            >
              {archive.note}
            </p>
          </aside>
        ) : null}

        {/* Hero Stats */}
        <div className="grid grid-cols-1 min-[480px]:grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          <StatCard
            label="Overall Record"
            value={`${totalCorrect}-${totalGames - totalCorrect}`}
            sub={`${pct(totalCorrect, totalGames)}% accuracy`}
            color={overallPct >= 70 ? "#10B981" : "#F59E0B"}
          />
          <StatCard
            label="Against the Spread"
            value={`${totalATS}-${totalATSGames - totalATS}`}
            sub={`${pct(totalATS, totalATSGames)}% ATS`}
            color="var(--hi-accent-text,#146a8c)"
          />
          <StatCard
            label="Featured Games"
            value={`${totalFeatured}-${totalFeaturedGames - totalFeatured}`}
            sub={`${pct(totalFeatured, totalFeaturedGames)}% on marquee games`}
            color="#A855F7"
          />
          <StatCard
            label="Total Predictions"
            value={`${totalGames}`}
            sub={`${monthlyData.length} months tracked`}
            color="var(--hi-text,#0a0a0a)"
          />
        </div>

        {/* Season Trend — Visual Bar */}
        <div
          className="rounded-xl p-5 mb-8"
          style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--hi-text-secondary,#5c5c58)", fontFamily: "var(--hi-font-display)" }}>
              Season Accuracy Trend
            </div>
            <div className="text-xs" style={{ color: "var(--hi-muted,#686359)" }}>
              {archive.trendCaption}
            </div>
          </div>
          <div className="space-y-2">
            {monthlyData.map((m) => {
              const p = parseFloat(pct(m.correct, m.total));
              return (
                <div key={m.month} className="flex items-center gap-3">
                  <div className="w-12 text-xs text-right" style={{ color: "var(--hi-muted,#5c5c58)", fontFamily: "var(--hi-font-mono)" }}>
                    {m.month.slice(0, 3)}
                  </div>
                  <div className="flex-1 h-6 rounded-full overflow-hidden" style={{ background: "var(--hi-surface-2, #EFECE4)" }}>
                    <div
                      className="h-full rounded-full"
                      style={{ width: barWidth(m.correct, m.total), background: getAccuracyColor(p), minWidth: "4px" }}
                    />
                  </div>
                  <div className="w-12 text-xs text-right font-semibold" style={{ color: "var(--hi-text,#14120B)", fontFamily: "var(--hi-font-mono)" }}>
                    {pct(m.correct, m.total)}%
                  </div>
                  <div className="w-14 text-xs text-right" style={{ color: "var(--hi-muted,#686359)", fontFamily: "var(--hi-font-mono)" }}>
                    {m.correct}/{m.total}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          {tabs.map((t) => (
            <DeskFilterChip key={t.id} active={tab === t.id} onClick={() => setTab(t.id)}>
              {t.label}
            </DeskFilterChip>
          ))}
        </div>

        {/* Tab Content */}
        {tab === "overview" && (
          <div className="space-y-6">
            {/* Key Insights */}
            <div
              className="rounded-xl p-5"
              style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}
            >
              <div className="text-xs font-semibold uppercase tracking-wider mb-4" style={{ color: "var(--hi-text-secondary,#5c5c58)", fontFamily: "var(--hi-font-display)" }}>
                Key Insights
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                {[
                  { label: "Best Month", value: `${bestMonth.month} — ${pct(bestMonth.correct, bestMonth.total)}% (${bestMonth.correct}/${bestMonth.total})`, detail: "Highest straight-up rate in the archived months." },
                  { label: "Strongest Category", value: "Featured Games — 74.4%", detail: "Higher accuracy on marquee matchups where more data and context is available" },
                  { label: "Best Team to Predict", value: "OKC Thunder — 86.7%", detail: "SGA's dominance and the Thunder's consistency made them the most predictable team" },
                  { label: "Hardest Team to Predict", value: "Dallas Mavericks — 55.1%", detail: "Tanking teams with rookie variance create the most uncertainty" },
                ].map((insight) => (
                  <div key={insight.label} className="rounded-lg p-4" style={{ background: "rgba(255,255,255,0.02)" }}>
                    <div className="text-[10px] uppercase tracking-wider mb-1" style={{ color: "var(--hi-accent-text,#146a8c)", fontFamily: "var(--hi-font-display)" }}>
                      {insight.label}
                    </div>
                    <div className="text-sm font-semibold text-white mb-1">{insight.value}</div>
                    <div className="text-xs" style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>{insight.detail}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Model Strengths & Weaknesses */}
            <div className="grid md:grid-cols-2 gap-4">
              <div
                className="rounded-xl p-5"
                style={{ background: "rgba(16,185,129,0.04)", border: "1px solid rgba(16,185,129,0.15)" }}
              >
                <div className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: "#10B981", fontFamily: "var(--hi-font-display)" }}>
                  Model Strengths
                </div>
                <ul className="space-y-2 text-sm" style={{ color: "var(--hi-muted,#5c5c58)" }}>
                  <li className="flex items-start gap-2"><span style={{ color: "#10B981" }}>+</span>Excellent at predicting blowouts and high-spread games</li>
                  <li className="flex items-start gap-2"><span style={{ color: "#10B981" }}>+</span>Strong performance on featured/nationally televised games</li>
                  <li className="flex items-start gap-2"><span style={{ color: "#10B981" }}>+</span>Accurately identifies dominant team performances (OKC, SAS, DET)</li>
                  <li className="flex items-start gap-2"><span style={{ color: "#10B981" }}>+</span>Read season patterns more clearly once rosters stabilized</li>
                  <li className="flex items-start gap-2"><span style={{ color: "#10B981" }}>+</span>March 22: Perfect 9/9 prediction sweep</li>
                </ul>
              </div>
              <div
                className="rounded-xl p-5"
                style={{ background: "rgba(239,68,68,0.04)", border: "1px solid rgba(239,68,68,0.15)" }}
              >
                <div className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: "#EF4444", fontFamily: "var(--hi-font-display)" }}>
                  Areas for Improvement
                </div>
                <ul className="space-y-2 text-sm" style={{ color: "var(--hi-muted,#5c5c58)" }}>
                  <li className="flex items-start gap-2"><span style={{ color: "#EF4444" }}>-</span>Struggles with tanking teams and high-variance matchups</li>
                  <li className="flex items-start gap-2"><span style={{ color: "#EF4444" }}>-</span>ATS accuracy lags behind straight-up picks</li>
                  <li className="flex items-start gap-2"><span style={{ color: "#EF4444" }}>-</span>Underestimates injury impact in same-day lineup changes</li>
                  <li className="flex items-start gap-2"><span style={{ color: "#EF4444" }}>-</span>Back-to-back scheduling effects occasionally missed</li>
                  <li className="flex items-start gap-2"><span style={{ color: "#EF4444" }}>-</span>Home court advantage overweighted for struggling teams</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {tab === "monthly" && (
          <div className="overflow-x-auto">
          <div
            className="rounded-xl overflow-hidden min-w-[40rem]"
            style={{ border: "1px solid rgba(255,255,255,0.06)" }}
          >
            {/* Table Header */}
            <div
              className="grid grid-cols-12 gap-2 px-4 py-3 text-xs font-semibold"
              style={{ background: "var(--hi-surface-2,#f3f3f0)", color: "var(--hi-text-secondary,#5c5c58)", fontFamily: "var(--hi-font-display)", letterSpacing: "0.06em" }}
            >
              <div className="col-span-2">MONTH</div>
              <div className="col-span-2 text-center">RECORD</div>
              <div className="col-span-2 text-center">WIN %</div>
              <div className="col-span-2 text-center">ATS</div>
              <div className="col-span-2 text-center">ATS %</div>
              <div className="col-span-2 text-center">FEATURED</div>
            </div>
            {monthlyData.map((m, i) => {
              const p = parseFloat(pct(m.correct, m.total));
              return (
                <div
                  key={m.month}
                  className="grid grid-cols-12 gap-2 px-4 py-3 items-center text-sm"
                  style={{
                    background: i % 2 === 0 ? "rgba(255,255,255,0.02)" : "transparent",
                    borderBottom: "1px solid rgba(255,255,255,0.04)",
                  }}
                >
                  <div className="col-span-2 font-semibold text-white">{m.month}</div>
                  <div className="col-span-2 text-center" style={{ fontFamily: "var(--hi-font-mono)", color: "var(--hi-muted,#5c5c58)" }}>
                    {m.correct}-{m.total - m.correct}
                  </div>
                  <div className="col-span-2 text-center font-semibold" style={{ color: getAccuracyColor(p), fontFamily: "var(--hi-font-mono)" }}>
                    {pct(m.correct, m.total)}%
                  </div>
                  <div className="col-span-2 text-center" style={{ fontFamily: "var(--hi-font-mono)", color: "var(--hi-muted,#5c5c58)" }}>
                    {m.ats}-{m.atsTotal - m.ats}
                  </div>
                  <div className="col-span-2 text-center" style={{ fontFamily: "var(--hi-font-mono)", color: getAccuracyColor(parseFloat(pct(m.ats, m.atsTotal))) }}>
                    {pct(m.ats, m.atsTotal)}%
                  </div>
                  <div className="col-span-2 text-center" style={{ fontFamily: "var(--hi-font-mono)", color: "var(--hi-muted,#5c5c58)" }}>
                    {m.featuredCorrect}/{m.featuredTotal}
                  </div>
                </div>
              );
            })}
            {/* Totals */}
            <div
              className="grid grid-cols-12 gap-2 px-4 py-3 items-center text-sm font-bold"
              style={{ background: "rgba(142,200,240,0.06)", borderTop: "1px solid rgba(142,200,240,0.2)" }}
            >
              <div className="col-span-2 text-white">TOTAL</div>
              <div className="col-span-2 text-center text-white" style={{ fontFamily: "var(--hi-font-mono)" }}>
                {totalCorrect}-{totalGames - totalCorrect}
              </div>
              <div className="col-span-2 text-center" style={{ color: "var(--hi-accent-text,#146a8c)", fontFamily: "var(--hi-font-mono)" }}>
                {pct(totalCorrect, totalGames)}%
              </div>
              <div className="col-span-2 text-center text-white" style={{ fontFamily: "var(--hi-font-mono)" }}>
                {totalATS}-{totalATSGames - totalATS}
              </div>
              <div className="col-span-2 text-center" style={{ color: "var(--hi-accent-text,#146a8c)", fontFamily: "var(--hi-font-mono)" }}>
                {pct(totalATS, totalATSGames)}%
              </div>
              <div className="col-span-2 text-center text-white" style={{ fontFamily: "var(--hi-font-mono)" }}>
                {totalFeatured}/{totalFeaturedGames}
              </div>
            </div>
          </div>
          </div>
        )}

        {tab === "teams" && (
          <div>
            <div className="flex gap-2 mb-4">
              <button
                onClick={() => setTeamSort("pct")}
                className="px-3 min-h-11 rounded text-xs font-medium transition-colors"
                style={{
                  background: teamSort === "pct" ? "rgba(142,200,240,0.15)" : "var(--hi-surface-2,#EFECE4)",
                  color: teamSort === "pct" ? "var(--hi-accent-text,#146a8c)" : "var(--hi-muted,#5c5c58)",
                  border: `1px solid ${teamSort === "pct" ? "rgba(142,200,240,0.3)" : "rgba(255,255,255,0.06)"}`,
                }}
              >
                Sort by Accuracy
              </button>
              <button
                onClick={() => setTeamSort("total")}
                className="px-3 min-h-11 rounded text-xs font-medium transition-colors"
                style={{
                  background: teamSort === "total" ? "rgba(142,200,240,0.15)" : "var(--hi-surface-2,#EFECE4)",
                  color: teamSort === "total" ? "var(--hi-accent-text,#146a8c)" : "var(--hi-muted,#5c5c58)",
                  border: `1px solid ${teamSort === "total" ? "rgba(142,200,240,0.3)" : "rgba(255,255,255,0.06)"}`,
                }}
              >
                Sort by Games
              </button>
            </div>
            <div className="space-y-1">
              {sortedTeams.map((team, i) => (
                <div
                  key={team.abbr}
                  className="flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors hover:bg-white/5"
                  style={{ background: i % 2 === 0 ? "rgba(255,255,255,0.02)" : "transparent" }}
                >
                  <div
                    className="w-6 text-center text-xs font-bold"
                    style={{ color: i < 3 ? "#10B981" : i >= 27 ? "#EF4444" : "var(--hi-muted,#5c5c58)", fontFamily: "var(--hi-font-mono)" }}
                  >
                    {i + 1}
                  </div>
                  <a
                    href={`/team/${team.abbr.toLowerCase()}`}
                    className="w-10 text-center text-xs font-bold text-white hover:text-[var(--hi-text)] transition-colors"
                    style={{ fontFamily: "var(--hi-font-mono)" }}
                  >
                    {team.abbr}
                  </a>
                  <div className="flex-1">
                    <div className="h-4 rounded-full overflow-hidden" style={{ background: "var(--hi-surface-2, #EFECE4)" }}>
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${team.pct}%`, background: getAccuracyColor(team.pct) }}
                      />
                    </div>
                  </div>
                  <div className="w-14 text-right text-xs font-semibold" style={{ color: getAccuracyColor(team.pct), fontFamily: "var(--hi-font-mono)" }}>
                    {team.pct.toFixed(1)}%
                  </div>
                  <div className="w-12 text-right text-xs" style={{ color: "var(--hi-text-secondary,#5c5c58)", fontFamily: "var(--hi-font-mono)" }}>
                    {team.correct}/{team.total}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "notable" && (
          <div className="space-y-2">
            {notablePredictions.map((pred, i) => (
              <div
                key={`${pred.date}-${pred.matchup}-${i}`}
                className="rounded-lg px-4 py-3 flex items-center gap-3"
                style={{
                  background: pred.correct ? "rgba(16,185,129,0.04)" : "rgba(239,68,68,0.04)",
                  border: `1px solid ${pred.correct ? "rgba(16,185,129,0.12)" : "rgba(239,68,68,0.12)"}`,
                }}
              >
                <div className="text-lg">{getTypeIcon(pred.type)}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-xs font-semibold text-white">{pred.matchup}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded" style={{ background: "var(--hi-surface-2,#f3f3f0)", color: "var(--hi-text-secondary,#5c5c58)" }}>
                      {pred.date}
                    </span>
                  </div>
                  <div className="text-xs" style={{ color: "var(--hi-muted,#5c5c58)" }}>
                    Predicted: {pred.prediction} &middot; Actual: {pred.result}
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div
                    className="text-[10px] font-semibold px-2 py-1 rounded"
                    style={{
                      background: pred.correct ? "rgba(16,185,129,0.15)" : "rgba(239,68,68,0.15)",
                      color: pred.correct ? "#10B981" : "#EF4444",
                    }}
                  >
                    {pred.margin}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Footer Note */}
        <div className="mt-12 pt-6 text-center" style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }}>
          <p className="text-xs" style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>
            Predictions are generated by Claude AI based on team performance, injuries, scheduling, and historical data.
            <br />
            Past performance does not guarantee future accuracy. For entertainment purposes only.
          </p>
          <div className="mt-3 flex justify-center gap-3">
            <a href="/" className="text-base min-h-11 inline-flex items-center" style={{ color: "var(--hi-accent-text,#1D4E89)" }}>Home</a>
            <a href="/archive" className="text-base min-h-11 inline-flex items-center" style={{ color: "var(--hi-accent-text,#1D4E89)" }}>Archive</a>
            <a href="/pick-em" className="text-base min-h-11 inline-flex items-center" style={{ color: "var(--hi-accent-text,#1D4E89)" }}>Pick&apos;Em</a>
          </div>
        </div>
        </section>
    </ToolPageLayout>
  );
}
