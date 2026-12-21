import { DeskCallRecord } from "../components/DeskRecordBadge";
import EditorialShell from "../components/EditorialShell";
import SiteFooter from "../components/SiteFooter";
import { AskInFlowCta } from "../components/AskHoopsIntel";
import MobileScores from "../components/mobile/MobileScores";
import DataTrustBadge from "../components/DataTrustBadge";
import { useStandings } from "../lib/useStandings";
import { CampDeskEmpty } from "../components/enhanced/CampDeskUi";
import { DeskPanel, EnhancedButton, GamePreviewCard, PageHero, StatCard } from "../components/enhanced/EnhancedUi";
import { campOpenDisplay, daysUntilIso, CAMP_OPEN_ISO, hasTonightSlate } from "../lib/enhancedDesk";
import { liveWireMonthGateClosed } from "../lib/deskMode";
import { campIntelCards, campScheduleStatus } from "../lib/campDesk";
import { deskStaleNote, lastUpdatedStamp } from "../lib/dataTrust";
import { gamePreviews, pulseEdition } from "../lib/pulseData";
import { makeGameId } from "../lib/gameCenter";
import { tonightPlayerLinks, type TonightSlateGame } from "../lib/tonightPlayerLinks";
import RestContextBadges from "../components/RestContextBadges";
import { usePlayerHealth } from "../lib/usePlayerHealth";
import { useRestContext } from "../lib/useRestContext";

function TonightPlayerLinks({ game }: { game: TonightSlateGame }) {
  const links = tonightPlayerLinks(game);
  if (links.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center gap-1.5 px-1" data-testid="tonight-player-links">
      <span className="enhanced-kicker">Players</span>
      {links.map((link) => (
        <a
          key={link.href}
          href={link.href}
          className="desk-chip"
          style={{
            background: "var(--hi-accent-soft,#d7eef9)",
            color: "var(--hi-text,#0a0a0a)",
            textDecoration: "none",
          }}
        >
          {link.name}
        </a>
      ))}
    </div>
  );
}

function previewGameId(preview: { gameId?: string; awayTeam: string; homeTeam: string }): string {
  return preview.gameId || makeGameId(preview.awayTeam, preview.homeTeam, pulseEdition.date);
}

export default function Tonight() {
  const standings = useStandings();
  const campDays = daysUntilIso(CAMP_OPEN_ISO);
  const wireHeld = liveWireMonthGateClosed();
  const slateOpen = hasTonightSlate();
  const deskCards = campIntelCards(3);
  const schedule = campScheduleStatus();
  const openDate = campOpenDisplay();
  const freshness = lastUpdatedStamp();
  const stale = deskStaleNote();
  const previewIds = gamePreviews.map((preview) => previewGameId(preview));
  const rest = useRestContext(previewIds);
  const health = usePlayerHealth();

  return (
    <EditorialShell header={{ subtitle: "TONIGHT" }} padded={false} footer={false} askInFlow={false}>
      <div className="hi-narrow-only">
        <MobileScores
          standings={standings.data}
          standingsError={standings.error}
          onRetry={() => void standings.refresh()}
        />
      </div>
      <div className="hi-wide-only">
      <div className="desk-page-main">
      <div className="desk-page-stack">
        {stale && (
          <p className="text-xs" role="status" data-testid="tonight-stale-note" style={{ color: "#F59E0B" }}>
            {stale}
          </p>
        )}
        {slateOpen ? (
          <>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <PageHero
                kicker="Tonight"
                title={`${gamePreviews.length} games on the ESPN board`}
                description="Tip-offs from today’s edition — we never invent a slate."
                meta={freshness}
              />
              <DataTrustBadge variant="edition" className="self-start shrink-0" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {(gamePreviews as Array<{
                gameId?: string;
                awayTeam: string;
                homeTeam: string;
                time?: string;
                tv?: string;
                featured?: boolean;
                storyline?: string;
                keyMatchup?: string;
                prediction?: string;
              }>).map((preview) => {
                const gameId = previewGameId(preview);
                return (
                <div
                  key={preview.gameId || `${preview.awayTeam}-${preview.homeTeam}`}
                  className="flex flex-col gap-2 min-w-0"
                  data-testid="tonight-game-card"
                >
                  <a href={`/game/${gameId}`}>
                    <GamePreviewCard
                      status={preview.featured ? "FEATURED" : "TONIGHT"}
                      when={`${preview.time ?? ""}${preview.tv ? ` · ${preview.tv}` : ""}`}
                      away={preview.awayTeam}
                      home={preview.homeTeam}
                      network={preview.tv || ""}
                      note={preview.storyline || preview.keyMatchup || ""}
                    />
                  </a>
                  <RestContextBadges
                    context={rest.byGameId.get(gameId) ?? null}
                    health={health.data}
                    away={preview.awayTeam}
                    home={preview.homeTeam}
                  />
                  <DeskCallRecord
                    prediction={preview.prediction}
                    homeTeam={preview.homeTeam}
                    awayTeam={preview.awayTeam}
                    featured={Boolean(preview.featured)}
                  />
                  <TonightPlayerLinks game={preview} />
                  <div className="flex flex-wrap items-center gap-1.5 px-1" data-testid="tonight-team-links">
                    <span className="enhanced-kicker">Teams</span>
                    {[preview.awayTeam, preview.homeTeam].map((abbr) => (
                      <a
                        key={abbr}
                        href={`/team/${abbr.toLowerCase()}`}
                        className="desk-chip"
                        style={{
                          background: "var(--hi-surface-2,#f3f3f0)",
                          color: "var(--hi-text,#0a0a0a)",
                          textDecoration: "none",
                        }}
                      >
                        {abbr}
                      </a>
                    ))}
                  </div>
                </div>
                );
              })}
            </div>
            <div className="flex flex-wrap gap-2" data-testid="tonight-desk-links">
              <EnhancedButton href="/lineups" variant="ghost">Lineups</EnhancedButton>
              <EnhancedButton href="/watch-guide" variant="ghost">Watch guide</EnhancedButton>
              <EnhancedButton href="/injuries" variant="ghost">Injury wire</EnhancedButton>
              <EnhancedButton href="/player-health" variant="ghost">View full Player Health Dashboard by game →</EnhancedButton>
            </div>
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <DataTrustBadge variant="edition" />
              <p className="text-xs" style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>
                {freshness}
              </p>
            </div>
            <CampDeskEmpty
              title={wireHeld ? `Waiting on ${openDate}` : undefined}
              body={
                wireHeld
                  ? "Season desk is coming. The desk, tools, archive, and Ask stay live. Live scores stay held until ~Oct 1 — empty slate until real tip-offs, never invented."
                  : undefined
              }
              pill={wireHeld ? "NOT TONIGHT" : undefined}
              footnote={wireHeld ? "Scores and injury crons return around October 1" : undefined}
            />
            {wireHeld ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {deskCards.map((card) => (
                  <a key={`${card.kicker}-${card.title}`} href={card.href}>
                    <StatCard kicker={card.kicker} value={card.team ?? card.kicker} sub={card.title} />
                  </a>
                ))}
              </div>
            ) : null}
            {schedule.kind === "espn-upcoming" ? (
              <DeskPanel
                kicker={wireHeld ? "ESPN camp-week slate" : "Next posted slate"}
                hint={wireHeld ? schedule.sub : "ESPN listing — not tonight, and not invented"}
              >
                <p className="text-xs" style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>
                  {schedule.games
                    .slice(0, 3)
                    .map((game) => `${game.away} @ ${game.home}`)
                    .join(" · ")}
                  {wireHeld && campDays > 0 ? ` · ${campDays === 1 ? "one day" : `${campDays} days`} out` : ""}
                </p>
              </DeskPanel>
            ) : null}
            <div className="flex flex-wrap gap-2" data-testid="tonight-health-link">
              <EnhancedButton href="/player-health" variant="ghost">
                View full Player Health Dashboard by game →
              </EnhancedButton>
            </div>
            {wireHeld ? (
              <div className="flex flex-wrap gap-2">
                <EnhancedButton href="/lineups" variant="ghost">
                  Rotation battles
                </EnhancedButton>
              </div>
            ) : null}
          </>
        )}
      </div>
      <div className="desk-page-ask">
        <AskInFlowCta />
      </div>
      </div>
      <SiteFooter />
      </div>
    </EditorialShell>
  );
}
