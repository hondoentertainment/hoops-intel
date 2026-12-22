import { useEffect, useMemo, useState } from "react";
import { useParams } from "wouter";
import { EmptyState, EnhancedButton } from "../components/enhanced/EnhancedUi";
import ToolPageLayout from "../components/ToolPageLayout";
import MobileGame, { mobileGameLeaders, MobileGameLoading, MobileGameMissing } from "../components/mobile/MobileGame";
import { pulseIndex } from "../lib/pulseData";
import ErrorBlock from "../components/ErrorBlock";
import ShareButton from "../components/ShareButton";
import { getGameCenterById, gameCenterLineMovement, gameCenterShareMeta, mergeLiveIntoGameCenter, matchLiveScoreboardGame, sportsEventJsonLd, type GameCenterResponse } from "../lib/gameCenter";
import { playoffSeriesForMatchup, resolveSeriesIntel } from "../lib/playoffData";
import { nextPendingGame } from "../lib/playoffAnalytics";
import { getTeamColor } from "../lib/teamColors";
import TeamLogo from "../components/TeamLogo";
import PlayByPlayFeed from "../components/PlayByPlayFeed";
import BoxScoreCard from "../components/BoxScoreCard";
import { slugify } from "../lib/searchUtils";
import { booksForMatchup } from "../lib/oddsBooks";
import { BookConsensusPanel } from "../components/BookConsensusPanel";
import { useMetaTags } from "../lib/useMetaTags";
import { gamePageMeta } from "../lib/seoConfig";
import { useLiveScores } from "../lib/useLiveScores";
import { usePlayerHealth } from "../lib/usePlayerHealth";
import { playerHealthInjuryFeedIncomplete, resolveGameInjuries } from "../lib/playerAvailability";
import { liveScoresTrustLabel } from "../lib/dataTrust";
import { GameNarrativeView, useGameNarrative } from "../components/GameNarrative";
import RestContextBadges from "../components/RestContextBadges";
import { useRestContext } from "../lib/useRestContext";

function useGameCenter(gameId: string) {
  const fallback = useMemo(() => getGameCenterById(gameId), [gameId]);
  const [game, setGame] = useState<GameCenterResponse | null>(fallback);
  const [loading, setLoading] = useState(Boolean(gameId));
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!gameId) return;
    const controller = new AbortController();
    let active = true;
    setLoading(true);
    setError(false);
    fetch(`/api/game-center?gameId=${encodeURIComponent(gameId)}`, { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) throw new Error(`game-center ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (active && !data.error) setGame(data.data ?? data);
      })
      .catch(() => {
        if (active) {
          setGame(fallback);
          setError(true);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [fallback, gameId]);

  return { game, loading, error };
}

function gameStatusLine(game: GameCenterResponse): string {
  const label = game.status === "final" ? "Final" : game.status === "live" ? "Live" : game.status === "preview" ? "Preview" : "Scheduled";
  return game.date ? `${label} · ${game.date}` : label;
}

function ScoreBlock({ abbr, score, align }: { abbr: string; score: number | null; align?: "right" }) {
  return (
    <a href={`/team/${abbr.toLowerCase()}`} className={`flex flex-col ${align === "right" ? "items-end" : "items-start"}`}>
      <TeamLogo team={abbr} size={48} className="mb-2" />
      <div className="section-label mb-1" style={{ color: "var(--hi-text,#14120B)" }}>{abbr}</div>
      <div className="hi-stat text-4xl">{score ?? "—"}</div>
    </a>
  );
}

function Skeleton() {
  return (
    <div className="space-y-4" aria-busy="true" role="status">
      <span className="sr-only">Loading game center</span>
      <div className="h-36 rounded-[var(--hi-card-radius,16px)] bg-white/5 animate-pulse" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 h-64 rounded-[var(--hi-card-radius,16px)] bg-white/5 animate-pulse" />
        <div className="h-64 rounded-[var(--hi-card-radius,16px)] bg-white/5 animate-pulse" />
      </div>
    </div>
  );
}

export default function GameCenter() {
  const params = useParams<{ gameId: string }>();
  const gameId = params.gameId || "";
  const { game: baseGame, loading, error } = useGameCenter(gameId);
  const { data: liveData } = useLiveScores();
  const rest = useRestContext(gameId ? [gameId] : []);
  const health = usePlayerHealth();

  const game = useMemo(() => {
    if (!baseGame) return null;
    const live = matchLiveScoreboardGame(baseGame.away.abbr, baseGame.home.abbr, liveData?.games);
    const merged = mergeLiveIntoGameCenter(baseGame, live);
    const injuries = resolveGameInjuries({
      away: merged.away.abbr,
      home: merged.home.abbr,
      gameId: merged.gameId,
      morning: merged.injuries,
      live: health.data,
      liveFailed: Boolean(health.error),
    });
    const incomplete = playerHealthInjuryFeedIncomplete(health.data);
    return {
      ...merged,
      injuries: injuries.rows,
      injurySourceLabel: incomplete ? `${injuries.sourceLabel} · Injury feed unavailable` : injuries.sourceLabel,
      injuryHealthHref: injuries.healthHref,
    };
  }, [baseGame, health.data, health.error, liveData?.games]);

  const narrative = useGameNarrative(game ? {
    gameId: game.gameId,
    espnGameId: game.espnGameId,
    status: game.status,
    away: game.away.abbr,
    home: game.home.abbr,
    time: game.time,
  } : null);

  const share = game ? gameCenterShareMeta(game) : null;
  const lineMove = game ? gameCenterLineMovement(game.away.abbr, game.home.abbr, game.betting) : null;
  const bookGame = game ? booksForMatchup(game.away.abbr, game.home.abbr) : undefined;
  const isLiveOverlay = game?.status === "live";

  const pageMeta = gamePageMeta({ gameId, whyItMatters: game?.whyItMatters, found: Boolean(game) });

  useMetaTags({
    title: pageMeta.title,
    description: pageMeta.description,
    ogImage: share?.ogImage ?? pageMeta.ogImage,
    ogUrl: share?.url ?? pageMeta.canonicalUrl,
    canonicalUrl: share?.url ?? pageMeta.canonicalUrl,
    jsonLd: game ? sportsEventJsonLd(game) ?? undefined : undefined,
  });

  if (loading && !game) {
    return (
      <ToolPageLayout
        subtitle="GAME CENTER"
        sectionLabel="Game Center"
        title="Loading matchup"
        showRelated={false}
        showBreadcrumbs={false}
        shellClassName="hi-mobile-game"
      >
        <div className="hi-wide-only">
          <Skeleton />
        </div>
        <div className="hi-narrow-only">
          <MobileGameLoading />
        </div>
      </ToolPageLayout>
    );
  }

  if (!game) {
    return (
      <ToolPageLayout
        subtitle="GAME CENTER"
        sectionLabel="Game not found"
        title="No Game Center match for this ID"
        description="That game is not on today’s edition or the cached slate."
        showRelated={false}
        breadcrumbs={[{ label: "Today's desk", href: "/" }, { label: "Scores", href: "/scores" }, { label: "Not found" }]}
        shellClassName="hi-mobile-game"
      >
        <div className="hi-wide-only">
          <EmptyState
            kicker="Game not found"
            title="No Game Center match for this ID"
            body="That game is not on today’s edition or the cached slate."
            pill="BACK TO SCORES"
            pillTone="accent"
          />
          <div className="flex justify-center">
            <EnhancedButton href="/scores">Back to scores</EnhancedButton>
          </div>
        </div>
        <div className="hi-narrow-only">
          <MobileGameMissing />
        </div>
      </ToolPageLayout>
    );
  }

  const shareUrl = share?.url ?? `https://hoopsintel.net/game/${game.gameId}`;
  const shareTweet = share?.tweetText ?? `${game.title} | ${game.subtitle} hoopsintel.net/game/${game.gameId}`;
  const previewPlayoffSeries =
    (game.status === "preview" || game.status === "scheduled")
      ? playoffSeriesForMatchup(game.away.abbr, game.home.abbr)
      : undefined;
  const activePlayoffSeries =
    previewPlayoffSeries && previewPlayoffSeries.status !== "complete"
      ? previewPlayoffSeries
      : undefined;
  const playoffIntel = activePlayoffSeries ? resolveSeriesIntel(activePlayoffSeries) : undefined;
  const playoffNext = activePlayoffSeries ? nextPendingGame(activePlayoffSeries) : undefined;

  const leaders = mobileGameLeaders(game, pulseIndex);

  return (
    <ToolPageLayout
      subtitle="GAME CENTER"
      showRelated={false}
      breadcrumbs={[
        { label: "Today's desk", href: "/" },
        { label: "Scores", href: "/scores" },
        { label: `${game.away.abbr} at ${game.home.abbr}` },
      ]}
      shellClassName="hi-mobile-game"
    >
      <div className="hi-wide-only">
        {error && (
          <div className="mb-4">
            <ErrorBlock
              message="Live Game Center API unavailable. Showing cached edition data."
              fallbackHref="/scores"
              fallbackLabel="Back to scores"
            />
          </div>
        )}

        <section className="enhanced-card p-5 md:p-6 mb-6" style={{ borderTop: `3px solid ${getTeamColor(game.home.abbr)}` }}>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <div className="section-label">{gameStatusLine(game)}</div>
                {isLiveOverlay && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 motion-safe:animate-pulse" aria-hidden />
                    Live ESPN
                  </span>
                )}
              </div>
              <h1 className="editorial-heading text-[var(--hi-text,#0a0a0a)] text-[32px] leading-9 mb-2 max-md:text-[1.5rem]">{game.title}</h1>
              <p className="text-sm" style={{ color: "var(--hi-muted,#5c5c58)" }}>
                {game.date}{game.time ? ` · ${game.time}` : ""}{game.tv ? ` · ${game.tv}` : ""}{game.venue ? ` · ${game.venue}` : ""}
              </p>
            </div>
            <ShareButton url={shareUrl} tweetText={shareTweet} size="md" />
          </div>

          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 rounded-xl p-4" style={{ background: "var(--hi-canvas-soft,#FBF9F4)", border: "1px solid var(--hi-hairline,#E4E0D6)" }}>
            <ScoreBlock abbr={game.away.abbr} score={game.away.score} />
            <div className="section-label text-center" style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>AT</div>
            <ScoreBlock abbr={game.home.abbr} score={game.home.score} align="right" />
          </div>
          <div className="mt-4">
            <RestContextBadges
              context={rest.byGameId.get(game.gameId) ?? null}
              health={health.data}
              away={game.away.abbr}
              home={game.home.abbr}
            />
          </div>
          <div className="mt-4 flex flex-wrap gap-2 text-xs" style={{ color: "var(--hi-muted,#5c5c58)" }}>
            <span className="rounded-full bg-white/[0.06] px-3 py-1.5">Source: {game.meta.sourceLabel}</span>
            <span className="rounded-full bg-white/[0.06] px-3 py-1.5">Updated: {game.updatedAt}</span>
            {liveData?.fetchedAt && isLiveOverlay ? (
              <span className="rounded-full bg-emerald-400/10 px-3 py-1.5 text-emerald-300">
                {liveScoresTrustLabel(liveData.fetchedAt)}
              </span>
            ) : null}
            {game.statusDetail && <span className="rounded-full bg-emerald-400/10 px-3 py-1.5 text-emerald-300">{game.statusDetail}</span>}
            {game.period && game.clock ? (
              <span className="rounded-full bg-white/[0.06] px-3 py-1.5 mono-data">
                Q{game.period} · {game.clock}
              </span>
            ) : null}
          </div>
          <nav aria-label="More from the desk" className="mt-4 flex flex-wrap gap-x-4 gap-y-1" data-testid="game-desk-links">
            <a href="/tonight" className="hi-arrow-link text-sm min-h-11 inline-flex items-center">Tonight&apos;s slate</a>
            <a href="/lineups" className="hi-arrow-link text-sm min-h-11 inline-flex items-center">Lineups</a>
            <a href="/injuries" className="hi-arrow-link text-sm min-h-11 inline-flex items-center">Injury wire</a>
            <a href="/watch-guide" className="hi-arrow-link text-sm min-h-11 inline-flex items-center">Watch guide</a>
          </nav>
        </section>

        {narrative.phase !== "idle" ? (
          <section className="enhanced-card p-5 md:p-6 mb-6">
            <GameNarrativeView state={narrative} gameId={game.gameId} />
          </section>
        ) : null}

        {activePlayoffSeries && playoffIntel && (
          <section
            className="enhanced-card p-4 md:p-5 mb-6"
            style={{
              border: "1px solid rgba(244,63,94,0.22)",
              background: "rgba(244,63,94,0.04)",
            }}
          >
            <div className="section-label mb-2" style={{ color: "#F43F5E" }}>
              PLAYOFF INTEL
            </div>
            <p className="text-sm font-semibold text-white mb-2">{activePlayoffSeries.summary}</p>
            {playoffNext && (
              <p className="text-xs mb-2" style={{ color: "var(--hi-muted,#5c5c58)" }}>
                Next: {playoffNext.awayTeam} @ {playoffNext.homeTeam}
                {playoffNext.time ? ` · ${playoffNext.time}` : ""}
                {playoffNext.tv ? ` · ${playoffNext.tv}` : ""}
              </p>
            )}
            <p className="text-xs leading-relaxed mb-3 line-clamp-3" style={{ color: "var(--hi-muted,#5c5c58)" }}>
              {playoffIntel.keyMatchup}
            </p>
            <a
              href={`/playoffs/series/${activePlayoffSeries.seriesId}`}
              className="hi-arrow-link text-sm inline-flex items-center min-h-11"
            >
              Full series timeline →
            </a>
          </section>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <section className="lg:col-span-2 space-y-4">
            <div className="enhanced-card p-5">
              <div className="section-label mb-2">WHY IT MATTERS</div>
              <p className="text-sm leading-relaxed" style={{ color: "var(--hi-muted,#5c5c58)" }}>{game.whyItMatters}</p>
            </div>

            {game.espnGameId && (
              <div className="enhanced-card p-5 space-y-4">
                <div className="section-label">LIVE FEED</div>
                <PlayByPlayFeed espnGameId={game.espnGameId} awayTeam={game.away.abbr} homeTeam={game.home.abbr} />
                <BoxScoreCard espnGameId={game.espnGameId} awayTeam={game.away.abbr} homeTeam={game.home.abbr} />
              </div>
            )}

            {(game.topPerformer || game.topLine || game.recap) && (
              <div className="enhanced-card p-5">
                <div className="section-label mb-3">TOP PERFORMER</div>
                {game.topPerformer && (
                  <a href={`/player/${slugify(game.topPerformer)}`} className="text-lg font-semibold text-white hover:text-[var(--hi-text)]">
                    {game.topPerformer}
                  </a>
                )}
                {game.topLine && <div className="mono-data text-sm mt-1" style={{ color: "#10B981" }}>{game.topLine}</div>}
                {game.recap && <p className="text-sm mt-3" style={{ color: "var(--hi-muted,#5c5c58)" }}>{game.recap}</p>}
              </div>
            )}

            {game.refs?.impact && (
              <div className="enhanced-card p-5">
                <div className="section-label mb-2">REF CONTEXT</div>
                <div className="text-sm font-semibold text-white mb-2">{game.refs.leadRef} lead crew</div>
                {game.refs.crew && <div className="mono-data text-xs mb-3" style={{ color: "#38BDF8" }}>{game.refs.crew.join(" · ")}</div>}
                <p className="text-xs leading-relaxed line-clamp-6" style={{ color: "var(--hi-muted,#5c5c58)" }}>{game.refs.impact}</p>
              </div>
            )}

            {(game.betting?.spread || game.betting?.overUnder || game.betting?.angle || lineMove?.moveBadge || bookGame) && (
              <div className="enhanced-card p-5">
                <div className="section-label mb-2">MARKET CONTEXT</div>
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div className="rounded bg-white/[0.04] p-3">
                    <div className="text-xs text-white/40">Spread</div>
                    <div className="mono-data text-white">{lineMove?.closingSpread || game.betting?.spread || bookGame?.closingSpread || "TBD"}</div>
                    {lineMove?.openingSpread ? (
                      <div className="text-[10px] mono-data text-emerald-300/80 mt-1">
                        Opener {lineMove.openingSpread}
                      </div>
                    ) : null}
                    {lineMove?.moveBadge ? (
                      <div className="text-[10px] font-semibold text-amber-300/95 mt-1">{lineMove.moveBadge}</div>
                    ) : lineMove?.moved && lineMove.openingSpread && lineMove.closingSpread ? (
                      <div className="text-[10px] mono-data text-emerald-300/90 mt-1">
                        {lineMove.openingSpread} → {lineMove.closingSpread}
                      </div>
                    ) : null}
                  </div>
                  <div className="rounded bg-white/[0.04] p-3">
                    <div className="text-xs text-white/40">Total</div>
                    <div className="mono-data text-white">{game.betting?.overUnder || "TBD"}</div>
                  </div>
                </div>
                {(lineMove?.education ?? game.betting?.lineMovement ?? []).map((line, i) => (
                  <p key={i} className="text-xs leading-relaxed mb-2 last:mb-0" style={{ color: "var(--hi-muted,#5c5c58)" }}>
                    {line}
                  </p>
                ))}
                {game.betting?.angle && <p className="text-xs leading-relaxed line-clamp-5" style={{ color: "var(--hi-muted,#5c5c58)" }}>{game.betting.angle}</p>}
                {bookGame ? (
                  <div className="mt-3">
                    <BookConsensusPanel game={bookGame} />
                  </div>
                ) : null}
              </div>
            )}
          </section>

          <aside className="space-y-4">
            <div className="enhanced-card p-4 sticky top-4">
              <div className="section-label mb-3">KEY FACTS</div>
              <div className="flex flex-wrap gap-2 mb-3">
                <a href="/pick-em" className="hi-arrow-link text-xs min-h-11 inline-flex items-center">
                  Pick &apos;Em →
                </a>
                <a href="/betting-intel" className="hi-arrow-link text-xs min-h-11 inline-flex items-center">
                  Lines →
                </a>
              </div>
              <div className="space-y-2">
                {game.insights.map((insight) => (
                  <div key={insight.label} className="flex justify-between gap-3 text-xs">
                    <span style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>{insight.label}</span>
                    <span className="text-right text-white font-semibold">{insight.value}</span>
                  </div>
                ))}
                {game.series && (
                  <a href={`/playoffs/series/${game.series.seriesId}`} className="hi-arrow-link inline-flex items-center min-h-11 pt-2 text-sm">
                    Open series timeline →
                  </a>
                )}
              </div>
            </div>

            <div className="enhanced-card p-4" data-testid="game-injury-context">
              <div className="flex items-center justify-between gap-3 mb-3">
                <div className="section-label">INJURY CONTEXT</div>
                <a href={game.injuryHealthHref || "/player-health"} className="hi-arrow-link text-xs min-h-11 inline-flex items-center">
                  Player health
                </a>
              </div>
              {game.injurySourceLabel ? (
                <p className="text-xs mb-3" style={{ color: "var(--hi-muted,#686359)" }}>{game.injurySourceLabel}</p>
              ) : null}
              {game.injuries.length === 0 ? (
                <p className="text-sm" style={{ color: "var(--hi-muted,#686359)" }}>
                  {game.injurySourceLabel?.startsWith("Live ESPN")
                    ? "Live ESPN availability does not list anyone for this matchup."
                    : "Today's injury wire does not list anyone for this matchup."}
                </p>
              ) : (
                <div className="space-y-3">
                  {game.injuries.map((inj) => (
                    <a key={`${inj.player}-${inj.team}`} href={`/player/${slugify(inj.player)}`} className="block rounded p-2 bg-white/[0.03] min-h-11">
                      <div className="text-sm font-semibold text-white">{inj.player} <span className="text-xs" style={{ color: "var(--hi-muted,#686359)" }}>{inj.team}</span></div>
                      <div className="text-xs" style={{ color: inj.status.toLowerCase() === "out" ? "#C8102E" : "#7C2D12" }}>{inj.status} · {inj.injury}</div>
                      {inj.note && inj.note !== inj.injury ? (
                        <div className="text-xs mt-1" style={{ color: "var(--hi-muted,#686359)" }}>{inj.note}</div>
                      ) : null}
                      {inj.returnDate ? (
                        <div className="text-xs mt-1" style={{ color: "var(--hi-muted,#686359)" }}>Expected return {inj.returnDate}</div>
                      ) : null}
                    </a>
                  ))}
                </div>
              )}
            </div>

            <div className="enhanced-card p-4">
              <div className="section-label mb-3">RELATED</div>
              <div className="flex flex-wrap gap-2 mb-3">
                {game.relatedTeams.map((team) => (
                  <a key={team} href={`/team/${team.toLowerCase()}`} className="text-xs min-h-11 inline-flex items-center px-3 py-1 rounded bg-white/[0.06]" style={{ color: getTeamColor(team) }}>{team}</a>
                ))}
                {game.relatedPlayers.map((player) => (
                  <a key={player} href={`/player/${slugify(player)}`} className="text-xs min-h-11 inline-flex items-center px-3 py-1 rounded bg-white/[0.06] text-[var(--hi-text)]">{player}</a>
                ))}
              </div>
              <div className="space-y-2">
                {game.relatedStories.map((story) => (
                  <a key={story.id} href="/archive" className="block text-xs text-white/65 hover:text-[var(--hi-text)]">
                    {story.displayDate} · {story.headline}
                  </a>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
      <div className="hi-narrow-only">
        <MobileGame
          game={game}
          leaders={leaders}
          notice={error ? "Live Game Center API unavailable. Showing cached edition data." : undefined}
          narrative={narrative}
          restContext={rest.byGameId.get(game.gameId) ?? null}
          health={health.data}
        />
      </div>
    </ToolPageLayout>
  );
}
