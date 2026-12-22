import { useState } from "react";
import TeamLogo from "../TeamLogo";
import {
  phoneConferenceRows,
  type PhoneStandingsRow,
} from "../../lib/mobileDesk";
import type { ConferenceId, NbaStandings, StandingZone } from "../../lib/standings";
import { zoneLabel } from "../../lib/standings";
import {
  STANDINGS_RACE_LEGEND,
  raceCutlineLines,
  raceForTeam,
  raceSummaryLine,
  type StandingsRace,
  type TeamRace,
} from "../../lib/standingsRace";

const focusRing =
  "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--hi-focus,#1D4E89)]";

const ZONE_BAR: Record<StandingZone, string> = {
  playoff: "var(--hi-success,#1B7A45)",
  "play-in": "var(--hi-brand,#C8102E)",
  out: "var(--hi-control-border,#827C70)",
};

function formatUpdated(fetchedAt: number): string {
  return new Date(fetchedAt).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  });
}

function streakColor(streak: string): string {
  if (streak.startsWith("W")) return "var(--hi-success,#1B7A45)";
  if (streak.startsWith("L")) return "var(--hi-brand,#C8102E)";
  return "var(--hi-muted,#686359)";
}

function cutBandLabel(cut: "playoff" | "play-in"): string {
  return cut === "playoff" ? "Playoff cut · top 6" : "Play-in cut · top 10";
}

export default function MobileStandings({
  data,
  loading,
  error,
  onRetry,
  race = null,
}: {
  data: NbaStandings | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  race?: StandingsRace | null;
}) {
  const [conference, setConference] = useState<ConferenceId>("east");
  const [view, setView] = useState<"race" | "full">("race");
  const source = data ? (conference === "east" ? data.east : data.west) : [];
  const rows = data ? phoneConferenceRows(source) : [];
  const title = conference === "east" ? "Eastern Conference" : "Western Conference";

  return (
    <div data-testid="mobile-standings" style={{ background: "var(--hi-bg-page,#F6F4EF)", paddingBottom: 72 }}>
      <div style={{ padding: "20px 16px 12px" }}>
        <p
          style={{
            margin: "0 0 8px",
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: "var(--hi-brand,#C8102E)",
          }}
        >
          Conference standings
        </p>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12 }}>
          <h1
            style={{
              margin: 0,
              fontFamily: "var(--hi-font-display)",
              fontSize: 34,
              lineHeight: "40px",
              fontWeight: 700,
              letterSpacing: "-0.45px",
              color: "var(--hi-text,#14120B)",
            }}
          >
            Standings
          </h1>
          {data?.seasonLabel ? (
            <p style={{ margin: 0, paddingBottom: 4, fontSize: 13, fontWeight: 600, color: "var(--hi-muted,#686359)" }}>
              {data.seasonLabel}
            </p>
          ) : null}
        </div>
        <p style={{ margin: "8px 0 0", fontSize: 13, lineHeight: "18px", color: "var(--hi-muted,#686359)" }}>
          {data
            ? `Live from ESPN · updated ${formatUpdated(data.fetchedAt)}`
            : "Both conferences. Seeds 1–6 are playoff berths, 7–10 are the play-in."}
        </p>
        {race ? (
          <details className="hi-disclosure" data-testid="standings-methodology" style={{ marginTop: 8, marginBottom: 0 }}>
            <summary>How cutlines, magic, and SOS work</summary>
            <p style={{ margin: 0, fontSize: 12, lineHeight: "16px", color: "var(--hi-muted,#686359)" }}>
              {STANDINGS_RACE_LEGEND}
            </p>
          </details>
        ) : null}
        <div
          role="tablist"
          aria-label="Conference"
          style={{
            display: "flex",
            marginTop: 12,
            padding: 4,
            gap: 4,
            borderRadius: 999,
            border: "1px solid var(--hi-control-border,#827C70)",
            background: "var(--hi-surface-2,#EFECE4)",
          }}
        >
          {(
            [
              ["east", "East"],
              ["west", "West"],
            ] as const
          ).map(([id, label]) => {
            const selected = conference === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={selected}
                className={focusRing}
                style={{
                  flex: 1,
                  minHeight: 44,
                  border: selected ? "1px solid var(--hi-control-border,#827C70)" : 0,
                  borderRadius: 999,
                  fontSize: 15,
                  fontWeight: 650,
                  background: selected ? "var(--hi-surface,#fff)" : "transparent",
                  color: selected ? "var(--hi-text,#14120B)" : "var(--hi-muted,#686359)",
                }}
                onClick={() => setConference(id)}
              >
                {label}
              </button>
            );
          })}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12 }}>
          {(
            [
              ["race", "Race view"],
              ["full", "Full table"],
            ] as const
          ).map(([id, label]) => {
            const selected = view === id;
            return (
              <button
                key={id}
                type="button"
                className={focusRing}
                aria-pressed={selected}
                onClick={() => setView(id)}
                style={{
                  minHeight: 44,
                  padding: "0 16px",
                  borderRadius: 999,
                  border: selected ? 0 : "1px solid var(--hi-control-border,#827C70)",
                  background: selected ? "var(--hi-cta,#14120B)" : "var(--hi-surface,#FFFFFF)",
                  color: selected ? "var(--hi-cta-ink,#F6F4EF)" : "var(--hi-text,#14120B)",
                  fontSize: 14,
                  fontWeight: 650,
                }}
              >
                {label}
              </button>
            );
          })}
          <a
            href="/methodology"
            className={focusRing}
            style={{
              marginLeft: "auto",
              minHeight: 44,
              display: "inline-flex",
              alignItems: "center",
              fontSize: 13,
              fontWeight: 650,
              color: "var(--hi-brand,#C8102E)",
              textDecoration: "none",
            }}
          >
            How numbers work
          </a>
        </div>
      </div>

      {loading && !data ? (
        <p role="status" style={{ margin: 0, padding: "0 16px 12px", fontSize: 14, color: "var(--hi-muted,#686359)" }}>
          Loading the league table from ESPN.
        </p>
      ) : null}

      {error && !data ? (
        <div
          role="alert"
          style={{
            margin: "0 16px 16px",
            padding: 16,
            borderRadius: 16,
            border: "1px solid var(--hi-control-border,#827C70)",
            background: "var(--hi-surface,#FFFFFF)",
          }}
        >
          <p style={{ margin: 0, fontSize: 14, fontWeight: 650, color: "var(--hi-text,#14120B)" }}>
            Live standings are unavailable
          </p>
          <p style={{ margin: "6px 0 0", fontSize: 14, lineHeight: "20px", color: "var(--hi-muted,#686359)" }}>
            ESPN&apos;s standings feed did not return a complete 30-team table. This board stays empty instead of showing a guessed record.
          </p>
          <button
            type="button"
            onClick={onRetry}
            className={focusRing}
            style={{
              marginTop: 12,
              minHeight: 44,
              padding: "0 16px",
              border: 0,
              borderRadius: 999,
              background: "var(--hi-cta,#14120B)",
              color: "var(--hi-cta-ink,#F6F4EF)",
              fontSize: 14,
              fontWeight: 650,
            }}
          >
            Retry
          </button>
        </div>
      ) : null}

      {error && data ? (
        <div
          role="status"
          style={{
            margin: "0 16px 12px",
            padding: "12px 14px",
            borderRadius: 12,
            border: "1px solid #E7C98A",
            background: "#FFF8EB",
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <p style={{ margin: 0, flex: 1, fontSize: 14, lineHeight: "20px", color: "var(--hi-text,#14120B)" }}>
            <span style={{ fontWeight: 700 }}>Couldn&apos;t refresh. </span>
            The table is the last complete ESPN table from this visit.
          </p>
          <button
            type="button"
            onClick={onRetry}
            className={focusRing}
            style={{
              minHeight: 44,
              padding: "0 8px",
              border: 0,
              background: "transparent",
              color: "var(--hi-brand,#C8102E)",
              fontSize: 14,
              fontWeight: 700,
            }}
          >
            Retry
          </button>
        </div>
      ) : null}

      {data ? <ConferenceList title={title} rows={rows} race={race} view={view} /> : null}
    </div>
  );
}

function ConferenceList({
  title,
  rows,
  race,
  view,
}: {
  title: string;
  rows: PhoneStandingsRow[];
  race: StandingsRace | null;
  view: "race" | "full";
}) {
  return (
    <div style={{ overflowX: "hidden", padding: "0 16px" }} data-testid="mobile-standings-table">
      <div
        style={{
          border: "1px solid var(--hi-control-border,#827C70)",
          borderRadius: 14,
          overflow: "hidden",
          background: "var(--hi-surface,#FFFFFF)",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "18px minmax(0,1fr) 52px 36px",
            gap: 8,
            alignItems: "center",
            minHeight: 36,
            padding: "0 14px",
            background: "var(--hi-surface-2,#EFECE4)",
            color: "var(--hi-muted,#686359)",
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}
        >
          <span>#</span>
          <span>{title}</span>
          <span style={{ textAlign: "right" }}>W-L</span>
          <span style={{ textAlign: "right" }}>GB</span>
        </div>
        {rows.map((row) => (
          <RaceCard
            key={row.abbr}
            row={row}
            race={race ? raceForTeam(race, row.abbr) : null}
            view={view}
          />
        ))}
      </div>
    </div>
  );
}

function RaceCard({
  row,
  race,
  view,
}: {
  row: PhoneStandingsRow;
  race: TeamRace | null;
  view: "race" | "full";
}) {
  const lines = race ? raceCutlineLines(race) : null;
  return (
    <>
      <article
        data-testid="mobile-standings-row"
        data-team={row.abbr}
        data-zone={row.zone}
        style={{
          display: "grid",
          gridTemplateColumns: "4px 18px 30px minmax(0,1fr) 52px 36px",
          gap: 8,
          alignItems: "center",
          minHeight: 60,
          padding: "8px 14px 8px 0",
          borderTop: "1px solid var(--hi-hairline,#E4E0D6)",
          background: "var(--hi-surface,#FFFFFF)",
        }}
      >
        <span aria-hidden style={{ alignSelf: "stretch", width: 4, background: ZONE_BAR[row.zone] }} />
        <span
          style={{
            fontVariantNumeric: "tabular-nums",
            fontSize: 14,
            fontWeight: 700,
            textAlign: "center",
            color: "var(--hi-muted,#686359)",
          }}
        >
          {row.seed}
        </span>
        <TeamLogo team={row.abbr} size={30} />
        <a
          href={row.href}
          aria-label={
            view === "race" && lines
              ? `${row.abbr} ${row.name}, ${zoneLabel(row.zone)}, ${lines[0]}, ${lines[1]}`
              : `${row.abbr} ${row.name}, ${zoneLabel(row.zone)}`
          }
          className={focusRing}
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            minHeight: 44,
            minWidth: 0,
            color: "var(--hi-text,#14120B)",
            textDecoration: "none",
          }}
        >
          <span style={{ fontSize: 15, lineHeight: "18px", fontWeight: 700 }}>{row.name}</span>
          <span
            style={{
              fontSize: 10,
              lineHeight: "14px",
              fontWeight: 700,
              letterSpacing: "0.04em",
              textTransform: "uppercase",
              color: ZONE_BAR[row.zone],
            }}
          >
            {zoneLabel(row.zone)}
          </span>
          {view === "race" && lines ? (
            <span data-testid="mobile-standings-race" data-team={row.abbr} style={{ display: "flex", flexDirection: "column", gap: 1 }}>
              <span style={{ fontSize: 12, lineHeight: "16px", color: "var(--hi-muted,#686359)" }}>{lines[0]}</span>
              <span style={{ fontSize: 12, lineHeight: "16px", color: "var(--hi-muted,#686359)" }}>{lines[1]}</span>
            </span>
          ) : null}
        </a>
        <span
          style={{
            textAlign: "right",
            fontSize: 15,
            fontWeight: 700,
            fontVariantNumeric: "tabular-nums",
            color: "var(--hi-text,#14120B)",
          }}
        >
          {row.record}
        </span>
        <span
          style={{
            textAlign: "right",
            fontSize: 14,
            fontWeight: 500,
            fontVariantNumeric: "tabular-nums",
            color: "var(--hi-muted,#686359)",
          }}
        >
          {row.gb}
        </span>
      </article>
      {view === "race" && race ? (
        <p
          data-testid="mobile-standings-summary"
          data-team={row.abbr}
          style={{
            margin: 0,
            padding: "0 14px 10px 60px",
            fontSize: 12,
            lineHeight: "16px",
            color: "var(--hi-muted,#686359)",
            background: "var(--hi-surface,#FFFFFF)",
          }}
        >
          {raceSummaryLine(race)}
        </p>
      ) : null}
      {view === "full" ? (
        <p
          style={{
            margin: 0,
            padding: "0 14px 10px 60px",
            fontSize: 12,
            lineHeight: "16px",
            color: "var(--hi-muted,#686359)",
            background: "var(--hi-surface,#FFFFFF)",
          }}
        >
          L10 {row.last10} · <span style={{ color: streakColor(row.streak), fontWeight: 700 }}>{row.streak}</span>
        </p>
      ) : null}
      {row.cutAfter ? (
        <div
          data-testid="mobile-standings-cut"
          data-cut={row.cutAfter}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            minHeight: 32,
            padding: "8px 14px",
            background: row.cutAfter === "playoff" ? "#E6F0E9" : "#FBE9EC",
            color: row.cutAfter === "playoff" ? "var(--hi-success,#1B7A45)" : "var(--hi-brand,#C8102E)",
            fontSize: 11,
            lineHeight: "16px",
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}
        >
          <span aria-hidden style={{ width: 4, height: 16, borderRadius: 2, background: "currentColor" }} />
          {cutBandLabel(row.cutAfter)}
        </div>
      ) : null}
    </>
  );
}
