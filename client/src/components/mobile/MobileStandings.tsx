import { useState } from "react";
import {
  phoneConferenceRows,
  phoneCutLabel,
  type PhoneStandingsRow,
} from "../../lib/mobileDesk";
import type { ConferenceId, NbaStandings, StandingZone } from "../../lib/standings";
import {
  STANDINGS_RACE_LEGEND,
  cutlineSummary,
  formatElim,
  formatMagic,
  formatRemaining,
  formatSos,
  raceForTeam,
  type StandingsRace,
  type TeamRace,
} from "../../lib/standingsRace";

const focusRing =
  "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--hi-focus,#1D4E89)]";

const ZONE_BAR: Record<StandingZone, string> = {
  playoff: "var(--hi-success,#1B7A45)",
  "play-in": "var(--hi-warn,#7C2D12)",
  out: "var(--hi-control-border,#827C70)",
};

const ZONE_WASH: Record<StandingZone, string> = {
  playoff: "var(--hi-surface,#FFFFFF)",
  "play-in": "var(--hi-brand-soft,#F8E6E8)",
  out: "var(--hi-surface-2,#EFECE4)",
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
  if (streak.startsWith("L")) return "var(--hi-danger,#9B2C2C)";
  return "var(--hi-muted,#686359)";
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
  const source = data ? (conference === "east" ? data.east : data.west) : [];
  const rows = data ? phoneConferenceRows(source) : [];
  const title = conference === "east" ? "Eastern Conference" : "Western Conference";

  return (
    <div data-testid="mobile-standings" style={{ background: "var(--hi-bg-page,#F6F4EF)", paddingBottom: 32 }}>
      <div style={{ padding: "20px 16px 12px" }}>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12 }}>
          <h1
            style={{
              margin: 0,
              fontFamily: "var(--hi-font-display)",
              fontSize: 30,
              lineHeight: "35px",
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
          <p style={{ margin: "8px 0 0", fontSize: 12, lineHeight: "16px", color: "var(--hi-muted,#686359)" }}>
            {STANDINGS_RACE_LEGEND}
          </p>
        ) : null}
        <div
          role="tablist"
          aria-label="Conference"
          style={{
            display: "flex",
            marginTop: 12,
            padding: 3,
            borderRadius: 12,
            background: "var(--hi-surface-2,#EFEBE2)",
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
                  border: 0,
                  borderRadius: 9,
                  fontSize: 14,
                  fontWeight: 650,
                  background: selected ? "var(--hi-surface,#fff)" : "transparent",
                  color: selected ? "var(--hi-text,#14120B)" : "var(--hi-ink-secondary,#4A4740)",
                  boxShadow: selected ? "0 1px 1px rgba(20,20,20,0.12)" : undefined,
                }}
                onClick={() => setConference(id)}
              >
                {label}
              </button>
            );
          })}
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

      {data ? (
        <ConferenceTable title={title} rows={rows} race={race} />
      ) : null}
    </div>
  );
}

function ConferenceTable({
  title,
  rows,
  race,
}: {
  title: string;
  rows: PhoneStandingsRow[];
  race: StandingsRace | null;
}) {
  return (
    <div style={{ overflowX: "hidden" }} data-testid="mobile-standings-table">
      <h2
        style={{
          margin: 0,
          padding: "4px 16px 8px",
          fontFamily: "var(--hi-font-display)",
          fontSize: 22,
          lineHeight: "26px",
          fontWeight: 700,
          color: "var(--hi-text,#14120B)",
        }}
      >
        {title}
      </h2>
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          tableLayout: "fixed",
          background: "var(--hi-surface,#FFFFFF)",
        }}
      >
        <caption className="sr-only">
          {title}. Rank, team, wins and losses, games behind, last 10, and streak. The playoff cut follows seed 6 and the play-in cut follows seed 10.
          {race ? ` ${STANDINGS_RACE_LEGEND}` : ""}
        </caption>
        <colgroup>
          <col style={{ width: 32 }} />
          <col />
          <col style={{ width: 52 }} />
          <col style={{ width: 36 }} />
          <col style={{ width: 44 }} />
          <col style={{ width: 44 }} />
        </colgroup>
        <thead>
          <tr style={{ borderBottom: "2px solid var(--hi-text,#14120B)" }}>
            {["#", "Team", "W-L", "GB", "L10", "Strk"].map((label) => (
              <th
                key={label}
                scope="col"
                style={{
                  padding: "8px 4px",
                  textAlign: label === "#" || label === "Team" ? "left" : "right",
                  paddingLeft: label === "#" ? 10 : 4,
                  fontSize: 11,
                  lineHeight: "14px",
                  fontWeight: 700,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  color: "var(--hi-muted,#686359)",
                }}
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <TableRow key={row.abbr} row={row} race={race ? raceForTeam(race, row.abbr) : null} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TableRow({ row, race }: { row: PhoneStandingsRow; race: TeamRace | null }) {
  const wash = ZONE_WASH[row.zone];
  return (
    <>
      <tr
        data-testid="mobile-standings-row"
        data-team={row.abbr}
        data-zone={row.zone}
        style={{ background: wash, boxShadow: `inset 3px 0 0 ${ZONE_BAR[row.zone]}` }}
      >
        <td
          style={{
            padding: "0 0 0 10px",
            fontVariantNumeric: "tabular-nums",
            fontSize: 13,
            fontWeight: 700,
            color: "var(--hi-text,#14120B)",
          }}
        >
          {row.seed}
        </td>
        <th scope="row" style={{ textAlign: "left", fontWeight: 400, minWidth: 0 }}>
          <a
            href={row.href}
            className={focusRing}
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              minHeight: 48,
              padding: "4px 0",
              color: "var(--hi-text,#14120B)",
              textDecoration: "none",
              minWidth: 0,
            }}
          >
            <span style={{ fontSize: 14, lineHeight: "18px", fontWeight: 700 }}>{row.abbr}</span>
            <span
              style={{
                fontSize: 12,
                lineHeight: "16px",
                color: "var(--hi-muted,#686359)",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {row.name}
            </span>
          </a>
        </th>
        <Num>{row.record}</Num>
        <Num>{row.gb}</Num>
        <Num muted>{row.last10}</Num>
        <td
          style={{
            padding: "0 8px 0 4px",
            textAlign: "right",
            fontSize: 13,
            fontWeight: 700,
            fontVariantNumeric: "tabular-nums",
            whiteSpace: "nowrap",
            color: streakColor(row.streak),
          }}
        >
          {row.streak}
        </td>
      </tr>
      {race ? (
        <tr data-testid="mobile-standings-race" data-team={row.abbr} style={{ background: wash }}>
          <td
            colSpan={6}
            style={{
              padding: "0 12px 8px 12px",
              fontSize: 11,
              lineHeight: "15px",
              color: "var(--hi-muted,#686359)",
            }}
          >
            <span style={{ display: "block" }}>{cutlineSummary(race)}</span>
            <span style={{ display: "block" }}>
              M7 {formatMagic(race.magicPlayoff)} · M11 {formatMagic(race.magicPlayIn)} · E6 {formatElim(race.elimPlayoff)} · E10{" "}
              {formatElim(race.elimPlayIn)}
            </span>
            <span style={{ display: "block" }}>
              REM {formatRemaining(race.remaining)} · SOS {formatSos(race.sos)}
              {race.sosCue === "hardest" ? " · Hardest" : race.sosCue === "easiest" ? " · Easiest" : ""}
            </span>
          </td>
        </tr>
      ) : null}
      {row.cutAfter ? (
        <tr data-testid="mobile-standings-cut" data-cut={row.cutAfter}>
          <th
            colSpan={6}
            scope="colgroup"
            style={{
              padding: "8px 12px",
              textAlign: "left",
              fontSize: 12,
              lineHeight: "16px",
              fontWeight: 700,
              letterSpacing: "0.04em",
              textTransform: "uppercase",
              color: "var(--hi-text,#14120B)",
              background: "var(--hi-surface-2,#EFECE4)",
              borderTop: "2px solid var(--hi-control-border,#827C70)",
            }}
          >
            {phoneCutLabel(row.cutAfter)}
          </th>
        </tr>
      ) : null}
    </>
  );
}

function Num({ children, muted = false }: { children: string; muted?: boolean }) {
  return (
    <td
      style={{
        padding: "0 4px",
        textAlign: "right",
        fontSize: 13,
        fontWeight: muted ? 500 : 650,
        fontVariantNumeric: "tabular-nums",
        whiteSpace: "nowrap",
        color: muted ? "var(--hi-muted,#686359)" : "var(--hi-text,#14120B)",
      }}
    >
      {children}
    </td>
  );
}
