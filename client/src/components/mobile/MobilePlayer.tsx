import { useState, type ReactNode } from "react";
import PlayerAvatar from "../PlayerAvatar";
import { PlayerToolLinks } from "../PlayerToolLinks";
import ErrorBlock from "../ErrorBlock";
import { EmptyState, EnhancedButton } from "../enhanced/EnhancedUi";
import { teamName } from "../../lib/identity";
import { phonePulseCard, splitStatLine, type CountingStat } from "../../lib/mobileDesk";
import type { PlayerAvailability } from "../../lib/playerAvailability";
import type { PlayerProfileFrame, RosterStatusInfo } from "../../lib/playerRosterStatus";

const focusRing =
  "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--hi-focus,#1D4E89)]";

const ink = "var(--hi-text,#14120B)";
const muted = "var(--hi-muted,#686359)";
const paper = "var(--hi-bg-page,#F6F4EF)";
const line = "var(--hi-hairline,#E4E0D6)";
const border = "var(--hi-control-border,#827C70)";

export interface MobilePlayerEdition {
  id: string;
  displayDate: string;
  headline: string;
  top: boolean;
  topStatLine?: string;
}

export interface MobilePlayerGame {
  away: string;
  awayScore: number;
  home: string;
  homeScore: number;
  line?: string;
  recap?: string;
  href: string;
}

export interface MobilePlayerSlateGame {
  id: string;
  title: string;
  detail?: string;
  href: string;
}

export interface MobilePlayerPulse {
  rank?: number;
  indexScore?: number | null;
  trend?: string;
  keyStats?: string | null;
  note?: string | null;
}

export default function MobilePlayer({
  name,
  slug,
  teams,
  mentions,
  roster,
  frame,
  availability,
  pulse,
  thinShell,
  showCompare,
  lastGame,
  recentGames = [],
  upcomingGames = [],
  editions,
  coverageEmpty,
  liveEmpty,
  shareUrl,
  shareText,
  updatedLabel,
  intelUnavailable,
  topAwards,
  desk,
  shareKit,
}: {
  name: string;
  slug: string;
  teams: string[];
  mentions: number;
  roster: RosterStatusInfo | null;
  frame: PlayerProfileFrame | null;
  availability: PlayerAvailability | null;
  pulse: MobilePlayerPulse | null;
  thinShell: boolean;
  showCompare: boolean;
  lastGame: MobilePlayerGame | null;
  /** Team and related games from player intel. The featured last game is not repeated. */
  recentGames?: MobilePlayerSlateGame[];
  upcomingGames?: MobilePlayerSlateGame[];
  editions: MobilePlayerEdition[];
  coverageEmpty: { kicker: string; title: string; body: string; pill: string };
  liveEmpty: { kicker: string; title: string; body: string; pill: string } | null;
  shareUrl: string;
  shareText: string;
  updatedLabel: string;
  intelUnavailable: boolean;
  topAwards: number;
  desk?: ReactNode;
  shareKit?: ReactNode;
}) {
  const card = frame?.live ? phonePulseCard(pulse) : null;
  const relatedGames = recentGames.filter((game) => game.href && game.href !== lastGame?.href);
  const [editionsOpen, setEditionsOpen] = useState(false);
  const [shareNote, setShareNote] = useState("");
  const shownEditions = editionsOpen ? editions : editions.slice(0, 3);
  const kicker = roster && roster.status !== "active" ? roster.label : "Player profile";

  async function onShare() {
    const payload = { title: name, text: shareText, url: shareUrl };
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share(payload);
        return;
      } catch {
        return;
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareNote("Link copied");
    } catch {
      setShareNote(shareUrl);
    }
  }

  return (
    <div data-testid="mobile-player" style={{ background: paper, paddingBottom: 32 }}>
      <div
        style={{
          position: "sticky",
          top: 0,
          zIndex: 20,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          minHeight: 52,
          padding: "0 4px 0 2px",
          background: paper,
          borderBottom: `1px solid ${line}`,
        }}
      >
        <a
          href="/players"
          className={focusRing}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 2,
            minHeight: 44,
            padding: "0 12px 0 6px",
            color: ink,
            fontSize: 15,
            fontWeight: 650,
            textDecoration: "none",
          }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M15 6 9 12l6 6" />
          </svg>
          Players
        </a>
        <button
          type="button"
          onClick={() => void onShare()}
          className={focusRing}
          aria-label={`Share ${name}`}
          style={{
            minHeight: 44,
            minWidth: 44,
            padding: "0 12px",
            border: 0,
            borderRadius: 999,
            background: "transparent",
            color: ink,
            fontSize: 15,
            fontWeight: 650,
          }}
        >
          Share
        </button>
      </div>

      <header data-testid="mobile-player-header" style={{ display: "flex", flexDirection: "column", gap: 12, padding: "20px 16px 0" }}>
        {roster && roster.status !== "active" ? (
          <p role="status" style={{ margin: 0, fontSize: 13, lineHeight: "18px", color: muted }}>
            <span style={{ fontWeight: 700, color: ink }}>{roster.label}. </span>
            {roster.detail}
          </p>
        ) : null}
        <div aria-hidden style={{ width: 64, height: 64 }}>
          <PlayerAvatar name={name} team={teams[0]} size={64} />
        </div>
        <div style={{ minWidth: 0 }}>
          <p
            style={{
              margin: 0,
              fontSize: 12,
              lineHeight: "16px",
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "var(--hi-brand,#C8102E)",
            }}
          >
            {kicker}
          </p>
          <h1
            style={{
              margin: "4px 0 0",
              fontFamily: "var(--hi-font-display)",
              fontSize: 30,
              lineHeight: "34px",
              fontWeight: 700,
              letterSpacing: "-0.4px",
              color: ink,
              overflowWrap: "break-word",
            }}
          >
            {name}
          </h1>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
            {frame?.showTeamLinks
              ? teams.map((team) => (
                  <a
                    key={team}
                    href={`/team/${team.toLowerCase()}`}
                    className={focusRing}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      minHeight: 44,
                      padding: "0 2px",
                      color: ink,
                      fontSize: 15,
                      fontWeight: 650,
                      textDecoration: "underline",
                      textUnderlineOffset: 3,
                    }}
                  >
                    {teamName(team)} · {team}
                  </a>
                ))
              : (
                  <span data-testid="mobile-player-team" style={{ fontSize: 15, lineHeight: "22px", color: muted }}>
                    {frame?.teamValue ?? "Not on a current NBA roster"}
                  </span>
                )}
          </div>
          {availability ? (
            <p style={{ margin: "8px 0 0", fontSize: 14, lineHeight: "20px", color: ink }}>
              <span style={{ fontWeight: 700 }}>{availability.label}</span>
              <span style={{ color: muted }}>{` · ${availability.sourceLabel} · as of ${availability.asOf}`}</span>
            </p>
          ) : null}
        </div>
      </header>

      {intelUnavailable ? (
        <div style={{ padding: "16px 16px 0" }}>
          <ErrorBlock
            message="Live player intelligence unavailable. Showing static generated fallback."
            fallbackHref={`/player/${slug}`}
            fallbackLabel="Reload profile"
          />
        </div>
      ) : null}

      {card ? (
        <article
          data-testid="mobile-player-pulse"
          style={{
            margin: "16px 16px 0",
            padding: 16,
            borderRadius: 12,
            border: `1px solid ${line}`,
            borderTop: "4px solid var(--hi-brand,#C8102E)",
            background: "var(--hi-surface,#FFFFFF)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
            <p
              style={{
                margin: 0,
                fontSize: 12,
                lineHeight: "16px",
                fontWeight: 700,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "var(--hi-brand,#C8102E)",
              }}
            >
              Pulse Index
            </p>
            <Trend trend={card.trend} />
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginTop: 8, flexWrap: "wrap" }}>
            <p
              style={{
                margin: 0,
                fontFamily: "var(--hi-font-display)",
                fontSize: 40,
                lineHeight: "44px",
                fontWeight: 700,
                letterSpacing: "-0.8px",
                color: ink,
              }}
            >
              {card.score}
            </p>
            <p style={{ margin: 0, fontSize: 15, fontWeight: 650, color: ink }}>Rank #{card.rank}</p>
          </div>
          {card.note ? (
            <p style={{ margin: "10px 0 0", fontSize: 15, lineHeight: "22px", color: ink, overflowWrap: "break-word" }}>
              {card.note}
            </p>
          ) : null}
          <a
            href="/pulse-methodology"
            className={focusRing}
            style={{
              display: "inline-flex",
              alignItems: "center",
              minHeight: 44,
              marginTop: 4,
              color: ink,
              fontSize: 14,
              fontWeight: 650,
              textDecoration: "underline",
              textUnderlineOffset: 3,
            }}
          >
            How Pulse works
          </a>
        </article>
      ) : null}

      {!frame?.live ? (
        <div data-testid={thinShell ? "player-thin-state" : undefined} style={{ padding: "8px 8px 0" }}>
          <EmptyState
            kicker={coverageEmpty.kicker}
            title={coverageEmpty.title}
            body={coverageEmpty.body}
            pill={coverageEmpty.pill}
            footnote={
              thinShell
                ? "No Pulse score, counting stats, or context blurb on this page."
                : `${mentions} archive mention${mentions === 1 ? "" : "s"}`
            }
            compact
          />
          <ThinNext />
        </div>
      ) : null}

      {thinShell && frame?.live ? (
        <div data-testid="player-thin-state" style={{ padding: "8px 8px 0" }}>
          <EmptyState
            kicker={liveEmpty?.kicker ?? "Desk coverage"}
            title={liveEmpty?.title ?? `No Pulse counting line for ${name}`}
            body={
              liveEmpty?.body ??
              "This name is on the desk without a Pulse card. Hoops Intel is not inventing counting stats or a context blurb."
            }
            pill={liveEmpty?.pill ?? "THIN PROFILE"}
            footnote={availability?.timeline ?? "No Pulse score, counting stats, or context blurb on this page."}
            compact
          />
          <ThinNext />
        </div>
      ) : null}

      {desk ? <div style={{ padding: "16px 16px 0" }}>{desk}</div> : null}
      {shareKit ? <div style={{ padding: "0 16px" }}>{shareKit}</div> : null}

      <div data-testid="mobile-player-stats" style={{ display: "flex", flexDirection: "column", gap: 16, padding: "16px 16px 0" }}>
        {card && card.stats.length > 0 ? <StatGrid heading="Counting line" stats={card.stats} /> : null}

        {showCompare ? (
          <a
            href={`/tools/compare?a=${encodeURIComponent(slug)}`}
            className={focusRing}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              minHeight: 44,
              borderRadius: 999,
              background: "var(--hi-cta,#14120B)",
              color: "var(--hi-cta-ink,#F6F4EF)",
              fontSize: 15,
              fontWeight: 650,
              textDecoration: "underline",
              textUnderlineOffset: 3,
            }}
          >
            Compare {name}
          </a>
        ) : null}

        {lastGame ? (
          <section
            style={{
              padding: 16,
              borderRadius: 12,
              border: `1px solid ${border}`,
              background: "var(--hi-surface,#FFFFFF)",
            }}
          >
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
              <h2 style={{ margin: 0, fontFamily: "var(--hi-font-display)", fontSize: 22, lineHeight: "26px", color: ink }}>
                Last game
              </h2>
            </div>
            <a
              href={lastGame.href}
              className={focusRing}
              style={{
                display: "flex",
                alignItems: "center",
                minHeight: 44,
                marginTop: 4,
                color: ink,
                fontSize: 16,
                fontWeight: 700,
                textDecoration: "underline",
                textUnderlineOffset: 3,
              }}
            >
              {lastGame.away} {lastGame.awayScore}, {lastGame.home} {lastGame.homeScore}
            </a>
            <GameStats line={lastGame.line} />
            {lastGame.recap ? (
              <p style={{ margin: "10px 0 0", fontSize: 15, lineHeight: "22px", color: ink, overflowWrap: "break-word" }}>
                {lastGame.recap}
              </p>
            ) : null}
          </section>
        ) : null}

        {upcomingGames.length > 0 ? <SlateList heading="Upcoming" games={upcomingGames} /> : null}
        {relatedGames.length > 0 ? <SlateList heading="Related games" games={relatedGames} /> : null}

        {availability ? (
          <section
            style={{
              padding: 16,
              borderRadius: 12,
              border: `1px solid ${border}`,
              background: "var(--hi-surface,#FFFFFF)",
            }}
          >
            <h2 style={sectionHeading}>Availability</h2>
            <p style={{ margin: "8px 0 0", fontSize: 16, fontWeight: 700, color: ink }}>{availability.label}</p>
            {availability.kind === "listed" && availability.injury ? (
              <p style={{ margin: "6px 0 0", fontSize: 15, lineHeight: "22px", color: ink }}>{availability.injury}</p>
            ) : (
              <p style={{ margin: "6px 0 0", fontSize: 14, lineHeight: "20px", color: muted }}>
                {availability.source === "live"
                  ? "ESPN lists this player as healthy."
                  : "Not on today’s injury wire. Hoops Intel is not assigning a status beyond that."}
              </p>
            )}
            {availability.note ? (
              <p style={{ margin: "6px 0 0", fontSize: 14, lineHeight: "20px", color: muted }}>{availability.note}</p>
            ) : null}
            {availability.timeline ? (
              <p style={{ margin: "6px 0 0", fontSize: 14, lineHeight: "20px", color: muted }}>{availability.timeline}</p>
            ) : null}
            <p data-testid="mobile-player-updated" style={{ margin: "8px 0 0", fontSize: 13, color: muted }}>
              {availability.sourceLabel} · as of {availability.asOf}
            </p>
            <a
              href={availability.healthHref}
              className={focusRing}
              style={{ display: "inline-flex", alignItems: "center", minHeight: 44, marginTop: 4, color: ink, fontWeight: 650 }}
            >
              Player health
            </a>
          </section>
        ) : null}

        <section
          style={{
            padding: 16,
            borderRadius: 12,
            border: `1px solid ${border}`,
            background: "var(--hi-surface,#FFFFFF)",
          }}
        >
          <h2 style={sectionHeading}>Quick facts</h2>
          <dl style={{ margin: "8px 0 0" }}>
            <Fact label="Roster status" value={roster?.label ?? "—"} />
            <Fact label={frame?.teamLabel ?? "Current team"} value={frame?.teamValue ?? "Not on a current NBA roster"} />
            <Fact label="Archive mentions" value={String(mentions)} />
            <Fact label="Last updated" value={updatedLabel} />
            <Fact label="Top player awards" value={String(topAwards)} />
            {card ? <Fact label="Pulse rank" value={`#${card.rank}`} /> : null}
          </dl>
        </section>

        {editions.length > 0 || card ? (
          <section>
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
              <h2 style={{ ...sectionHeading, paddingTop: 4 }}>In the editions</h2>
              {editions.length > 3 ? (
                <button
                  type="button"
                  className={focusRing}
                  aria-expanded={editionsOpen}
                  onClick={() => setEditionsOpen((open) => !open)}
                  style={{
                    minHeight: 44,
                    padding: "0 4px",
                    border: 0,
                    background: "transparent",
                    color: "var(--hi-brand,#C8102E)",
                    fontSize: 14,
                    fontWeight: 700,
                  }}
                >
                  {editionsOpen ? "Show less" : `All ${editions.length}`}
                </button>
              ) : null}
            </div>
            {editions.length === 0 ? (
              <p style={{ margin: "8px 0 0", fontSize: 14, color: muted }}>No archive appearances yet.</p>
            ) : (
              <ul style={{ listStyle: "none", margin: "8px 0 0", padding: 0, display: "flex", flexDirection: "column", gap: 8 }}>
                {shownEditions.map((edition) => (
                  <li
                    key={edition.id}
                    style={{
                      padding: 12,
                      borderRadius: 12,
                      border: `1px solid ${line}`,
                      background: "var(--hi-surface,#FFFFFF)",
                    }}
                  >
                    <p style={{ margin: 0, fontSize: 12, fontWeight: 700, letterSpacing: "0.04em", color: muted }}>
                      {edition.displayDate}
                      {edition.top ? " · Top player" : ""}
                    </p>
                    <p style={{ margin: "6px 0 0", fontSize: 15, lineHeight: "21px", fontWeight: 650, color: ink, overflowWrap: "break-word" }}>
                      {edition.headline}
                    </p>
                    {edition.top && edition.topStatLine ? (
                      <p style={{ margin: "6px 0 0", fontSize: 13, lineHeight: "18px", fontVariantNumeric: "tabular-nums", color: ink }}>
                        {edition.topStatLine}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </section>
        ) : null}

        <PlayerToolLinks name={name} team={frame?.showTeamLinks ? teams[0] : undefined} live={Boolean(frame?.live)} />
        {shareNote ? (
          <p role="status" style={{ margin: 0, fontSize: 13, color: muted, overflowWrap: "anywhere" }}>
            {shareNote}
          </p>
        ) : null}
      </div>
    </div>
  );
}

const sectionHeading = {
  margin: 0,
  fontFamily: "var(--hi-font-display)",
  fontSize: 22,
  lineHeight: "26px",
  fontWeight: 700,
  color: ink,
} as const;

function ThinNext() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" }} data-testid="player-thin-next">
      <EnhancedButton href="/players">Player index</EnhancedButton>
      <EnhancedButton href="/pulse-methodology" variant="ghost">
        How Pulse cards qualify
      </EnhancedButton>
    </div>
  );
}

function Trend({ trend }: { trend: "up" | "down" | "flat" }) {
  if (trend === "flat") {
    return <span style={{ fontSize: 13, fontWeight: 700, color: muted }}>Steady</span>;
  }
  const up = trend === "up";
  return (
    <span style={{ fontSize: 13, fontWeight: 700, color: up ? "var(--hi-success,#1B7A45)" : "var(--hi-danger,#9B2C2C)" }}>
      {up ? "Up" : "Down"}
    </span>
  );
}

function StatGrid({ heading, stats }: { heading?: string; stats: CountingStat[] }) {
  return (
    <section aria-label={heading ?? "Counting line"}>
      {heading ? <h2 style={sectionHeading}>{heading}</h2> : null}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
          marginTop: 8,
          border: `1px solid ${border}`,
          borderRadius: 12,
          overflow: "hidden",
          background: "var(--hi-surface,#FFFFFF)",
        }}
      >
        {stats.map((stat, index) => (
          <div
            key={`${stat.label}-${index}`}
            style={{
              minWidth: 0,
              padding: "10px 4px",
              textAlign: "center",
              borderTop: index > 2 ? `1px solid ${line}` : undefined,
              borderLeft: index % 3 !== 0 ? `1px solid ${line}` : undefined,
            }}
          >
            <p
              style={{
                margin: 0,
                fontFamily: "var(--hi-font-mono)",
                fontSize: 22,
                lineHeight: "26px",
                fontWeight: 700,
                color: ink,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {stat.value}
            </p>
            <p
              style={{
                margin: "2px 0 0",
                fontSize: 11,
                lineHeight: "14px",
                fontWeight: 700,
                letterSpacing: "0.06em",
                color: muted,
              }}
            >
              {stat.label}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

function SlateList({ heading, games }: { heading: string; games: MobilePlayerSlateGame[] }) {
  return (
    <section>
      <h2 style={sectionHeading}>{heading}</h2>
      <ul style={{ listStyle: "none", margin: "8px 0 0", padding: 0, display: "flex", flexDirection: "column", gap: 8 }}>
        {games.map((game) => (
          <li key={game.id || game.href}>
            <a
              href={game.href}
              className={focusRing}
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                minHeight: 44,
                padding: "8px 12px",
                borderRadius: 12,
                border: `1px solid ${border}`,
                background: "var(--hi-surface,#FFFFFF)",
                color: ink,
                textDecoration: "none",
              }}
            >
              <span style={{ fontSize: 15, lineHeight: "20px", fontWeight: 700, overflowWrap: "break-word" }}>{game.title}</span>
              {game.detail ? (
                <span style={{ marginTop: 2, fontSize: 13, lineHeight: "18px", color: muted, overflowWrap: "break-word" }}>{game.detail}</span>
              ) : null}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

function GameStats({ line }: { line?: string }) {
  const split = splitStatLine(line ?? "");
  const cells = split.plusMinus ? [...split.stats.slice(0, 6), { value: split.plusMinus, label: "+/-" }] : split.stats.slice(0, 6);
  if (cells.length === 0) {
    return line ? (
      <p style={{ margin: "8px 0 0", fontSize: 14, lineHeight: "20px", color: ink }}>{line}</p>
    ) : null;
  }
  return (
    <div style={{ marginTop: 8 }}>
      <StatGrid stats={cells} />
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        gap: 12,
        padding: "8px 0",
        borderTop: `1px solid ${line}`,
      }}
    >
      <dt style={{ margin: 0, fontSize: 13, color: muted }}>{label}</dt>
      <dd style={{ margin: 0, fontSize: 14, fontWeight: 700, color: ink, textAlign: "right", overflowWrap: "break-word" }}>
        {value}
      </dd>
    </div>
  );
}
