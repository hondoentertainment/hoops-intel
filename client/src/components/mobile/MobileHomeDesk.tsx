import { useState } from "react";
import { DeskCallRecord } from "../DeskRecordBadge";
import TeamLogo from "../TeamLogo";
import { playerSlug } from "../../lib/identity";
import {
  compactCountingLine,
  editionStandingLines,
  editionStories,
} from "../../lib/mobileDesk";
import { editionPublishLabel } from "../../lib/pacificTime";
import { editionContextDeskLabel } from "../../lib/deskMode";
import { gamePreviews, gameResults, narrative, pulseIndex, statLeaders } from "../../lib/pulseData";
import { SEASON_DESK_LINKS } from "../../lib/siteNav";
import { useRestContext } from "../../lib/useRestContext";
import { backToBackBadges } from "../../lib/restContext";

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

export default function MobileHomeDesk({
  onSetMyPulse,
  showMyPulse,
}: {
  onSetMyPulse: () => void;
  showMyPulse: boolean;
}) {
  const [shareNote, setShareNote] = useState("");
  const stories = editionStories();
  const pulseRows = pulseIndex.slice(0, 3);
  const picks = gamePreviews.slice(0, 2);
  const leaders = statLeaders.slice(0, 4);
  const west = editionStandingLines().filter((row) => row.conf === "west").slice(0, 3);
  const east = editionStandingLines().filter((row) => row.conf === "east").slice(0, 3);
  const tonightPreview = gamePreviews.slice(0, 4);
  const rest = useRestContext(tonightPreview.map((game) => game.gameId).filter(Boolean));

  return (
    <div data-testid="mobile-home">
      <section className="px-4 pt-5 pb-4 flex flex-col gap-3">
        <p className="text-xs font-bold uppercase tracking-[0.08em]" style={{ color: "var(--hi-brand,#C8102E)" }}>
          {editionContextDeskLabel()} · Morning edition
        </p>
        <h1
          className="text-[32px] leading-9 font-bold tracking-[-0.45px]"
          style={{ fontFamily: "var(--hi-font-display)", color: "var(--hi-text,#141414)" }}
        >
          {narrative.headline}
        </h1>
        <p className="text-[17px] leading-[25px]" style={{ fontFamily: "var(--hi-font-display)", color: "var(--hi-muted,#686359)" }}>
          {narrative.subhead}
        </p>
        <p className="text-[13px] leading-[18px] font-medium" style={{ color: "var(--hi-muted,#686359)" }}>
          By Will Henderson · Updated {editionPublishLabel()}
        </p>
        <div className="flex gap-2.5 pt-1">
          <a
            href="#mobile-edition"
            className={`inline-flex flex-1 items-center justify-center min-h-11 px-4 rounded-full text-[14px] font-semibold whitespace-nowrap ${focusRing}`}
            style={{ background: "var(--hi-cta,#14120B)", color: "var(--hi-cta-ink,#ffffff)" }}
          >
            Read the brief
          </a>
          <button
            type="button"
            data-testid="share-recap"
            className={`inline-flex items-center justify-center min-h-11 px-4 rounded-full text-[14px] font-semibold whitespace-nowrap border ${focusRing}`}
            style={{ borderColor: "var(--hi-control-border,#827C70)", color: "var(--hi-text,#141414)", background: "var(--hi-surface,#fff)" }}
            onClick={() => {
              void shareMorningRecap().then(setShareNote);
            }}
          >
            Share recap
          </button>
        </div>
        {shareNote ? (
          <p className="text-xs" style={{ color: "var(--hi-muted,#686359)" }} aria-live="polite">
            {shareNote}
          </p>
        ) : null}
        {showMyPulse ? (
          <a href="/my-pulse" className={`text-sm font-semibold min-h-11 inline-flex items-center ${focusRing}`} style={{ color: "var(--hi-brand,#C8102E)" }}>
            My Pulse
          </a>
        ) : (
          <button
            type="button"
            onClick={onSetMyPulse}
            className={`text-sm font-semibold min-h-11 inline-flex items-center self-start ${focusRing}`}
            style={{ color: "var(--hi-brand,#C8102E)" }}
          >
            Set My Pulse
          </button>
        )}
      </section>

      <section className="px-4 pb-4" aria-labelledby="mobile-last-night-title">
        <div className="flex items-center justify-between gap-3 min-h-11">
          <h2 id="mobile-last-night-title" className="text-xs font-bold uppercase tracking-[0.1em]" style={{ color: "var(--hi-text,#141414)" }}>
            Last night · {gameResults.length} {gameResults.length === 1 ? "final" : "finals"}
          </h2>
          <a href="/scores" className={`text-sm font-semibold min-h-11 min-w-11 inline-flex items-center shrink-0 ${focusRing}`} style={{ color: "var(--hi-brand,#C8102E)" }}>
            All scores →
          </a>
        </div>
        {gameResults.length > 0 ? (
          <ul
            className="m-0 p-0 list-none rounded-xl border overflow-hidden"
            style={{ background: "var(--hi-surface,#fff)", borderColor: "var(--hi-control-border,#827C70)" }}
            data-testid="mobile-last-night"
          >
            {gameResults.map((game) => {
              const awayWon = game.awayScore > game.homeScore;
              const homeWon = game.homeScore > game.awayScore;
              return (
                <li key={game.gameId} className="border-b last:border-b-0" style={{ borderColor: "var(--hi-hairline,#E4E0D6)" }}>
                  <a href={`/game/${game.gameId}`} className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 min-h-12 px-3 ${focusRing}`}>
                    <span className="flex items-center gap-1.5 min-w-0 overflow-hidden">
                      <TeamLogo team={game.awayTeam} size={22} />
                      <span className={`text-[14px] ${awayWon ? "font-bold" : "font-medium"}`}>{game.awayTeam}</span>
                      <span className={`text-[14px] tabular-nums ${awayWon ? "font-bold" : "font-medium"}`}>{game.awayScore}</span>
                      <span style={{ color: "var(--hi-muted,#686359)" }}>·</span>
                      <span className={`text-[14px] tabular-nums ${homeWon ? "font-bold" : "font-medium"}`}>{game.homeScore}</span>
                      <span className={`text-[14px] ${homeWon ? "font-bold" : "font-medium"}`}>{game.homeTeam}</span>
                      <TeamLogo team={game.homeTeam} size={22} />
                    </span>
                    <span className="text-xs shrink-0" style={{ color: "var(--hi-muted,#686359)" }}>
                      Final
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-sm" style={{ color: "var(--hi-muted,#686359)" }}>
            No finals in this edition.
          </p>
        )}
      </section>

      <section className="px-4 pb-5" aria-labelledby="mobile-tonight-title">
        <div className="flex items-center justify-between gap-3 min-h-11">
          <h2
            id="mobile-tonight-title"
            className="text-[22px] leading-7 font-bold"
            style={{ fontFamily: "var(--hi-font-display)", color: "var(--hi-text,#141414)" }}
          >
            Tonight · {gamePreviews.length} {gamePreviews.length === 1 ? "game" : "games"}
          </h2>
          <a href="/tonight" className={`text-sm font-semibold min-h-11 min-w-11 inline-flex items-center shrink-0 ${focusRing}`} style={{ color: "var(--hi-brand,#C8102E)" }}>
            Full slate →
          </a>
        </div>
        {tonightPreview.length > 0 ? (
          <ul
            className="m-0 p-0 list-none rounded-xl border overflow-hidden"
            style={{ background: "var(--hi-surface,#fff)", borderColor: "var(--hi-control-border,#827C70)" }}
            data-testid="mobile-tonight-strip"
          >
            {tonightPreview.map((game) => (
              <li key={game.gameId} className="border-b last:border-b-0" style={{ borderColor: "var(--hi-hairline,#E4E0D6)" }}>
                <a href={`/game/${game.gameId}`} className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 min-h-14 px-3 ${focusRing}`}>
                  <span className="flex items-center gap-1.5 min-w-0 overflow-hidden">
                    <TeamLogo team={game.awayTeam} size={22} />
                    <span className="text-[14px] font-semibold">{game.awayTeam}</span>
                    <span style={{ color: "var(--hi-muted,#686359)" }}>@</span>
                    <span className="text-[14px] font-semibold">{game.homeTeam}</span>
                    <TeamLogo team={game.homeTeam} size={22} />
                    {game.featured ? (
                      <span className="inline-flex items-center min-h-[19px] px-2 rounded-full text-[11px] font-semibold shrink-0" style={{ background: "var(--hi-surface-2,#EFECE4)", color: "var(--hi-muted,#686359)" }}>
                        Marquee
                      </span>
                    ) : (
                      backToBackBadges(rest.byGameId.get(game.gameId)).map((note) => (
                        <span key={note} className="inline-flex items-center min-h-[19px] px-2 rounded-full text-[11px] font-semibold shrink-0" style={{ background: "#FBE9EC", color: "var(--hi-brand,#C8102E)" }}>
                          {note}
                        </span>
                      ))
                    )}
                  </span>
                  <span className="text-xs shrink-0 tabular-nums" style={{ color: "var(--hi-muted,#686359)" }}>
                    {game.time.replace(/\s*ET$/i, "")}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm" style={{ color: "var(--hi-muted,#686359)" }}>
            No games on tonight&apos;s slate.
          </p>
        )}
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
          <a href="/about" className={`min-h-11 min-w-11 inline-flex items-center justify-center underline ${focusRing}`}>About</a>
          <a href="/methodology" className={`min-h-11 min-w-11 inline-flex items-center justify-center underline ${focusRing}`}>Methodology</a>
          <a href="/privacy" className={`min-h-11 min-w-11 inline-flex items-center justify-center underline ${focusRing}`}>Privacy</a>
          <a href="/terms" className={`min-h-11 min-w-11 inline-flex items-center justify-center underline ${focusRing}`}>Terms</a>
        </p>
      </footer>
    </div>
  );
}
