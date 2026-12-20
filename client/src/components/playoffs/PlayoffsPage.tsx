import { useEffect, useMemo, useState } from "react";
import { playoffBoardReady, playoffMovers, playoffSeries, type PlayoffSeries } from "../../lib/playoffData";
import { nextPendingGame, playoffSnapshot, todayISOLocal } from "../../lib/playoffAnalytics";
import { filterPlayoffBoard, playoffBoardCounts, sortPlayoffBoard, type PlayoffBoardMode } from "../../lib/playoffBoardFilter";
import { mergePlayoffSeriesWithLive } from "../../lib/playoffLiveMerge";
import { useLiveScores } from "../../lib/useLiveScores";
import DataTrustBadge from "../DataTrustBadge";
import {
  buildTakeaways,
  formatShortDate,
  heroSentence,
  lastFinalGame,
  pickHeroPool,
  roundSnapshotContext,
  usableSeries,
} from "./dashboardDerive";
import { getTeamColor } from "../../lib/teamColors";
import { PlayoffsSkeleton } from "./PlayoffsSkeleton";
import { SeriesCard, sortedSeriesCardsData } from "./SeriesCard";
import { TakeawaysSection } from "./TakeawaysSection";
import EditorialShell from "../../components/EditorialShell";
import { DeskFilterChip } from "../../components/enhanced/EnhancedUi";
import { PlayoffMoversDesk } from "./PlayoffMoversDesk";
import { PlayoffBracketBoard } from "./PlayoffBracketBoard";
import { TeamPageLinks } from "../TeamPageLinks";
import ShareKit from "../ShareKit";
import { playoffSeedsShare, playoffSeriesShare } from "../../lib/shareKit";
import { useStandings } from "../../lib/useStandings";
import EmbedThisLink from "../EmbedThisLink";
import type { ConferenceId, NbaStandings, StandingRow } from "../../lib/standings";

function StickyRibbon({ series }: { series: typeof playoffSeries }) {
  const snap = playoffSnapshot(series, todayISOLocal());
  return (
    <div
      className="sticky z-30 border-b border-white/[0.06] backdrop-blur-xl"
      style={{ top: "var(--hi-header-offset)", background: "rgba(5,10,18,0.92)" }}
    >
      <div className="container py-2 px-4">
        <div className="flex items-center justify-between gap-2 overflow-x-auto text-[10px] sm:text-xs mono-data text-white/65 pb-0.5">
          <span className="whitespace-nowrap text-amber-400/90 font-bold shrink-0">LIVE BOARD</span>
          <div className="flex items-center gap-3 sm:gap-5 min-w-max">
            <span className="whitespace-nowrap">
              <span className="text-emerald-400">{snap.teamsRemaining}</span> teams
            </span>
            <span className="whitespace-nowrap">
              <span className="text-rose-400">{snap.teamsEliminated}</span> out
            </span>
            <span className="whitespace-nowrap">
              <span className="text-[var(--hi-text)]">{snap.gamesPlayed}</span> finals
            </span>
            <span className="whitespace-nowrap">
              <span className="text-amber-400">{snap.matchPointSeries}</span> match pt
            </span>
            {snap.liveGames > 0 ? (
              <span className="flex items-center gap-1 text-emerald-300 whitespace-nowrap">
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                {snap.liveGames} live
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

function SeriesHeroStrip({
  pool,
  heroIx,
  onSelect,
}: {
  pool: ReturnType<typeof pickHeroPool>;
  heroIx: number;
  onSelect: (i: number) => void;
}) {
  if (pool.length === 0) return null;
  const mod = heroIx % pool.length;

  return (
    <div className="mb-8 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-[10px] font-black uppercase tracking-[0.25em] text-white/55">Series snapshot</h1>
        <div className="flex gap-1.5 shrink-0">
          {pool.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Highlight series ${i + 1} of ${pool.length}`}
              aria-current={mod === i ? "true" : undefined}
              onClick={() => onSelect(i)}
              className="tap-target inline-flex items-center justify-center rounded-full p-2 -m-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--hi-accent)]/60"
            >
              <span
                className={`block rounded-full transition-all duration-300 ${mod === i ? "h-1.5 w-8 bg-sky-500 shadow-[0_0_12px_rgba(142,200,240,0.45)]" : "h-1.5 w-1.5 bg-white/25"}`}
                aria-hidden
              />
            </button>
          ))}
        </div>
      </div>

      <div className="-mx-4 px-4 sm:mx-0 sm:px-0">
        <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-2 scrollbar-thin [scrollbar-width:thin]">
          {pool.map((s, i) => {
            const last = lastFinalGame(s);
            const nx = nextPendingGame(s);
            const leadColor = getTeamColor(s.higherWins >= s.lowerWins ? s.higherTeam : s.lowerTeam);

            return (
              <article
                key={s.seriesId}
                className={`snap-start shrink-0 w-[min(92vw,440px)] rounded-2xl border bg-gradient-to-br from-[#0c1829]/95 to-[#050914]/98 p-4 shadow-[0_20px_50px_rgba(0,0,0,0.45)] transition-transform duration-300 ${mod === i ? "ring-1 ring-sky-500/50 scale-[1.01]" : ""}`}
                style={{ borderColor: `${leadColor}44`, borderLeftWidth: 3, borderLeftColor: leadColor }}
              >
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="text-base sm:text-xl font-black text-white tracking-tight leading-tight">
                    {s.higherTeam}{" "}
                    <span className="text-white/30 font-normal px-1">vs</span> {s.lowerTeam}
                  </div>
                  <div className="mono-data text-xl sm:text-2xl font-black text-white whitespace-nowrap">
                    {s.higherWins}–{s.lowerWins}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
                  <div className="rounded-lg bg-white/[0.04] px-2 py-1.5 border border-white/[0.06]">
                    <div className="text-[9px] uppercase text-white/40 mb-0.5">Last result</div>
                    <div className="text-white/92 leading-snug mono-data">
                      {last ? `${last.awayTeam} ${last.awayScore} · ${last.homeTeam} ${last.homeScore}` : "Awaiting Game 1 final"}
                    </div>
                  </div>
                  <div className="rounded-lg bg-white/[0.04] px-2 py-1.5 border border-white/[0.06]">
                    <div className="text-[9px] uppercase text-white/40 mb-0.5">Next game</div>
                    <div className="text-white/85">{nx ? `${nx.time ?? formatShortDate(nx.date)}` : "Broadcast TBD"}</div>
                  </div>
                  <div className="rounded-lg bg-sky-500/[0.1] px-2 py-1.5 border border-sky-500/25">
                    <div className="text-[9px] uppercase text-[var(--hi-text)]/85 mb-0.5">Key insight</div>
                    <div className="text-white/90 leading-snug text-[11px] line-clamp-3">{heroSentence(s)}</div>
                  </div>
                </div>
                <div className="mt-3 flex justify-end">
                  <button type="button" onClick={() => onSelect(i)} className="text-[10px] font-bold uppercase tracking-wide text-[var(--hi-text)] hover:text-[var(--hi-text)]">
                    Set hero ▸
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const SERIF = '"Source Serif 4", "Iowan Old Style", Palatino, "Palatino Linotype", serif';
const PAPER = "#F6F4EF";
const INK = "#14120B";
const MUTED = "#686359";
const RULE = "#827C70";
const RED = "#C8102E";
const CARD = "#FFFFFF";
const LINK_FOCUS = "focus:outline-none focus-visible:ring-[3px] focus-visible:ring-[#1D4E89]";

const HOLDING_LINKS = [
  { href: "/standings", label: "Standings", hint: "The seeding race" },
  { href: "/tonight", label: "Tonight", hint: "Tonight's slate" },
  { href: "/#pulse-index", label: "Pulse Index", hint: "Today's rankings" },
] as const;

const FIRST_ROUND_PAIRS = [
  { top: 1, other: 8, otherFromPlayIn: true },
  { top: 2, other: 7, otherFromPlayIn: true },
  { top: 3, other: 6, otherFromPlayIn: false },
  { top: 4, other: 5, otherFromPlayIn: false },
] as const;

const PLAY_IN_PAIRS = [
  { top: 7, other: 8 },
  { top: 9, other: 10 },
] as const;

const BUBBLE_SEEDS = [11, 12] as const;

function rowBySeed(rows: readonly StandingRow[], seed: number): StandingRow | undefined {
  return rows.find((row) => row.seed === seed);
}

/** Games apart from `anchor`, using only the two clubs' wins and losses. */
function gamesApart(anchor: StandingRow, team: StandingRow): number {
  return ((anchor.wins - team.wins) + (team.losses - anchor.losses)) / 2;
}

function bubbleWatchText(team: StandingRow, tenth: StandingRow): string {
  const games = Math.round(gamesApart(tenth, team) * 2) / 2;
  if (!Number.isFinite(games)) return `Games back of the 10-seed (${tenth.name}) are not on this table`;
  if (games === 0) return `Even with the 10-seed (${tenth.name})`;
  const distance = Math.abs(games);
  const amount = Number.isInteger(distance) ? String(distance) : distance.toFixed(1);
  const unit = distance === 1 ? "game" : "games";
  const relation = games > 0 ? "back of" : "ahead of";
  return `${amount} ${unit} ${relation} the 10-seed (${tenth.name})`;
}

function RecordBits({ row, gamesBehind }: { row: StandingRow; gamesBehind: boolean }) {
  const bits = [
    `${row.wins}-${row.losses}`,
    ...(gamesBehind ? [`GB ${row.gb}`] : []),
    `L10 ${row.last10}`,
    row.streak,
  ];
  return (
    <span className="flex flex-wrap gap-x-3 gap-y-1 text-base leading-6" style={{ color: MUTED }}>
      {bits.map((bit, index) => (
        <span key={`${index}-${bit}`}>{bit}</span>
      ))}
    </span>
  );
}

function SeedLink({ row, extra, gamesBehind = true }: { row: StandingRow; extra?: string; gamesBehind?: boolean }) {
  return (
    <a
      href={`/team/${row.team.toLowerCase()}`}
      data-testid={`seeding-seed-${row.conf}-${row.seed}`}
      className={`flex w-full min-h-11 min-w-0 flex-col justify-center gap-1 rounded-xl no-underline ${LINK_FOCUS}`}
      style={{ color: INK, padding: "8px 4px" }}
    >
      <span className="flex min-w-0 items-baseline gap-2">
        <span className="mono-data w-8 shrink-0 text-base font-semibold leading-6" style={{ color: RED }}>
          {row.seed}
        </span>
        <span className="min-w-0 break-words text-lg leading-7" style={{ fontFamily: SERIF, fontWeight: 700, color: INK }}>
          {row.name}
        </span>
      </span>
      <RecordBits row={row} gamesBehind={gamesBehind} />
      {extra ? (
        <span className="break-words text-base leading-6" style={{ color: INK }}>
          {extra}
        </span>
      ) : null}
    </a>
  );
}

function PairingCard({
  testId,
  kicker,
  title,
  top,
  other,
  otherNote,
}: {
  testId: string;
  kicker: string;
  title: string;
  top: StandingRow;
  other: StandingRow | null;
  otherNote?: string;
}) {
  return (
    <article
      data-testid={testId}
      className="min-w-0 rounded-2xl border"
      style={{ borderColor: RULE, background: CARD, padding: "12px 14px" }}
    >
      <h5 className="m-0 break-words text-base leading-6" style={{ fontFamily: SERIF, color: INK, fontWeight: 700 }}>
        <span className="mb-1 block text-base leading-6" style={{ color: RED, fontFamily: SERIF, fontWeight: 700 }}>
          {kicker}
        </span>
        {title}
      </h5>
      <div className="mt-2 flex min-w-0 flex-col gap-1">
        <SeedLink row={top} />
        {other ? (
          <>
            <p className="m-0 px-1 text-base leading-6" style={{ color: MUTED }}>
              vs
            </p>
            <SeedLink row={other} />
          </>
        ) : otherNote ? (
          <p className="m-0 break-words px-1 text-base leading-6" style={{ color: MUTED }}>
            {otherNote}
          </p>
        ) : null}
      </div>
    </article>
  );
}

function ConferenceColumn({ conf, title, rows }: { conf: ConferenceId; title: string; rows: readonly StandingRow[] }) {
  const tenth = rowBySeed(rows, 10);
  const bubble = BUBBLE_SEEDS.flatMap((seed) => {
    const row = rowBySeed(rows, seed);
    return row ? [row] : [];
  });
  const conferenceName = conf === "east" ? "Eastern" : "Western";

  return (
    <section
      data-testid={`seeding-conference-${conf}`}
      aria-labelledby={`seeding-${conf}-title`}
      className="flex min-w-0 flex-col gap-5"
    >
      <h3
        id={`seeding-${conf}-title`}
        className="m-0 break-words text-[1.5rem] leading-8"
        style={{ fontFamily: SERIF, color: INK, fontWeight: 700 }}
      >
        <span className="sr-only">{conferenceName} Conference </span>
        {title}
      </h3>

      <div className="flex min-w-0 flex-col gap-3">
        <h4 className="m-0 break-words text-lg leading-7" style={{ fontFamily: SERIF, color: INK, fontWeight: 700 }}>
          Direct playoff seeds
        </h4>
        {FIRST_ROUND_PAIRS.map((pair) => {
          const top = rowBySeed(rows, pair.top);
          if (!top) return null;
          const other = pair.otherFromPlayIn ? null : (rowBySeed(rows, pair.other) ?? null);
          const otherNote = pair.otherFromPlayIn
            ? `vs ${pair.other} · The ${pair.other}-seed comes from the Play-In.`
            : other
              ? undefined
              : `vs ${pair.other}`;
          return (
            <PairingCard
              key={`${pair.top}-${pair.other}`}
              testId={`seeding-pair-${conf}-${pair.top}-${pair.other}`}
              kicker="First round"
              title={`${pair.top} vs ${pair.other}`}
              top={top}
              other={other}
              otherNote={otherNote}
            />
          );
        })}
      </div>

      <div className="flex min-w-0 flex-col gap-3">
        <h4 className="m-0 break-words text-lg leading-7" style={{ fontFamily: SERIF, color: INK, fontWeight: 700 }}>
          Play-In Tournament
        </h4>
        <p className="m-0 text-base leading-6" style={{ color: MUTED }}>
          7 vs 8 and 9 vs 10.
        </p>
        {PLAY_IN_PAIRS.map((pair) => {
          const top = rowBySeed(rows, pair.top);
          const other = rowBySeed(rows, pair.other);
          if (!top || !other) return null;
          return (
            <PairingCard
              key={`${pair.top}-${pair.other}`}
              testId={`seeding-playin-${conf}-${pair.top}-${pair.other}`}
              kicker="Play-In"
              title={`${pair.top} vs ${pair.other}`}
              top={top}
              other={other}
            />
          );
        })}
      </div>

      {tenth && bubble.length > 0 ? (
        <div data-testid={`seeding-bubble-${conf}`} className="flex min-w-0 flex-col gap-3">
          <h4 className="m-0 break-words text-lg leading-7" style={{ fontFamily: SERIF, color: INK, fontWeight: 700 }}>
            Bubble watch
          </h4>
          <p className="m-0 text-base leading-6" style={{ color: MUTED }}>
            Seeds 11 and 12, measured in games back of the 10-seed.
          </p>
          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {bubble.map((row) => (
              <li
                key={row.team}
                className="min-w-0 rounded-2xl border"
                style={{ borderColor: RULE, background: CARD, padding: "4px 10px" }}
              >
                <SeedLink row={row} gamesBehind={false} extra={bubbleWatchText(row, tenth)} />
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

function SeedingBoard({ data }: { data: NbaStandings }) {
  const source = data.seasonLabel.trim() ? `${data.seasonLabel} ESPN standings` : "ESPN standings";
  return (
    <section data-testid="playoff-seeding-board" aria-labelledby="playoff-seeding-title" className="flex min-w-0 flex-col gap-6">
      <div className="flex min-w-0 max-w-3xl flex-col gap-2">
        <h2
          id="playoff-seeding-title"
          className="m-0 break-words text-[1.75rem] leading-8 sm:text-[2rem] sm:leading-9"
          style={{ fontFamily: SERIF, color: INK, fontWeight: 700 }}
        >
          If the playoffs started today
        </h2>
        <p className="m-0 break-words text-base leading-6" style={{ color: MUTED }}>
          {source}, if the bracket were cut from this table. Official seeds are not on file. First-round pairings are 1 vs 8, 2 vs 7, 3 vs 6, and 4 vs 5. The 7-seed and the 8-seed come from the Play-In.
          {data.stale ? " Last complete table." : ""}
        </p>
      </div>
      <div className="grid min-w-0 grid-cols-1 gap-8 lg:grid-cols-2">
        <ConferenceColumn conf="east" title="East" rows={data.east} />
        <ConferenceColumn conf="west" title="West" rows={data.west} />
      </div>
    </section>
  );
}

function HoldingLoading() {
  return (
    <div role="status" data-testid="playoff-holding-loading" className="flex min-w-0 flex-col gap-3" aria-live="polite">
      <p className="m-0 text-base leading-6" style={{ color: MUTED }}>
        Loading conference standings…
      </p>
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2" aria-hidden="true">
        <div className="rounded-2xl border" style={{ borderColor: RULE, background: CARD, minHeight: 88 }} />
        <div className="rounded-2xl border" style={{ borderColor: RULE, background: CARD, minHeight: 88 }} />
      </div>
    </div>
  );
}

function HoldingFallback({ onRetry }: { onRetry: () => void }) {
  return (
    <div data-testid="playoff-holding-fallback" className="flex min-w-0 max-w-xl flex-col gap-3">
      <p role="status" className="m-0 text-base leading-6" style={{ color: MUTED }}>
        Conference standings are unavailable. No records were filled in.
      </p>
      <button
        type="button"
        onClick={onRetry}
        className={`inline-flex w-full items-center justify-center rounded-2xl border sm:w-auto ${LINK_FOCUS}`}
        style={{
          minHeight: 44,
          padding: "14px 16px",
          borderColor: RULE,
          background: CARD,
          color: INK,
          fontFamily: SERIF,
          fontWeight: 700,
          fontSize: 16,
          lineHeight: "24px",
        }}
      >
        Try standings again
      </button>
    </div>
  );
}

function HoldingNav() {
  return (
    <nav aria-label="Useful now">
      <ul className="m-0 grid w-full list-none grid-cols-1 gap-3 p-0 md:grid-cols-3">
        <li className="min-w-0 md:col-span-3">
          <a
            href="/tools/playoff-picture"
            className={`flex w-full min-w-0 flex-col justify-center gap-1 rounded-2xl border no-underline ${LINK_FOCUS}`}
            style={{
              minHeight: 44,
              padding: "14px 16px",
              borderColor: RED,
              background: RED,
              color: PAPER,
            }}
          >
            <span className="text-base leading-6" style={{ color: PAPER }}>
              Start here
            </span>
            <span className="break-words text-lg leading-6" style={{ color: PAPER, fontFamily: SERIF, fontWeight: 700 }}>
              Playoff picture
            </span>
            <span className="break-words text-base leading-6" style={{ color: PAPER }}>
              Seeding shares and the games still left
            </span>
          </a>
        </li>
        {HOLDING_LINKS.map((link) => (
          <li key={link.href} className="min-w-0">
            <a
              href={link.href}
              className={`flex w-full min-w-0 flex-col justify-center gap-1 rounded-2xl border no-underline ${LINK_FOCUS}`}
              style={{
                minHeight: 44,
                padding: "14px 16px",
                borderColor: RULE,
                background: CARD,
                color: INK,
              }}
            >
              <span className="break-words text-lg leading-6" style={{ color: INK, fontFamily: SERIF, fontWeight: 700 }}>
                {link.label}
              </span>
              <span className="break-words text-base leading-6" style={{ color: MUTED }}>
                {link.hint}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function PlayoffHoldingState() {
  const { data, loading, refresh } = useStandings();
  const unavailable = !loading && data == null;

  return (
    <section
      className="desk-page-stack"
      data-testid="playoff-holding"
      aria-labelledby="playoff-holding-title"
      style={{ background: PAPER, color: INK }}
    >
      <header className="flex min-w-0 max-w-xl flex-col gap-3">
        <p className="enhanced-kicker" style={{ color: RED, fontFamily: SERIF }}>
          Playoffs
        </p>
        <h1
          id="playoff-holding-title"
          className="editorial-heading min-w-0 text-[1.75rem] leading-8 sm:text-[2.5rem] sm:leading-[1.15]"
          style={{ color: INK, fontFamily: SERIF }}
        >
          The bracket unlocks at playoff seeding
        </h1>
        <p className="m-0 max-w-xl text-base leading-relaxed" style={{ color: MUTED }}>
          No series or seeds are on file. The live board returns when the bracket is set in mid-April.
        </p>
        <div className="h-px w-full" style={{ background: RULE }} />
      </header>
      {loading && data == null ? <HoldingLoading /> : null}
      {unavailable ? <HoldingFallback onRetry={() => void refresh()} /> : null}
      {data ? <SeedingBoard data={data} /> : null}
      {data ? <ShareKit payload={playoffSeedsShare(data)} heading="Share these seeds" /> : null}
      <HoldingNav />
      <EmbedThisLink widget="playoff-picture" />
    </section>
  );
}

export function PlayoffsDesk({ series }: { series: readonly PlayoffSeries[] }) {
  if (!playoffBoardReady(series)) {
    return (
      <EditorialShell
        header={{ subtitle: "PLAYOFFS", subtitleAccent: true }}
        padded={false}
      >
        <div className="desk-page-main max-w-[1400px] mx-auto">
          <PlayoffHoldingState />
        </div>
      </EditorialShell>
    );
  }
  return <PlayoffsLiveDesk series={series} />;
}

function PlayoffsLiveDesk({ series }: { series: readonly PlayoffSeries[] }) {
  const [heroIx, setHeroIx] = useState(0);
  const [hydrated, setHydrated] = useState(false);
  const [boardMode, setBoardMode] = useState<PlayoffBoardMode>("active");
  const [expandSeriesId, setExpandSeriesId] = useState<string | undefined>();
  const { data: liveData } = useLiveScores();

  const mergedSeries = useMemo(
    () => mergePlayoffSeriesWithLive([...series], liveData?.games),
    [liveData?.games, series],
  );

  const dataKey = mergedSeries.map((s) => `${s.seriesId}-${s.higherWins}-${s.lowerWins}-${s.games.map((g) => g.status + g.homeScore + g.awayScore).join("")}`).join("|");

  useEffect(() => {
    const id = window.requestAnimationFrame(() => setHydrated(true));
    return () => window.cancelAnimationFrame(id);
  }, [dataKey]);

  useEffect(() => {
    const readHash = () => {
      const h = window.location.hash.replace(/^#/, "");
      if (h.startsWith("series-card-")) {
        setExpandSeriesId(h.slice("series-card-".length));
      }
    };
    readHash();
    window.addEventListener("hashchange", readHash);
    return () => window.removeEventListener("hashchange", readHash);
  }, []);

  const boardCounts = useMemo(() => playoffBoardCounts(mergedSeries), [dataKey]);
  const filtered = useMemo(
    () => sortPlayoffBoard(filterPlayoffBoard(mergedSeries, boardMode)),
    [boardMode, dataKey],
  );

  const usable = useMemo(() => usableSeries(filtered), [filtered, dataKey]);
  const pool = useMemo(() => pickHeroPool(filtered), [filtered, dataKey]);
  const takeaways = useMemo(() => buildTakeaways(filtered, playoffMovers), [filtered, dataKey]);
  const gridSeries = useMemo(() => sortedSeriesCardsData(usable.length ? usable : filtered), [usable, filtered, dataKey]);
  const roundSnapshot = useMemo(() => roundSnapshotContext(filtered), [filtered, dataKey]);

  const jumpMustWatch = () => {
    const id = takeaways.mustWatch?.seriesId;
    if (!id) return;
    window.requestAnimationFrame(() => {
      document.getElementById(`series-card-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  };

  const hasBoard = mergedSeries.length > 0;
  const hasLive = boardCounts.live > 0;

  return (
    <EditorialShell
      header={{ subtitle: "PLAYOFF COMMAND", subtitleAccent: true }}
      padded={false}
    >
      <StickyRibbon series={mergedSeries} />
      <div className="desk-page-main max-w-[1400px] mx-auto">
        <TeamPageLinks id="playoff-teams" />
        <div className="mb-4 flex min-w-0 flex-col gap-3">
          <EmbedThisLink widget="playoff-picture" />
          {hasBoard ? <ShareKit payload={playoffSeriesShare(mergedSeries)} heading="Share this board" /> : null}
        </div>
        {hasBoard && (
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <DataTrustBadge variant={hasLive ? "live" : "espn"} fetchedAt={liveData?.fetchedAt} />
            <div className="flex flex-wrap gap-2">
              <DeskFilterChip active={boardMode === "active"} onClick={() => setBoardMode("active")}>
                Live round ({boardCounts.active})
              </DeskFilterChip>
              <DeskFilterChip active={boardMode === "all"} onClick={() => setBoardMode("all")}>
                Full bracket ({boardCounts.all})
              </DeskFilterChip>
            </div>
          </div>
        )}
        {!hydrated ? (
          <PlayoffsSkeleton />
        ) : (
          <>
            <SeriesHeroStrip pool={pool} heroIx={heroIx} onSelect={setHeroIx} />
            {roundSnapshot ? (
              <section className="mb-6 rounded-2xl border border-amber-500/25 bg-gradient-to-br from-amber-500/[0.06] to-transparent px-4 py-3" aria-labelledby="round-snapshot-heading">
                <h2 id="round-snapshot-heading" className="text-[10px] font-black uppercase tracking-[0.18em] text-amber-300/95">
                  {roundSnapshot.headline}
                </h2>
                <p className="text-[11px] text-white/60 mt-1.5 leading-relaxed">{roundSnapshot.detail}</p>
              </section>
            ) : null}
            <PlayoffBracketBoard />
            <TakeawaysSection data={takeaways} onMustWatch={jumpMustWatch} />
            <PlayoffMoversDesk />

            <div className="flex items-baseline justify-between gap-4 mb-3">
              <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/55">Series grid</h2>
              <span className="text-[10px] text-white/35 mono-data">{gridSeries.length} matchups tracked</span>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {gridSeries.map((s) => (
                <div key={s.seriesId} id={`series-card-${s.seriesId}`} className="scroll-mt-28">
                  <SeriesCard series={s} defaultExpanded={expandSeriesId === s.seriesId} />
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </EditorialShell>
  );
}

export function PlayoffsPage() {
  return <PlayoffsDesk series={playoffSeries} />;
}
