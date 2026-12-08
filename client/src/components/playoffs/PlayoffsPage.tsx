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

const HOLDING_LINKS = [
  { href: "/standings", label: "Standings", hint: "The seeding race" },
  { href: "/tonight", label: "Tonight", hint: "Tonight's slate" },
  { href: "/#pulse-index", label: "Pulse Index", hint: "Today's rankings" },
] as const;

function PlayoffHoldingState() {
  return (
    <section
      className="desk-page-stack"
      data-testid="playoff-holding"
      aria-labelledby="playoff-holding-title"
      style={{ background: "#F6F4EF", color: "#14120B" }}
    >
      <header className="flex flex-col gap-3 min-w-0 max-w-xl">
        <p
          className="enhanced-kicker"
          style={{ color: "#C8102E", fontFamily: '"Source Serif 4", "Iowan Old Style", Palatino, "Palatino Linotype", serif' }}
        >
          Playoffs
        </p>
        <h1
          id="playoff-holding-title"
          className="editorial-heading text-[1.75rem] leading-8 sm:text-[2.5rem] sm:leading-[1.15] min-w-0"
          style={{
            color: "#14120B",
            fontFamily: '"Source Serif 4", "Iowan Old Style", Palatino, "Palatino Linotype", serif',
          }}
        >
          The bracket unlocks at playoff seeding
        </h1>
        <p className="text-base leading-relaxed m-0 max-w-xl" style={{ color: "#686359" }}>
          No series or seeds are on file. The live board returns when the bracket is set.
        </p>
        <div className="h-px w-full" style={{ background: "#827C70" }} />
      </header>
      <nav aria-label="Useful now">
        <ul className="flex flex-col gap-3 w-full max-w-xl list-none p-0 m-0">
          {HOLDING_LINKS.map((link) => (
            <li key={link.href} className="min-w-0">
              <a
                href={link.href}
                className="flex w-full min-w-0 flex-col justify-center gap-1 rounded-2xl border no-underline focus:outline-none focus-visible:ring-[3px] focus-visible:ring-[#1D4E89]"
                style={{
                  minHeight: 44,
                  padding: "14px 16px",
                  borderColor: "#827C70",
                  background: "#FFFFFF",
                  color: "#14120B",
                }}
              >
                <span
                  className="text-lg leading-6"
                  style={{
                    color: "#14120B",
                    fontFamily: '"Source Serif 4", "Iowan Old Style", Palatino, "Palatino Linotype", serif',
                    fontWeight: 700,
                  }}
                >
                  {link.label}
                </span>
                <span className="text-base leading-6" style={{ color: "#686359" }}>
                  {link.hint}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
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
