import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import ToolPageLayout from "../components/ToolPageLayout";
import { DeskFilterChip, DeskSearchField, EmptyState } from "../components/enhanced/EnhancedUi";
import { useBodyScrollLock } from "../hooks/useBodyScrollLock";
import { useFocusTrap } from "../hooks/useFocusTrap";
import { useNarrowViewport } from "../hooks/useNarrowViewport";
import { lastUpdatedStamp } from "../lib/dataTrust";
import {
  directoryAvailabilityLabel,
  directoryAvailabilityNote,
  directoryPlayerHref,
  directoryPlayerMatchesAvailability,
  indexDirectoryHealth,
  matchDirectoryHealthPlayer,
  type DirectoryAvailabilityFilter,
} from "../lib/directoryPlayerLinks";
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
import { INJURY_FEED_UNAVAILABLE, playerHealthInjuryFeedIncomplete } from "../lib/playerAvailability";
import type { PlayerHealthPlayer } from "../lib/playerHealth";
import { playerProfileHref } from "../lib/playersIndex";
import { usePlayerHealth } from "../lib/usePlayerHealth";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const DECADES = [1940, 1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020];
const POSITIONS = ["PG", "SG", "SF", "PF", "C", "G", "F", "G-F", "F-G", "F-C", "C-F"];
const SCOPES = [
  { key: "active", label: "Active" },
  { key: "all", label: "All-time" },
  { key: "retired", label: "Retired" },
] as const;

const TEAM_OPTIONS = [...new Set(activeDirectoryPlayers.flatMap((player) => player.teams))].sort((a, b) =>
  a.localeCompare(b),
);

type DirectoryScope = (typeof SCOPES)[number]["key"];

export function directoryFilterCount(input: {
  scope: DirectoryScope;
  decade: string;
  team: string;
  position: string;
  availability: DirectoryAvailabilityFilter;
  letter: string;
  sort: DirectorySort;
}): number {
  let count = 0;
  if (input.scope !== "active") count += 1;
  if (input.decade) count += 1;
  if (input.team) count += 1;
  if (input.position) count += 1;
  if (input.availability !== "all") count += 1;
  if (input.letter) count += 1;
  if (input.sort !== "name") count += 1;
  return count;
}

export default function Players() {
  const narrow = useNarrowViewport();
  const [view, setView] = useState<"active" | "all">("active");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | "active" | "retired">("all");
  const [decade, setDecade] = useState("");
  const [team, setTeam] = useState("");
  const [position, setPosition] = useState("");
  const [letter, setLetter] = useState("");
  const [sort, setSort] = useState<DirectorySort>("name");
  const [availability, setAvailability] = useState<DirectoryAvailabilityFilter>("all");
  const [page, setPage] = useState(0);
  const [allTime, setAllTime] = useState<DirectoryPlayer[] | null>(null);
  const [allTimeError, setAllTimeError] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const health = usePlayerHealth();
  const healthIndex = useMemo(() => indexDirectoryHealth(health.data?.players), [health.data]);
  const injuryFeedIncomplete = playerHealthInjuryFeedIncomplete(health.data);
  const scope: DirectoryScope = view === "active" ? "active" : status === "retired" ? "retired" : "all";
  const activeFilterCount = directoryFilterCount({ scope, decade, team, position, availability, letter, sort });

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

  useEffect(() => {
    if (!narrow) setFiltersOpen(false);
  }, [narrow]);

  const catalog = view === "active" ? activeDirectoryPlayers : allTime;
  const rows = useMemo(() => {
    if (!catalog) return [];
    const filtered = filterDirectoryPlayers(catalog, {
      text: query,
      status: view === "active" ? "active" : status,
      decade: decade ? Number(decade) : null,
      team,
      position,
      letter,
      sort,
    });
    if (availability === "all" || !health.data) return filtered;
    return filtered.filter((player) =>
      directoryPlayerMatchesAvailability(matchDirectoryHealthPlayer(player, healthIndex), availability, {
        injuryFeedIncomplete,
      }),
    );
  }, [catalog, query, view, status, decade, team, position, letter, sort, availability, health.data, healthIndex, injuryFeedIncomplete]);

  const pageCount = directoryPageCount(rows.length);
  const safePage = Math.min(page, pageCount - 1);
  const visible = directoryPageSlice(rows, safePage);
  const originNote = nbaDirectoryMeta.sources.map((source) => source.name).join(" · ");

  function resetPage() {
    setPage(0);
  }

  function applyScope(next: DirectoryScope) {
    if (next === "active") {
      setView("active");
      setStatus("all");
    } else if (next === "retired") {
      setView("all");
      setStatus("retired");
    } else {
      setView("all");
      setStatus("all");
    }
    resetPage();
  }

  const filterFields = (
    <DirectoryFilterFields
      scope={scope}
      decade={decade}
      team={team}
      position={position}
      availability={availability}
      sort={sort}
      letter={letter}
      onScope={applyScope}
      onDecade={(value) => {
        setDecade(value);
        resetPage();
      }}
      onTeam={(value) => {
        setTeam(value);
        resetPage();
      }}
      onPosition={(value) => {
        setPosition(value);
        resetPage();
      }}
      onAvailability={(value) => {
        setAvailability(value);
        resetPage();
      }}
      onSort={(value) => {
        setSort(value);
        resetPage();
      }}
      onLetter={(value) => {
        setLetter(value);
        resetPage();
      }}
    />
  );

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
      {narrow ? (
        <div className="mb-4 flex items-center gap-2" data-testid="players-mobile-filter-bar">
          <div className="min-w-0 flex-1">
            <DeskSearchField
              id="players-filter"
              label="Search players"
              value={query}
              onChange={(value) => {
                setQuery(value);
                resetPage();
              }}
              placeholder={narrow ? "Search players" : "Name, team, college, or country"}
            />
          </div>
          <button
            type="button"
            className="desk-field shrink-0 min-h-11 px-3 text-sm font-semibold"
            style={{ width: "auto", minHeight: 44 }}
            aria-haspopup="dialog"
            aria-expanded={filtersOpen}
            aria-controls="players-filter-sheet"
            onClick={() => setFiltersOpen(true)}
          >
            Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
          </button>
        </div>
      ) : (
        <>
          <div className="mb-4">
            <DeskSearchField
              id="players-filter"
              label="Search players"
              value={query}
              onChange={(value) => {
                setQuery(value);
                resetPage();
              }}
              placeholder={narrow ? "Search players" : "Name, team, college, or country"}
            />
          </div>
          {filterFields}
        </>
      )}

      {narrow && filtersOpen ? (
        <PlayersFilterSheet
          count={activeFilterCount}
          onClose={() => setFiltersOpen(false)}
        >
          {filterFields}
        </PlayersFilterSheet>
      ) : null}

      <p className="text-sm mb-3" style={{ color: "var(--hi-muted,#686359)" }} role="status">
        {view === "all" && !catalog
          ? "Loading the all-time index."
          : `${rows.length.toLocaleString()} ${view === "active" ? "active" : "all-time"} player${rows.length === 1 ? "" : "s"}`}
        {catalog ? ` · page ${safePage + 1} of ${pageCount}` : ""}
        {health.data
          ? injuryFeedIncomplete
            ? ` · ${INJURY_FEED_UNAVAILABLE}`
            : ` · ${health.data.summary.healthy} healthy · ${health.data.summary.listed} listed`
          : health.loading
            ? " · loading live availability"
            : health.error
              ? " · live availability unavailable"
              : ""}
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
          <table className="players-directory-table w-full text-left border-collapse" style={{ borderColor: "var(--hi-pill-border,#827C70)" }}>
            <caption className="sr-only">
              {view === "active" ? "Active NBA players" : "All-time NBA players"}
            </caption>
            <colgroup>
              <col style={{ width: "22%" }} />
              <col className="hidden sm:table-column" style={{ width: "8%" }} />
              <col className="hidden sm:table-column" style={{ width: "14%" }} />
              <col className="hidden sm:table-column" style={{ width: "12%" }} />
              <col className="hidden lg:table-column" style={{ width: "16%" }} />
              <col className="hidden lg:table-column" style={{ width: "8%" }} />
              <col style={{ width: "24%" }} />
            </colgroup>
            <thead>
              <tr className="text-xs uppercase tracking-wide" style={{ color: "var(--hi-muted,#686359)" }}>
                <th scope="col" className="py-2 pr-3 font-semibold">Name</th>
                <th scope="col" className="py-2 pr-3 font-semibold hidden sm:table-cell">Pos</th>
                <th scope="col" className="py-2 pr-3 font-semibold hidden sm:table-cell">Years</th>
                <th scope="col" className="py-2 pr-3 font-semibold hidden sm:table-cell">Teams</th>
                <th scope="col" className="py-2 pr-3 font-semibold hidden lg:table-cell">College / country</th>
                <th scope="col" className="py-2 pr-3 font-semibold hidden lg:table-cell">Height</th>
                <th scope="col" className="py-2 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((player) => {
                const live = player.status === "active" ? matchDirectoryHealthPlayer(player, health.data ? healthIndex : null) : null;
                const href =
                  player.status === "active"
                    ? directoryPlayerHref(player, live)
                    : playerProfileHref(player.name) ?? directoryPlayerHref(player, live);
                const origin = directoryOriginLabel(player);
                const years = directoryYearsLabel(player);
                return (
                  <tr key={player.id} className="border-t align-top" style={{ borderColor: "var(--hi-hairline,#E4E0D6)" }}>
                    <th scope="row" className="py-3 pr-3 font-normal text-left">
                      {href ? (
                        <a href={href} className="hi-title inline-flex items-center min-h-11" style={{ color: "var(--hi-accent-text,#146a8c)" }}>{player.name}</a>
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
                    <td className="py-3 pr-3 text-sm hidden lg:table-cell" style={{ color: "var(--hi-muted,#686359)" }}>{origin}</td>
                    <td className="py-3 pr-3 text-sm hidden lg:table-cell whitespace-nowrap" style={{ color: "var(--hi-muted,#686359)" }}>{player.height || ""}</td>
                    <td className="py-3 text-sm min-w-0" style={{ color: "var(--hi-text,#14120B)" }}>
                      <DirectoryStatusCell
                        player={player}
                        live={live}
                        loading={health.loading && !health.data}
                        error={Boolean(health.error && !health.data)}
                        injuryFeedIncomplete={injuryFeedIncomplete}
                      />
                    </td>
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

function DirectoryFilterFields({
  scope,
  decade,
  team,
  position,
  availability,
  sort,
  letter,
  onScope,
  onDecade,
  onTeam,
  onPosition,
  onAvailability,
  onSort,
  onLetter,
}: {
  scope: DirectoryScope;
  decade: string;
  team: string;
  position: string;
  availability: DirectoryAvailabilityFilter;
  sort: DirectorySort;
  letter: string;
  onScope: (value: DirectoryScope) => void;
  onDecade: (value: string) => void;
  onTeam: (value: string) => void;
  onPosition: (value: string) => void;
  onAvailability: (value: DirectoryAvailabilityFilter) => void;
  onSort: (value: DirectorySort) => void;
  onLetter: (value: string) => void;
}) {
  return (
    <>
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Directory scope">
        {SCOPES.map((item) => (
          <DeskFilterChip key={item.key} active={scope === item.key} onClick={() => onScope(item.key)}>
            {item.label}
          </DeskFilterChip>
        ))}
      </div>

      <div className="mb-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
        <label className="block text-sm" style={{ color: "var(--hi-muted,#686359)" }}>
          Decade
          <select
            className="desk-field mt-1 w-full min-h-11 px-3"
            value={decade}
            onChange={(event) => onDecade(event.target.value)}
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
            onChange={(event) => onTeam(event.target.value)}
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
            onChange={(event) => onPosition(event.target.value)}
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

      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Availability">
        {(["all", "Healthy", "Day-to-Day", "Out"] as const).map((key) => (
          <DeskFilterChip key={key} active={availability === key} onClick={() => onAvailability(key)}>
            {key === "all" ? "All availability" : key}
          </DeskFilterChip>
        ))}
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <label className="text-sm" style={{ color: "var(--hi-muted,#686359)" }}>
          Sort
          <select
            className="desk-field ml-2 min-h-11 px-3"
            value={sort}
            aria-label="Sort players"
            onChange={(event) => onSort(event.target.value as DirectorySort)}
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
          onClick={() => onLetter("")}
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
            onClick={() => onLetter(item)}
          >
            {item}
          </button>
        ))}
      </nav>
    </>
  );
}

function PlayersFilterSheet({
  count,
  onClose,
  children,
}: {
  count: number;
  onClose: () => void;
  children: ReactNode;
}) {
  const sheetRef = useRef<HTMLDivElement>(null);
  useBodyScrollLock(true);
  useFocusTrap(true, sheetRef);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[80]" data-testid="players-filter-sheet">
      <button
        type="button"
        className="absolute inset-0"
        style={{ background: "rgba(20, 18, 11, 0.4)" }}
        aria-label="Close filters"
        onClick={onClose}
      />
      <div
        ref={sheetRef}
        id="players-filter-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="players-filter-sheet-title"
        className="absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto rounded-t-2xl"
        style={{
          background: "var(--hi-mobile-sheet,#FBF9F4)",
          padding: "16px 16px calc(1.5rem + env(safe-area-inset-bottom, 0px))",
          borderTop: "1px solid var(--hi-pill-border,#827C70)",
        }}
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id="players-filter-sheet-title" className="text-lg font-semibold" style={{ color: "var(--hi-text,#14120B)", fontFamily: "var(--hi-font-display)" }}>
            Filters{count > 0 ? ` (${count})` : ""}
          </h2>
          <button
            type="button"
            className="desk-field min-h-11 px-4 text-sm font-semibold"
            style={{ width: "auto", minHeight: 44 }}
            onClick={onClose}
          >
            Done
          </button>
        </div>
        {children}
      </div>
    </div>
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

function availabilityTone(status: string): { color: string; bg: string; border: string } {
  if (status === "Out") return { color: "#9B2C2C", bg: "#F8E6E8", border: "#C8102E" };
  if (status === "Healthy") return { color: "#1B7A45", bg: "#E5F4EB", border: "#1B7A45" };
  return { color: "#7C2D12", bg: "#F8EBD9", border: "#8A5A00" };
}

function DirectoryStatusCell({
  player,
  live,
  loading,
  error,
  injuryFeedIncomplete,
}: {
  player: DirectoryPlayer;
  live: PlayerHealthPlayer | null;
  loading: boolean;
  error: boolean;
  injuryFeedIncomplete: boolean;
}) {
  if (player.status !== "active") {
    return <span className="capitalize">{player.status}</span>;
  }
  if (live && injuryFeedIncomplete && live.status === "Healthy") {
    return <span style={{ color: "var(--hi-muted,#686359)" }}>Unavailable</span>;
  }
  if (live) {
    const label = directoryAvailabilityLabel(live.status);
    const note = directoryAvailabilityNote(live);
    const tone = availabilityTone(label);
    return (
      <span className="inline-flex flex-col items-start gap-1 min-w-0">
        <span
          className="inline-flex items-center min-h-8 rounded-full text-[11px] font-bold uppercase tracking-[0.06em]"
          style={{ color: tone.color, background: tone.bg, border: `1px solid ${tone.border}`, padding: "0 8px" }}
          title={note || label}
        >
          {label}
        </span>
        {note ? (
          <span className="text-xs leading-4 max-w-full" style={{ color: "var(--hi-muted,#686359)" }}>
            {note}
          </span>
        ) : null}
      </span>
    );
  }
  if (loading) return <span style={{ color: "var(--hi-muted,#686359)" }}>Checking</span>;
  if (error) return <span style={{ color: "var(--hi-muted,#686359)" }}>Unavailable</span>;
  return <span style={{ color: "var(--hi-muted,#686359)" }}>—</span>;
}
