import { useEffect, useState } from "react";
import { useParams } from "wouter";
import { archiveEditions } from "../lib/archiveData";
import { pulseIndex, gameResults, pulseEdition } from "../lib/pulseData";
import { getTeamColor } from "../lib/teamColors";
import PlayerAvatar from "../components/PlayerAvatar";
import TeamLogo from "../components/TeamLogo";
import { useMetaTags } from "../lib/useMetaTags";
import { playerPageMeta, playerProfileCanonicalUrl } from "../lib/seoConfig";
import { espnCurrentTeam, espnRosterProfile } from "../lib/espnRoster";
import { latestPlayerStatLine } from "../lib/playerStatLine";
import { TEAM_NAMES, canonicalizeTeamCode } from "../lib/identity";
import { resolvePlayerAvailability } from "../lib/playerAvailability";
import { usePlayerHealth } from "../lib/usePlayerHealth";
import {
  findPlayerBySlug,
  findPlayerInjury,
  getPlayerIntelBySlug,
  type PlayerIntelResponse,
} from "../lib/playerIntel";
import { getPlayerRosterStatus, isProspectPlayerName, isRetiredPlayerName, playerCoverageEmptyState, playerHasSubstantiveDeskCard, playerLiveEmptyState, playerProfileFrame, profileSeoIndexable } from "../lib/playerRosterStatus";
import { lastUpdatedStamp } from "../lib/dataTrust";
import { EmptyState, EnhancedButton, InjuryChip, StatusPill } from "../components/enhanced/EnhancedUi";
import { PlayerToolLinks } from "../components/PlayerToolLinks";
import ToolPageLayout from "../components/ToolPageLayout";
import ErrorBlock from "../components/ErrorBlock";
import { PlayerPageSkeleton } from "../components/PageSkeletons";
import ShareKit from "../components/ShareKit";
import MobilePlayer from "../components/mobile/MobilePlayer";
import { PlayerDeskView, usePlayerDesk } from "../components/PlayerDeskPanel";
import { playerShare } from "../lib/shareKit";

function findPlayer(slug: string) {
  return findPlayerBySlug(slug);
}

function getPlayerEditions(playerName: string) {
  return archiveEditions.filter(
    (ed: any) =>
      ed.topPlayer === playerName ||
      (ed.players || []).includes(playerName)
  );
}

export default function Player() {
  const params = useParams<{ slug: string }>();
  const requestedSlug = params.slug || "";
  const player = findPlayer(requestedSlug);
  const localIntel = getPlayerIntelBySlug(requestedSlug);
  const [fetchedIntel, setFetchedIntel] = useState<{ slug: string; data: PlayerIntelResponse } | null>(null);
  const intel = fetchedIntel?.slug === requestedSlug ? fetchedIntel.data : localIntel;
  const [intelUnavailable, setIntelUnavailable] = useState(false);
  const health = usePlayerHealth();

  useEffect(() => {
    if (!requestedSlug) return;
    let active = true;
    setIntelUnavailable(false);
    fetch(`/api/player-intel?slug=${encodeURIComponent(requestedSlug)}`)
      .then(async (res) => {
        if (!res.ok) throw new Error(`player-intel ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (active && !data.error) setFetchedIntel({ slug: requestedSlug, data: data.data ?? data });
      })
      .catch(() => {
        if (active) {
          setFetchedIntel((prev) => (prev?.slug === requestedSlug ? null : prev));
          setIntelUnavailable(true);
        }
      });
    return () => {
      active = false;
    };
  }, [requestedSlug]);

  const slug = params.slug || "";
  const profileCanonical = slug ? playerProfileCanonicalUrl(slug) : undefined;
  const currentPulse = player ? pulseIndex.find((p: any) => p.player === player.name) : undefined;
  const currentInjuryPreview = player ? findPlayerInjury(player.name) : null;
  const espnTeam =
    player && !isProspectPlayerName(player.name) && !isRetiredPlayerName(player.name)
      ? espnCurrentTeam(player.name)
      : "";
  const profileTeams = player
    ? [...player.teams, ...(espnTeam && !player.teams.includes(espnTeam) ? [espnTeam] : [])]
    : [];
  const rosterContext = {
    inPulse: Boolean(currentPulse),
    hasCurrentTeam: Boolean(currentPulse || currentInjuryPreview || espnTeam),
    mentions: player?.mentions,
  };
  const substantive = playerHasSubstantiveDeskCard(currentPulse);
  const roster = player ? getPlayerRosterStatus(player.name, rosterContext) : null;
  const frame = roster ? playerProfileFrame(roster, profileTeams) : null;
  const seoIndexable = player
    ? profileSeoIndexable(player.name, { ...rosterContext, substantive })
    : false;
  const thinShell = Boolean(player) && !substantive && roster?.status !== "retired";
  const recentLine = player ? latestPlayerStatLine(player.name) : null;
  const teamCode = espnTeam || profileTeams[profileTeams.length - 1] || currentPulse?.team || "";
  const teamName = teamCode ? TEAM_NAMES[canonicalizeTeamCode(teamCode)] || teamCode : "";

  const pageMeta = playerPageMeta({
    name: player?.name,
    slug,
    found: Boolean(player),
    rank: currentPulse?.rank,
    keyStats: currentPulse?.keyStats,
    note: currentPulse?.note,
    rosterLabel: roster?.label,
    rosterDetail: roster?.detail,
    rosterActive: roster ? roster.status === "active" : undefined,
    team: teamCode,
    teamName,
    statLine: recentLine?.line,
    statDate: recentLine?.date,
  });

  useMetaTags({
    enabled: Boolean(slug),
    title: pageMeta.title,
    description: pageMeta.description,
    ogImage: pageMeta.ogImage ?? (player ? `https://hoopsintel.net/api/og?player=${slug}` : "https://hoopsintel.net/og/desk.png"),
    ogUrl: profileCanonical,
    canonicalUrl: profileCanonical,
    noindex: !seoIndexable,
    jsonLd: player
      ? {
          "@context": "https://schema.org",
          "@type": "Person",
          name: player.name,
          description:
            currentPulse?.note ||
            (recentLine?.line && teamName
              ? `${player.name} of the ${teamName}: ${recentLine.line}`
              : roster && roster.status !== "active"
                ? `${player.name} — ${roster.label}. ${roster.detail}`
                : teamName
                  ? `${player.name} of the ${teamName}.`
                  : `Hoops Intel desk coverage for ${player.name}.`),
          url: profileCanonical,
          ...(frame?.jsonLdAffiliation
            ? {
                affiliation: profileTeams.map((team) => ({
                  "@type": "SportsTeam",
                  name: TEAM_NAMES[canonicalizeTeamCode(team)] || team,
                })),
              }
            : {}),
          dateModified: pulseEdition.date,
        }
      : undefined,
  });

  const availability = player
    ? resolvePlayerAvailability({
        name: player.name,
        slug,
        espnId: espnRosterProfile(player.name)?.espnId,
        team: teamCode,
        onLiveDesk: Boolean(frame?.live),
        live: health.data,
        liveLoading: health.loading,
        liveFailed: Boolean(health.error),
      })
    : null;
  const deskInjury =
    availability?.kind === "listed"
      ? {
          status: availability.label,
          injury: availability.injury || availability.note || availability.label,
          source: availability.source,
        }
      : availability?.source === "live"
        ? null
        : currentInjuryPreview
          ? { status: currentInjuryPreview.status, injury: currentInjuryPreview.injury }
          : null;
  const deskFeed = usePlayerDesk({
    slug,
    name: player?.name ?? "",
    pulse: currentPulse
      ? {
          rank: currentPulse.rank,
          trend: currentPulse.trend,
          keyStats: currentPulse.keyStats,
          note: currentPulse.note,
        }
      : null,
    injury: deskInjury,
  });
  const desk = deskFeed;

  if (!player) {
    return (
      <ToolPageLayout
        subtitle="PLAYER"
        showRelated={false}
        breadcrumbs={[{ label: "Today's desk", href: "/" }, { label: "Players", href: "/players" }, { label: "Not found" }]}
      >
        <EmptyState
          kicker="Player"
          title="Player not found"
          body="That profile is not in the Pulse Index or archive coverage."
          pill="BROWSE INDEX"
          pillTone="accent"
        />
        <div className="flex justify-center">
          <EnhancedButton href="/players">Browse players</EnhancedButton>
        </div>
      </ToolPageLayout>
    );
  }

  if (!intel) {
    return (
      <ToolPageLayout
        subtitle="PLAYER"
        showRelated={false}
        breadcrumbs={[{ label: "Today's desk", href: "/" }, { label: "Players", href: "/players" }, { label: "Loading" }]}
      >
        <PlayerPageSkeleton />
      </ToolPageLayout>
    );
  }

  const currentInjury =
    availability?.kind === "listed"
      ? { status: availability.label, injury: availability.injury || availability.note || availability.label, timeline: availability.timeline }
      : availability?.source === "live"
        ? null
        : currentInjuryPreview;
  const coverageEmpty = playerCoverageEmptyState(player.name, roster ?? {
    status: "inactive",
    label: "Limited coverage",
    detail: "Thin archive mention only — not a current NBA roster card.",
    indexable: false,
  });
  const liveEmpty =
    frame?.live && !currentPulse ? playerLiveEmptyState(player.name, currentInjury) : null;
  const currentGame = gameResults.find((g: any) => g.topPerformer === player.name);
  const editions = getPlayerEditions(player.name);
  const teamColor = player.teams[0] ? getTeamColor(player.teams[0]) : "var(--hi-accent,#8ec8f0)";

  const shareUrl = profileCanonical ?? `https://hoopsintel.net/player/${slug}`;
  const shareTweet = currentPulse
    ? `${currentPulse.player} — Pulse Rank #${currentPulse.rank} | ${currentPulse.keyStats} hoopsintel.net/player/${slug}`
    : `${player.name} on Hoops Intel hoopsintel.net/player/${slug}`;
  const sharePayload = playerShare({
    name: player.name,
    slug,
    team: teamCode,
    availability: availability ? `${availability.label}${availability.injury ? ` · ${availability.injury}` : ""}` : null,
    pulseRank: currentPulse?.rank ?? null,
    pulseStats: currentPulse?.keyStats ?? null,
    season: deskFeed.seasonPayload?.stats ?? null,
    seasonLabel: deskFeed.seasonPayload?.seasonLabel ?? deskFeed.formPayload?.seasonLabel ?? null,
    games: deskFeed.formPayload?.games ?? [],
  });
  const shareKit = (
    <ShareKit payload={sharePayload} heading="Share this player" redditLabel="Copy Reddit player card" />
  );

  return (
    <ToolPageLayout
      subtitle="PLAYER"
      showRelated={false}
      breadcrumbs={[
        { label: "Today's desk", href: "/" },
        { label: "Players", href: "/players" },
        { label: player.name },
      ]}
      shellClassName="hi-mobile-player"
    >
      <div className="hi-narrow-only">
        <MobilePlayer
          name={player.name}
          slug={slug}
          teams={player.teams}
          mentions={player.mentions}
          roster={roster}
          frame={frame}
          availability={availability}
          pulse={
            currentPulse
              ? {
                  rank: currentPulse.rank,
                  indexScore: currentPulse.indexScore,
                  trend: currentPulse.trend,
                  keyStats: currentPulse.keyStats,
                  note: currentPulse.note,
                }
              : null
          }
          thinShell={thinShell}
          showCompare={Boolean(frame?.live || substantive || roster?.status === "retired")}
          lastGame={
            frame?.live && currentGame
              ? {
                  away: currentGame.awayTeam,
                  awayScore: currentGame.awayScore,
                  home: currentGame.homeTeam,
                  homeScore: currentGame.homeScore,
                  line: currentGame.topLine,
                  recap: currentGame.recap,
                  href: `/game/${currentGame.gameId}`,
                }
              : null
          }
          recentGames={
            frame?.live
              ? (intel?.recentGames ?? []).map((game) => ({
                  id: game.gameId,
                  title: game.title,
                  detail: game.line || game.status,
                  href: game.link,
                }))
              : []
          }
          upcomingGames={
            frame?.live
              ? (intel?.upcomingGames ?? []).map((game) => ({
                  id: game.gameId,
                  title: game.title,
                  detail: game.time || game.tv || "Scheduled",
                  href: game.link,
                }))
              : []
          }
          editions={editions.map((ed: { id?: string; displayDate?: string; headline?: string; topPlayer?: string; topStatLine?: string }) => ({
            id: String(ed.id ?? ed.displayDate ?? ed.headline),
            displayDate: String(ed.displayDate ?? ""),
            headline: String(ed.headline ?? ""),
            top: ed.topPlayer === player.name,
            topStatLine: ed.topPlayer === player.name && ed.topStatLine ? String(ed.topStatLine) : undefined,
          }))}
          coverageEmpty={coverageEmpty}
          liveEmpty={liveEmpty}
          shareUrl={shareUrl}
          shareText={shareTweet}
          updatedLabel={pulseEdition.date}
          intelUnavailable={intelUnavailable}
          topAwards={editions.filter((ed: { topPlayer?: string }) => ed.topPlayer === player.name).length}
          desk={<PlayerDeskView model={desk} testId="player-desk-take-phone" />}
          shareKit={shareKit}
        />
      </div>
      <div className="hi-wide-only">
        {roster && roster.status !== "active" && (
          <div
            className="enhanced-card p-4 mb-4"
            data-testid="player-roster-banner"
            role="status"
            style={{
              borderLeft: `3px solid ${roster.status === "retired" ? "#F59E0B" : "rgba(255,255,255,0.25)"}`,
            }}
          >
            <div className="section-label mb-2">ROSTER STATUS</div>
            <div className="text-sm font-semibold text-white mb-1">{roster.label}</div>
            <p className="text-sm" style={{ color: "var(--hi-muted,#5c5c58)" }}>
              {roster.detail}
            </p>
          </div>
        )}
        {intelUnavailable && (
          <div className="mb-4">
            <ErrorBlock
              message="Live player intelligence unavailable. Showing static generated fallback."
              fallbackHref={`/player/${slug}`}
              fallbackLabel="Reload profile"
            />
          </div>
        )}
        {/* Player Header */}
        <div
          className="enhanced-card p-6 mb-6 relative"
          style={{ borderLeft: `4px solid ${teamColor}` }}
        >
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <PlayerAvatar name={player.name} team={player.teams[0]} size={72} />
              <div>
              <p className="enhanced-kicker mb-1">
                {roster && roster.status !== "active" ? roster.label : "Player profile"}
              </p>
              <h1 className="editorial-heading text-[var(--hi-text,#0a0a0a)] text-3xl mb-2 max-md:text-[1.5rem]">{player.name}</h1>
              <div className="flex items-center gap-2 flex-wrap">
                {frame?.showTeamLinks
                  ? player.teams.map((t) => (
                      <a
                        key={t}
                        href={`/team/${t.toLowerCase()}`}
                        className="inline-flex items-center gap-1.5 text-xs px-2 min-h-11 rounded font-semibold underline underline-offset-2"
                        style={{ background: "var(--hi-surface-2,#EFECE4)", color: "var(--hi-text,#14120B)" }}
                      >
                        <TeamLogo team={t} size={16} />
                        {t}
                      </a>
                    ))
                  : (
                      <span
                        data-testid="player-team-honesty"
                        className="text-xs px-2 py-1 rounded font-semibold"
                        style={{ background: "var(--hi-surface-2,#f3f3f0)", color: "var(--hi-muted,#5c5c58)" }}
                      >
                        {frame?.teamValue ?? "Not on a current NBA roster"}
                      </span>
                    )}
                {availability?.kind === "listed" && (
                  <span data-testid="player-injury-badge">
                    <InjuryChip status={availability.label} />
                  </span>
                )}
                {availability?.kind === "clear" && (
                  <span data-testid="player-availability-clear">
                    <StatusPill tone="success">{availability.label}</StatusPill>
                  </span>
                )}
                {availability && (
                  <span
                    className="text-xs"
                    data-testid="player-availability-as-of"
                    style={{ color: "var(--hi-text-secondary,#5c5c58)" }}
                  >
                    Availability as of {availability.asOf}
                    {availability.source === "morning-wire" ? " · Morning wire" : ""}
                  </span>
                )}
                {roster && roster.status !== "active" && (
                  <span
                    data-testid="player-roster-badge"
                    className="text-xs px-2 py-1 rounded font-semibold uppercase tracking-wide"
                    style={{
                      background: roster.status === "retired" ? "rgba(245,158,11,0.12)" : "rgba(255,255,255,0.06)",
                      color: roster.status === "retired" ? "#F59E0B" : "var(--hi-muted,#5c5c58)",
                    }}
                  >
                    {roster.label}
                  </span>
                )}
                <span className="text-xs" style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>
                  {player.mentions} mention{player.mentions !== 1 ? "s" : ""} in archive
                </span>
                <span
                  className="text-xs"
                  data-testid="player-last-updated"
                  style={{ color: "var(--hi-text-secondary,#5c5c58)" }}
                >
                  {lastUpdatedStamp()}
                </span>
              </div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              {frame?.live && currentPulse && (
                <div className="text-right">
                  <div className="mono-data text-3xl font-bold" style={{ color: "var(--hi-accent-text,#146a8c)" }}>
                    {currentPulse.indexScore}
                  </div>
                  <div className="section-label">PULSE INDEX</div>
                  <div className="text-xs" style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>
                    Rank #{currentPulse.rank}
                  </div>
                </div>
              )}
              {frame?.shareAsLiveCard && (
              <a
                href={`/card/${slug}`}
                className="flex items-center gap-1.5 px-3 py-2 rounded text-xs font-semibold transition-colors"
                style={{
                  background: "rgba(255,255,255,0.06)",
                  color: "var(--hi-muted,#5c5c58)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  textDecoration: "none",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLAnchorElement).style.background = "rgba(142,200,240,0.12)";
                  (e.currentTarget as HTMLAnchorElement).style.color = "var(--hi-accent,#8ec8f0)";
                  (e.currentTarget as HTMLAnchorElement).style.borderColor = "rgba(142,200,240,0.3)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLAnchorElement).style.background = "rgba(255,255,255,0.06)";
                  (e.currentTarget as HTMLAnchorElement).style.color = "rgba(255,255,255,0.65)";
                  (e.currentTarget as HTMLAnchorElement).style.borderColor = "rgba(255,255,255,0.1)";
                }}
                aria-label="View shareable card"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/>
                  <line x1="8" y1="21" x2="16" y2="21"/>
                  <line x1="12" y1="17" x2="12" y2="21"/>
                </svg>
                Share Card
              </a>
              )}
            </div>
          </div>
        </div>

        {shareKit}

        {(frame?.live || substantive || roster?.status === "retired") && (
        <div
          className="enhanced-card p-4 mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
          data-testid="player-compare-cta"
        >
          <div className="min-w-0">
            <p className="enhanced-kicker mb-1">Compare</p>
            <p className="text-sm" style={{ color: "var(--hi-muted,#5c5c58)" }}>
              {currentPulse
                ? `${player.name} is on today's Pulse Index. Open a season-stat side-by-side with another card.`
                : `Open the season compare tool with ${player.name} selected.`}
            </p>
          </div>
          <EnhancedButton
            href={`/tools/compare?a=${encodeURIComponent(slug)}`}
            className="shrink-0"
          >
            Compare {player.name}
          </EnhancedButton>
        </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Column */}
          <div className="lg:col-span-2 space-y-4">
            <PlayerDeskView model={desk} testId="player-desk-take-wide" />
            {!frame?.live && (
              <div data-testid={thinShell ? "player-thin-state" : undefined}>
                <EmptyState
                  kicker={coverageEmpty.kicker}
                  title={coverageEmpty.title}
                  body={coverageEmpty.body}
                  pill={coverageEmpty.pill}
                  footnote={
                    thinShell
                      ? "No Pulse score, counting stats, or context blurb on this page."
                      : `${player.mentions} archive mention${player.mentions !== 1 ? "s" : ""}`
                  }
                />
                <div className="flex flex-wrap gap-2 justify-center" data-testid="player-thin-next">
                  <EnhancedButton href="/players">Player index</EnhancedButton>
                  <EnhancedButton href="/pulse-methodology" variant="ghost">How Pulse cards qualify</EnhancedButton>
                </div>
              </div>
            )}
            {thinShell && frame?.live && (
              <div data-testid="player-thin-state">
                <EmptyState
                  kicker={liveEmpty?.kicker ?? "Desk coverage"}
                  title={liveEmpty?.title ?? `No Pulse counting line for ${player.name}`}
                  body={
                    liveEmpty?.body ??
                    "This name is on the desk without a Pulse card. Hoops Intel is not inventing counting stats or a context blurb."
                  }
                  pill={liveEmpty?.pill ?? "THIN PROFILE"}
                  footnote={currentInjury?.timeline ?? "No Pulse score, counting stats, or context blurb on this page."}
                  compact
                />
                <div className="flex flex-wrap gap-2 justify-center" data-testid="player-thin-next">
                  <EnhancedButton href="/players">Player index</EnhancedButton>
                  <EnhancedButton href="/pulse-methodology" variant="ghost">How Pulse cards qualify</EnhancedButton>
                </div>
              </div>
            )}
            {/* Current Stats */}
            {frame?.live && currentPulse && (
              <div className="enhanced-card p-4">
                <div className="section-label mb-2">CURRENT FORM — {pulseEdition.date}</div>
                <div className="mono-data text-sm mb-2" style={{ color: "#10B981" }}>
                  {currentPulse.keyStats}
                </div>
                <p className="text-sm" style={{ color: "var(--hi-muted,#5c5c58)" }}>
                  {currentPulse.note}
                </p>
                <a href="/pulse-methodology" className="inline-flex items-center min-h-11 text-xs underline-offset-2 hover:underline" style={{ color: "var(--hi-text,#14120B)" }}>
                  How Pulse works
                </a>
              </div>
            )}

            {frame?.live && intel?.sentiment && (
              <div className="enhanced-card p-4">
                <div className="section-label mb-2">SENTIMENT PROFILE</div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-white capitalize">{intel.sentiment.sentiment}</span>
                  <span className="mono-data text-lg" style={{ color: "var(--hi-accent-text,#146a8c)" }}>{intel.sentiment.score}</span>
                </div>
                <p className="text-sm mb-2" style={{ color: "var(--hi-muted,#5c5c58)" }}>{intel.sentiment.topTake}</p>
                <p className="text-xs" style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>{intel.sentiment.narrativeArc}</p>
              </div>
            )}

            {frame?.live && intel?.upcomingGames && intel.upcomingGames.length > 0 && (
              <div className="enhanced-card p-4">
                <div className="section-label mb-3">UPCOMING</div>
                <div className="space-y-2">
                  {intel.upcomingGames.map((g) => (
                    <a key={g.gameId} href={g.link} className="block rounded p-2 bg-white/[0.03] hover:bg-white/[0.06]">
                      <div className="text-sm font-semibold text-white">{g.title}</div>
                      <div className="text-xs" style={{ color: "var(--hi-muted,#5c5c58)" }}>{g.time || g.tv || "Scheduled"}</div>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {frame?.live && intel?.recentGames && intel.recentGames.length > 0 && (
              <div className="enhanced-card p-4">
                <div className="section-label mb-3">RELATED GAMES</div>
                <div className="space-y-2">
                  {intel.recentGames.map((g) => (
                    <a key={g.gameId} href={g.link} className="block rounded p-2 bg-white/[0.03] hover:bg-white/[0.06]">
                      <div className="text-sm font-semibold text-white">{g.title}</div>
                      <div className="text-xs" style={{ color: "var(--hi-muted,#5c5c58)" }}>{g.line || g.status}</div>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Current Game */}
            {frame?.live && currentGame && (
              <div className="enhanced-card p-4">
                <div className="section-label mb-2">LAST GAME</div>
                <div className="text-sm font-semibold text-white mb-1">
                  {currentGame.awayTeam} {currentGame.awayScore} @ {currentGame.homeTeam} {currentGame.homeScore}
                </div>
                <div className="mono-data text-xs mb-2" style={{ color: "#10B981" }}>
                  {currentGame.topLine}
                </div>
                <p className="text-sm" style={{ color: "var(--hi-muted,#5c5c58)" }}>
                  {currentGame.recap}
                </p>
              </div>
            )}

            {(editions.length > 0 || substantive) && (
            <div>
              <div className="section-label mb-3">EDITION HISTORY</div>
              <div className="space-y-3">
                {editions.length === 0 && (
                  <p className="text-sm" style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>
                    No archive appearances yet.
                  </p>
                )}
                {editions.map((ed: any) => (
                  <div key={ed.id} className="enhanced-card p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="section-label">{ed.displayDate}</span>
                      {ed.topPlayer === player.name && (
                        <span
                          className="text-xs px-2 py-0.5 rounded"
                          style={{ background: "rgba(142,200,240,0.15)", color: "var(--hi-accent-text,#146a8c)" }}
                        >
                          TOP PLAYER
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-semibold text-white mb-1">{ed.headline}</h3>
                    {ed.topPlayer === player.name && (
                      <div className="mono-data text-xs" style={{ color: "#10B981" }}>
                        {ed.topStatLine}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {availability && (
              <div className="enhanced-card p-4" data-testid="player-availability">
                <div className="section-label mb-2">AVAILABILITY</div>
                <div className="flex items-center gap-2 mb-2">
                  {availability.kind === "listed" ? (
                    <InjuryChip status={availability.label} />
                  ) : (
                    <StatusPill tone="success">{availability.label}</StatusPill>
                  )}
                </div>
                {availability.kind === "listed" ? (
                  <>
                    {availability.injury ? <div className="text-sm text-white mb-1">{availability.injury}</div> : null}
                    {availability.note ? (
                      <p className="text-xs leading-5" style={{ color: "var(--hi-muted,#5c5c58)" }}>
                        {availability.note}
                      </p>
                    ) : null}
                    {availability.timeline ? (
                      <p className="text-xs mt-1" style={{ color: "var(--hi-muted,#5c5c58)" }}>
                        {availability.timeline}
                      </p>
                    ) : null}
                  </>
                ) : (
                  <p className="text-xs" style={{ color: "var(--hi-muted,#5c5c58)" }}>
                    {availability.source === "live"
                      ? "ESPN lists this player as healthy."
                      : "Not on today’s injury wire. Hoops Intel is not assigning a status beyond that."}
                  </p>
                )}
                <p className="text-xs mt-2" style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>
                  {availability.sourceLabel} · as of {availability.asOf}
                </p>
                <a
                  href={availability.healthHref}
                  className="hi-arrow-link text-xs min-h-11 inline-flex items-center mt-1"
                >
                  Player health
                </a>
              </div>
            )}

            {frame?.live && intel?.playoff && (intel.playoff.mover || intel.playoff.series.length > 0) && (
              <div className="enhanced-card p-4">
                <div className="section-label mb-3">PLAYOFF CONTEXT</div>
                {intel.playoff.mover && (
                  <div className="mb-3">
                    <div className="text-sm font-semibold text-white capitalize">{intel.playoff.mover.direction} {intel.playoff.mover.delta > 0 ? "+" : ""}{intel.playoff.mover.delta}</div>
                    <div className="mono-data text-xs mb-1" style={{ color: "#10B981" }}>{intel.playoff.mover.line}</div>
                    <p className="text-xs" style={{ color: "var(--hi-muted,#5c5c58)" }}>{intel.playoff.mover.note}</p>
                  </div>
                )}
                {intel.playoff.series.map((s) => (
                  <a key={s.seriesId} href={`/playoffs#series-card-${s.seriesId}`} className="block text-xs text-[var(--hi-text)] hover:text-[var(--hi-muted)]">
                    vs {s.opponent} · {s.summary}
                  </a>
                ))}
              </div>
            )}

            {/* Quick Stats */}
            <div className="enhanced-card p-4">
              <div className="section-label mb-3">QUICK FACTS</div>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>Roster status</span>
                  <span className="text-white font-semibold">{roster?.label ?? "—"}</span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>{frame?.teamLabel ?? "Current team"}</span>
                  <span className="text-white font-semibold" data-testid="player-team-fact">
                    {frame?.teamValue ?? "Not on a current NBA roster"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>Archive Mentions</span>
                  <span className="text-white font-semibold">{player.mentions}</span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>Last updated</span>
                  <span className="text-white font-semibold">{pulseEdition.date}</span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>Top Player Awards</span>
                  <span className="text-white font-semibold">
                    {editions.filter((e: any) => e.topPlayer === player.name).length}
                  </span>
                </div>
                {currentPulse && (
                  <>
                    <div className="flex justify-between">
                      <span style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>Pulse Rank</span>
                      <span className="text-white font-semibold">#{currentPulse.rank}</span>
                    </div>
                    <div className="flex justify-between">
                      <span style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>Trend</span>
                      <span
                        className={
                          currentPulse.trend === "up"
                            ? "text-emerald-400"
                            : currentPulse.trend === "down"
                              ? "text-rose-400"
                              : "text-slate-400"
                        }
                      >
                        {currentPulse.trend === "up" ? "▲ Rising" : currentPulse.trend === "down" ? "▼ Falling" : "● Stable"}
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>

            <PlayerToolLinks
              name={player.name}
              team={frame?.showTeamLinks ? player.teams[0] : undefined}
              live={Boolean(frame?.live)}
            />
          </div>
        </div>
      </div>
    </ToolPageLayout>
  );
}
