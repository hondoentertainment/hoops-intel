import { useState } from "react";
import TeamLogo from "./TeamLogo";
import {
  cutoffAfter,
  defaultSortDirection,
  sortStandings,
  zoneLabel,
  type NbaStandings,
  type SortDirection,
  type StandingRow,
  type StandingSortKey,
  type StandingZone,
} from "../lib/standings";
import {
  STANDINGS_RACE_LEGEND,
  formatElim,
  formatMagic,
  formatRaceGames,
  formatRemaining,
  formatSos,
  raceForTeam,
  type StandingsRace,
  type TeamRace,
} from "../lib/standingsRace";

const COLUMNS: { key: StandingSortKey | "last10" | "home" | "away"; label: string; sortable: boolean; title: string }[] = [
  { key: "rank", label: "#", sortable: true, title: "Playoff seed" },
  { key: "wins", label: "W", sortable: true, title: "Wins" },
  { key: "losses", label: "L", sortable: true, title: "Losses" },
  { key: "pct", label: "PCT", sortable: true, title: "Win percentage" },
  { key: "gb", label: "GB", sortable: true, title: "Games behind the conference leader" },
  { key: "streak", label: "STRK", sortable: true, title: "Current streak" },
  { key: "last10", label: "L10", sortable: false, title: "Record over the last 10 games" },
  { key: "home", label: "HOME", sortable: false, title: "Home record" },
  { key: "away", label: "AWAY", sortable: false, title: "Road record" },
];

const RACE_COLUMNS: { label: string; title: string }[] = [
  { label: "GB6", title: "Games behind the 6th seed" },
  { label: "+7", title: "Games ahead of the 7th seed" },
  { label: "GB10", title: "Games behind the 10th seed" },
  { label: "+11", title: "Games ahead of the 11th seed" },
  { label: "M7", title: "Pre-tiebreaker magic number to finish ahead of 7th" },
  { label: "M11", title: "Pre-tiebreaker magic number to finish ahead of 11th" },
  { label: "E6", title: "Pre-tiebreaker elimination number against 6th" },
  { label: "E10", title: "Pre-tiebreaker elimination number against 10th" },
  { label: "REM", title: "Remaining regular-season games" },
  { label: "SOS", title: "Strength of remaining schedule: average current win% of remaining opponents" },
];

const ZONE_RULE: Record<StandingZone, string> = {
  playoff: "var(--hi-success, #1B7A45)",
  "play-in": "var(--hi-warn, #7C2D12)",
  out: "var(--hi-control-border, #827C70)",
};

const ZONE_WASH: Record<StandingZone, string> = {
  playoff: "var(--hi-surface, #FFFFFF)",
  "play-in": "var(--hi-brand-soft, #F8E6E8)",
  out: "var(--hi-surface-2, #EFECE4)",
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

function StandingsNotice({
  title,
  body,
  onRetry,
}: {
  title: string;
  body: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="rounded-2xl border p-4"
      style={{ background: "var(--hi-surface, #FFFFFF)", borderColor: "var(--hi-control-border, #827C70)" }}
    >
      <p className="text-sm font-semibold" style={{ color: "var(--hi-text, #14120B)" }}>
        {title}
      </p>
      <p className="text-sm mt-1 max-w-2xl" style={{ color: "var(--hi-muted, #686359)" }}>
        {body}
      </p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 inline-flex items-center min-h-11 px-4 rounded-full text-sm font-semibold"
          style={{ background: "var(--hi-cta, #14120B)", color: "var(--hi-cta-ink, #F6F4EF)" }}
        >
          Retry
        </button>
      ) : null}
    </div>
  );
}

function SortButton({
  label,
  title,
  active,
  direction,
  onClick,
}: {
  label: string;
  title: string;
  active: boolean;
  direction: SortDirection;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className="section-label min-h-11 min-w-11 px-1 inline-flex items-center justify-center rounded-lg focus-visible:outline focus-visible:ring-2"
      style={{ outlineColor: "var(--hi-focus, #1D4E89)" }}
      aria-pressed={active}
    >
      {label}
      {active ? (direction === "asc" ? " ↑" : " ↓") : ""}
    </button>
  );
}

function RaceCell({ value, cue }: { value: string; cue?: TeamRace["sosCue"] }) {
  return (
    <td className="text-center px-2 whitespace-nowrap">
      <span className="inline-flex flex-col items-center justify-center min-h-11 mono-data" style={{ color: "var(--hi-text, #14120B)" }}>
        <span>
          {value}
          {cue ? ` ${cue === "hardest" ? "Hard" : "Easy"}` : ""}
        </span>
      </span>
    </td>
  );
}

function ConferenceTable({
  title,
  rows,
  sortKey,
  direction,
  onSort,
  tableId,
  race,
}: {
  title: string;
  rows: StandingRow[];
  sortKey: StandingSortKey;
  direction: SortDirection;
  onSort: (key: StandingSortKey) => void;
  tableId: string;
  race: StandingsRace | null;
}) {
  const ordered = sortStandings(rows, sortKey, direction);
  const colSpan = race ? 20 : 10;
  return (
    <div id={tableId} className="min-w-0">
      <h3 className="editorial-heading text-xl mb-3" style={{ color: "var(--hi-text, #14120B)" }}>
        {title}
      </h3>
      <div
        className="overflow-x-auto rounded-2xl border"
        style={{ borderColor: "var(--hi-control-border, #827C70)", background: "var(--hi-surface, #FFFFFF)" }}
      >
        <table className={`w-full text-sm border-collapse ${race ? "min-w-[1180px]" : ""}`}>
          <caption className="sr-only">
            {title}. Seeds 1 through 6 are playoff berths, 7 through 10 are the play-in, and 11 through 15 are out.
            {race ? ` ${STANDINGS_RACE_LEGEND}` : ""}
          </caption>
          <thead>
            <tr style={{ background: "var(--hi-surface-2, #EFECE4)" }}>
              <th scope="col" aria-sort={sortKey === "rank" ? (direction === "asc" ? "ascending" : "descending") : "none"} className="sticky left-0 z-30 w-14 min-w-14 text-left" style={{ background: "var(--hi-surface-2, #EFECE4)" }}>
                <SortButton label="#" title="Playoff seed" active={sortKey === "rank"} direction={direction} onClick={() => onSort("rank")} />
              </th>
              <th
                scope="col"
                className={`sticky left-14 z-20 text-left px-2 py-2 section-label ${race ? "w-40 min-w-40 max-w-40" : ""}`}
                style={{ background: "var(--hi-surface-2, #EFECE4)" }}
              >
                Team
              </th>
              {COLUMNS.slice(1).map((column) => (
                <th
                  key={column.label}
                  scope="col"
                  aria-sort={
                    column.sortable && sortKey === column.key
                      ? direction === "asc"
                        ? "ascending"
                        : "descending"
                      : undefined
                  }
                  className="text-center"
                >
                  {column.sortable && column.key !== "last10" && column.key !== "home" && column.key !== "away" ? (
                    <SortButton
                      label={column.label}
                      title={column.title}
                      active={sortKey === column.key}
                      direction={direction}
                      onClick={() => onSort(column.key as StandingSortKey)}
                    />
                  ) : (
                    <span className="section-label inline-flex items-center justify-center min-h-11 px-2 whitespace-nowrap" title={column.title}>
                      {column.label}
                    </span>
                  )}
                </th>
              ))}
              {race
                ? RACE_COLUMNS.map((column) => (
                    <th key={column.label} scope="col" className="text-center">
                      <span className="section-label inline-flex items-center justify-center min-h-11 px-2 whitespace-nowrap" title={column.title}>
                        {column.label}
                      </span>
                    </th>
                  ))
                : null}
            </tr>
          </thead>
          <tbody>
            {ordered.map((row) => {
              const cut = cutoffAfter(row, sortKey, direction);
              return (
                <ConferenceRows
                  key={row.team}
                  row={row}
                  cut={cut}
                  race={race ? raceForTeam(race, row.team) : null}
                  colSpan={colSpan}
                />
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ConferenceRows({
  row,
  cut,
  race,
  colSpan,
}: {
  row: StandingRow;
  cut: "play-in" | "out" | null;
  race: TeamRace | null;
  colSpan: number;
}) {
  const wash = ZONE_WASH[row.zone];
  return (
    <>
      <tr data-testid="standings-row" data-team={row.team} data-zone={row.zone} className="border-t" style={{ borderColor: "var(--hi-hairline, #E4E0D6)", background: wash }}>
        <td className="sticky left-0 z-20 w-14 min-w-14 p-0 mono-data text-center" style={{ background: wash, color: "var(--hi-text, #14120B)", boxShadow: `inset 3px 0 0 ${ZONE_RULE[row.zone]}` }}>
          <span className="inline-flex items-center justify-center min-h-11 w-14">{row.seed}</span>
        </td>
        <th
          scope="row"
          className={`sticky left-14 z-10 text-left font-normal ${race ? "w-40 min-w-40 max-w-40" : ""}`}
          style={{ background: wash }}
        >
          <a
            href={`/team/${row.team.toLowerCase()}`}
            className="flex items-center gap-2 min-h-11 px-2 underline-offset-2 hover:underline focus-visible:outline focus-visible:ring-2 rounded-lg min-w-0"
            style={{ color: "var(--hi-text, #14120B)", outlineColor: "var(--hi-focus, #1D4E89)" }}
          >
            <TeamLogo team={row.team} size={24} />
            <span className="whitespace-nowrap min-w-0 truncate">
              <span className="font-semibold hidden sm:inline">{race ? row.team : row.shortName}</span>
              <span
                className="mono-data text-xs sm:font-normal font-semibold"
                style={{ marginLeft: race ? 0 : 8, color: "var(--hi-muted, #686359)" }}
              >
                <span className="sm:hidden" style={{ color: "var(--hi-text, #14120B)" }}>
                  {row.team}
                </span>
                <span className={race ? "hidden" : "hidden sm:inline"}>{row.team}</span>
              </span>
            </span>
          </a>
        </th>
        <td className="text-center mono-data px-2 whitespace-nowrap" style={{ color: "var(--hi-text, #14120B)" }}>{row.wins}</td>
        <td className="text-center mono-data px-2 whitespace-nowrap" style={{ color: "var(--hi-text, #14120B)" }}>{row.losses}</td>
        <td className="text-center mono-data px-2 whitespace-nowrap" style={{ color: "var(--hi-text, #14120B)" }}>{row.pct}</td>
        <td className="text-center mono-data px-2 whitespace-nowrap" style={{ color: "var(--hi-text, #14120B)" }}>{row.gb}</td>
        <td className="text-center px-2 whitespace-nowrap">
          {row.streak === "—" ? (
            <span className="mono-data" style={{ color: "var(--hi-muted, #686359)" }}>—</span>
          ) : (
            <span
              className="inline-flex items-center justify-center min-h-7 px-1.5 rounded mono-data text-xs font-semibold"
              style={
                row.streak.startsWith("W")
                  ? { background: "#E5F4EC", color: "var(--hi-success, #1B7A45)" }
                  : { background: "#F8E8E8", color: "var(--hi-danger, #9B2C2C)" }
              }
            >
              {row.streak}
            </span>
          )}
        </td>
        <td className="text-center mono-data px-2 whitespace-nowrap" style={{ color: "var(--hi-text, #14120B)" }}>{row.last10}</td>
        <td className="text-center mono-data px-2 whitespace-nowrap" style={{ color: "var(--hi-text, #14120B)" }}>{row.home}</td>
        <td className="text-center mono-data px-2 whitespace-nowrap" style={{ color: "var(--hi-text, #14120B)" }}>{row.away}</td>
        {race ? (
          <>
            <RaceCell value={formatRaceGames(race.gb6)} />
            <RaceCell value={formatRaceGames(race.cushion7)} />
            <RaceCell value={formatRaceGames(race.gb10)} />
            <RaceCell value={formatRaceGames(race.cushion11)} />
            <RaceCell value={formatMagic(race.magicPlayoff)} />
            <RaceCell value={formatMagic(race.magicPlayIn)} />
            <RaceCell value={formatElim(race.elimPlayoff)} />
            <RaceCell value={formatElim(race.elimPlayIn)} />
            <RaceCell value={formatRemaining(race.remaining)} />
            <RaceCell value={formatSos(race.sos)} cue={race.sosCue} />
          </>
        ) : null}
      </tr>
      {cut ? (
        <tr>
          <td
            colSpan={colSpan}
            className="text-left px-3 py-2 text-xs font-semibold"
            style={{
              background: "var(--hi-surface-2, #EFECE4)",
              color: "var(--hi-text, #14120B)",
              borderTop: "2px solid var(--hi-control-border, #827C70)",
            }}
          >
            <span className="sticky left-3 inline-block whitespace-nowrap">
              {cut === "play-in" ? "Play-in · seeds 7–10" : "Out · seeds 11–15"}
            </span>
          </td>
        </tr>
      ) : null}
    </>
  );
}

export default function StandingsBoard({
  data,
  loading,
  error,
  onRetry,
  framed = false,
  race = null,
}: {
  data: NbaStandings | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  framed?: boolean;
  race?: StandingsRace | null;
}) {
  const [sortKey, setSortKey] = useState<StandingSortKey>("rank");
  const [direction, setDirection] = useState<SortDirection>("asc");

  const onSort = (key: StandingSortKey) => {
    if (sortKey === key) {
      setDirection((current) => (current === "asc" ? "desc" : "asc"));
      return;
    }
    setSortKey(key);
    setDirection(defaultSortDirection(key));
  };

  const headingId = framed ? "standings-heading" : undefined;

  return (
    // Mobile stacks Related tools under this board. Reserving the loaded
    // height keeps that aside from jumping when the ESPN table arrives.
    <div
      data-testid="standings-board"
      className={framed ? "min-w-0 max-w-full" : "min-w-0 max-w-full max-lg:min-h-[1774px]"}
    >
      {framed ? (
        <div className="mb-5 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="enhanced-kicker mb-2">Conference standings</p>
            <h2 id={headingId} className="editorial-heading text-2xl" style={{ color: "var(--hi-text, #14120B)" }}>
              Standings
            </h2>
          </div>
          <a
            href="/standings"
            className="inline-flex items-center min-h-11 text-sm font-semibold underline-offset-2 hover:underline"
            style={{ color: "var(--hi-brand, #C8102E)" }}
          >
            Open full standings page
          </a>
        </div>
      ) : null}

      <p className="text-sm mb-4 max-w-3xl" style={{ color: "var(--hi-muted, #686359)" }}>
        {data
          ? `${data.seasonLabel} records from ESPN. Seeds 1–6 are playoff berths, 7–10 are the play-in, and 11–15 are out. Updated ${formatUpdated(data.fetchedAt)}.`
          : "Both conferences, all 30 teams. Seeds 1–6 are playoff berths, 7–10 are the play-in, and 11–15 are out."}
      </p>

      {race ? (
        <p className="text-sm mb-4 max-w-3xl" style={{ color: "var(--hi-muted, #686359)" }}>
          {STANDINGS_RACE_LEGEND}
          {race.scheduleReady
            ? ` ${race.remainingGames} remaining regular-season games are on the ESPN slate.`
            : " Remaining games and SOS wait on the season schedule."}
        </p>
      ) : null}

      <ul className="flex flex-wrap gap-x-4 gap-y-2 mb-5 text-sm" aria-label="Seed cutoffs">
        {(["playoff", "play-in", "out"] as StandingZone[]).map((zone) => (
          <li key={zone} className="inline-flex items-center gap-2 min-h-11" style={{ color: "var(--hi-text, #14120B)" }}>
            <span aria-hidden className="inline-block w-3 h-3 rounded-sm" style={{ background: ZONE_RULE[zone] }} />
            <span>
              {zoneLabel(zone)}
              {zone === "playoff" ? " · 1–6" : zone === "play-in" ? " · 7–10" : " · 11–15"}
            </span>
          </li>
        ))}
      </ul>

      {loading && !data ? (
        <p role="status" className="text-sm mb-4" style={{ color: "var(--hi-muted, #686359)" }}>
          Loading the league table from ESPN.
        </p>
      ) : null}

      {error && !data ? (
        <StandingsNotice
          title="Live standings are unavailable"
          body="ESPN's standings feed did not return a complete 30-team table. This board stays empty instead of showing a guessed or edition record."
          onRetry={onRetry}
        />
      ) : null}

      {error && data ? (
        <div className="mb-4">
          <StandingsNotice
            title="Couldn't refresh standings"
            body={`${error} The table below is the last complete ESPN table from this visit.`}
            onRetry={onRetry}
          />
        </div>
      ) : null}

      {data ? (
        <>
          <nav aria-label="Conferences" className="flex gap-2 mb-4">
            <a href="#standings-east" className="inline-flex items-center min-h-11 px-4 rounded-full border text-sm font-semibold" style={{ borderColor: "var(--hi-control-border, #827C70)", color: "var(--hi-text, #14120B)" }}>
              East
            </a>
            <a href="#standings-west" className="inline-flex items-center min-h-11 px-4 rounded-full border text-sm font-semibold" style={{ borderColor: "var(--hi-control-border, #827C70)", color: "var(--hi-text, #14120B)" }}>
              West
            </a>
          </nav>
          <div className="grid grid-cols-1 gap-8">
            <ConferenceTable title="Eastern Conference" rows={data.east} sortKey={sortKey} direction={direction} onSort={onSort} tableId="standings-east" race={race} />
            <ConferenceTable title="Western Conference" rows={data.west} sortKey={sortKey} direction={direction} onSort={onSort} tableId="standings-west" race={race} />
          </div>
          <p className="text-xs mt-4" style={{ color: "var(--hi-muted, #686359)" }}>
            {race
              ? "Swipe the table for cutlines, magic and elimination numbers, remaining games, and SOS. "
              : "Swipe the table for streak, last 10, home, and away. "}
            <a href="https://www.espn.com/nba/standings" className="underline underline-offset-2" style={{ color: "var(--hi-accent-text, #1D4E89)" }} rel="noopener noreferrer" target="_blank">
              ESPN standings
            </a>
          </p>
        </>
      ) : null}
    </div>
  );
}
