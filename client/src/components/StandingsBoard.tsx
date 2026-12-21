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
  formatRemaining,
  formatSosCell,
  formatWinLoss,
  magicRaceCell,
  raceForTeam,
  topSixRaceCell,
  topTenRaceCell,
  type RaceStackCell,
  type StandingsRace,
  type TeamRace,
} from "../lib/standingsRace";

const ZONE_RULE: Record<StandingZone, string> = {
  playoff: "var(--hi-success, #1B7A45)",
  "play-in": "var(--hi-brand, #C8102E)",
  out: "var(--hi-control-border, #827C70)",
};

const ZONE_WASH: Record<StandingZone, string> = {
  playoff: "var(--hi-surface, #FFFFFF)",
  "play-in": "var(--hi-surface, #FFFFFF)",
  out: "var(--hi-surface, #FFFFFF)",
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
      className="section-label min-h-11 px-0.5 inline-flex items-center justify-center rounded-lg focus-visible:outline focus-visible:ring-2"
      style={{ outlineColor: "var(--hi-focus, #1D4E89)" }}
      aria-pressed={active}
    >
      {label}
      {active ? (direction === "asc" ? " ↑" : " ↓") : ""}
    </button>
  );
}

function StackCell({ cell }: { cell: RaceStackCell }) {
  return (
    <td className="standings-race-col px-1.5 py-1 align-middle">
      <span className="flex flex-col justify-center min-h-11 leading-tight">
        <span className="mono-data text-[13px] font-semibold whitespace-nowrap" style={{ color: "var(--hi-text, #14120B)" }}>
          {cell.primary}
        </span>
        <span className="text-[11px] whitespace-nowrap" style={{ color: "var(--hi-muted, #686359)" }}>
          {cell.secondary}
        </span>
      </span>
    </td>
  );
}

function raceInlineLine(race: TeamRace): { cuts: string; rest: string } {
  const six = topSixRaceCell(race);
  const ten = topTenRaceCell(race);
  const magic = magicRaceCell(race);
  return {
    cuts: `${six.primary} · ${ten.primary}`,
    rest: `Magic ${magic.primary} · ${formatRemaining(race.remaining)} left · ${formatSosCell(race)} SOS`,
  };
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
  const colSpan = race ? 12 : 9;
  return (
    <div id={tableId} className="min-w-0">
      <h3 className="editorial-heading text-xl mb-3" style={{ color: "var(--hi-text, #14120B)" }}>
        {title}
      </h3>
      <div
        className="overflow-x-hidden rounded-[14px] border"
        data-testid="standings-table"
        style={{ borderColor: "var(--hi-control-border, #827C70)", background: "var(--hi-surface, #FFFFFF)" }}
      >
        <table className={`w-full max-w-full text-sm border-collapse table-fixed${race ? " standings-race-table" : ""}`}>
          <caption className="sr-only">
            {title}. Seeds 1 through 6 are playoff berths, 7 through 10 are the play-in, and 11 through 15 are out.
            {race ? ` ${STANDINGS_RACE_LEGEND}` : ""}
          </caption>
          <colgroup>
            <col style={{ width: "4%" }} />
            <col style={{ width: race ? "15%" : "18%" }} />
            <col style={{ width: "7%" }} />
            <col style={{ width: "6%" }} />
            <col style={{ width: "5%" }} />
            <col style={{ width: "6%" }} />
            <col style={{ width: "6%" }} />
            {race ? (
              <>
                <col className="standings-race-col" style={{ width: "12%" }} />
                <col className="standings-race-col" style={{ width: "12%" }} />
                <col className="standings-race-col" style={{ width: "10%" }} />
                <col className="standings-race-col" style={{ width: "6%" }} />
                <col className="standings-race-col" style={{ width: "11%" }} />
              </>
            ) : (
              <>
                <col style={{ width: "8%" }} />
                <col style={{ width: "8%" }} />
              </>
            )}
          </colgroup>
          <thead>
            <tr style={{ background: "var(--hi-surface-2, #EFECE4)" }}>
              <th scope="col" aria-sort={sortKey === "rank" ? (direction === "asc" ? "ascending" : "descending") : "none"} className="text-left">
                <SortButton label="#" title="Playoff seed" active={sortKey === "rank"} direction={direction} onClick={() => onSort("rank")} />
              </th>
              <th scope="col" className="text-left px-2 py-2 section-label">
                Team
              </th>
              <th
                scope="col"
                aria-sort={sortKey === "wins" ? (direction === "asc" ? "ascending" : "descending") : "none"}
                className="text-center"
              >
                <SortButton
                  label="W-L"
                  title="Wins and losses"
                  active={sortKey === "wins"}
                  direction={direction}
                  onClick={() => onSort("wins")}
                />
              </th>
              <th
                scope="col"
                aria-sort={sortKey === "pct" ? (direction === "asc" ? "ascending" : "descending") : "none"}
                className="text-center"
              >
                <SortButton label="PCT" title="Win percentage" active={sortKey === "pct"} direction={direction} onClick={() => onSort("pct")} />
              </th>
              <th
                scope="col"
                aria-sort={sortKey === "gb" ? (direction === "asc" ? "ascending" : "descending") : "none"}
                className="text-center"
              >
                <SortButton
                  label="GB"
                  title="Games behind the conference leader"
                  active={sortKey === "gb"}
                  direction={direction}
                  onClick={() => onSort("gb")}
                />
              </th>
              <th scope="col" className="text-center">
                <span className="section-label inline-flex items-center justify-center min-h-11 px-1 whitespace-nowrap" title="Record over the last 10 games">
                  L10
                </span>
              </th>
              <th
                scope="col"
                aria-sort={sortKey === "streak" ? (direction === "asc" ? "ascending" : "descending") : "none"}
                className="text-center"
              >
                <SortButton label="STRK" title="Current streak" active={sortKey === "streak"} direction={direction} onClick={() => onSort("streak")} />
              </th>
              {race ? (
                <>
                  <th scope="col" className="standings-race-col text-left px-1.5">
                    <span className="section-label inline-flex flex-col justify-center min-h-11 leading-tight" title="Cushion or games behind the 6th seed, with the elimination number">
                      <span>TOP 6</span>
                      <span className="font-normal normal-case tracking-normal">cushion / GB</span>
                    </span>
                  </th>
                  <th scope="col" className="standings-race-col text-left px-1.5">
                    <span className="section-label inline-flex flex-col justify-center min-h-11 leading-tight" title="Cushion or games behind the 10th seed, with the elimination number">
                      <span>TOP 10</span>
                      <span className="font-normal normal-case tracking-normal">cushion / GB</span>
                    </span>
                  </th>
                  <th scope="col" className="standings-race-col text-left px-1.5">
                    <span className="section-label inline-flex flex-col justify-center min-h-11 leading-tight" title="Pre-tiebreaker magic numbers for top 6 and top 10">
                      <span>MAGIC NO.</span>
                      <span className="font-normal normal-case tracking-normal">top 6 · top 10</span>
                    </span>
                  </th>
                  <th scope="col" className="standings-race-col text-center">
                    <span className="section-label inline-flex items-center justify-center min-h-11 px-1 whitespace-nowrap" title="Remaining regular-season games">
                      LEFT
                    </span>
                  </th>
                  <th scope="col" className="standings-race-col text-center">
                    <span
                      className="section-label inline-flex items-center justify-center min-h-11 px-1 whitespace-nowrap"
                      title="Strength of remaining schedule: average current win% of remaining opponents"
                    >
                      SOS
                    </span>
                  </th>
                </>
              ) : (
                <>
                  <th scope="col" className="text-center">
                    <span className="section-label inline-flex items-center justify-center min-h-11 px-1 whitespace-nowrap" title="Home record">
                      HOME
                    </span>
                  </th>
                  <th scope="col" className="text-center">
                    <span className="section-label inline-flex items-center justify-center min-h-11 px-1 whitespace-nowrap" title="Road record">
                      AWAY
                    </span>
                  </th>
                </>
              )}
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
                  showRace={Boolean(race)}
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
  showRace,
}: {
  row: StandingRow;
  cut: "play-in" | "out" | null;
  race: TeamRace | null;
  colSpan: number;
  showRace: boolean;
}) {
  const wash = ZONE_WASH[row.zone];
  return (
    <>
      <tr data-testid="standings-row" data-team={row.team} data-zone={row.zone} className="border-t" style={{ borderColor: "var(--hi-hairline, #E4E0D6)", background: wash }}>
        <td className="p-0 mono-data text-center" style={{ color: "var(--hi-text, #14120B)", boxShadow: `inset 4px 0 0 ${ZONE_RULE[row.zone]}` }}>
          <span className="inline-flex items-center justify-center min-h-11 w-full">{row.seed}</span>
        </td>
        <th scope="row" className="text-left font-normal" style={{ background: wash }}>
          <a
            href={`/team/${row.team.toLowerCase()}`}
            aria-label={`${row.team} ${row.shortName}`}
            className="flex items-center gap-2 min-h-11 px-2 underline-offset-2 hover:underline focus-visible:outline focus-visible:ring-2 rounded-lg min-w-0"
            style={{ color: "var(--hi-text, #14120B)", outlineColor: "var(--hi-focus, #1D4E89)" }}
          >
            <TeamLogo team={row.team} size={24} />
            <span className="min-w-0 font-semibold leading-5">{row.shortName}</span>
          </a>
          {showRace && race ? (
            <p className="standings-race-inline px-2 pb-2 text-[12px] leading-4" style={{ color: "var(--hi-muted, #686359)" }}>
              <span className="block">{raceInlineLine(race).cuts}</span>
              <span className="block">{raceInlineLine(race).rest}</span>
            </p>
          ) : null}
        </th>
        <td className="text-center mono-data px-1 whitespace-nowrap font-semibold" style={{ color: "var(--hi-text, #14120B)" }}>
          {formatWinLoss(row.wins, row.losses)}
        </td>
        <td className="text-center mono-data px-1 whitespace-nowrap" style={{ color: "var(--hi-text, #14120B)" }}>{row.pct}</td>
        <td className="text-center mono-data px-1 whitespace-nowrap" style={{ color: "var(--hi-text, #14120B)" }}>{row.gb}</td>
        <td className="text-center mono-data px-1 whitespace-nowrap" style={{ color: "var(--hi-text, #14120B)" }}>{row.last10}</td>
        <td className="text-center px-1 whitespace-nowrap">
          {row.streak === "—" ? (
            <span className="mono-data" style={{ color: "var(--hi-muted, #686359)" }}>—</span>
          ) : (
            <span
              className="inline-flex items-center justify-center min-h-7 px-1 rounded mono-data text-xs font-semibold"
              style={
                row.streak.startsWith("W")
                  ? { color: "var(--hi-success, #1B7A45)" }
                  : { color: "var(--hi-brand, #C8102E)" }
              }
            >
              {row.streak}
            </span>
          )}
        </td>
        {showRace && race ? (
          <>
            <StackCell cell={topSixRaceCell(race)} />
            <StackCell cell={topTenRaceCell(race)} />
            <StackCell cell={magicRaceCell(race)} />
            <td className="standings-race-col text-center mono-data px-1 whitespace-nowrap" style={{ color: "var(--hi-text, #14120B)" }}>
              {formatRemaining(race.remaining)}
            </td>
            <td className="standings-race-col text-center px-1">
              <span className="inline-flex flex-col items-center justify-center min-h-11 leading-tight">
                <span className="mono-data whitespace-nowrap" style={{ color: "var(--hi-text, #14120B)" }}>
                  {formatSosCell(race).split(" · ")[0]}
                </span>
                {race.sosCue ? (
                  <span className="text-[10px] font-semibold" style={{ color: "var(--hi-muted, #686359)" }}>
                    {race.sosCue === "hardest" ? "Hardest" : "Easiest"}
                  </span>
                ) : null}
              </span>
            </td>
          </>
        ) : showRace ? (
          <>
            <td className="standings-race-col text-center px-1" style={{ color: "var(--hi-muted, #686359)" }}>—</td>
            <td className="standings-race-col text-center px-1" style={{ color: "var(--hi-muted, #686359)" }}>—</td>
            <td className="standings-race-col text-center px-1" style={{ color: "var(--hi-muted, #686359)" }}>—</td>
            <td className="standings-race-col text-center px-1" style={{ color: "var(--hi-muted, #686359)" }}>—</td>
            <td className="standings-race-col text-center px-1" style={{ color: "var(--hi-muted, #686359)" }}>—</td>
          </>
        ) : (
          <>
            <td className="text-center mono-data px-1 whitespace-nowrap" style={{ color: "var(--hi-text, #14120B)" }}>{row.home}</td>
            <td className="text-center mono-data px-1 whitespace-nowrap" style={{ color: "var(--hi-text, #14120B)" }}>{row.away}</td>
          </>
        )}
      </tr>
      {cut ? (
        <tr data-testid="standings-cut" data-cut={cut}>
          <td
            colSpan={colSpan}
            className="text-left px-3 py-2 text-[11px] font-bold tracking-[0.08em] uppercase"
            style={{
              background: cut === "play-in" ? "#E6F0E9" : "#FBE9EC",
              color: cut === "play-in" ? "var(--hi-success, #1B7A45)" : "var(--hi-brand, #C8102E)",
            }}
          >
            <span className="inline-flex items-center gap-2 whitespace-nowrap">
              <span aria-hidden className="inline-block w-1 h-3.5 rounded-sm" style={{ background: cut === "play-in" ? "var(--hi-success, #1B7A45)" : "var(--hi-brand, #C8102E)" }} />
              {cut === "play-in" ? "Playoff cut · seeds 7–10 play in" : "Play-in cut · seeds 11–15 out"}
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
          <p className="text-xs mt-4 max-w-4xl" style={{ color: "var(--hi-muted, #686359)" }}>
            {race
              ? "Cushion is games ahead of the team just below the cut. Elimination numbers count losses by the teams chasing. SOS is the average current win percentage of remaining opponents. "
              : "Home and away records sit beside last 10 and streak. "}
            <a href="https://www.espn.com/nba/standings" className="underline underline-offset-2" style={{ color: "var(--hi-accent-text, #1D4E89)" }} rel="noopener noreferrer" target="_blank">
              ESPN standings
            </a>
          </p>
        </>
      ) : null}
    </div>
  );
}
