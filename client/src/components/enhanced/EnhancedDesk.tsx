import MorningCoffee from "../MorningCoffee";
import { gamePreviews, pulseEdition, pulseIndex, injuryUpdates, narrative, statLeaders } from "../../lib/pulseData";
import { slugify } from "../../lib/searchUtils";
import { AskInFlowCta } from "../AskHoopsIntel";
import { isFinalsActive, finalistTeams } from "../../lib/playoffData";
import {
  campIntelCards,
  campScheduleStatus,
  campShortDate,
  isCampDesk,
  type CampCard,
  type CampScheduleRow,
} from "../../lib/campDesk";
import {
  compactPulseStats,
  deskEyebrow,
  deskKickerLine,
  formatPulseScore,
  formatPulseTenths,
  hasTonightSlate,
  heroStats,
  mobileHeroStats,
  padRank,
  pulseTrendMark,
  shortInjuryLine,
  tickerWireText,
  tonightGameLinks,
  type TonightGameLink,
} from "../../lib/enhancedDesk";
import { editionPublishLabel } from "../../lib/pacificTime";
import { deskRailTools } from "../../lib/siteNav";
import { liveWireMonthGateClosed } from "../../lib/deskMode";
import {
  DeskFilterChip,
  DeskInset,
  DeskLinkCard,
  DeskPanel,
  EnhancedButton,
  InjuryChip,
  SectionHeader,
  StatCard,
  StatusPill,
} from "./EnhancedUi";
import { DeskCallRecord } from "../DeskRecordBadge";

function PulseRow({
  rank,
  player,
  team,
  keyStats,
  note,
  indexScore,
  teamRecord,
  trend,
  compact = false,
}: (typeof pulseIndex)[number] & { compact?: boolean }) {
  const mark = pulseTrendMark(trend);
  return (
    <a
      href={`/player/${slugify(player)}`}
      className="grid grid-cols-[1.75rem_minmax(0,1fr)_auto] items-start gap-x-3 px-1 py-3 md:px-2 w-full min-w-0 min-h-[72px] border-b transition-colors"
      style={{ borderColor: "var(--hi-hairline,#E4E0D6)" }}
    >
      <p className="hi-stat text-lg md:text-xl self-center hi-accent-text">
        {padRank(rank)}
      </p>
      <div className="min-w-0 overflow-hidden">
        <div className="flex items-baseline gap-2 min-w-0">
          <span className="text-base font-semibold leading-5 hi-title text-[var(--hi-text,#0a0a0a)]">{player}</span>
          <span className="text-xs font-bold tracking-[0.6px] shrink-0 hi-accent-text">
            {team}
          </span>
        </div>
        <p className="text-sm leading-5 mt-0.5 hi-title" style={{ color: "var(--hi-muted,#5c5c58)" }}>
          {compact ? compactPulseStats(keyStats) : keyStats}
        </p>
        <p className="editorial-body mobile-readable mt-1 text-[var(--hi-text,#14120B)]">{note}</p>
      </div>
      <div className="flex flex-col items-end gap-0.5 min-w-0 text-right">
        <span className="text-xs font-bold leading-none" style={{ color: mark.color }}>
          {mark.mark}
        </span>
        <span className="mono-data pulse-score font-bold text-[22px] text-[var(--hi-text,#0a0a0a)]">{formatPulseScore(indexScore)}</span>
        <span className="text-xs leading-4" style={{ color: "var(--hi-muted,#5c5c58)" }}>
          {teamRecord}
        </span>
      </div>
    </a>
  );
}

function CompactPulseRow({
  rank,
  player,
  team,
  indexScore,
}: Pick<(typeof pulseIndex)[number], "rank" | "player" | "team" | "indexScore">) {
  return (
    <a
      href={`/player/${slugify(player)}`}
      className="desk-inset flex items-center gap-3 px-3 py-2.5 min-h-11 min-w-0 overflow-hidden"
    >
      <span className="hi-stat text-xs shrink-0 w-6 hi-accent-text">
        {rank}
      </span>
      <span className="flex-1 min-w-0 text-[13px] font-medium hi-title text-[var(--hi-text,#0a0a0a)]">{player}</span>
      <span className="text-[11px] font-medium shrink-0" style={{ color: "var(--hi-muted,#5c5c58)" }}>
        {team}
      </span>
      <span className="hi-stat text-sm shrink-0 hi-accent-text">
        {formatPulseTenths(indexScore)}
      </span>
    </a>
  );
}

function EditorialProCard() {
  return (
    <div className="hi-pro-card">
      <p className="text-[12px] font-semibold tracking-[0.08em] uppercase" style={{ color: "#F8E6E8" }}>
        Hoops Intel Pro
      </p>
      <h2 className="editorial-heading text-[1.75rem] leading-tight mt-2 mb-2">Go deeper than the box score</h2>
      <p className="text-sm leading-6 mb-4" style={{ color: "#F6F4EF" }}>
        Full Pulse history, projections, lineup and ref intel, ad-free editions.
      </p>
      <a href="/pro" className="hi-pill-primary inline-flex min-h-11 px-4 text-sm">
        Explore Pro
      </a>
    </div>
  );
}

function CampIntelRow({ card }: { card: CampCard }) {
  const kicker = card.team ? `${card.kicker} · ${card.team}` : card.kicker;
  return (
    <DeskInset href={card.href} className="flex flex-col gap-1 p-3">
      <p className="enhanced-kicker hi-accent-text">{kicker}</p>
      <p className="text-sm font-semibold leading-[17px] hi-title text-[var(--hi-text,#0a0a0a)]">{card.title}</p>
      <p className="text-xs leading-[18px]" style={{ color: "var(--hi-muted,#5c5c58)" }}>
        {card.body}
      </p>
    </DeskInset>
  );
}

function CampSlateCard({ game }: { game: CampScheduleRow }) {
  const dateLabel = game.dateIso ? campShortDate(game.dateIso) : game.when.split(" ")[0] ?? game.when;
  return (
    <DeskInset className="flex flex-col gap-1.5 p-2.5 w-[152px] shrink-0">
      <p className="text-[11px] font-semibold text-[var(--hi-text,#0a0a0a)]">{dateLabel}</p>
      <p className="text-[11px] hi-title" style={{ color: "var(--hi-muted,#5c5c58)" }}>
        {game.away} @ {game.home}
      </p>
      <StatusPill tone="warn">NOT TONIGHT</StatusPill>
    </DeskInset>
  );
}

export function TonightGamesEntry({ games }: { games: TonightGameLink[] }) {
  if (games.length === 0) return null;
  return (
    <section
      id="tonights-games"
      aria-labelledby="tonights-games-title"
      data-testid="tonights-games"
      className="enhanced-card flex flex-col gap-3 p-4 md:p-6 min-w-0"
    >
      <div className="flex items-end justify-between gap-3 min-w-0">
        <div className="min-w-0">
          <p className="enhanced-kicker">On the board</p>
          <h2
            id="tonights-games-title"
            className="editorial-heading hi-title text-[var(--hi-text,#0a0a0a)] text-xl leading-6 md:text-2xl"
          >
            Tonight&apos;s Games
          </h2>
        </div>
        <a
          href="/tonight"
          className="hi-arrow-link text-sm shrink-0 inline-flex items-center min-h-11"
        >
          Full slate
        </a>
      </div>
      <ul className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2 m-0 p-0 list-none">
        {games.map((game) => {
          const when = [game.time, game.tv].filter(Boolean).join(" · ");
          return (
            <li key={game.gameId} data-testid="tonight-game-link" className="min-w-0">
              <DeskInset href={game.href} className="flex flex-col gap-1 px-3 py-2.5 min-h-11">
                <span className="flex flex-wrap items-center gap-2 min-w-0">
                  <span className="text-sm font-semibold hi-title text-[var(--hi-text,#0a0a0a)]">
                    {game.awayTeam} @ {game.homeTeam}
                  </span>
                  {game.featured ? <StatusPill tone="accent">Featured</StatusPill> : null}
                </span>
                {when ? (
                  <span className="text-xs leading-4 hi-title" style={{ color: "var(--hi-muted,#5c5c58)" }}>
                    {when}
                  </span>
                ) : null}
              </DeskInset>
              <DeskCallRecord
                picked={game.picked}
                homeTeam={game.homeTeam}
                awayTeam={game.awayTeam}
                featured={game.featured}
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function EnhancedTicker() {
  return (
    <div
      className="hi-desk-pad-x hidden md:flex items-center gap-4 py-2 overflow-hidden"
      style={{ background: "var(--hi-surface-2,#f3f3f0)" }}
      aria-label="Edition wire"
    >
      <p className="enhanced-kicker shrink-0">{deskEyebrow()}</p>
      <p className="text-xs truncate" style={{ color: "var(--hi-muted,#5c5c58)" }}>
        {tickerWireText()}
      </p>
    </div>
  );
}

export default function EnhancedDesk({ showMyPulse }: { showMyPulse: boolean }) {
  const finalsOn = isFinalsActive();
  const finalists = finalistTeams();
  const finalistSet = new Set(finalists.map((t) => t.toUpperCase()));
  const pulseRows = finalsOn
    ? pulseIndex.filter((player) => finalistSet.has(player.team.toUpperCase()))
    : pulseIndex;
  const desktopPulse = pulseRows.slice(0, 4);
  const mobilePulse = pulseRows.slice(0, 3);
  const railInjuries = injuryUpdates.slice(0, 4);
  const desktopStats = heroStats();
  const mobileStats = mobileHeroStats();
  const campMode = isCampDesk() && !hasTonightSlate();
  const intel = campIntelCards(3);
  const mobileIntel = intel.slice(0, 2);
  const schedule = campScheduleStatus();

  return (
    <div className="hi-desk-pad-x py-6">
      <div className="flex flex-col gap-[22px]">
        <MorningCoffee />
        <div id="today-desk" className="flex flex-col gap-2.5 max-w-[980px] min-w-0">
          <p className="enhanced-kicker">
            {deskKickerLine()}
          </p>
          <h1 className="editorial-heading hi-title text-[var(--hi-text,#14120B)] text-[1.75rem] leading-tight md:text-[2.75rem] md:leading-[1.12]">
            {narrative.headline}
          </h1>
          <p className="hi-lede">
            <span className="hidden md:inline">Will Henderson · Updated {editionPublishLabel()}</span>
            <span className="md:hidden">
              {campMode
                ? `Camp opens Oct 3. Tonight stays empty.`
                : `Will Henderson · ${editionPublishLabel()}${hasTonightSlate() ? "" : " · no games tonight"}`}
            </span>
          </p>
          <div className="desk-hairline mt-1" />
          {!campMode ? (
            <div className="flex flex-wrap gap-2 items-center">
              <EnhancedButton href="#pulse-index">Read the brief</EnhancedButton>
              <EnhancedButton href="/my-pulse" variant="ghost">
                {showMyPulse ? "My Pulse" : "Set My Pulse"}
              </EnhancedButton>
            </div>
          ) : null}
        </div>

        {!campMode ? (
          <div className="grid md:grid-cols-2 gap-x-8">
            {narrative.body.slice(0, 4).map((para, index) => (
              <article key={index} className="border-t py-4" style={{ borderColor: "var(--hi-hairline,#E4E0D6)" }}>
                <p className="enhanced-kicker">Edition</p>
                <p className="text-sm leading-6 mt-2" style={{ color: "var(--hi-muted,#686359)" }}>
                  {para}
                </p>
              </article>
            ))}
          </div>
        ) : null}

        {!campMode && statLeaders.length > 0 ? (
          <section aria-labelledby="quick-hits-title">
            <h2 id="quick-hits-title" className="editorial-heading text-2xl mb-2">
              Quick hits
            </h2>
            <ol className="m-0 p-0 list-none">
              {statLeaders.slice(0, 4).map((leader, index) => (
                <li key={leader.category} className="border-t py-3" style={{ borderColor: "var(--hi-hairline,#E4E0D6)" }}>
                  <p className="text-sm">
                    <span className="enhanced-kicker">{String(index + 1).padStart(2, "0")}</span>
                    <span className="font-semibold text-[var(--hi-text,#14120B)]">
                      {" "}
                      {leader.category} · {leader.player}
                    </span>
                  </p>
                  <p className="text-sm leading-6 mt-1" style={{ color: "var(--hi-muted,#686359)" }}>
                    {leader.context}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        ) : null}

        <div className="md:hidden">
          <EditorialProCard />
        </div>

        <div className="hidden md:grid grid-cols-3 gap-3 max-w-[936px]">
          {desktopStats.slice(0, 3).map((card) => (
            <StatCard key={card.kicker} {...card} />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2 md:hidden">
          {mobileStats.map((card) => (
            <StatCard key={card.kicker} {...card} />
          ))}
        </div>

        <TonightGamesEntry games={tonightGameLinks(gamePreviews, pulseEdition.date)} />

        <div className="flex flex-col lg:flex-row gap-5 items-start">
          <div className="flex-1 min-w-0 flex flex-col gap-4">
            {campMode ? (
              <DeskPanel id="camp-intel" kicker="Before the slate" hint="Camp intel · storylines before tip-offs return">
                <div className="hidden md:flex flex-col gap-3">
                  {intel.map((card) => (
                    <CampIntelRow key={`${card.kicker}-${card.title}`} card={card} />
                  ))}
                </div>
                <div className="flex flex-col gap-2 md:hidden">
                  {mobileIntel.map((card) => (
                    <CampIntelRow key={`${card.kicker}-${card.title}`} card={card} />
                  ))}
                </div>
              </DeskPanel>
            ) : null}

            {campMode ? (
              <DeskPanel id="pulse-index" kicker="Pulse of the camp">
                <div className="hidden md:flex flex-col gap-3">
                  {desktopPulse.map((row) => (
                    <CompactPulseRow key={row.rank} rank={row.rank} player={row.player} team={row.team} indexScore={row.indexScore} />
                  ))}
                </div>
                <div className="flex flex-col gap-2 md:hidden">
                  {mobilePulse.map((row) => (
                    <CompactPulseRow key={row.rank} rank={row.rank} player={row.player} team={row.team} indexScore={row.indexScore} />
                  ))}
                </div>
              </DeskPanel>
            ) : (
              <div id="pulse-index" data-anchor="pulse-index" className="flex flex-col gap-2 min-w-0" style={{ scrollMarginTop: "var(--hi-header-offset)" }}>
                <div className="hidden md:block">
                  <SectionHeader eyebrow="HOMEPAGE MODULE" title="Pulse Index" action="How Pulse works →" actionHref="/pulse-methodology" />
                </div>
                <div className="md:hidden">
                  <SectionHeader eyebrow="PULSE INDEX" title="Today's board" action="Full →" actionHref="/pulse-history" />
                </div>
                <div className="hidden md:flex flex-col gap-2">
                  {desktopPulse.map((row) => (
                    <PulseRow key={row.rank} {...row} />
                  ))}
                </div>
                <div className="flex flex-col gap-2 md:hidden">
                  {mobilePulse.map((row) => (
                    <PulseRow key={row.rank} {...row} compact />
                  ))}
                </div>
              </div>
            )}

            <AskInFlowCta />

            <DeskPanel
              id="desk-rail"
              kicker="Desk rail"
              hint={
                liveWireMonthGateClosed()
                  ? "Labs that stay live through camp — not sitemap-only"
                  : "82-0, clutch, and the trade sim stay one click from the desk"
              }
            >
              <ul className="hidden md:grid grid-cols-2 gap-3">
                {deskRailTools().map((tool) => (
                  <li key={tool.href}>
                    <DeskLinkCard href={tool.href} title={tool.label} description={tool.description} />
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-2 md:hidden">
                {deskRailTools().map((tool) => (
                  <DeskFilterChip key={tool.href} href={tool.href}>
                    {tool.label}
                  </DeskFilterChip>
                ))}
                <DeskFilterChip href="/tools">All tools</DeskFilterChip>
              </div>
            </DeskPanel>
          </div>

          <aside id="injuries" className="hidden md:flex w-full lg:w-[420px] shrink-0 flex-col gap-4">
            <EditorialProCard />
            {campMode && schedule.kind !== "empty" ? (
              <DeskPanel id="camp-schedule" kicker="ESPN camp-week slate" hint={schedule.sub}>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {schedule.games.map((game) => (
                    <CampSlateCard key={`${game.away}-${game.home}-${game.when}`} game={game} />
                  ))}
                </div>
              </DeskPanel>
            ) : null}
            <DeskPanel kicker={campMode ? "Camp Watch" : "Injury Wire"} hint={campMode ? "Last known" : "Desk tags"}>
              <div className="flex flex-col gap-2.5">
                {railInjuries.map((injury) => (
                  <a
                    key={injury.player}
                    href={`/player/${slugify(injury.player)}`}
                    className="desk-inset flex items-center gap-2 px-2.5 py-2 min-h-11 min-w-0"
                  >
                    <span className="flex-1 min-w-0 text-xs font-medium hi-title text-[var(--hi-text,#0a0a0a)]">
                      {injury.player}
                    </span>
                    <span className="text-[11px] font-medium shrink-0" style={{ color: "var(--hi-muted,#5c5c58)" }}>
                      {injury.team}
                    </span>
                    <InjuryChip status={injury.status} />
                  </a>
                ))}
              </div>
              {campMode ? (
                <p className="sr-only">
                  Editorial tags from today’s edition. The live injury cron stays dark through September. {railInjuries.map((i) => shortInjuryLine(i.injury)).join("; ")}
                </p>
              ) : null}
            </DeskPanel>

            {campMode ? (
              <DeskPanel kicker="Tonight">
                <DeskInset className="flex flex-col items-center justify-center gap-2 p-[18px] text-center">
                  <p className="text-sm font-semibold text-[var(--hi-text,#0a0a0a)]">Slate clear</p>
                  <p className="text-xs" style={{ color: "var(--hi-muted,#5c5c58)" }}>
                    No invented tip-offs. Camp opens Oct 3.
                  </p>
                  <StatusPill tone="accent">EMPTY · HONEST</StatusPill>
                </DeskInset>
              </DeskPanel>
            ) : null}
          </aside>

          {campMode ? (
            <div className="md:hidden w-full flex flex-col gap-3">
              <DeskPanel kicker="Tonight">
                <p className="text-sm" style={{ color: "var(--hi-muted,#5c5c58)" }}>
                  Slate clear · not tonight
                </p>
              </DeskPanel>
              {schedule.kind !== "empty" ? (
                <DeskPanel kicker="ESPN camp-week slate" hint={schedule.sub}>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {schedule.games.slice(0, 3).map((game) => (
                      <CampSlateCard key={`${game.away}-${game.home}-${game.when}`} game={game} />
                    ))}
                  </div>
                </DeskPanel>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
