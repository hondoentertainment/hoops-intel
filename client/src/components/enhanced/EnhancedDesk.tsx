import { useState } from "react";
import { gamePreviews, gameResults, pulseEdition, pulseIndex, injuryUpdates, narrative, statLeaders } from "../../lib/pulseData";
import { slugify } from "../../lib/searchUtils";
import { AskInFlowCta } from "../AskHoopsIntel";
import { isFinalsActive, finalistTeams } from "../../lib/playoffData";
import TeamLogo from "../TeamLogo";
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
  formatPulseScore,
  formatPulseTenths,
  hasTonightSlate,
  lastNameOf,
  padRank,
  pulseTrendMark,
  shortInjuryLine,
  tickerWireText,
  tonightGameLinks,
  type TonightGameLink,
} from "../../lib/enhancedDesk";
import { editionPublishLabel } from "../../lib/pacificTime";
import { deskRailTools } from "../../lib/siteNav";
import { liveWireMonthGateClosed, editionContextDeskLabel } from "../../lib/deskMode";
import { frameHomepageDek, frameHomepageHeadline } from "../../lib/editorialCopy";
import {
  DeskFilterChip,
  DeskInset,
  DeskLinkCard,
  DeskPanel,
  EnhancedButton,
  InjuryChip,
  SectionHeader,
  StatusPill,
} from "./EnhancedUi";
import { DeskCallRecord } from "../DeskRecordBadge";
import { useRestContext } from "../../lib/useRestContext";
import { backToBackBadges } from "../../lib/restContext";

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

function finalCaption(game: (typeof gameResults)[number]): string {
  const overtime = /\bOT\b|overtime/i.test(`${game.recap} ${game.topLine}`) ? "OT · " : "";
  const points = game.topLine.match(/(\d+)\s*PTS/i)?.[1];
  const star = lastNameOf(game.topPerformer);
  const line = points ? `${star} ${points} PTS` : star;
  return `Final · ${overtime}${line}`.trim();
}

function previewFor(gameId: string, away: string, home: string) {
  return gamePreviews.find(
    (game) => game.gameId === gameId || (game.awayTeam === away && game.homeTeam === home),
  );
}

async function shareMorningRecap(): Promise<string> {
  const payload = {
    title: "Hoops Intel morning edition",
    text: narrative.headline,
    url: "https://hoopsintel.net/",
  };
  if (typeof navigator.share === "function") {
    try {
      await navigator.share(payload);
      return "";
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return "";
    }
  }
  try {
    await navigator.clipboard.writeText(payload.url);
    return "Link copied.";
  } catch {
    return "Could not copy the link on this device.";
  }
}

function ShareRecapButton({ className = "" }: { className?: string }) {
  const [note, setNote] = useState("");
  return (
    <span className={`inline-flex flex-col items-start gap-1 ${className}`}>
      <button
        type="button"
        data-testid="share-recap"
        className="hi-pill min-h-11 text-sm font-semibold"
        onClick={() => {
          void shareMorningRecap().then(setNote);
        }}
      >
        Share recap
      </button>
      {note ? (
        <span className="text-xs" style={{ color: "var(--hi-muted,#686359)" }} aria-live="polite">
          {note}
        </span>
      ) : null}
    </span>
  );
}

export function TonightGamesEntry({ games }: { games: TonightGameLink[] }) {
  const rest = useRestContext(games.map((game) => game.gameId));
  if (games.length === 0) return null;
  return (
    <section
      id="tonights-games"
      aria-labelledby="tonights-games-title"
      data-testid="tonights-games"
      className="flex flex-col gap-3 min-w-0"
    >
      <div className="flex items-end justify-between gap-3 min-w-0">
        <div className="min-w-0 flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h2
            id="tonights-games-title"
            className="editorial-heading hi-title text-[var(--hi-text,#0a0a0a)] text-[1.75rem] leading-8"
          >
            Tonight
          </h2>
          <p className="text-sm" style={{ color: "var(--hi-muted,#686359)" }}>
            {games.length} {games.length === 1 ? "game" : "games"} · {pulseEdition.date}
          </p>
        </div>
        <a
          href="/tonight"
          className="hi-arrow-link text-sm shrink-0 inline-flex items-center min-h-11"
        >
          Full slate →
        </a>
      </div>
      <ul className="hi-tonight-grid">
        {games.map((game) => {
          const preview = previewFor(game.gameId, game.awayTeam, game.homeTeam);
          const notes = backToBackBadges(rest.byGameId.get(game.gameId));
          return (
            <li key={game.gameId} data-testid="tonight-game-link" className="min-w-0">
              <a
                href={game.href}
                className="flex flex-col gap-2 rounded-xl border px-4 py-3 min-h-[137px]"
                style={{
                  background: "var(--hi-surface,#fff)",
                  borderColor: game.featured ? "var(--hi-brand,#C8102E)" : "var(--hi-control-border,#827C70)",
                }}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium" style={{ color: "var(--hi-muted,#686359)" }}>
                    {game.time || "Tip-off TBA"}
                  </span>
                  {game.featured ? (
                    <span className="text-[11px] font-bold uppercase tracking-[0.08em]" style={{ color: "var(--hi-brand,#C8102E)" }}>
                      Featured
                    </span>
                  ) : null}
                </span>
                <span className="sr-only">
                  {game.awayTeam} @ {game.homeTeam}
                </span>
                <span className="flex items-center gap-2 min-w-0">
                  <TeamLogo team={game.awayTeam} size={24} />
                  <span className="text-[15px] font-semibold hi-title">{game.awayTeam}</span>
                  {preview?.awayRecord ? (
                    <span className="ml-auto text-xs tabular-nums" style={{ color: "var(--hi-muted,#686359)" }}>
                      {preview.awayRecord}
                    </span>
                  ) : null}
                </span>
                <span className="flex items-center gap-2 min-w-0">
                  <TeamLogo team={game.homeTeam} size={24} />
                  <span className="text-[15px] font-semibold hi-title">{game.homeTeam}</span>
                  {preview?.homeRecord ? (
                    <span className="ml-auto text-xs tabular-nums" style={{ color: "var(--hi-muted,#686359)" }}>
                      {preview.homeRecord}
                    </span>
                  ) : null}
                </span>
                <span className="flex flex-wrap gap-1.5">
                  {game.featured ? (
                    <span className="inline-flex items-center min-h-[19px] px-2 rounded-full text-[11px] font-semibold" style={{ background: "var(--hi-surface-2,#EFECE4)", color: "var(--hi-muted,#686359)" }}>
                      Marquee
                    </span>
                  ) : null}
                  {notes.map((note) => (
                    <span key={note} className="inline-flex items-center min-h-[19px] px-2 rounded-full text-[11px] font-semibold" style={{ background: "#FBE9EC", color: "var(--hi-brand,#C8102E)" }}>
                      {note}
                    </span>
                  ))}
                </span>
              </a>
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

const LAST_NIGHT_RAIL_ROWS = 6;

function LastNightRail() {
  const finals = gameResults;
  const visibleFinals = finals.slice(0, LAST_NIGHT_RAIL_ROWS);
  const clipped = finals.length > LAST_NIGHT_RAIL_ROWS;
  return (
    <aside
      id="scores"
      data-testid="last-night-rail"
      aria-labelledby="last-night-rail-title"
      className="hi-last-night-rail w-full lg:w-[400px] shrink-0 rounded-xl border overflow-hidden"
      style={{ background: "var(--hi-surface,#fff)", borderColor: "var(--hi-control-border,#827C70)" }}
    >
      <div className="flex items-center justify-between gap-3 px-5 min-h-11 border-b" style={{ borderColor: "var(--hi-hairline,#E4E0D6)" }}>
        <h2 id="last-night-rail-title" className="text-xs font-bold uppercase tracking-[0.1em]" style={{ color: "var(--hi-text,#14120B)" }}>
          Last night · {finals.length} {finals.length === 1 ? "final" : "finals"}
        </h2>
        <a href="/scores" className="text-sm font-semibold min-h-11 inline-flex items-center" style={{ color: "var(--hi-brand,#C8102E)" }}>
          All scores →
        </a>
      </div>
      {finals.length > 0 ? (
        <ul className="hi-last-night-list m-0 p-0 list-none" data-clipped={clipped ? "true" : "false"}>
          {visibleFinals.map((game) => {
            const awayWon = game.awayScore > game.homeScore;
            const homeWon = game.homeScore > game.awayScore;
            return (
              <li key={game.gameId} className="border-b last:border-b-0" style={{ borderColor: "var(--hi-hairline,#E4E0D6)" }}>
                <a href={`/game/${game.gameId}`} className="hi-last-night-row block">
                  <span className="flex items-center justify-between gap-3 min-h-[26px]">
                    <span className="flex items-center gap-2 min-w-0">
                      <TeamLogo team={game.awayTeam} size={26} />
                      <span className={`text-[15px] ${awayWon ? "font-bold" : "font-medium"}`}>{game.awayTeam}</span>
                    </span>
                    <span className={`hi-stat text-lg ${awayWon ? "font-bold" : ""}`}>{game.awayScore}</span>
                  </span>
                  <span className="flex items-center justify-between gap-3 min-h-[26px] mt-1">
                    <span className="flex items-center gap-2 min-w-0">
                      <TeamLogo team={game.homeTeam} size={26} />
                      <span className={`text-[15px] ${homeWon ? "font-bold" : "font-medium"}`}>{game.homeTeam}</span>
                    </span>
                    <span className={`hi-stat text-lg ${homeWon ? "font-bold" : ""}`}>{game.homeScore}</span>
                  </span>
                  <span className="mt-2 flex items-center justify-between gap-3">
                    <span className="text-xs" style={{ color: "var(--hi-muted,#686359)" }}>
                      {finalCaption(game)}
                    </span>
                    <span className="text-xs font-semibold" style={{ color: "var(--hi-brand,#C8102E)" }}>
                      Recap →
                    </span>
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="px-5 py-6 text-sm" style={{ color: "var(--hi-muted,#686359)" }}>
          No finals in this edition.
        </p>
      )}
      {clipped ? (
        <a href="/scores" className="hi-last-night-footer text-sm font-semibold" style={{ color: "var(--hi-brand,#C8102E)" }}>
          All {finals.length} finals →
        </a>
      ) : null}
    </aside>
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
  const campMode = isCampDesk() && !hasTonightSlate();
  const intel = campIntelCards(3);
  const mobileIntel = intel.slice(0, 2);
  const schedule = campScheduleStatus();
  const tonight = tonightGameLinks(gamePreviews, pulseEdition.date);

  if (campMode) {
    return (
      <div className="hi-desk-pad-x py-6">
        <div className="flex flex-col gap-[22px]">
          <div id="today-desk" className="flex flex-col gap-2.5 max-w-[980px] min-w-0">
            <p className="enhanced-kicker">{editionContextDeskLabel()} · Morning edition</p>
            <h1 className="editorial-heading hi-title text-[var(--hi-text,#14120B)] text-[1.75rem] leading-tight md:text-[2.75rem] md:leading-[1.12]">
              {frameHomepageHeadline(narrative.headline)}
            </h1>
            <p className="hi-lede hi-dek-clamp">{frameHomepageDek(narrative.subhead)}</p>
          </div>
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
          {schedule.kind !== "empty" ? (
            <DeskPanel id="camp-schedule" kicker="ESPN camp-week slate" hint={schedule.sub}>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {schedule.games.map((game) => (
                  <CampSlateCard key={`${game.away}-${game.home}-${game.when}`} game={game} />
                ))}
              </div>
            </DeskPanel>
          ) : null}
          <DeskPanel kicker="Tonight">
            <DeskInset className="flex flex-col items-center justify-center gap-2 p-[18px] text-center">
              <p className="text-sm font-semibold text-[var(--hi-text,#0a0a0a)]">Slate clear</p>
              <p className="text-xs" style={{ color: "var(--hi-muted,#5c5c58)" }}>
                No invented tip-offs. Camp opens Oct 3.
              </p>
              <StatusPill tone="accent">EMPTY · HONEST</StatusPill>
            </DeskInset>
          </DeskPanel>
        </div>
      </div>
    );
  }

  return (
    <div className="hi-desk-pad-x py-8" data-testid="morning-desk">
      <div className="flex flex-col gap-8">
        <section className="grid lg:grid-cols-[minmax(0,1fr)_400px] gap-8 items-start">
          <div id="today-desk" className="flex flex-col gap-3 min-w-0">
            <p className="enhanced-kicker" style={{ color: "var(--hi-brand,#C8102E)" }}>
              {editionContextDeskLabel()} · Morning edition
            </p>
            <h1 className="editorial-heading hi-title text-[var(--hi-text,#14120B)] text-[2rem] leading-tight md:text-[2.75rem] md:leading-[1.12]">
              {frameHomepageHeadline(narrative.headline)}
            </h1>
            <p className="hi-lede hi-dek-clamp text-[1.05rem] leading-7" style={{ color: "var(--hi-muted,#686359)" }}>
              {frameHomepageDek(narrative.subhead)}
            </p>
            <p className="text-sm" style={{ color: "var(--hi-muted,#686359)" }}>
              By Will Henderson · Updated {editionPublishLabel()} · {pulseEdition.edition}
            </p>
            <div className="flex flex-wrap gap-2 items-center pt-1">
              <EnhancedButton href="#pulse-index">Read the brief</EnhancedButton>
              <ShareRecapButton />
              <EnhancedButton href="/my-pulse" variant="ghost">
                {showMyPulse ? "My Pulse" : "Set My Pulse"}
              </EnhancedButton>
            </div>
            {statLeaders.length > 0 ? (
              <section aria-labelledby="quick-hits-title" className="mt-4 pt-4 border-t" style={{ borderColor: "var(--hi-hairline,#E4E0D6)" }}>
                <h2 id="quick-hits-title" className="text-xs font-bold uppercase tracking-[0.1em] mb-3" style={{ color: "var(--hi-muted,#686359)" }}>
                  Quick hits
                </h2>
                <ol className="m-0 p-0 list-none flex flex-col gap-2">
                  {statLeaders.slice(0, 3).map((leader, index) => (
                    <li key={leader.category} className="grid grid-cols-[1.5rem_5.5rem_minmax(0,1fr)] gap-x-2 text-sm min-w-0">
                      <span className="font-bold" style={{ color: "var(--hi-brand,#C8102E)" }}>
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="font-semibold" style={{ color: "var(--hi-text,#14120B)" }}>
                        {leader.category}
                      </span>
                      <span className="min-w-0 leading-5" style={{ color: "var(--hi-muted,#686359)" }}>
                        {leader.player} · {leader.team} · {leader.value}
                        {leader.context ? ` · ${leader.context}` : ""}
                      </span>
                    </li>
                  ))}
                </ol>
              </section>
            ) : null}
          </div>
          <LastNightRail />
        </section>

        <TonightGamesEntry games={tonight} />

        <div className="grid lg:grid-cols-[minmax(0,1fr)_400px] gap-8 items-start">
          <div id="pulse-index" data-anchor="pulse-index" className="flex flex-col gap-2 min-w-0" style={{ scrollMarginTop: "var(--hi-header-offset)" }}>
            <SectionHeader eyebrow="Homepage module" title="Pulse Index" action="How Pulse works →" actionHref="/pulse-methodology" />
            <div className="hidden md:flex flex-col">
              {desktopPulse.map((row) => (
                <PulseRow key={row.rank} {...row} />
              ))}
            </div>
            <div className="flex flex-col md:hidden">
              {mobilePulse.map((row) => (
                <PulseRow key={row.rank} {...row} compact />
              ))}
            </div>
          </div>
          <aside id="injuries" className="flex w-full flex-col gap-3">
            <div className="flex items-end justify-between gap-3">
              <h2 className="editorial-heading hi-title text-[1.75rem] leading-8">Injury wire</h2>
              <a href="/player-health" className="text-sm font-semibold min-h-11 inline-flex items-center" style={{ color: "var(--hi-brand,#C8102E)" }}>
                Player health →
              </a>
            </div>
            <div className="flex flex-col">
              {railInjuries.map((injury) => (
                <a
                  key={injury.player}
                  href={`/player/${slugify(injury.player)}`}
                  className="flex items-center gap-3 min-h-11 py-3 border-b"
                  style={{ borderColor: "var(--hi-hairline,#E4E0D6)" }}
                >
                  <span className="flex-1 min-w-0">
                    <span className="block text-sm font-semibold hi-title">
                      {injury.player} · {injury.team}
                    </span>
                    <span className="block text-xs mt-0.5" style={{ color: "var(--hi-muted,#686359)" }}>
                      {shortInjuryLine(injury.injury)}
                    </span>
                  </span>
                  <InjuryChip status={injury.status} />
                </a>
              ))}
            </div>
          </aside>
        </div>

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

        <div className="hidden">
          <EditorialProCard />
        </div>
      </div>
    </div>
  );
}
