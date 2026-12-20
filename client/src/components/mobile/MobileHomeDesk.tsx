import { useState } from "react";
import { DeskCallRecord } from "../DeskRecordBadge";
import MorningCoffee from "../MorningCoffee";
import { deskKickerLine } from "../../lib/enhancedDesk";
import { playerSlug } from "../../lib/identity";
import {
  compactCountingLine,
  editionStandingLines,
  editionStories,
  finalScoreChips,
  tonightScoreChips,
  type ScoreChip,
} from "../../lib/mobileDesk";
import { editionPublishLabel } from "../../lib/pacificTime";
import { gamePreviews, gameResults, narrative, pulseIndex, statLeaders } from "../../lib/pulseData";
import { SEASON_DESK_LINKS } from "../../lib/siteNav";

const focusRing =
  "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--hi-focus,#1D4E89)]";

function SectionRule({
  title,
  aside,
  href,
}: {
  title: string;
  aside?: string;
  href?: string;
}) {
  return (
    <div
      className="flex items-end justify-between gap-3 pb-2 border-b-2"
      style={{ borderColor: "var(--hi-text,#141414)" }}
    >
      <h2
        className="text-[22px] leading-7 font-semibold tracking-[-0.22px]"
        style={{ fontFamily: "var(--hi-font-display)", color: "var(--hi-text,#141414)" }}
      >
        {title}
      </h2>
      {aside && href ? (
        <a href={href} className={`text-sm font-semibold min-h-11 inline-flex items-center ${focusRing}`} style={{ color: "var(--hi-brand,#C8102E)" }}>
          {aside}
        </a>
      ) : aside ? (
        <p className="text-[13px] leading-[18px] font-medium" style={{ color: "var(--hi-muted,#686359)" }}>
          {aside}
        </p>
      ) : null}
    </div>
  );
}

function ScoreChipLink({ chip }: { chip: ScoreChip }) {
  const tonight = !chip.awayScore && !chip.homeScore;
  const awayWon = chip.winner === "away";
  const homeWon = chip.winner === "home" || tonight;
  return (
    <a
      href={chip.href}
      className={`shrink-0 min-w-[104px] h-16 rounded-[10px] border px-2.5 py-2 flex flex-col justify-between overflow-hidden ${focusRing}`}
      style={{ background: "var(--hi-surface,#fff)", borderColor: "var(--hi-hairline,#E2DDD1)" }}
    >
      <span className="flex items-center justify-between gap-2 text-sm">
        <span className={awayWon ? "font-bold" : "font-medium"} style={{ color: awayWon ? "var(--hi-text,#141414)" : "var(--hi-muted,#686359)" }}>
          {chip.away}
        </span>
        {chip.awayScore ? (
          <span className={awayWon ? "font-bold" : "font-medium"} style={{ color: awayWon ? "var(--hi-text,#141414)" : "var(--hi-muted,#686359)" }}>
            {chip.awayScore}
          </span>
        ) : null}
      </span>
      <span className="flex items-center justify-between gap-2 text-sm">
        <span className={homeWon ? "font-bold" : "font-medium"} style={{ color: homeWon ? "var(--hi-text,#141414)" : "var(--hi-muted,#686359)" }}>
          {chip.home}
        </span>
        <span
          className={chip.homeScore ? (homeWon ? "font-bold" : "font-medium") : "font-medium text-[12px]"}
          style={{ color: chip.homeScore && homeWon ? "var(--hi-text,#141414)" : "var(--hi-muted,#686359)" }}
        >
          {chip.homeScore || chip.caption}
        </span>
      </span>
    </a>
  );
}

export default function MobileHomeDesk({
  onSetMyPulse,
  showMyPulse,
}: {
  onSetMyPulse: () => void;
  showMyPulse: boolean;
}) {
  const [board, setBoard] = useState<"finals" | "tonight">("finals");
  const finals = finalScoreChips();
  const tonight = tonightScoreChips();
  const chips = board === "finals" ? finals : tonight;
  const stories = editionStories();
  const pulseRows = pulseIndex.slice(0, 3);
  const picks = gamePreviews.slice(0, 2);
  const leaders = statLeaders.slice(0, 4);
  const west = editionStandingLines().filter((row) => row.conf === "west").slice(0, 3);
  const east = editionStandingLines().filter((row) => row.conf === "east").slice(0, 3);

  return (
    <div data-testid="mobile-home">
      <section className="border-b pt-3 pb-3.5" style={{ borderColor: "var(--hi-hairline,#E2DDD1)" }} aria-label="Scoreboard">
        <div className="flex items-center gap-3 px-4 min-h-11">
          <div
            className="flex h-11 flex-1 max-w-[236px] p-[3px] rounded-xl"
            style={{ background: "var(--hi-surface-2,#EFEBE2)" }}
            role="tablist"
            aria-label="Scoreboard day"
          >
            {(
              [
                ["finals", `Last night · ${finals.length}`],
                ["tonight", `Tonight · ${tonight.length}`],
              ] as const
            ).map(([id, label]) => {
              const selected = board === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  className={`flex-1 rounded-[9px] text-sm font-semibold min-h-11 ${focusRing}`}
                  style={{
                    background: selected ? "var(--hi-surface,#fff)" : "transparent",
                    color: selected ? "var(--hi-text,#141414)" : "var(--hi-ink-secondary,#4A4740)",
                    boxShadow: selected ? "0 1px 1px rgba(20,20,20,0.12)" : undefined,
                  }}
                  onClick={() => setBoard(id)}
                >
                  {label}
                </button>
              );
            })}
          </div>
          <a href="/tonight" className={`ml-auto text-sm font-semibold min-h-11 inline-flex items-center ${focusRing}`} style={{ color: "var(--hi-brand,#C8102E)" }}>
            All scores
          </a>
        </div>
        {chips.length > 0 ? (
          <div className="flex gap-2 overflow-x-auto px-4 pt-1.5 [scrollbar-width:none]" data-testid="mobile-score-chips">
            {chips.map((chip) => (
              <ScoreChipLink key={chip.id} chip={chip} />
            ))}
          </div>
        ) : (
          <p className="px-4 pt-2 text-sm" style={{ color: "var(--hi-muted,#686359)" }}>
            No games on this board.
          </p>
        )}
      </section>

      <div className="px-4 pt-4">
        <MorningCoffee />
      </div>

      <section className="px-4 pt-5 flex flex-col gap-2.5">
        <p className="text-xs font-bold uppercase tracking-[0.08em]" style={{ color: "var(--hi-brand,#C8102E)" }}>
          {deskKickerLine()}
        </p>
        <h1
          className="text-[30px] leading-[35px] font-bold tracking-[-0.45px]"
          style={{ fontFamily: "var(--hi-font-display)", color: "var(--hi-text,#141414)" }}
        >
          {narrative.headline}
        </h1>
        <p className="text-[17px] leading-[26px]" style={{ fontFamily: "var(--hi-font-display)", color: "var(--hi-ink-secondary,#4A4740)" }}>
          {narrative.subhead}
        </p>
        <p className="text-[13px] leading-[18px] font-medium" style={{ color: "var(--hi-muted,#686359)" }}>
          Will Henderson · {editionPublishLabel()} · {stories.length} {stories.length === 1 ? "story" : "stories"}
        </p>
        <div className="flex flex-wrap gap-2.5 pt-1">
          <a
            href="#mobile-edition"
            className={`inline-flex items-center justify-center h-12 px-5 rounded-full text-[15px] font-semibold whitespace-nowrap ${focusRing}`}
            style={{ background: "var(--hi-cta,#14120B)", color: "var(--hi-cta-ink,#ffffff)" }}
          >
            Read the brief
          </a>
          {showMyPulse ? (
            <a
              href="/my-pulse"
              className={`inline-flex items-center justify-center h-12 px-5 rounded-full text-[15px] font-semibold whitespace-nowrap border ${focusRing}`}
              style={{ borderColor: "var(--hi-control-border,#827C70)", color: "var(--hi-text,#141414)" }}
            >
              My Pulse
            </a>
          ) : (
            <button
              type="button"
              onClick={onSetMyPulse}
              className={`inline-flex items-center justify-center h-12 px-5 rounded-full text-[15px] font-semibold whitespace-nowrap border ${focusRing}`}
              style={{ borderColor: "var(--hi-control-border,#827C70)", color: "var(--hi-text,#141414)" }}
            >
              Set My Pulse
            </button>
          )}
        </div>
      </section>

      <section id="mobile-edition" className="px-4 pt-6 scroll-mt-20">
        <SectionRule title="The edition" aside={`${stories.length} recap${stories.length === 1 ? "" : "s"}`} />
        <ol className="list-none m-0 p-0">
          {stories.map((story) => (
            <li key={story.id} className="border-b" style={{ borderColor: "var(--hi-hairline,#E2DDD1)" }}>
              <a href={story.href} className={`flex gap-3 py-4 ${focusRing}`}>
                <span className="w-5 shrink-0 text-[15px] font-bold" style={{ fontFamily: "var(--hi-font-display)", color: "var(--hi-brand,#C8102E)" }}>
                  {story.indexLabel}
                </span>
                <span className="min-w-0 flex flex-col gap-1.5">
                  <span className="text-[13px] leading-[18px] font-semibold" style={{ color: "var(--hi-ink-secondary,#4A4740)" }}>
                    {story.meta}
                  </span>
                  <span className="text-[18px] leading-6 font-semibold" style={{ fontFamily: "var(--hi-font-display)", color: "var(--hi-text,#141414)" }}>
                    {story.title}
                  </span>
                  {story.deck ? (
                    <span className="text-[15px] leading-[23px]" style={{ fontFamily: "var(--hi-font-display)", color: "var(--hi-ink-secondary,#4A4740)" }}>
                      {story.deck}
                    </span>
                  ) : null}
                </span>
              </a>
            </li>
          ))}
        </ol>
      </section>

      {pulseRows.length > 0 ? (
        <section
          id="pulse-index"
          data-anchor="pulse-index"
          className="px-4 pt-6"
          aria-labelledby="mobile-pulse-title"
          style={{ scrollMarginTop: "var(--hi-header-offset)" }}
        >
          <div className="flex items-end justify-between gap-3 pb-2 border-b-2" style={{ borderColor: "var(--hi-text,#141414)" }}>
            <h2 id="mobile-pulse-title" className="text-[22px] leading-7 font-semibold tracking-[-0.22px]" style={{ fontFamily: "var(--hi-font-display)", color: "var(--hi-text,#141414)" }}>
              Pulse Index
            </h2>
            <a href="/pulse-history" className={`text-sm font-semibold min-h-11 inline-flex items-center ${focusRing}`} style={{ color: "var(--hi-brand,#C8102E)" }}>
              Full board
            </a>
          </div>
          <ol className="list-none m-0 p-0">
            {pulseRows.map((row) => {
              const up = row.trend !== "down";
              return (
                <li key={row.player} className="border-t" style={{ borderColor: "var(--hi-hairline,#E2DDD1)" }}>
                  <a href={`/player/${playerSlug(row.player)}`} className={`flex items-center gap-3 min-h-16 py-2.5 ${focusRing}`}>
                    <span className="w-6 text-[17px] font-bold" style={{ fontFamily: "var(--hi-font-display)", color: row.rank === 1 ? "var(--hi-brand,#C8102E)" : "var(--hi-text,#141414)" }}>
                      {row.rank}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5 min-w-0">
                        <span className="text-base font-semibold truncate" style={{ color: "var(--hi-text,#141414)" }}>
                          {row.player}
                        </span>
                        <span className="shrink-0 h-5 px-1.5 rounded-full text-[11px] font-bold tracking-[0.06em]" style={{ background: "var(--hi-surface-2,#EFEBE2)", color: "var(--hi-ink-secondary,#4A4740)" }}>
                          {row.team}
                        </span>
                      </span>
                      <span className="block text-[13px] leading-[18px] font-medium mt-0.5" style={{ color: "var(--hi-ink-secondary,#4A4740)" }}>
                        {compactCountingLine(row.keyStats)}
                      </span>
                    </span>
                    <span className="text-right shrink-0">
                      <span className="flex items-center justify-end gap-1 text-lg font-bold" style={{ color: "var(--hi-text,#141414)" }}>
                        <span aria-hidden style={{ color: up ? "var(--hi-success,#167B46)" : "var(--hi-danger,#B42318)" }}>
                          {up ? "▲" : "▼"}
                        </span>
                        <span className="sr-only">{up ? "up" : "down"}</span>
                        {row.indexScore.toFixed(1)}
                      </span>
                      <span className="block text-[13px] leading-[18px] font-medium" style={{ color: "var(--hi-muted,#686359)" }}>
                        {row.teamRecord}
                      </span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ol>
        </section>
      ) : null}

      {gamePreviews.length > 0 ? (
        <section className="px-4 pt-6">
          <SectionRule title="Tonight · pick the winners" aside={`${gamePreviews.length} games`} />
          <ul className="list-none m-0 p-0">
            {picks.map((game) => (
              <li key={game.gameId} className="border-t py-3 flex flex-col gap-2" style={{ borderColor: "var(--hi-hairline,#E2DDD1)" }}>
                <div className="flex items-center gap-2 min-h-6">
                  {game.featured ? (
                    <span className="h-6 px-2 rounded-full text-[11px] font-bold tracking-[0.06em] uppercase" style={{ background: "var(--hi-brand-soft,#F8E6E8)", color: "#A30D25" }}>
                      Featured
                    </span>
                  ) : null}
                  <span className="text-[13px] font-medium" style={{ color: "var(--hi-muted,#686359)" }}>
                    {game.time}
                    {game.tv ? ` · ${game.tv}` : ""}
                  </span>
                  <span className="ml-auto text-[13px] font-semibold" style={{ color: "var(--hi-ink-secondary,#4A4740)" }}>
                    {game.spread}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {[
                    [game.awayTeam, game.awayRecord],
                    [game.homeTeam, game.homeRecord],
                  ].map(([abbr, record], index) => (
                    <span key={abbr} className="contents">
                      {index === 1 ? (
                        <span className="text-[13px] font-medium" style={{ color: "var(--hi-muted,#686359)" }}>
                          @
                        </span>
                      ) : null}
                      <a
                        href="/pick-em"
                        aria-label={`Pick ${abbr} in Pick 'Em`}
                        className={`flex-1 h-11 px-3.5 rounded-[10px] border inline-flex items-center justify-between ${focusRing}`}
                        style={{ borderColor: "var(--hi-control-border,#827C70)", color: "var(--hi-text,#141414)" }}
                      >
                        <span className="text-base font-bold">{abbr}</span>
                        <span className="text-[13px] font-medium" style={{ color: "var(--hi-muted,#686359)" }}>
                          {record}
                        </span>
                      </a>
                    </span>
                  ))}
                </div>
                <DeskCallRecord
                  prediction={game.prediction}
                  homeTeam={game.homeTeam}
                  awayTeam={game.awayTeam}
                  featured={Boolean(game.featured)}
                />
              </li>
            ))}
          </ul>
          <a href="/pick-em" className={`inline-flex items-center min-h-11 text-sm font-semibold ${focusRing}`} style={{ color: "var(--hi-brand,#C8102E)" }}>
            All {gamePreviews.length} games in Pick ’Em
          </a>
        </section>
      ) : null}

      {leaders.length > 0 ? (
        <section className="px-4 pt-6">
          <SectionRule title="Slate leaders" aside={`${gameResults.length} games`} />
          <ul className="list-none m-0 p-0 pt-3 grid grid-cols-2 gap-2.5">
            {leaders.map((leader) => (
              <li key={leader.category}>
                <a
                  href={`/player/${playerSlug(leader.player)}`}
                  className={`block rounded-xl border p-3 min-h-[88px] ${focusRing}`}
                  style={{ background: "var(--hi-surface,#fff)", borderColor: "var(--hi-hairline,#E2DDD1)" }}
                >
                  <span className="block text-[28px] leading-8 font-bold" style={{ fontFamily: "var(--hi-font-display)", color: "var(--hi-text,#141414)" }}>
                    {leader.value}
                  </span>
                  <span className="block text-sm font-semibold mt-1" style={{ color: "var(--hi-text,#141414)" }}>
                    {leader.player}
                  </span>
                  <span className="block text-[12px] font-bold uppercase tracking-[0.06em] mt-1" style={{ color: "var(--hi-muted,#686359)" }}>
                    {leader.category}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <nav aria-label="Season desk" data-testid="season-desk" className="px-4 pt-6">
        <p
          className="text-[12px] font-bold uppercase tracking-[0.08em] pb-2 border-b-2"
          style={{
            borderColor: "var(--hi-text,#141414)",
            color: "var(--hi-muted,#686359)",
            fontFamily: "var(--hi-font-display)",
          }}
        >
          Season desk
        </p>
        <div className="flex flex-wrap gap-x-4 pt-1">
          {SEASON_DESK_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={`min-h-11 inline-flex items-center text-sm font-semibold ${focusRing}`}
              style={{ color: "var(--hi-text,#141414)" }}
            >
              {link.label}
            </a>
          ))}
        </div>
      </nav>

      {west.length > 0 || east.length > 0 ? (
        <section className="px-4 pt-6">
          <SectionRule title="Standings" aside="Full table" href="/tonight?view=standings" />
          <div className="grid grid-cols-2 gap-4 pt-3">
            {(
              [
                ["West", west],
                ["East", east],
              ] as const
            ).map(([label, rows]) => (
              <div key={label}>
                <p className="text-[12px] font-bold uppercase tracking-[0.08em] mb-1" style={{ color: "var(--hi-muted,#686359)" }}>
                  {label}
                </p>
                <ol className="list-none m-0 p-0">
                  {rows.map((row) => (
                    <li key={row.abbr}>
                      <a href={`/team/${row.abbr.toLowerCase()}`} className={`flex items-baseline gap-2 min-h-11 py-1 ${focusRing}`}>
                        <span className="w-4 text-sm font-bold" style={{ color: "var(--hi-text,#141414)" }}>
                          {row.seed}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-bold" style={{ color: "var(--hi-text,#141414)" }}>
                            {row.abbr}
                          </span>
                          <span className="block text-[12px]" style={{ color: "var(--hi-muted,#686359)" }}>
                            {row.name}
                          </span>
                        </span>
                        <span className="ml-auto text-right text-[13px] font-semibold tabular-nums" style={{ color: "var(--hi-text,#141414)" }}>
                          {row.record}
                          <span className="block font-medium" style={{ color: row.streak.startsWith("W") ? "var(--hi-success,#167B46)" : "var(--hi-danger,#B42318)" }}>
                            {row.streak}
                          </span>
                        </span>
                      </a>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <section className="px-4 pt-6">
        <a
          href="/pro"
          className={`block rounded-2xl p-5 ${focusRing}`}
          style={{ background: "#141414", color: "#fff" }}
        >
          <p className="text-[12px] font-bold uppercase tracking-[0.08em]" style={{ color: "#C8C2B4" }}>
            Hoops Intel Pro · Coming soon
          </p>
          <p className="mt-2 text-[22px] leading-7 font-semibold" style={{ fontFamily: "var(--hi-font-display)" }}>
            Go deeper than the box score
          </p>
          <p className="mt-2 text-[15px] leading-6" style={{ color: "#E7E2D6" }}>
            Pulse history, projections, and ad-free editions. Plans stay $5 a month or $40 a year.
          </p>
          <span className="mt-4 inline-flex items-center justify-center h-12 px-5 rounded-full text-[15px] font-semibold" style={{ background: "var(--hi-brand,#C8102E)", color: "#fff" }}>
            Explore Pro
          </span>
        </a>
      </section>

      <footer className="px-4 pt-6 pb-8 text-[13px] leading-5" style={{ color: "var(--hi-muted,#686359)" }}>
        <p>Daily NBA intelligence. Scores via ESPN.</p>
        <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
          <a href="/about" className={`min-h-11 inline-flex items-center underline ${focusRing}`}>About</a>
          <a href="/methodology" className={`min-h-11 inline-flex items-center underline ${focusRing}`}>Methodology</a>
          <a href="/privacy" className={`min-h-11 inline-flex items-center underline ${focusRing}`}>Privacy</a>
          <a href="/terms" className={`min-h-11 inline-flex items-center underline ${focusRing}`}>Terms</a>
        </p>
      </footer>
    </div>
  );
}
