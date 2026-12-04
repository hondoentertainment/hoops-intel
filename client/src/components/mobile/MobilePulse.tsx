import { useMemo, useState } from "react";
import type { PlayerTrend } from "../../lib/pulseHistory";
import type { PulseBoardRow } from "../../lib/mobileDesk";
import { playerSlug } from "../../lib/identity";

const focusRing =
  "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--hi-focus,#1D4E89)]";

type PulseTab = "today" | "movers" | "history";
type HistorySort = "rank" | "score" | "change";

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { id: T; label: string }[];
  onChange: (id: T) => void;
}) {
  return (
    <div
      className="flex p-[3px] rounded-xl"
      style={{ background: "var(--hi-surface-2,#EFEBE2)" }}
      role="tablist"
      aria-label={label}
    >
      {options.map((option) => {
        const selected = value === option.id;
        return (
          <button
            key={option.id}
            type="button"
            role="tab"
            aria-selected={selected}
            className={`flex-1 min-w-0 min-h-11 rounded-[9px] px-1 text-[13px] font-semibold ${focusRing}`}
            style={{
              background: selected ? "var(--hi-surface,#fff)" : "transparent",
              color: selected ? "var(--hi-text,#141414)" : "var(--hi-ink-secondary,#4A4740)",
              boxShadow: selected ? "0 1px 1px rgba(20,20,20,0.12)" : undefined,
            }}
            onClick={() => onChange(option.id)}
          >
            <span className="block truncate">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function TrendMark({ trend }: { trend: PulseBoardRow["trend"] }) {
  if (trend === "flat") return null;
  const up = trend === "up";
  return (
    <span aria-hidden style={{ color: up ? "var(--hi-success,#167B46)" : "var(--hi-danger,#B42318)" }}>
      {up ? "▲" : "▼"}
    </span>
  );
}

function TrendPill({ trend }: { trend: PulseBoardRow["trend"] }) {
  if (trend === "flat") return null;
  const up = trend === "up";
  return (
    <span
      className="inline-flex items-center gap-1 h-6 px-2 rounded-full text-[12px] font-bold uppercase tracking-[0.06em]"
      style={{
        background: up ? "#E3F1E8" : "var(--hi-brand-soft,#F8E6E8)",
        color: up ? "#1E7B46" : "#9B1C1C",
      }}
    >
      <span aria-hidden>{up ? "▲" : "▼"}</span>
      {up ? "Up" : "Down"}
    </span>
  );
}

function Sparkline({ trend }: { trend: PlayerTrend }) {
  const points = trend.history
    .filter((point) => point.score !== null)
    .slice(0, 8)
    .reverse();
  if (points.length < 2) return null;
  const scores = points.map((point) => point.score ?? 0);
  const min = Math.min(...scores);
  const max = Math.max(...scores);
  const range = max - min || 1;
  const width = 72;
  const height = 28;
  const coords = scores.map((score, index) => {
    const x = (index / (scores.length - 1)) * width;
    const y = height - ((score - min) / range) * (height - 4) - 2;
    return `${x},${y}`;
  });
  const up = scores[scores.length - 1]! >= scores[0]!;
  const stroke = up ? "#1E7B46" : "#9B1C1C";
  return (
    <svg width={width} height={height} aria-hidden className="shrink-0">
      <polyline points={coords.join(" ")} fill="none" stroke={stroke} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

function LeadCard({ row }: { row: PulseBoardRow }) {
  return (
    <article
      data-testid="mobile-pulse-lead"
      className="rounded-xl border border-t-4 p-[18px] flex flex-col gap-2.5"
      style={{ background: "var(--hi-surface,#fff)", borderColor: "var(--hi-hairline,#E2DDD1)", borderTopColor: "var(--hi-brand,#C8102E)" }}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-[12px] font-bold uppercase tracking-[0.08em]" style={{ color: "var(--hi-brand,#C8102E)" }}>
          No. {row.rank} today
        </p>
        <TrendPill trend={row.trend} />
      </div>
      <div className="flex items-end gap-3">
        <div className="min-w-0 flex-1">
          <a
            href={row.href}
            className={`block text-[26px] leading-[30px] font-bold break-words ${focusRing}`}
            style={{ fontFamily: "var(--hi-font-display)", color: "var(--hi-text,#141414)" }}
          >
            {row.player}
          </a>
          <p className="text-[13px] leading-[18px] font-medium mt-0.5" style={{ color: "var(--hi-muted,#686359)" }}>
            {row.teamLabel}
            {row.record ? ` · ${row.record}` : ""}
          </p>
        </div>
        <p
          className="shrink-0 text-[40px] leading-10 font-bold tabular-nums"
          style={{ fontFamily: "var(--hi-font-display)", color: "var(--hi-brand,#C8102E)" }}
        >
          {row.score}
        </p>
      </div>
      {row.stats.length > 0 ? (
        <div className="grid rounded-[10px] border overflow-hidden" style={{ borderColor: "var(--hi-hairline,#E2DDD1)", gridTemplateColumns: `repeat(${row.stats.length}, minmax(0, 1fr))` }}>
          {row.stats.map((stat, index) => (
            <div
              key={`${stat.label}-${stat.value}`}
              className="py-2 px-1 text-center min-w-0"
              style={{ borderLeft: index === 0 ? undefined : "1px solid var(--hi-hairline,#E2DDD1)" }}
            >
              <div className="text-[18px] leading-[22px] font-bold tabular-nums" style={{ color: "var(--hi-text,#141414)" }}>
                {stat.value}
              </div>
              <div className="text-[11px] leading-4 font-bold tracking-[0.06em] truncate" style={{ color: "var(--hi-muted,#686359)" }}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      ) : null}
      {row.note ? (
        <p className="text-[15px] leading-[23px] break-words" style={{ fontFamily: "var(--hi-font-display)", color: "var(--hi-ink-secondary,#4A4740)" }}>
          {row.note}
        </p>
      ) : null}
    </article>
  );
}

function PulseRow({ row }: { row: PulseBoardRow }) {
  return (
    <li className="border-t" style={{ borderColor: "var(--hi-hairline,#E2DDD1)" }} data-testid="mobile-pulse-row">
      <a href={row.href} className={`flex items-center gap-3 min-h-16 py-2.5 ${focusRing}`}>
        <span className="w-7 shrink-0 text-[17px] font-bold tabular-nums" style={{ fontFamily: "var(--hi-font-display)", color: "var(--hi-text,#141414)" }}>
          {row.rank}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline gap-1.5 flex-wrap">
            <span className="text-base font-semibold break-words" style={{ color: "var(--hi-text,#141414)" }}>
              {row.player}
            </span>
            <span
              className="shrink-0 h-5 px-1.5 rounded-full text-[11px] font-bold tracking-[0.06em]"
              style={{ background: "var(--hi-surface-2,#EFEBE2)", color: "var(--hi-ink-secondary,#4A4740)" }}
            >
              {row.team}
            </span>
          </span>
          {row.line ? (
            <span className="block text-[13px] leading-[18px] font-medium mt-0.5" style={{ color: "var(--hi-ink-secondary,#4A4740)" }}>
              {row.line}
            </span>
          ) : null}
        </span>
        <span className="shrink-0 text-right">
          <span className="flex items-center justify-end gap-1 text-lg font-bold tabular-nums" style={{ color: "var(--hi-text,#141414)" }}>
            <TrendMark trend={row.trend} />
            <span className="sr-only">{row.trend === "down" ? "down" : row.trend === "up" ? "up" : "steady"}</span>
            {row.score}
          </span>
          {row.record ? (
            <span className="block text-[13px] leading-[18px] font-medium" style={{ color: "var(--hi-muted,#686359)" }}>
              {row.record}
            </span>
          ) : null}
        </span>
      </a>
    </li>
  );
}

function MoverGroup({ title, tone, rows }: { title: string; tone: "up" | "down"; rows: PlayerTrend[] }) {
  const up = tone === "up";
  return (
    <section className="pt-4">
      <h2 className="text-[12px] font-bold uppercase tracking-[0.08em]" style={{ color: up ? "#1E7B46" : "#9B1C1C" }}>
        {title}
      </h2>
      {rows.length === 0 ? (
        <p className="pt-2 text-[15px] leading-6" style={{ color: "var(--hi-muted,#686359)" }}>
          {up ? "No climbers in the recent window." : "No drops in the recent window."}
        </p>
      ) : (
        <ol className="list-none m-0 p-0">
          {rows.map((trend) => (
            <li key={trend.player} className="border-t" style={{ borderColor: "var(--hi-hairline,#E2DDD1)" }}>
              <a href={`/player/${playerSlug(trend.player)}`} className={`flex items-center gap-3 min-h-16 py-2.5 ${focusRing}`}>
                <span className="w-7 shrink-0 text-lg font-bold" style={{ color: up ? "#1E7B46" : "#9B1C1C" }} aria-hidden>
                  {up ? "▲" : "▼"}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-semibold break-words" style={{ color: "var(--hi-text,#141414)" }}>
                    {trend.player}
                  </span>
                  <span className="block text-[13px] leading-[18px] font-medium" style={{ color: "var(--hi-ink-secondary,#4A4740)" }}>
                    {trend.team} · {Math.abs(trend.weeklyChange)} {Math.abs(trend.weeklyChange) === 1 ? "rank" : "ranks"}
                  </span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="block text-lg font-bold tabular-nums" style={{ fontFamily: "var(--hi-font-display)", color: "var(--hi-text,#141414)" }}>
                    #{trend.currentRank}
                  </span>
                  <span className="block text-[13px] font-medium tabular-nums" style={{ color: "var(--hi-muted,#686359)" }}>
                    {trend.currentScore.toFixed(1)}
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

export default function MobilePulse({
  kicker,
  rows,
  risers,
  fallers,
  trends,
  showMyPulse,
  onSetMyPulse,
}: {
  kicker: string;
  rows: PulseBoardRow[];
  risers: PlayerTrend[];
  fallers: PlayerTrend[];
  trends: PlayerTrend[];
  showMyPulse: boolean;
  onSetMyPulse: () => void;
}) {
  const [tab, setTab] = useState<PulseTab>("today");
  const [sortBy, setSortBy] = useState<HistorySort>("rank");
  const lead = rows[0];
  const rest = rows.slice(1);
  const sorted = useMemo(() => {
    const copy = [...trends];
    if (sortBy === "score") return copy.sort((a, b) => b.currentScore - a.currentScore);
    if (sortBy === "change") return copy.sort((a, b) => a.weeklyChange - b.weeklyChange);
    return copy.sort((a, b) => a.currentRank - b.currentRank);
  }, [sortBy, trends]);

  return (
    <div data-testid="mobile-pulse" className="pb-8">
      <header className="px-4 pt-5 flex flex-col gap-2.5">
        <p className="text-[12px] font-bold uppercase tracking-[0.08em]" style={{ color: "var(--hi-brand,#C8102E)" }}>
          {kicker}
        </p>
        <h1
          className="text-[30px] leading-[35px] font-bold tracking-[-0.45px]"
          style={{ fontFamily: "var(--hi-font-display)", color: "var(--hi-text,#141414)" }}
        >
          Who mattered last night
        </h1>
        <p className="text-[13px] leading-[18px] font-medium" style={{ color: "var(--hi-muted,#686359)" }}>
          Ranked from the ESPN box scores and the desk’s read.
        </p>
        <a
          href="/pulse-methodology"
          className={`self-start min-h-11 inline-flex items-center text-sm font-semibold underline underline-offset-2 ${focusRing}`}
          style={{ color: "var(--hi-text,#141414)" }}
        >
          How Pulse works
        </a>
        <Segmented
          label="Pulse view"
          value={tab}
          onChange={setTab}
          options={[
            { id: "today", label: "Today" },
            { id: "movers", label: "Movers" },
            { id: "history", label: "History" },
          ]}
        />
      </header>

      {tab === "today" ? (
        <div className="px-4 pt-4">
          {lead ? (
            <>
              <LeadCard row={lead} />
              {rest.length > 0 ? (
                <ol className="list-none m-0 p-0 pt-3">
                  {rest.map((row) => (
                    <PulseRow key={row.player} row={row} />
                  ))}
                </ol>
              ) : null}
            </>
          ) : (
            <p className="text-[15px] leading-6" style={{ color: "var(--hi-muted,#686359)" }}>
              No Pulse Index on this edition.
            </p>
          )}
          <div
            className="mt-6 rounded-xl border px-4 py-3.5 flex items-center gap-3"
            style={{ background: "#FBE7EA", borderColor: "#F3C7CF" }}
          >
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-semibold break-words" style={{ color: "var(--hi-text,#141414)" }}>
                Follow players on My Pulse
              </p>
              <p className="text-[13px] leading-[18px] font-medium" style={{ color: "var(--hi-ink-secondary,#4A4740)" }}>
                Get your players’ moves first.
              </p>
            </div>
            {showMyPulse ? (
              <a
                href="/my-pulse"
                className={`shrink-0 h-11 px-4 rounded-full inline-flex items-center text-[15px] font-semibold ${focusRing}`}
                style={{ background: "var(--hi-text,#141414)", color: "#fff" }}
              >
                My Pulse
              </a>
            ) : (
              <button
                type="button"
                onClick={onSetMyPulse}
                className={`shrink-0 h-11 px-4 rounded-full text-[15px] font-semibold ${focusRing}`}
                style={{ background: "var(--hi-text,#141414)", color: "#fff" }}
              >
                Set up
              </button>
            )}
          </div>
        </div>
      ) : null}

      {tab === "movers" ? (
        <div className="px-4">
          <MoverGroup title="Rising" tone="up" rows={risers} />
          <MoverGroup title="Falling" tone="down" rows={fallers} />
        </div>
      ) : null}

      {tab === "history" ? (
        <div className="px-4 pt-4">
          <Segmented
            label="Sort history"
            value={sortBy}
            onChange={setSortBy}
            options={[
              { id: "rank", label: "Rank" },
              { id: "score", label: "Score" },
              { id: "change", label: "Change" },
            ]}
          />
          {sorted.length === 0 ? (
            <p className="pt-4 text-[15px] leading-6" style={{ color: "var(--hi-muted,#686359)" }}>
              No ranking history on this edition.
            </p>
          ) : (
            <ol className="list-none m-0 p-0 pt-2">
              {sorted.map((trend) => {
                const direction = trend.weeklyChange < 0 ? "up" : trend.weeklyChange > 0 ? "down" : "flat";
                return (
                  <li key={trend.player} className="border-t" style={{ borderColor: "var(--hi-hairline,#E2DDD1)" }}>
                    <a href={`/player/${playerSlug(trend.player)}`} className={`flex items-center gap-3 min-h-16 py-2.5 ${focusRing}`}>
                      <span className="w-7 shrink-0 text-[17px] font-bold tabular-nums" style={{ fontFamily: "var(--hi-font-display)", color: "var(--hi-text,#141414)" }}>
                        {trend.currentRank}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-base font-semibold break-words" style={{ color: "var(--hi-text,#141414)" }}>
                          {trend.player}
                        </span>
                        <span className="block text-[13px] leading-[18px] font-medium" style={{ color: "var(--hi-ink-secondary,#4A4740)" }}>
                          {trend.team}
                          {direction === "flat" ? "" : ` · ${direction === "up" ? "up" : "down"} ${Math.abs(trend.weeklyChange)}`}
                        </span>
                      </span>
                      <Sparkline trend={trend} />
                      <span className="shrink-0 text-lg font-bold tabular-nums" style={{ color: "var(--hi-text,#141414)" }}>
                        {trend.currentScore.toFixed(1)}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      ) : null}
    </div>
  );
}
