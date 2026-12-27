import { useEffect, useMemo, useRef, useState } from "react";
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
import { playoffSeriesShare } from "../../lib/shareKit";
import EmbedThisLink from "../EmbedThisLink";
import { fetchStandings } from "../../lib/espnApi";
import {
  FIRST_ROUND_PAIRS,
  PLAY_IN_PAIRS,
  PLAYOFF_PREVIEW_LOCK_COPY,
  PLAYOFF_PREVIEW_TITLE,
  cutlineCopy,
  editionPlayoffPreview,
  gamesBackLabel,
  livePlayoffPreview,
  recordLabel,
  rowBySeed,
  type PlayoffPreviewBoard,
  type PlayoffPreviewRow,
} from "../../lib/playoffPreview";
import { canonicalTeamPath } from "../../lib/identity";
import type { ConferenceId } from "../../lib/standings";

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

const LINK_FOCUS = "focus:outline-none focus-visible:ring-[3px] focus-visible:ring-[#1D4E89]";
const STANDINGS_REFRESH_MS = 5 * 60 * 1000;

function teamHref(team: string): string {
  return canonicalTeamPath(team) ?? `/team/${team.toLowerCase()}`;
}

function SeedLink({ row, testId }: { row: PlayoffPreviewRow; testId?: string }) {
  return (
    <a
      href={teamHref(row.team)}
      data-testid={testId ?? `seeding-seed-${row.conf}-${row.seed}`}
      className={`playoff-preview-row ${LINK_FOCUS}`}
    >
      <span className="playoff-preview-seed">{row.seed}</span>
      <span className="playoff-preview-club">
        <span className="playoff-preview-name">{row.name}</span>
        <span className="playoff-preview-meta">
          <span>{recordLabel(row)}</span>
          <span>GB {gamesBackLabel(row)}</span>
        </span>
      </span>
    </a>
  );
}

function PairingCard({
  testId,
  kicker,
  title,
  top,
  other,
}: {
  testId: string;
  kicker: string;
  title: string;
  top: PlayoffPreviewRow;
  other: PlayoffPreviewRow;
}) {
  return (
    <article data-testid={testId} className="playoff-preview-card">
      <h5 className="playoff-preview-card-title">
        <span className="playoff-preview-kicker">{kicker}</span>
        {title}
      </h5>
      <div className="playoff-preview-pair">
        <SeedLink row={top} />
        <p className="playoff-preview-vs">vs</p>
        <SeedLink row={other} />
      </div>
    </article>
  );
}

function ConferenceColumn({ conf, title, rows }: { conf: ConferenceId; title: string; rows: readonly PlayoffPreviewRow[] }) {
  const leader = rowBySeed(rows, 1);
  const sixth = rowBySeed(rows, 6);
  const tenth = rowBySeed(rows, 10);
  const conferenceName = conf === "east" ? "Eastern" : "Western";

  return (
    <section
      data-testid={`seeding-conference-${conf}`}
      aria-labelledby={`seeding-${conf}-title`}
      className="playoff-preview-conference"
    >
      <h3 id={`seeding-${conf}-title`} className="playoff-preview-conference-title">
        <span className="sr-only">{conferenceName} Conference </span>
        {title}
      </h3>

      {leader ? (
        <div data-testid={`seeding-leader-${conf}`} className="playoff-preview-card">
          <p className="playoff-preview-kicker">Conference leader</p>
          <SeedLink row={leader} testId={`seeding-leader-team-${conf}`} />
        </div>
      ) : null}

      {sixth || tenth ? (
        <ul data-testid={`seeding-cutlines-${conf}`} className="playoff-preview-cutlines">
          {sixth ? (
            <li>
              <a href={teamHref(sixth.team)} className={`playoff-preview-cutline ${LINK_FOCUS}`}>
                {cutlineCopy(sixth, 6)}
              </a>
            </li>
          ) : null}
          {tenth ? (
            <li>
              <a href={teamHref(tenth.team)} className={`playoff-preview-cutline ${LINK_FOCUS}`}>
                {cutlineCopy(tenth, 10)}
              </a>
            </li>
          ) : null}
        </ul>
      ) : null}

      <div className="playoff-preview-block">
        <h4 className="playoff-preview-block-title">Projected first-round matchups</h4>
        <p className="playoff-preview-note">Top six seeds. Pairings stay projected until the Play-In settles the 7- and 8-seeds.</p>
        {FIRST_ROUND_PAIRS.map((pair) => {
          const top = rowBySeed(rows, pair.top);
          const other = rowBySeed(rows, pair.other);
          if (!top || !other) return null;
          return (
            <PairingCard
              key={`${pair.top}-${pair.other}`}
              testId={`seeding-pair-${conf}-${pair.top}-${pair.other}`}
              kicker="Projected"
              title={`${pair.top} vs ${pair.other}`}
              top={top}
              other={other}
            />
          );
        })}
      </div>

      <div className="playoff-preview-block">
        <h4 className="playoff-preview-block-title">Play-In Tournament</h4>
        <p className="playoff-preview-note">Projected Play-In games: 7 vs 8 and 9 vs 10.</p>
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
    </section>
  );
}

function SeedingBoard({ data }: { data: PlayoffPreviewBoard }) {
  return (
    <section data-testid="playoff-seeding-board" aria-labelledby="playoff-holding-title" className="playoff-preview-board">
      <p className="playoff-preview-source">{data.sourceLabel}</p>
      <div className="playoff-preview-conferences">
        <ConferenceColumn conf="east" title="East" rows={data.east} />
        <ConferenceColumn conf="west" title="West" rows={data.west} />
      </div>
    </section>
  );
}

function HoldingNav() {
  return (
    <nav aria-label="Playoff preview links" className="playoff-preview-nav">
      <a href="/tools/playoff-picture" className={`playoff-preview-cta playoff-preview-cta-primary ${LINK_FOCUS}`}>
        See current playoff picture →
      </a>
      <a href="/standings" className={`playoff-preview-cta ${LINK_FOCUS}`}>
        Standings
      </a>
    </nav>
  );
}

function PlayoffHoldingState() {
  const snapshot = useMemo(() => editionPlayoffPreview(), []);
  const [board, setBoard] = useState<PlayoffPreviewBoard>(snapshot);
  const fetchedAt = useRef(0);
  const inFlight = useRef(false);
  const requestId = useRef(0);

  useEffect(() => {
    let cancelled = false;
    const refresh = () => {
      if (inFlight.current) return;
      inFlight.current = true;
      const id = ++requestId.current;
      fetchedAt.current = Date.now();
      fetchStandings()
        .then((live) => {
          if (cancelled || id !== requestId.current) return;
          const next = livePlayoffPreview(live);
          if (next) setBoard(next);
        })
        .catch(() => {
          // Keep the bundled edition snapshot when the live table fails or times out.
        })
        .finally(() => {
          if (id === requestId.current) inFlight.current = false;
        });
    };
    refresh();
    const onVisible = () => {
      if (cancelled || document.visibilityState === "hidden") return;
      if (inFlight.current) return;
      if (Date.now() - fetchedAt.current >= STANDINGS_REFRESH_MS) refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      inFlight.current = false;
      requestId.current += 1;
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  return (
    <section
      className="playoff-preview desk-page-stack"
      data-testid="playoff-holding"
      aria-labelledby="playoff-holding-title"
      style={{ background: "#F6F4EF", color: "#14120B" }}
    >
      <header className="playoff-preview-header">
        <p className="playoff-preview-kicker">Playoffs</p>
        <h1 id="playoff-holding-title" className="playoff-preview-title">
          {PLAYOFF_PREVIEW_TITLE}
        </h1>
        <p className="playoff-preview-lock">{PLAYOFF_PREVIEW_LOCK_COPY}</p>
      </header>
      <HoldingNav />
      <SeedingBoard data={board} />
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
