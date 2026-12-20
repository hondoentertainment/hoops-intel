// Embeddable Widgets Page — Add Hoops Intel to Your Site

import { useEffect, useState, type ReactElement, type ReactNode } from "react";
import ToolPageLayout from "../components/ToolPageLayout";
import { DeskPanel } from "../components/enhanced/EnhancedUi";
import PulseWidget from "../components/widgets/PulseWidget";
import TickerWidget from "../components/widgets/TickerWidget";
import InjuryWidget from "../components/widgets/InjuryWidget";
import PowerRankingsWidget from "../components/widgets/PowerRankingsWidget";
import AwardsLadderWidget from "../components/widgets/AwardsLadderWidget";
import LeagueLeadersWidget from "../components/widgets/LeagueLeadersWidget";
import ConferenceStandingsWidget from "../components/widgets/ConferenceStandingsWidget";
import PlayoffPictureWidget from "../components/widgets/PlayoffPictureWidget";
import PlayerHealthWidget from "../components/widgets/PlayerHealthWidget";
import {
  EMBED_SIZES,
  EMBED_WIDGETS,
  iframeEmbedSnippet,
  isEmbedWidgetId,
  scriptEmbedSnippet,
  type EmbedSize,
  type EmbedTheme,
  type EmbedWidgetId,
} from "../lib/embedSnippets";
import {
  AWARD_LADDER_RACES,
  POWER_COUNT_OPTIONS,
  STANDINGS_CONFERENCES,
  type AwardLadderRace,
  type EmbedExtras,
  type LeaderCategory,
  type PowerCount,
  type StandingsConference,
} from "../lib/seasonWidgetOptions";
import { LEADER_QUERIES } from "../lib/leagueLeaders";

// ═══════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════

type WidgetSize = EmbedSize;
type WidgetTheme = EmbedTheme;

interface WidgetConfig {
  id: EmbedWidgetId;
  name: string;
  description: string;
  extras?: EmbedExtras;
  component: (props: {
    theme: WidgetTheme;
    size: WidgetSize;
    extras: EmbedExtras;
    onExtrasChange: (next: EmbedExtras) => void;
  }) => ReactElement;
  sizes: Record<WidgetSize, { width: number; height: number }>;
}

// ═══════════════════════════════════════════════════════════
// WIDGET DEFINITIONS
// ═══════════════════════════════════════════════════════════

const widgets: WidgetConfig[] = [
  {
    id: "pulse",
    name: "Pulse Index Widget",
    description: "Shows today's top 5 players from the Pulse Index in a compact card with scores and trends.",
    component: ({ theme, size }) => <PulseWidget theme={theme} size={size} />,
    sizes: EMBED_SIZES.pulse,
  },
  {
    id: "ticker",
    name: "Live Ticker Widget",
    description: "Scrolling ticker showing today's scores, alerts, and breaking news in real time.",
    component: ({ theme, size }) => <TickerWidget theme={theme} size={size} />,
    sizes: EMBED_SIZES.ticker,
  },
  {
    id: "injury",
    name: "Injury Wire Widget",
    description: "Compact injury updates with status badges, sorted by impact on team performance.",
    component: ({ theme, size }) => <InjuryWidget theme={theme} size={size} />,
    sizes: EMBED_SIZES.injury,
  },
  {
    id: "power-rankings",
    name: "Power Rankings Widget",
    description: "Live top teams from ESPN record, point differential, and last 10, with week-to-week movement.",
    extras: { count: 10 },
    component: ({ theme, size, extras, onExtrasChange }) => (
      <PowerRankingsWidget
        theme={theme}
        size={size}
        count={extras.count ?? 10}
        onCountChange={(count) => onExtrasChange({ ...extras, count })}
      />
    ),
    sizes: EMBED_SIZES["power-rankings"],
  },
  {
    id: "awards-ladder",
    name: "Awards Ladder Widget",
    description: "Switch among the MVP, Rookie of the Year, and Defensive Player of the Year boards.",
    extras: { race: "mvp" },
    component: ({ theme, size, extras, onExtrasChange }) => (
      <AwardsLadderWidget
        theme={theme}
        size={size}
        race={extras.race ?? "mvp"}
        onRaceChange={(race) => onExtrasChange({ ...extras, race })}
      />
    ),
    sizes: EMBED_SIZES["awards-ladder"],
  },
  {
    id: "league-leaders",
    name: "League Leaders Widget",
    description: "Qualified ESPN per-game leaders. Pick points, rebounds, assists, steals, or blocks.",
    extras: { category: "points" },
    component: ({ theme, size, extras, onExtrasChange }) => (
      <LeagueLeadersWidget
        theme={theme}
        size={size}
        category={extras.category ?? "points"}
        onCategoryChange={(category) => onExtrasChange({ ...extras, category })}
      />
    ),
    sizes: EMBED_SIZES["league-leaders"],
  },
  {
    id: "conference-standings",
    name: "Conference Standings Widget",
    description: "East, West, or both conference tables from the live ESPN standings feed.",
    extras: { conference: "both" },
    component: ({ theme, size, extras, onExtrasChange }) => (
      <ConferenceStandingsWidget
        theme={theme}
        size={size}
        conference={extras.conference ?? "both"}
        onConferenceChange={(conference) => onExtrasChange({ ...extras, conference })}
      />
    ),
    sizes: EMBED_SIZES["conference-standings"],
  },
  {
    id: "playoff-picture",
    name: "Playoff Picture Widget",
    description: "Live East and West seeds 1–10 with the Play-In line after the 6-seed.",
    component: ({ theme, size }) => <PlayoffPictureWidget theme={theme} size={size} />,
    sizes: EMBED_SIZES["playoff-picture"],
  },
  {
    id: "player-health",
    name: "Player Health Widget",
    description: "Tonight's ESPN slate with each club's Out and Day-to-Day counts, refreshed from the live injury feed.",
    component: ({ theme, size }) => <PlayerHealthWidget theme={theme} size={size} />,
    sizes: EMBED_SIZES["player-health"],
  },
];

// ═══════════════════════════════════════════════════════════
// COPY BUTTON
// ═══════════════════════════════════════════════════════════

function CopyButton({ text, label = "Copy embed" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="flex items-center gap-1.5 px-3 min-h-11 min-w-11 rounded-lg text-xs font-semibold transition-all"
      style={
        copied
          ? { background: "rgba(16,185,129,0.15)", color: "#10B981", border: "1px solid rgba(16,185,129,0.3)" }
          : { background: "rgba(142,200,240,0.12)", color: "var(--hi-accent-text,#146a8c)", border: "1px solid rgba(142,200,240,0.25)" }
      }
    >
      {copied ? (
        <>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          Copied!
        </>
      ) : (
        <>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
            <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
          </svg>
          {label}
        </>
      )}
    </button>
  );
}

// ═══════════════════════════════════════════════════════════
// SIZE PICKER
// ═══════════════════════════════════════════════════════════

function SizePicker({ value, onChange }: { value: WidgetSize; onChange: (s: WidgetSize) => void }) {
  const sizes: WidgetSize[] = ["small", "medium", "large"];
  return (
    <div className="flex gap-1.5">
      {sizes.map((s) => (
        <button
          key={s}
          onClick={() => onChange(s)}
          aria-pressed={value === s}
          className="px-3 min-h-11 min-w-11 rounded-lg text-xs font-semibold transition-all capitalize"
          style={
            value === s
              ? { background: "#C8102E", color: "#F6F4EF" }
              : { background: "#F6F4EF", color: "#14120B", border: "1px solid #827C70" }
          }
        >
          {s}
        </button>
      ))}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// THEME PICKER
// ═══════════════════════════════════════════════════════════

function ThemePicker({ value, onChange }: { value: WidgetTheme; onChange: (t: WidgetTheme) => void }) {
  const themes: WidgetTheme[] = ["dark", "light"];
  return (
    <div className="flex gap-1.5">
      {themes.map((t) => (
        <button
          key={t}
          onClick={() => onChange(t)}
          aria-pressed={value === t}
          className="flex items-center gap-2 px-3 min-h-11 min-w-11 rounded-lg text-xs font-semibold transition-all capitalize"
          style={
            value === t
              ? { background: "#C8102E", color: "#F6F4EF" }
              : { background: "#F6F4EF", color: "#14120B", border: "1px solid #827C70" }
          }
        >
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              background: t === "dark" ? "#1A1A2E" : "#F6F4EF",
              border: "1px solid #827C70",
              flexShrink: 0,
            }}
          />
          {t}
        </button>
      ))}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// WIDGET SECTION
// ═══════════════════════════════════════════════════════════

function ExtraPicker({
  widgetId,
  extras,
  onChange,
}: {
  widgetId: EmbedWidgetId;
  extras: EmbedExtras;
  onChange: (next: EmbedExtras) => void;
}) {
  if (widgetId === "power-rankings") {
    return (
      <PickerGroup label="Count">
        {POWER_COUNT_OPTIONS.map((count) => (
          <PickerChip key={count} active={(extras.count ?? 10) === count} onClick={() => onChange({ ...extras, count: count as PowerCount })}>
            Top {count}
          </PickerChip>
        ))}
      </PickerGroup>
    );
  }
  if (widgetId === "awards-ladder") {
    return (
      <PickerGroup label="Race">
        {AWARD_LADDER_RACES.map((race) => (
          <PickerChip key={race.id} active={(extras.race ?? "mvp") === race.id} onClick={() => onChange({ ...extras, race: race.id as AwardLadderRace })}>
            {race.label}
          </PickerChip>
        ))}
      </PickerGroup>
    );
  }
  if (widgetId === "league-leaders") {
    return (
      <PickerGroup label="Category">
        {LEADER_QUERIES.map((query) => (
          <PickerChip
            key={query.id}
            active={(extras.category ?? "points") === query.id}
            onClick={() => onChange({ ...extras, category: query.id as LeaderCategory })}
          >
            {query.label.replace(" per game", "")}
          </PickerChip>
        ))}
      </PickerGroup>
    );
  }
  if (widgetId === "conference-standings") {
    return (
      <PickerGroup label="Conference">
        {STANDINGS_CONFERENCES.map((conference) => (
          <PickerChip
            key={conference.id}
            active={(extras.conference ?? "both") === conference.id}
            onClick={() => onChange({ ...extras, conference: conference.id as StandingsConference })}
          >
            {conference.label}
          </PickerChip>
        ))}
      </PickerGroup>
    );
  }
  return null;
}

function PickerGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <div className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>
        {label}
      </div>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

function PickerChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className="px-3 min-h-11 min-w-11 rounded-lg text-xs font-semibold transition-all"
      style={
        active
          ? { background: "#C8102E", color: "#F6F4EF" }
          : { background: "#F6F4EF", color: "#14120B", border: "1px solid #827C70" }
      }
    >
      {children}
    </button>
  );
}

function WidgetSection({ widget, featured }: { widget: WidgetConfig; featured: boolean }) {
  const [size, setSize] = useState<WidgetSize>("medium");
  const [theme, setTheme] = useState<WidgetTheme>("light");
  const [extras, setExtras] = useState<EmbedExtras>(widget.extras ?? {});

  const scriptEmbedCode = scriptEmbedSnippet(widget.id, theme, size, extras);
  const embedCode = iframeEmbedSnippet(widget.id, theme, size, `Hoops Intel ${widget.name}`, extras);

  return (
    <div
      id={`widget-${widget.id}`}
      className="rounded-xl overflow-hidden"
      style={{
        background: "#FFFFFF",
        border: featured ? "2px solid #C8102E" : "1px solid #827C70",
        scrollMarginTop: "var(--hi-header-offset, 80px)",
      }}
    >
      {/* Widget header */}
      <div
        className="p-6"
        style={{ borderBottom: "1px solid #E4E0D6", padding: 24 }}
      >
        <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
          <div>
            <h2 className="text-lg font-bold mb-1" style={{ fontFamily: "var(--hi-font-display)", color: "var(--hi-text,#14120B)" }}>{widget.name}</h2>
            <p className="text-sm" style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>
              {widget.description}
            </p>
          </div>
          <div
            className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold shrink-0"
            style={{ background: "rgba(27,122,69,0.12)", color: "#1B7A45" }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Live
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap gap-4 items-center">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>
              Size
            </div>
            <SizePicker value={size} onChange={setSize} />
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>
              Theme
            </div>
            <ThemePicker value={theme} onChange={setTheme} />
          </div>
          <ExtraPicker widgetId={widget.id} extras={extras} onChange={setExtras} />
        </div>
      </div>

      {/* Preview */}
      <div
        className="p-6 flex items-center justify-center"
        style={{
          padding: 24,
          background: theme === "dark"
            ? "repeating-conic-gradient(rgba(255,255,255,0.02) 0% 25%, transparent 0% 50%) 0 0 / 20px 20px"
            : "repeating-conic-gradient(rgba(0,0,0,0.04) 0% 25%, rgba(0,0,0,0.02) 0% 50%) 0 0 / 20px 20px",
          minHeight: 120,
        }}
      >
        {widget.component({ theme, size, extras, onExtrasChange: setExtras })}
      </div>

      {/* Embed code */}
      <div className="p-6 space-y-6" style={{ borderTop: "1px solid #E4E0D6", padding: 24 }}>
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>
              Script Embed (recommended — auto-resizes)
            </div>
            <CopyButton text={scriptEmbedCode} />
          </div>
          <pre
            className="rounded-lg p-4 text-xs overflow-x-auto"
            style={{
              background: "#14120B",
              color: "#F6F4EF",
              border: "1px solid rgba(255,255,255,0.06)",
              fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
              lineHeight: 1.6,
              whiteSpace: "pre-wrap",
              wordBreak: "break-all",
            }}
          >
            {scriptEmbedCode}
          </pre>
        </div>
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>
              iframe Fallback (fixed size)
            </div>
            <CopyButton text={embedCode} label="Copy iframe" />
          </div>
          <pre
            className="rounded-lg p-4 text-xs overflow-x-auto"
            style={{
              background: "#14120B",
              color: "#F6F4EF",
              border: "1px solid rgba(255,255,255,0.06)",
              fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
              lineHeight: 1.6,
              whiteSpace: "pre-wrap",
              wordBreak: "break-all",
            }}
          >
            {embedCode}
          </pre>
        </div>
      </div>
    </div>
  );
}

function PublisherEmbedRollup() {
  const [counts, setCounts] = useState<Record<string, unknown>>({});

  useEffect(() => {
    let canceled = false;
    fetch("/api/embed-analytics-summary?days=8")
      .then((r) => r.json())
      .then((j) => {
        if (!canceled && j && typeof j === "object" && j !== null && "counts" in j) {
          setCounts(j.counts as Record<string, unknown>);
        }
      })
      .catch(() => {});
    return () => {
      canceled = true;
    };
  }, []);

  const ids = EMBED_WIDGETS.map((widget) => widget.id);
  const totals = ids.map((id) => ({
    id,
    loads: typeof counts[id] === "number" ? (counts[id] as number) : 0,
  }));

  const anyData = totals.some((t) => t.loads > 0);

  return (
    <div
      className="rounded-xl p-6 mb-10"
      style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(148,251,223,0.12)" }}
    >
      <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: "#6ee7b7" }}>
          Publisher analytics · iframe loads (~8d)
        </p>
        <span className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold">
          <a href="/widgets/analytics" className="text-emerald-300/95 hover:text-emerald-200 underline underline-offset-2 whitespace-nowrap">
            Load timeline →
          </a>
          <a href="/embed-stats" className="text-[var(--hi-text)] hover:text-[var(--hi-text)] underline underline-offset-2 whitespace-nowrap">
            CSV dashboard →
          </a>
        </span>
      </div>
      <p className="text-xs mb-5 leading-relaxed" style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>
        Counts ingest when Supabase exposes <span className="mono-data text-white/70">embed_analytics_events</span>. Silent zeroes usually mean telemetry migration pending — each iframe ping still forwards from production traffic.
      </p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {totals.map((t) => (
          <div key={t.id} className="rounded-lg px-4 py-3 bg-black/20 border border-white/[0.06]">
            <div className="text-[10px] uppercase tracking-wide text-white/40 mb-1">{t.id}</div>
            <div className="text-3xl font-black text-emerald-300/95 mono-data">{anyData ? t.loads : "—"}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// WIDGETS PAGE
// ═══════════════════════════════════════════════════════════

export default function Widgets() {
  const [featured, setFeatured] = useState<EmbedWidgetId | null>(null);

  useEffect(() => {
    const raw = new URLSearchParams(window.location.search).get("widget") ?? "";
    if (!isEmbedWidgetId(raw)) return;
    setFeatured(raw);
    const scrollToWidget = () => {
      const node = document.getElementById(`widget-${raw}`);
      if (node && typeof node.scrollIntoView === "function") {
        node.scrollIntoView({ block: "start" });
      }
    };
    scrollToWidget();
    const timer = window.setTimeout(scrollToWidget, 250);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <ToolPageLayout
      subtitle="EMBEDDABLE WIDGETS"
      sectionLabel="Developer tools"
      title="Embeddable widgets"
      description="Add Hoops Intel to your site. Choose a widget, customize the theme and size, then copy the embed code. Each widget updates automatically with the latest NBA data."
    >

        {/* Feature badges */}
        <div className="flex flex-wrap gap-3 mb-10">
          {[
            { label: "Auto-Updating", icon: "M13 2L3 14h9l-1 8 10-12h-9l1-8" },
            { label: "Dark & Light Themes", icon: "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" },
            { label: "3 Size Options", icon: "M21 3H3v18h18V3zM21 12H12V3M12 21V12M3 12h9" },
            { label: "Responsive", icon: "M5 7h14M5 12h14M5 17h10" },
          ].map((feat) => (
            <div
              key={feat.label}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium"
              style={{
                background: "rgba(142,200,240,0.06)",
                color: "#14120B",
                border: "1px solid #827C70",
              }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d={feat.icon} />
              </svg>
              {feat.label}
            </div>
          ))}
        </div>

        <DeskPanel kicker="Publisher handbook" className="mb-12">
          <p className="text-sm mb-4" style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>
            Hoops Intel serves embeds over HTTPS only. Prefer the script loader (<code className="mono-data text-[11px]" style={{ color: "var(--hi-accent-text,#146a8c)" }}>embed.js</code>) so iframe
            height tracks content via <code className="mono-data text-[11px]" style={{ color: "var(--hi-accent-text,#146a8c)" }}>postMessage</code>; fall back to the static iframe if your CMS sanitizes scripts.
            Keep the Hoops Intel link under the snippet so readers can open the desk.
          </p>
          <div className="overflow-x-auto text-xs mono-data rounded-lg mb-4" style={{ background: "#14120B", border: "1px solid #827C70" }}>
            <table className="w-full text-left [&_td]:border-b [&_td]:border-white/5 [&_td]:py-2 [&_td]:px-3" style={{ color: "#F6F4EF" }}>
              <thead style={{ color: "var(--hi-accent-text,#146a8c)" }}>
                <tr>
                  <td className="font-bold">Widget ID</td>
                  <td className="font-bold">Default width</td>
                  <td className="font-bold">Notes</td>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><code>pulse</code></td>
                  <td>360 px</td>
                  <td>Top five Pulse movers + trending marks</td>
                </tr>
                <tr>
                  <td><code>ticker</code></td>
                  <td>480 × 42 px band</td>
                  <td>Horizontal strip — pair with headline rail</td>
                </tr>
                <tr>
                  <td><code>injury</code></td>
                  <td>360 px</td>
                  <td>Statuses sync with nightly injury snapshot</td>
                </tr>
                <tr>
                  <td><code>power-rankings</code></td>
                  <td>360 px</td>
                  <td>Top 10 by default; <code>data-count</code> accepts 5, 10, 15, or 30</td>
                </tr>
                <tr>
                  <td><code>awards-ladder</code></td>
                  <td>360 px</td>
                  <td><code>data-race</code> is mvp, roy, or dpoy</td>
                </tr>
                <tr>
                  <td><code>league-leaders</code></td>
                  <td>360 px</td>
                  <td><code>data-category</code> is points, rebounds, assists, steals, or blocks</td>
                </tr>
                <tr>
                  <td><code>conference-standings</code></td>
                  <td>420 px</td>
                  <td><code>data-conference</code> is east, west, or both</td>
                </tr>
                <tr>
                  <td><code>playoff-picture</code></td>
                  <td>440 px</td>
                  <td>East and West seeds with the Play-In line</td>
                </tr>
                <tr>
                  <td><code>player-health</code></td>
                  <td>400 px</td>
                  <td>Tonight's slate with Out and Day-to-Day counts</td>
                </tr>
              </tbody>
            </table>
          </div>
          <pre
            className="rounded-lg p-4 text-xs overflow-x-auto mb-4 whitespace-pre-wrap"
            style={{
              background: "#14120B",
              border: "1px solid #827C70",
              color: "#F6F4EF",
              fontFamily: "'JetBrains Mono','Fira Code',monospace",
            }}
          >
            {`# Content Security Policy snippet (Relax additional hosts as needed)
Content-Security-Policy: frame-src https://hoopsintel.net *.hoopsintel.net;
script-src 'self' https://hoopsintel.net;

# SPA re-mount helper after client-side navigations:
window.HoopsIntel && HoopsIntel.mount();`}
          </pre>
          <p className="text-xs leading-relaxed" style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>
            The loader sandboxes injected iframes with <code>allow-scripts allow-same-origin allow-popups</code> — add{" "}
            <code>allow-forms</code> locally if your integration needs in-widget forms (not shipped by Hoops Intel today).
          </p>
        </DeskPanel>

        {/* Widget sections */}
        <div className="flex flex-col gap-8">
          {widgets.map((w) => (
            <WidgetSection key={w.id} widget={w} featured={featured === w.id} />
          ))}
        </div>

        <PublisherEmbedRollup />

        {/* Help section */}
        <div
          className="mt-10 rounded-xl p-6"
          style={{
            background: "#FFFFFF",
            border: "1px solid #827C70",
          }}
        >
          <h3 className="text-sm font-bold mb-3" style={{ color: "var(--hi-text,#14120B)" }}>Integration Guide</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: "1",
                title: "Choose a Widget",
                desc: "Select from the desk widgets or the live season cards based on your site's needs.",
              },
              {
                step: "2",
                title: "Customize",
                desc: "Pick a size and theme that matches your site's design. Preview changes live above.",
              },
              {
                step: "3",
                title: "Embed",
                desc: "Copy the script snippet (auto-resizes) or the iframe fallback below each preview.",
              },
            ].map((item) => (
              <div key={item.step} className="flex gap-3">
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0"
                  style={{ background: "rgba(142,200,240,0.15)", color: "var(--hi-accent-text,#146a8c)" }}
                >
                  {item.step}
                </div>
                <div>
                  <div className="text-sm font-semibold mb-1" style={{ color: "var(--hi-text,#14120B)" }}>{item.title}</div>
                  <div className="text-xs leading-relaxed" style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>
                    {item.desc}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
    </ToolPageLayout>
  );
}
