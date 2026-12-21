import type { CSSProperties } from "react";
import {
  formatHomeAway,
  formatRestOutlook,
  formatTipDate,
  type TeamRecentResult,
  type TeamUpcomingGame,
} from "../lib/teamSchedule";
import type { FeedStatus } from "../lib/useTeamHubFeeds";
import { getGameCenterById } from "../lib/gameCenter";

const ink = "var(--hi-text,#14120B)";
const muted = "var(--hi-muted,#686359)";
const line = "var(--hi-control-border,#827C70)";
const hairline = "var(--hi-hairline,#E4E0D6)";
const surface = "var(--hi-surface,#FFFFFF)";
const paper = "var(--hi-bg-page,#F6F4EF)";
const brand = "var(--hi-brand,#C8102E)";
const display = '"Source Serif 4", "Iowan Old Style", Palatino, serif';
const focusRing =
  "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--hi-focus,#1D4E89)]";

const rowStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr) auto auto",
  gap: 12,
  alignItems: "center",
  minHeight: 44,
  padding: "10px 0",
  borderBottom: `1px solid ${hairline}`,
  color: ink,
  textDecoration: "none",
};

export interface TeamHubRecordStrip {
  record: string;
  streak: string;
  last10: string;
  homeRecord: string;
  awayRecord: string;
}

export function TeamHubBoard({
  abbr,
  upcoming,
  recent,
  scheduleStatus,
  resultsStatus,
  compact = false,
  record = null,
  sourceLabel = "",
}: {
  abbr: string;
  upcoming: readonly TeamUpcomingGame[];
  recent: readonly TeamRecentResult[];
  scheduleStatus: FeedStatus;
  resultsStatus: FeedStatus;
  compact?: boolean;
  record?: TeamHubRecordStrip | null;
  sourceLabel?: string;
}) {
  return (
    <div
      data-testid="team-hub-board"
      style={{
        display: "grid",
        gap: compact ? 18 : 22,
        minWidth: 0,
        padding: compact ? 0 : "4px 4px 0",
      }}
    >
      {record ? (
        <section aria-labelledby={`${abbr}-record-heading`} data-testid="team-hub-record">
          <h2
            id={`${abbr}-record-heading`}
            style={{
              margin: 0,
              paddingBottom: 10,
              borderBottom: `1px solid ${ink}`,
              fontFamily: display,
              fontSize: compact ? 22 : 24,
              lineHeight: "28px",
              fontWeight: 650,
              color: ink,
            }}
          >
            Season record
          </h2>
          {sourceLabel ? (
            <p
              data-testid="team-hub-record-source"
              style={{ margin: "10px 0 0", fontSize: 13, lineHeight: "18px", color: muted }}
            >
              {sourceLabel}
            </p>
          ) : null}
          <dl
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
              margin: "12px 0 0",
              borderTop: `1px solid ${hairline}`,
              borderBottom: `1px solid ${hairline}`,
            }}
          >
            {(
              [
                ["Record", record.record],
                ["Streak", record.streak || "—"],
                ["Last 10", record.last10 || "—"],
                ["Home", record.homeRecord || "—"],
                ["Away", record.awayRecord || "—"],
              ] as const
            ).map(([label, value]) => (
              <div key={label} style={{ padding: "10px 2px", textAlign: "center", minWidth: 0 }}>
                <dd
                  className="mono-data"
                  style={{
                    margin: 0,
                    fontSize: compact ? 18 : 20,
                    lineHeight: "24px",
                    fontWeight: 700,
                    color: ink,
                  }}
                >
                  {value}
                </dd>
                <dt
                  style={{
                    margin: "2px 0 0",
                    fontSize: 11,
                    lineHeight: "14px",
                    fontWeight: 700,
                    letterSpacing: "0.04em",
                    textTransform: "uppercase",
                    color: muted,
                  }}
                >
                  {label}
                </dt>
              </div>
            ))}
          </dl>
        </section>
      ) : null}
      <section aria-labelledby={`${abbr}-upcoming-heading`}>
        <h2
          id={`${abbr}-upcoming-heading`}
          style={{
            margin: 0,
            paddingBottom: 10,
            borderBottom: `1px solid ${ink}`,
            fontFamily: display,
            fontSize: compact ? 22 : 24,
            lineHeight: "28px",
            fontWeight: 650,
            color: ink,
          }}
        >
          Upcoming schedule
        </h2>
        {scheduleStatus === "loading" ? (
          <p style={{ margin: "12px 0 0", fontSize: 15, lineHeight: "22px", color: muted }}>Loading the remaining slate.</p>
        ) : null}
        {scheduleStatus === "error" ? (
          <p style={{ margin: "12px 0 0", fontSize: 15, lineHeight: "22px", color: muted }}>
            The remaining schedule is unavailable right now.
          </p>
        ) : null}
        {scheduleStatus === "ready" && upcoming.length === 0 ? (
          <p style={{ margin: "12px 0 0", fontSize: 15, lineHeight: "22px", color: muted }}>
            No remaining games are on the ESPN slate for {abbr}.
          </p>
        ) : null}
        {scheduleStatus === "ready" && upcoming.length > 0 ? (
          <ol style={{ listStyle: "none", margin: "4px 0 0", padding: 0 }}>
            {upcoming.map((game) => {
              const href = getGameCenterById(game.id) ? `/game/${game.id}` : null;
              const body = (
                <>
                  <span style={{ minWidth: 0 }}>
                    <span style={{ display: "block", fontWeight: 650, fontSize: 15, lineHeight: "20px" }}>
                      {formatHomeAway(game.home, game.opponent)}
                    </span>
                    <span style={{ display: "block", marginTop: 2, fontSize: 13, lineHeight: "18px", color: muted }}>
                      {formatTipDate(game.date)}
                    </span>
                  </span>
                  <span style={{ fontSize: 13, lineHeight: "18px", color: game.backToBack ? brand : muted, textAlign: "right", whiteSpace: "nowrap" }}>
                    {formatRestOutlook(game.restDays)}
                  </span>
                  <span aria-hidden style={{ color: muted }}>
                    {href ? "›" : ""}
                  </span>
                </>
              );
              return (
                <li key={game.id}>
                  {href ? (
                    <a href={href} className={focusRing} style={rowStyle} data-testid="team-upcoming-game">
                      {body}
                    </a>
                  ) : (
                    <div style={rowStyle} data-testid="team-upcoming-game">
                      {body}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        ) : null}
      </section>

      <section aria-labelledby={`${abbr}-results-heading`}>
        <h2
          id={`${abbr}-results-heading`}
          style={{
            margin: 0,
            paddingBottom: 10,
            borderBottom: `1px solid ${ink}`,
            fontFamily: display,
            fontSize: compact ? 22 : 24,
            lineHeight: "28px",
            fontWeight: 650,
            color: ink,
          }}
        >
          Recent results
        </h2>
        {resultsStatus === "loading" ? (
          <p style={{ margin: "12px 0 0", fontSize: 15, lineHeight: "22px", color: muted }}>Loading decided games.</p>
        ) : null}
        {resultsStatus === "error" ? (
          <p style={{ margin: "12px 0 0", fontSize: 15, lineHeight: "22px", color: muted }}>
            Recent results are unavailable right now.
          </p>
        ) : null}
        {resultsStatus === "ready" && recent.length === 0 ? (
          <p style={{ margin: "12px 0 0", fontSize: 15, lineHeight: "22px", color: muted }}>
            No decided games are on file for {abbr}.
          </p>
        ) : null}
        {resultsStatus === "ready" && recent.length > 0 ? (
          <ol style={{ listStyle: "none", margin: "4px 0 0", padding: 0 }}>
            {recent.map((game) => (
              <li
                key={`${game.date}-${game.opponent}`}
                data-testid="team-recent-result"
                style={rowStyle}
              >
                <span style={{ minWidth: 0 }}>
                  <span style={{ display: "block", fontWeight: 650, fontSize: 15, lineHeight: "20px" }}>
                    {formatHomeAway(game.home, game.opponent)}
                  </span>
                  <span style={{ display: "block", marginTop: 2, fontSize: 13, lineHeight: "18px", color: muted }}>
                    {formatTipDate(game.date)}
                  </span>
                </span>
                <span className="mono-data" style={{ fontSize: 14, color: ink }}>
                  {game.teamScore}-{game.oppScore}
                </span>
                <span
                  style={{
                    minWidth: 28,
                    textAlign: "right",
                    fontWeight: 800,
                    color: game.win ? "var(--hi-success,#1B7A45)" : "var(--hi-danger,#9B2C2C)",
                  }}
                >
                  {game.win ? "W" : "L"}
                </span>
              </li>
            ))}
          </ol>
        ) : null}
      </section>
    </div>
  );
}

export function TeamRssLink({ abbr, fullName }: { abbr: string; fullName: string }) {
  return (
    <a
      href={`/team/${abbr.toLowerCase()}/feed.xml`}
      data-testid="team-rss-link"
      className={focusRing}
      style={{
        display: "inline-flex",
        alignItems: "center",
        minHeight: 44,
        color: muted,
        fontSize: 13,
        fontWeight: 650,
        textDecoration: "none",
      }}
    >
      RSS for {fullName}
    </a>
  );
}

const calendarActionStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: 44,
  minWidth: 44,
  padding: "0 14px",
  border: `1px solid ${line}`,
  borderRadius: 999,
  background: surface,
  color: ink,
  fontSize: 13,
  fontWeight: 650,
  textDecoration: "none",
};

export function teamCalendarHttpsUrl(abbr: string): string {
  return `https://hoopsintel.net/team/${abbr.toLowerCase()}/schedule.ics`;
}

export function teamCalendarWebcalUrl(abbr: string): string {
  return `webcal://hoopsintel.net/team/${abbr.toLowerCase()}/schedule.ics`;
}

export function TeamCalendarLinks({ abbr }: { abbr: string }) {
  const slug = abbr.toLowerCase();
  return (
    <div
      data-testid="team-calendar-links"
      style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}
    >
      <a
        href={teamCalendarWebcalUrl(abbr)}
        data-testid="team-calendar-subscribe"
        className={focusRing}
        style={calendarActionStyle}
      >
        Subscribe (.ics)
      </a>
      <a
        href={teamCalendarHttpsUrl(abbr)}
        download={`${slug}-schedule.ics`}
        data-testid="team-calendar-download"
        className={focusRing}
        style={calendarActionStyle}
      >
        Download .ics
      </a>
    </div>
  );
}

export function TeamFollowLinks({ abbr, fullName }: { abbr: string; fullName: string }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
      <TeamRssLink abbr={abbr} fullName={fullName} />
      <TeamCalendarLinks abbr={abbr} />
    </div>
  );
}

export const teamHubSurface: CSSProperties = {
  background: surface,
  border: `1px solid ${line}`,
  borderRadius: 16,
  padding: 16,
  backgroundColor: paper,
};
