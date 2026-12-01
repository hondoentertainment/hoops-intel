import { useEffect, useMemo, useState, type CSSProperties } from "react";
import ToolPageLayout from "../components/ToolPageLayout";
import { DeskFilterChip, DeskSearchField, EmptyState } from "../components/enhanced/EnhancedUi";
import { lastUpdatedStamp } from "../lib/dataTrust";
import {
  DIRECTORY_PAGE_SIZE,
  directoryOriginLabel,
  directoryPageCount,
  directoryPageSlice,
  directoryYearsLabel,
  filterDirectoryPlayers,
  type DirectoryPlayer,
  type DirectorySort,
} from "../lib/nbaDirectory";
import { activeDirectoryPlayers, loadAllTimePlayers, nbaDirectoryMeta } from "../lib/nbaDirectoryData";
import { playerProfileHref } from "../lib/playersIndex";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const DECADES = [1940, 1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020];
const POSITIONS = ["PG", "SG", "SF", "PF", "C", "G", "F", "G-F", "F-G", "F-C", "C-F"];

const TEAM_OPTIONS = [...new Set(activeDirectoryPlayers.flatMap((player) => player.teams))].sort((a, b) =>
  a.localeCompare(b),
);

export default function Players() {
  const [view, setView] = useState<"active" | "all">("active");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | "active" | "retired">("all");
  const [decade, setDecade] = useState("");
  const [team, setTeam] = useState("");
  const [position, setPosition] = useState("");
  const [letter, setLetter] = useState("");
  const [sort, setSort] = useState<DirectorySort>("name");
  const [page, setPage] = useState(0);
  const [allTime, setAllTime] = useState<DirectoryPlayer[] | null>(null);
  const [allTimeError, setAllTimeError] = useState("");

  useEffect(() => {
    if (view !== "all" || allTime || allTimeError) return;
    let cancelled = false;
    loadAllTimePlayers()
      .then((rows) => {
        if (!cancelled) setAllTime(rows);
      })
      .catch(() => {
        if (!cancelled) setAllTimeError("The all-time index did not load.");
      });
    return () => {
      cancelled = true;
    };
  }, [view, allTime, allTimeError]);

  const catalog = view === "active" ? activeDirectoryPlayers : allTime;
  const rows = useMemo(() => {
    if (!catalog) return [];
    return filterDirectoryPlayers(catalog, {
      text: query,
      status: view === "active" ? "active" : status,
      decade: decade ? Number(decade) : null,
      team,
      position,
      letter,
      sort,
    });
  }, [catalog, query, view, status, decade, team, position, letter, sort]);

  const pageCount = directoryPageCount(rows.length);
  const safePage = Math.min(page, pageCount - 1);
  const visible = directoryPageSlice(rows, safePage);
  const originNote = nbaDirectoryMeta.sources.map((source) => source.name).join(" · ");

  function resetPage() {
    setPage(0);
  }

  return (
    <ToolPageLayout
      subtitle="PLAYERS"
      sectionLabel="Player directory"
      title="NBA player directory"
      description={`${nbaDirectoryMeta.activeCount.toLocaleString()} active players on ${nbaDirectoryMeta.season} ESPN rosters, and ${nbaDirectoryMeta.allTimeCount.toLocaleString()} all-time NBA players from Wikidata back to the league’s 1946-47 continuity. A blank cell means that source had no value.`}
      heroMeta={lastUpdatedStamp()}
      maxWidth="full"
      showRelated={false}
      breadcrumbs={[
        { label: "Today's desk", href: "/" },
        { label: "Players" },
      ]}
    >
      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Directory view">
        <DeskFilterChip
          active={view === "active"}
          onClick={() => {
            setView("active");
            resetPage();
          }}
        >
          Active
        </DeskFilterChip>
        <DeskFilterChip
          active={view === "all"}
          onClick={() => {
            setView("all");
            resetPage();
          }}
        >
          All-time
        </DeskFilterChip>
      </div>

      <div className="mb-4">
        <DeskSearchField
          id="players-filter"
          label="Search players"
          value={query}
          onChange={(value) => {
            setQuery(value);
            resetPage();
          }}
          placeholder="Name, team, college, or country"
        />
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {(["all", "active", "retired"] as const).map((key) => (
          <DeskFilterChip
            key={key}
            active={(view === "active" ? "active" : status) === key}
            onClick={() => {
              if (key === "active") setView("active");
              else setView("all");
              setStatus(key === "active" ? "all" : key);
              resetPage();
            }}
          >
            {key === "all" ? "Any status" : key === "active" ? "Active" : "Retired"}
          </DeskFilterChip>
        ))}
      </div>

      <div className="mb-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
        <label className="block text-sm" style={{ color: "var(--hi-muted,#686359)" }}>
          Decade
          <select
            className="desk-field mt-1 w-full min-h-11 px-3"
            value={decade}
            onChange={(event) => {
              setDecade(event.target.value);
              resetPage();
            }}
          >
            <option value="">Any decade</option>
            {DECADES.map((year) => (
              <option key={year} value={year}>
                {year}s
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm" style={{ color: "var(--hi-muted,#686359)" }}>
          Team
          <select
            className="desk-field mt-1 w-full min-h-11 px-3"
            value={team}
            onChange={(event) => {
              setTeam(event.target.value);
              resetPage();
            }}
          >
            <option value="">Any team</option>
            {TEAM_OPTIONS.map((abbr) => (
              <option key={abbr} value={abbr}>
                {abbr}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm" style={{ color: "var(--hi-muted,#686359)" }}>
          Position
          <select
            className="desk-field mt-1 w-full min-h-11 px-3"
            value={position}
            onChange={(event) => {
              setPosition(event.target.value);
              resetPage();
            }}
          >
            <option value="">Any position</option>
            {POSITIONS.map((pos) => (
              <option key={pos} value={pos}>
                {pos}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <label className="text-sm" style={{ color: "var(--hi-muted,#686359)" }}>
          Sort
          <select
            className="desk-field ml-2 min-h-11 px-3"
            value={sort}
            aria-label="Sort players"
            onChange={(event) => {
              setSort(event.target.value as DirectorySort);
              resetPage();
            }}
          >
            <option value="name">Name</option>
            <option value="fromYear">First year</option>
            <option value="toYear">Last year</option>
            <option value="pos">Position</option>
            <option value="team">Team</option>
          </select>
        </label>
      </div>

      <nav className="mb-4 flex flex-wrap gap-1" aria-label="Jump to letter">
        <button
          type="button"
          className="min-h-11 min-w-11 px-2 text-sm font-semibold"
          style={letterButtonStyle(letter === "")}
          aria-pressed={letter === ""}
          onClick={() => {
            setLetter("");
            resetPage();
          }}
        >
          All
        </button>
        {LETTERS.map((item) => (
          <button
            key={item}
            type="button"
            className="min-h-11 min-w-11 text-sm font-semibold"
            style={letterButtonStyle(letter === item)}
            aria-pressed={letter === item}
            onClick={() => {
              setLetter(item);
              resetPage();
            }}
          >
            {item}
          </button>
        ))}
      </nav>

      <p className="text-sm mb-3" style={{ color: "var(--hi-muted,#686359)" }} role="status">
        {view === "all" && !catalog
          ? "Loading the all-time index."
          : `${rows.length.toLocaleString()} ${view === "active" ? "active" : "all-time"} player${rows.length === 1 ? "" : "s"}`}
        {catalog ? ` · page ${safePage + 1} of ${pageCount}` : ""}
      </p>

      {allTimeError && view === "all" ? (
        <EmptyState kicker="Players" title="All-time index unavailable" body={allTimeError} pill="RETRY" pillTone="accent" />
      ) : view === "all" && !catalog ? (
        <EmptyState kicker="Players" title="Loading all-time players" body="The active list stays available on the other tab." pill="INDEX" />
      ) : rows.length === 0 ? (
        <EmptyState
          kicker="Players"
          title="No matches"
          body="Clear a filter or try a last name. Blank fields are left blank when the source has no value."
          pill="TRY AGAIN"
          pillTone="accent"
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse" style={{ borderColor: "var(--hi-pill-border,#827C70)" }}>
            <caption className="sr-only">
              {view === "active" ? "Active NBA players" : "All-time NBA players"}
            </caption>
            <thead>
              <tr className="text-xs uppercase tracking-wide" style={{ color: "var(--hi-muted,#686359)" }}>
                <th scope="col" className="py-2 pr-3 font-semibold">Name</th>
                <th scope="col" className="py-2 pr-3 font-semibold hidden sm:table-cell">Pos</th>
                <th scope="col" className="py-2 pr-3 font-semibold hidden sm:table-cell">Years</th>
                <th scope="col" className="py-2 pr-3 font-semibold hidden sm:table-cell">Teams</th>
                <th scope="col" className="py-2 pr-3 font-semibold hidden sm:table-cell">College / country</th>
                <th scope="col" className="py-2 pr-3 font-semibold hidden md:table-cell">Height</th>
                <th scope="col" className="py-2 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((player) => {
                const href = playerProfileHref(player.name);
                const origin = directoryOriginLabel(player);
                const years = directoryYearsLabel(player);
                return (
                  <tr key={player.id} className="border-t align-top" style={{ borderColor: "var(--hi-hairline,#E4E0D6)" }}>
                    <th scope="row" className="py-3 pr-3 font-normal text-left">
                      {href ? (
                        <a href={href} className="hi-title" style={{ color: "var(--hi-accent-text,#146a8c)" }}>{player.name}</a>
                      ) : (
                        <span className="hi-title">{player.name}</span>
                      )}
                      <span className="sm:hidden block text-xs mt-1" style={{ color: "var(--hi-muted,#686359)" }}>
                        {[player.pos, years, player.teams.join(" "), origin, player.height].filter(Boolean).join(" · ")}
                      </span>
                    </th>
                    <td className="py-3 pr-3 text-sm hidden sm:table-cell" style={{ color: "var(--hi-text,#14120B)" }}>{player.pos || ""}</td>
                    <td className="py-3 pr-3 text-sm whitespace-nowrap hidden sm:table-cell" style={{ color: "var(--hi-text,#14120B)" }}>{years}</td>
                    <td className="py-3 pr-3 text-sm hidden sm:table-cell" style={{ color: "var(--hi-text,#14120B)" }}>{player.teams.join(" ")}</td>
                    <td className="py-3 pr-3 text-sm hidden sm:table-cell" style={{ color: "var(--hi-muted,#686359)" }}>{origin}</td>
                    <td className="py-3 pr-3 text-sm hidden md:table-cell whitespace-nowrap" style={{ color: "var(--hi-muted,#686359)" }}>{player.height || ""}</td>
                    <td className="py-3 text-sm capitalize" style={{ color: "var(--hi-text,#14120B)" }}>{player.status}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {rows.length > DIRECTORY_PAGE_SIZE ? (
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className="desk-field min-h-11 px-4" disabled={safePage === 0} onClick={() => setPage(safePage - 1)}>
            Previous
          </button>
          <button
            type="button"
            className="desk-field min-h-11 px-4"
            disabled={safePage >= pageCount - 1}
            onClick={() => setPage(safePage + 1)}
          >
            Next
          </button>
        </div>
      ) : null}

      <p className="text-xs mt-6" style={{ color: "var(--hi-muted,#686359)" }}>
        {originNote}. Active status is the ESPN {nbaDirectoryMeta.season} roster ({nbaDirectoryMeta.espnRosterCount.toLocaleString()} names, {nbaDirectoryMeta.espnMatched.toLocaleString()} matched to Wikidata). Regen with <span className="font-mono">{nbaDirectoryMeta.regen}</span>.
      </p>
    </ToolPageLayout>
  );
}

function letterButtonStyle(active: boolean): CSSProperties {
  return {
    border: "1px solid var(--hi-pill-border,#827C70)",
    borderRadius: "9999px",
    background: active ? "var(--hi-brand,#C8102E)" : "transparent",
    color: active ? "#ffffff" : "var(--hi-text,#14120B)",
  };
}
