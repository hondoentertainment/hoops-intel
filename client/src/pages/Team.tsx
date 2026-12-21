import { useEffect, useState } from "react";
import { useLocation, useParams } from "wouter";
import {
  seriesForTeam, playoffSeriesOpponent, playoffSeriesForMatchup } from "../lib/playoffData";
import { nextPendingGame } from "../lib/playoffAnalytics";
import { getTeamColor } from "../lib/teamColors";
import TeamLogo from "../components/TeamLogo";
import { slugify } from "../lib/searchUtils";
import { useMetaTags } from "../lib/useMetaTags";
import { TEAM_NAMES, canonicalTeamPath, resolveTeamAbbr } from "../lib/identity";
import ToolPageLayout from "../components/ToolPageLayout";
import NotFound from "./NotFound";
import ShareKit from "../components/ShareKit";
import { TeamFollowLinks, TeamHubBoard } from "../components/TeamHubBoard";
import { useTeamHubFeeds } from "../lib/useTeamHubFeeds";
import { formatRestOutlook } from "../lib/teamSchedule";
import { teamShare } from "../lib/shareKit";
import ErrorBlock from "../components/ErrorBlock";
import { TeamPageSkeleton } from "../components/PageSkeletons";
import { getTeamIntelByAbbr, type TeamIntelResponse } from "../lib/teamIntel";
import { playerHealthInjuryFeedIncomplete, resolveTeamInjuries } from "../lib/playerAvailability";
import { usePlayerHealth } from "../lib/usePlayerHealth";
import { isoToDisplayDate, lastUpdatedStamp } from "../lib/dataTrust";
import { makeGameId } from "../lib/gameCenter";
import { eastStandings, pulseEdition, westStandings } from "../lib/pulseData";
import MobileTeam from "../components/mobile/MobileTeam";
import { TeamDeskView, useTeamDesk } from "../components/TeamDeskPanel";
import type { EditionRecord } from "../lib/teamDesk";
import { useStandings } from "../lib/useStandings";
import {
  conferenceSlices,
  phoneSliceFromEdition,
  phoneSliceFromHubRecord,
  resolveTeamHubRecord,
} from "../lib/teamRecords";

function gameCenterPath(game: { gameId?: string; awayTeam: string; homeTeam: string }) {
  const id = game.gameId?.trim() || makeGameId(game.awayTeam, game.homeTeam, pulseEdition.date);
  return `/game/${id}`;
}

export default function Team() {
  const params = useParams<{ abbr: string }>();
  const [, setLocation] = useLocation();
  const rawSlug = params.abbr || "";
  const abbr = resolveTeamAbbr(rawSlug) ?? "";
  const canonicalPath = canonicalTeamPath(rawSlug);
  const fullName = abbr ? TEAM_NAMES[abbr] : undefined;
  const hub = useTeamHubFeeds(fullName ? abbr : "");
  const liveStandings = useStandings();

  useEffect(() => {
    if (!canonicalPath) return;
    const current = `/team/${rawSlug}`;
    if (current !== canonicalPath) setLocation(canonicalPath);
  }, [canonicalPath, rawSlug, setLocation]);
  const localIntel = abbr ? getTeamIntelByAbbr(abbr) : null;
  const [fetchedIntel, setFetchedIntel] = useState<{ abbr: string; data: TeamIntelResponse } | null>(null);
  const teamIntel = fetchedIntel?.abbr === abbr ? fetchedIntel.data : localIntel;
  const [intelUnavailable, setIntelUnavailable] = useState(false);
  const health = usePlayerHealth();

  useEffect(() => {
    if (!abbr || !fullName) return;
    let active = true;
    setIntelUnavailable(false);
    fetch(`/api/team-intel?abbr=${encodeURIComponent(abbr.toLowerCase())}`)
      .then(async (res) => {
        if (!res.ok) throw new Error(`team-intel ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (active && !data.error) setFetchedIntel({ abbr, data: data.data ?? data });
      })
      .catch(() => {
        if (active) {
          setFetchedIntel((prev) => (prev?.abbr === abbr ? null : prev));
          setIntelUnavailable(true);
        }
      });
    return () => {
      active = false;
    };
  }, [abbr, fullName]);

  useMetaTags({
    title: fullName ? `${fullName} Team Intel | Hoops Intel` : "Team Not Found | Hoops Intel",
    description: fullName
      ? `${fullName} scores, injuries, playoff context, Pulse Index players, and archive storylines on Hoops Intel.`
      : "This team profile is not available on Hoops Intel.",
    ogImage: fullName ? `https://hoopsintel.net/api/og?type=team&team=${abbr}` : undefined,
    ogUrl: fullName ? `https://hoopsintel.net/team/${abbr.toLowerCase()}` : "https://hoopsintel.net/team",
    canonicalUrl: fullName ? `https://hoopsintel.net/team/${abbr.toLowerCase()}` : "https://hoopsintel.net/team",
    noindex: !fullName,
    rssUrl: fullName ? `https://hoopsintel.net/team/${abbr.toLowerCase()}/feed.xml` : undefined,
    rssTitle: fullName ? `${fullName} on Hoops Intel` : undefined,
    jsonLd: fullName
      ? {
          "@context": "https://schema.org",
          "@type": "SportsTeam",
          name: fullName,
          sport: "Basketball",
          url: `https://hoopsintel.net/team/${abbr.toLowerCase()}`,
        }
      : undefined,
  });

  const updatedDisplay = isoToDisplayDate(teamIntel?.updatedAt);
  const hubRecord = abbr
    ? resolveTeamHubRecord({
        team: abbr,
        liveBoard: liveStandings.data,
        edition: teamIntel?.standing ?? null,
        editionDate: updatedDisplay,
      })
    : null;
  const edition: EditionRecord | null = hubRecord
    ? {
        wins: hubRecord.wins,
        losses: hubRecord.losses,
        rank: hubRecord.seed,
        conf: hubRecord.conf,
        streak: hubRecord.streak,
        last10: hubRecord.last10,
        source: hubRecord.source,
      }
    : null;
  const resolvedInjuries = resolveTeamInjuries({
    team: abbr,
    morning: teamIntel?.injuries ?? [],
    live: health.data,
    liveLoading: health.loading,
    liveFailed: Boolean(health.error),
  });
  const desk = useTeamDesk({
    abbr: fullName ? abbr : "",
    name: fullName ?? "",
    edition,
    injuries: resolvedInjuries.rows.map((row) => ({
      player: row.player,
      status: row.status,
      injury: row.injury,
    })),
    injurySource: resolvedInjuries.source,
  });

  if (!fullName) {
    return <NotFound />;
  }

  if (canonicalPath && `/team/${rawSlug}` !== canonicalPath) {
    return (
      <ToolPageLayout subtitle="TEAMS" showRelated={false} showBreadcrumbs={false}>
        <p className="text-sm" style={{ color: "var(--hi-muted,#686359)" }}>
          Redirecting to {fullName}.
        </p>
      </ToolPageLayout>
    );
  }

  if (!teamIntel) {
    return (
      <ToolPageLayout subtitle={`TEAM · ${abbr}`} showRelated={false} showBreadcrumbs={false}>
        <TeamPageSkeleton />
      </ToolPageLayout>
    );
  }

  const teamColor = getTeamColor(abbr);
  const standing = hubRecord;
  const conference = standing?.conf ?? (teamIntel.standing?.conf === "east" ? "east" : "west");
  const teamGames = teamIntel.recentGames;
  const teamPreviews = teamIntel.previews;
  const teamInjuries = resolvedInjuries.rows;
  const teamPlayers = teamIntel.pulsePlayers;
  const teamEditions = teamIntel.editions;
  const playoffRow = seriesForTeam(abbr);
  const playoffNext = playoffRow ? nextPendingGame(playoffRow) : undefined;
  const playoffOppAbbr = playoffRow ? playoffSeriesOpponent(playoffRow, abbr) : "";
  const oppStandingsKey =
    playoffOppAbbr === "NY" ? "NYK" : playoffOppAbbr === "SA" ? "SAS" : playoffOppAbbr;
  const playoffOppName = playoffOppAbbr ? TEAM_NAMES[oppStandingsKey] ?? playoffOppAbbr : "";

  return (
    <ToolPageLayout
      subtitle={`TEAM · ${abbr}`}
      showRelated={false}
      breadcrumbs={[{ label: "Today's desk", href: "/" }, { label: "Standings", href: "/standings" }, { label: abbr }]}
      shellClassName="hi-mobile-team"
    >
        <div className="hi-narrow-only">
          <MobileTeam
            abbr={abbr}
            fullName={fullName}
            standing={standing ? phoneSliceFromHubRecord(standing) : teamIntel.standing ? phoneSliceFromEdition(teamIntel.standing) : null}
            conference={conferenceSlices(
              liveStandings.data,
              conference,
              conference === "east" ? eastStandings : westStandings,
            )}
            recentGames={teamGames}
            previews={teamPreviews}
            editions={teamEditions}
            injuries={teamInjuries}
            injurySourceLabel={resolvedInjuries.sourceLabel}
            injuryHealthHref={resolvedInjuries.healthHref}
            pulsePlayers={teamPlayers}
            unavailable={intelUnavailable}
            updatedLabel={updatedDisplay ? `Last updated: ${updatedDisplay}` : ""}
            recordSourceLabel={standing?.sourceLabel ?? ""}
            playoff={
              playoffRow
                ? {
                    summary: playoffRow.summary,
                    opponentName: playoffOppName,
                    opponentHref: `/team/${playoffOppAbbr.toLowerCase()}`,
                    seriesHref: `/playoffs#series-card-${playoffRow.seriesId}`,
                    nextLabel: playoffNext
                      ? `Next: ${playoffNext.awayTeam} @ ${playoffNext.homeTeam}${playoffNext.time ? ` · ${playoffNext.time}` : ""}${playoffNext.tv ? ` · ${playoffNext.tv}` : ""}`
                      : playoffRow.status === "complete"
                        ? "Series complete."
                        : "",
                  }
                : null
            }
            desk={<TeamDeskView model={desk} testId="team-desk-take-phone" />}
            upcoming={hub.upcoming}
            recent={hub.recent}
            scheduleStatus={hub.scheduleStatus}
            resultsStatus={hub.resultsStatus}
            share={
              <ShareKit
                payload={teamShare({
                  abbr,
                  name: fullName,
                  record: standing ? standing.record : undefined,
                  seed: standing ? `${standing.conf === "east" ? "East" : "West"} #${standing.seed}` : undefined,
                  recent: hub.recent,
                  upcoming: hub.upcoming.map((game) => ({
                    date: game.date,
                    opponent: game.opponent,
                    home: game.home,
                    restLabel: formatRestOutlook(game.restDays),
                  })),
                })}
                heading="Share this team"
                redditLabel="Copy Reddit team snapshot"
              />
            }
          />
        </div>
        <div className="hi-wide-only">
        {intelUnavailable && (
          <div className="mb-4">
            <ErrorBlock
              message="Live team intelligence unavailable. Showing cached edition data."
              fallbackHref={`/team/${abbr.toLowerCase()}`}
              fallbackLabel="Reload team page"
            />
          </div>
        )}
        {/* Team Header */}
        <div
          className="enhanced-card p-6 mb-6"
          style={{ borderLeft: `4px solid ${teamColor}` }}
        >
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <TeamLogo team={abbr} size={64} />
              <div>
                <p className="enhanced-kicker mb-1">Team profile</p>
                <h1 className="editorial-heading text-[var(--hi-text,#0a0a0a)] text-3xl mb-1 max-md:text-[1.5rem]">{fullName}</h1>
                <div className="text-sm" style={{ color: "var(--hi-muted,#5c5c58)" }}>
                  {conference === "east" ? "Eastern" : "Western"} Conference
                </div>
                {updatedDisplay ? (
                  <p
                    className="text-xs mt-1"
                    data-testid="team-last-updated"
                    style={{ color: "var(--hi-text-secondary,#5c5c58)" }}
                  >
                    {lastUpdatedStamp(updatedDisplay)}
                  </p>
                ) : null}
                {standing?.sourceLabel ? (
                  <p
                    className="text-xs mt-1"
                    data-testid="team-record-source"
                    style={{ color: "var(--hi-muted,#686359)" }}
                  >
                    {standing.sourceLabel}
                  </p>
                ) : null}
              </div>
            </div>
            {standing && (
              <div className="text-right">
                <div className="mono-data text-3xl font-bold text-white" data-testid="team-header-record">
                  {standing.record}
                </div>
                <div className="section-label">
                  {standing.conf === "east" ? "EAST" : "WEST"} #{standing.seed}
                </div>
                <div className="flex items-center gap-2 justify-end mt-1">
                  <span
                    className="mono-data text-xs"
                    style={{
                      color: standing.streak.startsWith("W") ? "#10B981" : "#F43F5E",
                    }}
                  >
                    {standing.streak}
                  </span>
                  <span className="mono-data text-xs" style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>
                    L10: {standing.last10}
                  </span>
                </div>
                <div className="flex items-center gap-2 justify-end mt-1">
                  <span className="mono-data text-xs" style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>
                    Home: {standing.homeRecord}
                  </span>
                  <span className="mono-data text-xs" style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>
                    Away: {standing.awayRecord}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mb-6">
          <TeamDeskView model={desk} testId="team-desk-take-wide" />
        </div>

        <div
          className="enhanced-card mb-6"
          style={{
            background: "var(--hi-bg-page,#F6F4EF)",
            border: "1px solid #827C70",
            padding: "16px 20px 12px",
          }}
        >
          <TeamHubBoard
            abbr={abbr}
            upcoming={hub.upcoming}
            recent={hub.recent}
            scheduleStatus={hub.scheduleStatus}
            resultsStatus={hub.resultsStatus}
            record={
              standing
                ? {
                    record: standing.record,
                    streak: standing.streak,
                    last10: standing.last10,
                    homeRecord: standing.homeRecord,
                    awayRecord: standing.awayRecord,
                  }
                : null
            }
            sourceLabel={standing?.sourceLabel ?? ""}
          />
          <div style={{ marginTop: 8 }}>
            <TeamFollowLinks abbr={abbr} fullName={fullName} />
          </div>
        </div>

        <ShareKit
          payload={teamShare({
            abbr,
            name: fullName,
            record: standing ? standing.record : undefined,
            seed: standing ? `${standing.conf === "east" ? "East" : "West"} #${standing.seed}` : undefined,
            recent: hub.recent,
            upcoming: hub.upcoming.map((game) => ({
              date: game.date,
              opponent: game.opponent,
              home: game.home,
              restLabel: formatRestOutlook(game.restDays),
            })),
          })}
          heading="Share this team"
          redditLabel="Copy Reddit team snapshot"
        />

        {playoffRow && (
          <div
            className="enhanced-card p-4 mb-6"
            style={{
              border: "1px solid rgba(142,200,240,0.2)",
              background: "rgba(142,200,240,0.04)",
            }}
          >
            <div className="section-label mb-2" style={{ color: "var(--hi-accent-text,#146a8c)" }}>
              PLAYOFFS (SYNCED BOARD)
            </div>
            <p className="text-sm text-white font-semibold mb-1">
              vs {playoffOppName} — {playoffRow.summary}
            </p>
            {playoffNext && (
              <p className="text-xs mb-3" style={{ color: "var(--hi-muted,#5c5c58)" }}>
                Next: {playoffNext.awayTeam} @ {playoffNext.homeTeam}
                {playoffNext.time ? ` · ${playoffNext.time}` : ""}
                {playoffNext.tv ? ` · ${playoffNext.tv}` : ""}
              </p>
            )}
            {!playoffNext && playoffRow.status === "complete" && (
              <p className="text-xs mb-3" style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>
                Series complete.
              </p>
            )}
            <div className="flex flex-wrap gap-x-4 gap-y-2">
              <a
                href={`/team/${playoffOppAbbr.toLowerCase()}`}
                className="text-xs font-medium inline-flex items-center min-h-11"
                style={{ color: "var(--hi-muted,#5c5c58)" }}
              >
                {playoffOppName} team intel →
              </a>
              <a
                href={`/playoffs#series-card-${playoffRow.seriesId}`}
                className="text-xs font-medium inline-flex items-center min-h-11"
                style={{ color: "#38BDF8" }}
              >
                {playoffOppAbbr} series on playoff board →
              </a>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Column */}
          <div className="lg:col-span-2 space-y-4">
            {/* Recent Games */}
            {teamGames.length > 0 && (
              <div>
                <div className="section-label mb-3">LAST NIGHT</div>
                {teamGames.map((g: any) => {
                  const won =
                    (g.homeTeam === abbr && g.homeScore > g.awayScore) ||
                    (g.awayTeam === abbr && g.awayScore > g.homeScore);
                  return (
                    <div key={g.gameId} className="enhanced-card p-4 mb-3">
                      <div className="flex items-center gap-3 mb-2">
                        <span
                          className="text-xs font-bold px-2 py-0.5 rounded"
                          style={{
                            background: won ? "rgba(16,185,129,0.1)" : "rgba(244,63,94,0.1)",
                            color: won ? "#10B981" : "#F43F5E",
                          }}
                        >
                          {won ? "WIN" : "LOSS"}
                        </span>
                        <a
                          href={gameCenterPath(g)}
                          className="text-sm font-semibold text-white inline-flex items-center min-h-11 hover:underline"
                          data-testid="team-game-link"
                        >
                          {g.awayTeam} {g.awayScore} @ {g.homeTeam} {g.homeScore}
                          <span className="sr-only"> game center</span>
                        </a>
                      </div>
                      <div className="mono-data text-xs mb-2" style={{ color: "#10B981" }}>
                        {g.topPerformer}: {g.topLine}
                      </div>
                      <p className="text-sm" style={{ color: "var(--hi-muted,#5c5c58)" }}>
                        {g.recap}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Tonight */}
            {teamPreviews.length > 0 && (
              <div>
                <div className="section-label mb-3">TONIGHT</div>
                {teamPreviews.map((p: any, i: number) => {
                  const previewSeries = playoffSeriesForMatchup(p.awayTeam, p.homeTeam);
                  return (
                  <div key={i} className="enhanced-card p-4 mb-3">
                    <div className="flex items-center justify-between mb-2">
                      <a
                        href={gameCenterPath(p)}
                        className="text-sm font-semibold text-white inline-flex items-center min-h-11 hover:underline"
                        data-testid="team-game-link"
                      >
                        {p.awayTeam} @ {p.homeTeam}
                        <span className="sr-only"> game center</span>
                      </a>
                      <span className="text-sm text-white">{p.time}</span>
                    </div>
                    <div className="mono-data text-xs mb-2" style={{ color: "var(--hi-accent-text,#146a8c)" }}>
                      {p.spread} · O/U {p.overUnder} · {p.tv}
                    </div>
                    {previewSeries && previewSeries.status !== "complete" && (
                      <a
                        href={`/playoffs#series-card-${previewSeries.seriesId}`}
                        className="inline-block text-xs font-semibold mb-2"
                        style={{ color: "#F43F5E" }}
                      >
                        Playoff series · {previewSeries.summary} →
                      </a>
                    )}
                    <p className="text-sm" style={{ color: "var(--hi-muted,#5c5c58)" }}>
                      {p.storyline}
                    </p>
                  </div>
                  );
                })}
              </div>
            )}

            {/* Edition History */}
            <div>
              <div className="section-label mb-3">
                ARCHIVE ({teamEditions.length} edition{teamEditions.length !== 1 ? "s" : ""})
              </div>
              <div className="space-y-3">
                {teamEditions.slice(0, 10).map((ed: any) => (
                  <div key={ed.id} className="enhanced-card p-4">
                    <div className="section-label mb-1">{ed.displayDate}</div>
                    <h3 className="text-sm font-semibold text-white mb-1">{ed.headline}</h3>
                    <p className="text-xs" style={{ color: "var(--hi-muted,#5c5c58)" }}>
                      {ed.subheadline}
                    </p>
                  </div>
                ))}
                {teamEditions.length > 10 && (
                  <p className="text-xs text-center" style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>
                    + {teamEditions.length - 10} more editions
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Pulse Index Players */}
            {teamPlayers.length > 0 && (
              <div className="enhanced-card p-4">
                <div className="section-label mb-3">PULSE INDEX</div>
                <div className="space-y-3">
                  {teamPlayers.map((p: any) => (
                    <a
                      key={p.rank}
                      href={`/player/${slugify(p.player)}`}
                      className="block hover:opacity-80 transition-opacity min-h-11"
                    >
                      <div className="flex items-center gap-2">
                        <span className="mono-data text-lg font-bold" style={{ color: "var(--hi-accent-text,#146a8c)" }}>
                          #{p.rank}
                        </span>
                        <div>
                          <div className="text-sm font-semibold text-white">{p.player}</div>
                          <div className="mono-data text-xs" style={{ color: "#10B981" }}>
                            {p.keyStats}
                          </div>
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Injuries */}
            <div className="enhanced-card p-4" data-testid="team-injury-report">
              <div className="flex items-center justify-between gap-3 mb-3">
                <div className="section-label">INJURY REPORT</div>
                <a href={resolvedInjuries.healthHref} className="hi-arrow-link text-xs min-h-11 inline-flex items-center">
                  Player health
                </a>
              </div>
              <p className="text-xs mb-3" style={{ color: "var(--hi-muted,#686359)" }}>
                {resolvedInjuries.sourceLabel}
                {health.loading && !health.data ? " · checking live ESPN availability" : ""}
                {playerHealthInjuryFeedIncomplete(health.data) ? " · Injury feed unavailable" : ""}
              </p>
              {teamInjuries.length === 0 ? (
                <p className="text-sm" style={{ color: "var(--hi-muted,#686359)" }}>
                  {resolvedInjuries.source === "live"
                    ? `Live ESPN availability does not list anyone for the ${fullName}.`
                    : `Today's injury wire does not list anyone for the ${fullName}.`}
                </p>
              ) : (
                <div className="space-y-3">
                  {teamInjuries.map((inj) => (
                    <div key={`${inj.player}-${inj.status}`}>
                      <div className="flex items-center gap-2 mb-1">
                        <a
                          href={`/player/${slugify(inj.player)}`}
                          className="text-sm font-semibold text-white hover:text-[var(--hi-text)] transition-colors inline-flex items-center min-h-11"
                        >
                          {inj.player}
                        </a>
                        <span
                          className="text-xs font-bold px-1.5 py-0.5 rounded uppercase"
                          style={{
                            background:
                              inj.status.toLowerCase() === "out"
                                ? "rgba(200,16,46,0.1)"
                                : "rgba(138,90,0,0.1)",
                            color: inj.status.toLowerCase() === "out" ? "#C8102E" : "#7C2D12",
                          }}
                        >
                          {inj.status}
                        </span>
                      </div>
                      <div className="text-xs" style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>
                        {inj.injury}
                      </div>
                      {inj.note && inj.note !== inj.injury ? (
                        <div className="text-xs mt-1" style={{ color: "var(--hi-muted,#686359)" }}>
                          {inj.note}
                        </div>
                      ) : null}
                      {inj.returnDate ? (
                        <div className="text-xs mt-1" style={{ color: "var(--hi-muted,#686359)" }}>
                          Expected return {inj.returnDate}
                        </div>
                      ) : inj.timeline ? (
                        <div className="text-xs mt-1" style={{ color: "var(--hi-muted,#686359)" }}>
                          {inj.timeline}
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Standing Details */}
            {standing && (
              <div className="enhanced-card p-4">
                <div className="section-label mb-3">STANDINGS</div>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>Conference</span>
                    <span className="text-white font-semibold">
                      {standing.conf === "east" ? "Eastern" : "Western"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>Seed</span>
                    <span className="text-white font-semibold">#{standing.seed}</span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>Record</span>
                    <span className="text-white font-semibold">
                      {standing.record} ({standing.winPct})
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>Games Back</span>
                    <span className="text-white font-semibold">{standing.gb}</span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>Streak</span>
                    <span
                      style={{
                        color: standing.streak.startsWith("W") ? "#10B981" : "#F43F5E",
                      }}
                    >
                      {standing.streak}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>Last 10</span>
                    <span className="text-white font-semibold">{standing.last10}</span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>Home</span>
                    <span className="text-white font-semibold">{standing.homeRecord}</span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>Away</span>
                    <span className="text-white font-semibold">{standing.awayRecord}</span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>Playoff Status</span>
                    <span
                      className="font-semibold"
                      style={{
                        color:
                          standing.seed <= 6
                            ? "#10B981"
                            : standing.seed <= 10
                              ? "#F59E0B"
                              : "#F43F5E",
                      }}
                    >
                      {standing.seed <= 6
                        ? "Playoff Seed"
                        : standing.seed <= 10
                          ? "Play-In"
                          : "Out"}
                    </span>
                  </div>
                  {standing.sourceLabel ? (
                    <p className="text-xs pt-1" style={{ color: "var(--hi-muted,#686359)" }}>
                      {standing.sourceLabel}
                    </p>
                  ) : null}
                  <a href="/standings" className="hi-arrow-link text-xs min-h-11 inline-flex items-center">Full standings</a>
                </div>
              </div>
            )}
          </div>
        </div>
        </div>
    </ToolPageLayout>
  );
}