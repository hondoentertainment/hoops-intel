import { useEffect, useMemo, useState } from "react";
import ToolPageLayout from "../components/ToolPageLayout";
import TeamLogo from "../components/TeamLogo";
import ShareKit from "../components/ShareKit";
import EmbedThisLink from "../components/EmbedThisLink";
import {
  canonicalTeam,
  displayDateFromYyyymmdd,
  gameHasKeyInjuries,
  gameMatchesQuery,
  isListedStatus,
  nbaTodayYyyymmdd,
  parseDateQuery,
  parsePlayerHealthView,
  playerMatchesQuery,
  shiftYyyymmdd,
  type PlayerHealthGame,
  type PlayerHealthPayload,
  type PlayerHealthPlayer,
  type PlayerHealthStatus,
  type PlayerHealthTeamRow,
  type PlayerHealthTeamSide,
  type PlayerHealthView,
} from "../lib/playerHealth";
import { calendarFromGameId, getGameCenterById } from "../lib/gameCenter";
import { playerHealthShare } from "../lib/shareKit";
import { usePlayerHealth } from "../lib/usePlayerHealth";
import { canonicalizePlayerHealthPayload } from "../lib/playerAvailability";

const focusRing =
  "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--hi-focus,#1D4E89)]";

type ViewId = PlayerHealthView;
type GameFilter = "all" | "key";
type TeamSort = "availability" | "injured";
type ConferenceFilter = "all" | "East" | "West";
type StatusFilter = "all" | "injured" | "healthy" | "Out" | "Day-to-Day";

const PAPER = "#F6F4EF";
const MUTED = "#686359";
const BORDER = "#827C70";
const ACCENT = "#C8102E";
const INK = "#14120B";
const CARD = "#FFFFFF";
const cardPad = { padding: "14px 16px" } as const;
const kpiPad = { padding: "10px 14px" } as const;
const controlPad = { padding: "0 14px" } as const;

function readSearch(): URLSearchParams {
  if (typeof window === "undefined") return new URLSearchParams();
  return new URLSearchParams(window.location.search);
}

function readInitialTeam(): string {
  const team = canonicalTeam(readSearch().get("team") || "");
  return team || "all";
}

function readSelection() {
  const params = readSearch();
  const match = /^([a-z]{2,4})-([a-z]{2,4})(?:-(\d{8}))?$/i.exec(params.get("game")?.trim() ?? "");
  const gameDate = match?.[3] ? parseDateQuery(calendarFromGameId(match[0])?.iso) : null;
  const date = parseDateQuery(params.get("date")) ?? gameDate ?? nbaTodayYyyymmdd();
  // Game Center links carry the slate date in the ID. An explicit date wins over an old link.
  const gameId = match && (!match[3] || gameDate === date)
    ? [canonicalTeam(match[1]), canonicalTeam(match[2]), gameDate].filter(Boolean).join("-")
    : "";
  const explicit = params.get("view");
  const defaultView: ViewId = !gameId && readInitialTeam() !== "all" ? "players" : "games";
  return { date, gameId, view: explicit ? parsePlayerHealthView(explicit) : defaultView };
}

function writePlayerHealthUrl(date: string, view: ViewId, gameId?: string) {
  if (typeof window === "undefined") return;
  const params = readSearch();
  params.set("date", date);
  params.set("view", view);
  if (gameId) params.set("game", gameId);
  else params.delete("game");
  window.history.replaceState({}, "", `${window.location.pathname}?${params.toString()}`);
  window.dispatchEvent(new Event("popstate"));
}

function localStamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function tipoffLabel(game: PlayerHealthGame): string {
  if (game.status && !/scheduled|am|pm/i.test(game.status) && game.status !== "Scheduled") {
    return game.status;
  }
  if (!game.tipoff) return game.status || "Tip TBD";
  const date = new Date(game.tipoff);
  if (Number.isNaN(date.getTime())) return game.status || "Tip TBD";
  return date.toLocaleString(undefined, { weekday: "short", hour: "numeric", minute: "2-digit" });
}

function statusTone(status: PlayerHealthStatus): { color: string; bg: string; border: string } {
  if (status === "Out") return { color: "#9B2C2C", bg: "#F8E6E8", border: "#C8102E" };
  if (status === "Healthy") return { color: "#1B7A45", bg: "#E5F4EB", border: "#1B7A45" };
  return { color: "#7C2D12", bg: "#F8EBD9", border: "#8A5A00" };
}

function StatusBadge({ status }: { status: PlayerHealthStatus }) {
  const tone = statusTone(status);
  return (
    <span
      className="inline-flex items-center min-h-8 rounded-full text-[11px] font-bold uppercase tracking-[0.06em]"
      style={{ color: tone.color, background: tone.bg, border: `1px solid ${tone.border}`, padding: "0 8px" }}
    >
      {status}
    </span>
  );
}

function PlayerLink({ player }: { player: PlayerHealthPlayer }) {
  return (
    <a href={`/player/${player.slug}`} className={`font-semibold underline break-words ${focusRing}`} style={{ color: INK }}>
      {player.name}
    </a>
  );
}

function TeamChip({ abbr, color = INK }: { abbr: string; color?: string }) {
  return (
    <a
      href={`/team/${abbr.toLowerCase()}`}
      className={`hi-team-chip ${focusRing}`}
      style={{ color }}
      data-testid="player-health-team-chip"
    >
      {abbr}
    </a>
  );
}

function ListedPlayerRow({ player }: { player: PlayerHealthPlayer }) {
  return (
    <li className="flex flex-col gap-1 min-w-0" style={{ borderTop: "1px solid #E4E0D6", padding: "10px 0" }}>
      <div className="flex flex-wrap items-center gap-2 min-w-0">
        <PlayerLink player={player} />
        <StatusBadge status={player.status} />
        {player.position ? (
          <span className="text-xs" style={{ color: MUTED }}>
            {player.position}
          </span>
        ) : null}
      </div>
      <p className="text-sm break-words" style={{ color: MUTED }}>
        {[player.injuryType, player.shortComment].filter(Boolean).join(" · ") || "Listed on the ESPN injury report"}
      </p>
      {player.returnDate ? (
        <p className="text-xs" style={{ color: MUTED }}>
          Return {player.returnDate}
        </p>
      ) : null}
    </li>
  );
}

function TeamHealthColumn({
  side,
  expanded,
  onToggle,
}: {
  side: PlayerHealthTeamSide;
  expanded: boolean;
  onToggle: () => void;
}) {
  return (
    <section className="min-w-0 rounded-xl" style={{ background: PAPER, border: `1px solid ${BORDER}`, ...cardPad }}>
      <div className="flex items-center gap-2 min-w-0">
        <TeamLogo team={side.abbr} size={28} />
        <div className="min-w-0">
          <TeamChip abbr={side.abbr} />
          <p className="text-xs truncate" style={{ color: MUTED }}>
            {side.name}
          </p>
        </div>
      </div>
      <p className="mt-2 text-sm" style={{ color: INK }}>
        {side.healthyCount} healthy · {side.injuredCount} listed · {side.outCount} out · {side.dtdCount} day-to-day
      </p>
      {side.listedPlayers.length === 0 ? (
        <p className="mt-2 text-sm" style={{ color: MUTED }}>
          No players listed on the ESPN injury report.
        </p>
      ) : (
        <ul className="mt-1 list-none m-0 p-0">
          {side.listedPlayers.map((player) => (
            <ListedPlayerRow key={`${side.abbr}-${player.id}`} player={player} />
          ))}
        </ul>
      )}
      <button
        type="button"
        onClick={onToggle}
        className={`mt-2 min-h-11 rounded-lg text-sm font-semibold ${focusRing}`}
        style={{ border: `1px solid ${BORDER}`, background: CARD, color: INK, ...controlPad }}
        aria-expanded={expanded}
      >
        {expanded ? "Hide healthy roster" : `Show ${side.healthyCount} healthy players`}
      </button>
      {expanded ? (
        <ul className="mt-2 list-none m-0 p-0">
          {side.healthyPlayers.map((player) => (
            <li key={`${side.abbr}-healthy-${player.id}`} className="min-h-11 flex items-center min-w-0">
              <PlayerLink player={player} />
              {player.position ? (
                <span className="ml-2 text-xs" style={{ color: MUTED }}>
                  {player.position}
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

function GameCard({ game }: { game: PlayerHealthGame }) {
  const [openAway, setOpenAway] = useState(false);
  const [openHome, setOpenHome] = useState(false);
  const gameCenter = getGameCenterById(game.id);
  return (
    <article
      className="rounded-2xl min-w-0 overflow-hidden"
      style={{ background: CARD, border: `1px solid ${BORDER}`, padding: "16px" }}
      data-testid="player-health-game"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between min-w-0">
        <div className="min-w-0">
          <h2 className="text-xl font-semibold break-words" style={{ fontFamily: "var(--hi-font-display)", color: INK }}>
            {game.away.abbr} @ {game.home.abbr}
          </h2>
          <p className="text-sm" style={{ color: MUTED }}>
            {tipoffLabel(game)}
            {game.broadcast ? ` · ${game.broadcast}` : ""}
          </p>
        </div>
        {gameCenter ? (
          <a
            href={`/game/${game.id}`}
            className={`min-h-11 inline-flex items-center text-sm font-semibold underline ${focusRing}`}
            style={{ color: ACCENT }}
          >
            Game Center
          </a>
        ) : (
          <a
            href="/tonight"
            className={`min-h-11 inline-flex items-center text-sm font-semibold underline ${focusRing}`}
            style={{ color: ACCENT }}
          >
            Tonight's slate
          </a>
        )}
      </div>
      <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3 min-w-0">
        <TeamHealthColumn side={game.away} expanded={openAway} onToggle={() => setOpenAway((value) => !value)} />
        <TeamHealthColumn side={game.home} expanded={openHome} onToggle={() => setOpenHome((value) => !value)} />
      </div>
    </article>
  );
}

function Kpi({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="min-w-0 min-h-[4.75rem] rounded-xl flex flex-col justify-between" style={{ background: CARD, border: `1px solid ${BORDER}`, ...kpiPad }}>
      <p className="text-[11px] font-bold uppercase tracking-[0.08em] leading-4" style={{ color: MUTED }}>
        {label}
      </p>
      <p className="text-2xl font-semibold tabular-nums" style={{ fontFamily: "var(--hi-font-display)", color: INK }}>
        {value}
      </p>
    </div>
  );
}

function ViewSwitcher({ view, onChange }: { view: ViewId; onChange: (view: ViewId) => void }) {
  const items: { id: ViewId; label: string }[] = [
    { id: "games", label: "By Game" },
    { id: "teams", label: "By Team" },
    { id: "players", label: "All Active Players" },
  ];
  return (
    <div className="flex flex-wrap gap-2" role="tablist" aria-label="Player health views">
      {items.map((item) => {
        const active = view === item.id;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={`min-h-11 rounded-full text-sm font-semibold ${focusRing}`}
            style={{
              border: `1px solid ${active ? ACCENT : BORDER}`,
              background: active ? ACCENT : CARD,
              color: active ? "#FFFFFF" : INK,
              padding: "0 16px",
            }}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

function ByGameView({
  data,
  date,
  onDate,
  gameId,
}: {
  data: PlayerHealthPayload | null;
  date: string;
  onDate: (date: string) => void;
  gameId?: string;
}) {
  const today = nbaTodayYyyymmdd();
  const tomorrow = shiftYyyymmdd(today, 1);
  const [filter, setFilter] = useState<GameFilter>("all");
  const [query, setQuery] = useState("");
  const games = (data?.games ?? []).filter((game) => {
    if (gameId && game.id !== gameId && `${game.away.abbr}-${game.home.abbr}` !== gameId) return false;
    if (filter === "key" && !gameHasKeyInjuries(game)) return false;
    return gameMatchesQuery(game, query);
  });

  return (
    <div className="flex flex-col gap-4 min-w-0" data-testid={data ? "player-health-by-game" : "player-health-controls"}>
      <div className="flex flex-col gap-3 min-w-0">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onDate(today)}
            className={`min-h-11 rounded-lg text-sm font-semibold ${focusRing}`}
            style={{ border: `1px solid ${date === today ? ACCENT : BORDER}`, background: CARD, color: INK, ...controlPad }}
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => onDate(tomorrow)}
            className={`min-h-11 rounded-lg text-sm font-semibold ${focusRing}`}
            style={{ border: `1px solid ${date === tomorrow ? ACCENT : BORDER}`, background: CARD, color: INK, ...controlPad }}
          >
            Tomorrow
          </button>
          <label className="min-h-11 inline-flex items-center gap-2 text-sm" style={{ color: MUTED }}>
            Date
            <input
              type="date"
              value={`${date.slice(0, 4)}-${date.slice(4, 6)}-${date.slice(6, 8)}`}
              onChange={(event) => {
                const next = parseDateQuery(event.target.value);
                if (next) onDate(next);
              }}
              className={`min-h-11 px-2 rounded-lg ${focusRing}`}
              style={{ border: `1px solid ${BORDER}`, background: CARD, color: INK, padding: "0 12px" }}
            />
          </label>
        </div>
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["all", "All Games"],
              ["key", "Only Games with Key Injuries"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setFilter(id);
                if (id === "all") setQuery("");
                if (gameId) onDate(date);
              }}
              aria-pressed={!gameId && filter === id}
              className={`min-h-11 rounded-lg text-sm font-semibold ${focusRing}`}
              style={{ border: `1px solid ${!gameId && filter === id ? ACCENT : BORDER}`, background: CARD, color: INK, ...controlPad }}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="block min-w-0">
          <span className="sr-only">Search team or player</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search team or player"
            className={`w-full min-h-11 rounded-lg ${focusRing}`}
            style={{ border: `1px solid ${BORDER}`, background: CARD, color: INK, padding: "0 12px" }}
          />
        </label>
      </div>
      {data && <GameSlate data={data} games={games} />}
    </div>
  );
}

function GameSlate({ data, games }: { data: PlayerHealthPayload; games: PlayerHealthGame[] }) {
  return (
    <>
      {data.slateNotice ? (
        <p className="text-sm rounded-xl" role="status" style={{ background: "#F8EBD9", color: "#7C2D12", border: `1px solid ${BORDER}`, ...cardPad }}>
          {data.slateNotice}
        </p>
      ) : (
        <p className="text-sm" style={{ color: MUTED }}>
          ESPN slate for {displayDateFromYyyymmdd(data.slateDate)}
        </p>
      )}
      <ShareKit payload={playerHealthShare(data)} heading="Share this slate" />
      {games.length === 0 ? (
        <p className="text-sm" style={{ color: MUTED }}>
          No games match this filter.
        </p>
      ) : (
        games.map((game) => <GameCard key={game.id} game={game} />)
      )}
    </>
  );
}

function ByTeamView({
  teams,
  onOpenTeam,
}: {
  teams: PlayerHealthTeamRow[];
  onOpenTeam: (abbr: string) => void;
}) {
  const [conference, setConference] = useState<ConferenceFilter>("all");
  const [sort, setSort] = useState<TeamSort>("availability");
  const [open, setOpen] = useState<string | null>(null);
  const rows = useMemo(() => {
    const filtered = teams.filter((team) => conference === "all" || team.conference === conference);
    return [...filtered].sort((a, b) =>
      sort === "availability"
        ? a.availabilityPct - b.availabilityPct || b.injuredCount - a.injuredCount
        : b.injuredCount - a.injuredCount || a.availabilityPct - b.availabilityPct,
    );
  }, [conference, sort, teams]);

  return (
    <div className="flex flex-col gap-3 min-w-0" data-testid="player-health-by-team">
      <div className="flex flex-wrap gap-2">
        {(["all", "East", "West"] as const).map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setConference(id)}
            className={`min-h-11 rounded-lg text-sm font-semibold ${focusRing}`}
            style={{ border: `1px solid ${conference === id ? ACCENT : BORDER}`, background: CARD, color: INK, ...controlPad }}
          >
            {id === "all" ? "All" : id}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setSort("availability")}
          className={`min-h-11 rounded-lg text-sm font-semibold ${focusRing}`}
          style={{ border: `1px solid ${sort === "availability" ? ACCENT : BORDER}`, background: CARD, color: INK, ...controlPad }}
        >
          Sort by availability
        </button>
        <button
          type="button"
          onClick={() => setSort("injured")}
          className={`min-h-11 rounded-lg text-sm font-semibold ${focusRing}`}
          style={{ border: `1px solid ${sort === "injured" ? ACCENT : BORDER}`, background: CARD, color: INK, ...controlPad }}
        >
          Sort by injured
        </button>
      </div>
      <ul className="list-none m-0 p-0 flex flex-col gap-2">
        {rows.map((team) => (
          <li key={team.abbr} className="rounded-xl min-w-0" style={{ background: CARD, border: `1px solid ${BORDER}`, ...cardPad }}>
            <button
              type="button"
              onClick={() => setOpen((current) => (current === team.abbr ? null : team.abbr))}
              className={`w-full text-left min-h-11 ${focusRing}`}
              aria-expanded={open === team.abbr}
            >
              <div className="flex items-center gap-2 min-w-0">
                <TeamLogo team={team.abbr} size={28} />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold truncate" style={{ color: INK }}>
                    {team.name}
                  </p>
                  <p className="text-xs" style={{ color: MUTED }}>
                    {team.conference} · {team.healthyCount} healthy · {team.outCount} out · {team.dtdCount} day-to-day
                  </p>
                </div>
                <span className="text-sm font-semibold tabular-nums" style={{ color: INK }}>
                  {team.availabilityPct}%
                </span>
              </div>
              <div className="mt-2 h-2 rounded-full overflow-hidden" style={{ background: "#E4E0D6" }} aria-hidden>
                <div className="h-full" style={{ width: `${Math.max(0, Math.min(100, team.availabilityPct))}%`, background: ACCENT }} />
              </div>
            </button>
            {open === team.abbr ? (
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onOpenTeam(team.abbr)}
                  className={`min-h-11 rounded-lg text-sm font-semibold ${focusRing}`}
                  style={{ border: `1px solid ${BORDER}`, background: PAPER, color: INK, ...controlPad }}
                >
                  Open {team.abbr} roster
                </button>
                <a
                  href={`/team/${team.abbr.toLowerCase()}`}
                  className={`min-h-11 inline-flex items-center rounded-lg text-sm font-semibold underline ${focusRing}`}
                  style={{ color: ACCENT, ...controlPad }}
                >
                  Team page
                </a>
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

function PlayersView({
  players,
  teamFilter,
  onTeamFilter,
}: {
  players: PlayerHealthPlayer[];
  teamFilter: string;
  onTeamFilter: (team: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [conference, setConference] = useState<ConferenceFilter>("all");
  const teams = useMemo(() => [...new Set(players.map((player) => player.teamAbbr))].sort(), [players]);
  const rows = useMemo(() => {
    return players
      .filter((player) => {
        if (teamFilter !== "all" && player.teamAbbr !== teamFilter) return false;
        if (conference !== "all" && player.conference !== conference) return false;
        if (status === "injured" && !isListedStatus(player.status)) return false;
        if (status === "healthy" && player.status !== "Healthy") return false;
        if (status === "Out" && player.status !== "Out") return false;
        if (status === "Day-to-Day" && player.status !== "Day-to-Day") return false;
        return playerMatchesQuery(player, query);
      })
      .sort((a, b) => Number(isListedStatus(b.status)) - Number(isListedStatus(a.status)) || a.name.localeCompare(b.name));
  }, [conference, players, query, status, teamFilter]);

  return (
    <div className="flex flex-col gap-3 min-w-0" data-testid="player-health-players">
      <label className="block min-w-0">
        <span className="sr-only">Search by name or injury</span>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by name or injury"
          className={`w-full min-h-11 rounded-lg ${focusRing}`}
          style={{ border: `1px solid ${BORDER}`, background: CARD, color: INK, padding: "0 12px" }}
        />
      </label>
      <div className="flex flex-wrap gap-2">
        {(
          [
            ["all", "All"],
            ["injured", "Injured"],
            ["healthy", "Healthy"],
            ["Out", "Out"],
            ["Day-to-Day", "Day-to-Day"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setStatus(id)}
            className={`min-h-11 rounded-lg text-sm font-semibold ${focusRing}`}
            style={{ border: `1px solid ${status === id ? ACCENT : BORDER}`, background: CARD, color: INK, ...controlPad }}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {(["all", "East", "West"] as const).map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setConference(id)}
            className={`min-h-11 rounded-lg text-sm font-semibold ${focusRing}`}
            style={{ border: `1px solid ${conference === id ? ACCENT : BORDER}`, background: CARD, color: INK, ...controlPad }}
          >
            {id === "all" ? "All conferences" : id}
          </button>
        ))}
        <label className="min-h-11 inline-flex items-center gap-2 text-sm" style={{ color: MUTED }}>
          Team
          <select
            value={teamFilter}
            onChange={(event) => onTeamFilter(event.target.value)}
            className={`min-h-11 px-2 rounded-lg ${focusRing}`}
            style={{ border: `1px solid ${BORDER}`, background: CARD, color: INK, padding: "0 12px" }}
          >
            <option value="all">All teams</option>
            {teams.map((abbr) => (
              <option key={abbr} value={abbr}>
                {abbr}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="text-sm" style={{ color: MUTED }}>
        {rows.length} players
      </p>
      <ul className="list-none m-0 p-0">
        {rows.map((player) => (
          <li
            key={`${player.teamAbbr}-${player.id}`}
            className="flex flex-col gap-1 min-w-0"
            style={{ borderTop: "1px solid #E4E0D6", padding: "12px 0" }}
          >
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <PlayerLink player={player} />
              <StatusBadge status={player.status} />
              <TeamChip abbr={player.teamAbbr} color={MUTED} />
            </div>
            {isListedStatus(player.status) ? (
              <p className="text-sm break-words" style={{ color: MUTED }}>
                {[player.injuryType, player.shortComment, player.returnDate ? `Return ${player.returnDate}` : null]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            ) : (
              <p className="text-sm" style={{ color: MUTED }}>
                {player.position || "Active"} · available
              </p>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function PlayerHealth() {
  const [{ date, view, gameId }, setSelection] = useState(readSelection);
  const [teamFilter, setTeamFilter] = useState(readInitialTeam);
  const health = usePlayerHealth(date);
  const data = health.data ? canonicalizePlayerHealthPayload(health.data) : null;
  const { loading, error, refresh } = health;

  const changeDate = (next: string) => writePlayerHealthUrl(next, view);
  const changeView = (next: ViewId) => writePlayerHealthUrl(date, next, gameId);

  useEffect(() => {
    const syncFromUrl = () => setSelection(readSelection());
    window.addEventListener("popstate", syncFromUrl);
    return () => window.removeEventListener("popstate", syncFromUrl);
  }, []);

  return (
    <ToolPageLayout
      subtitle="PLAYER HEALTH"
      title="Player Health Dashboard"
      sectionLabel="Live availability"
      description="Choose a date to see the NBA matchups. Rosters and injuries come from the current ESPN report, even for past games."
      heroMeta={data ? `Updated ${localStamp(data.updatedAt)}` : "Live ESPN rosters and injuries"}
      breadcrumbs={[{ label: "Today's desk", href: "/" }, { label: "Injuries", href: "/injuries" }, { label: "Player health" }]}
      maxWidth="full"
    >
      <div className="flex flex-col gap-3 min-w-0 overflow-x-hidden" data-testid="player-health-page">
        {data?.warnings?.length ? (
          <p
            className="text-sm rounded-xl"
            role="status"
            data-testid="player-health-warnings"
            style={{ background: "#F8EBD9", color: "#7C2D12", border: `1px solid ${BORDER}`, ...cardPad }}
          >
            Incomplete ESPN data: {data.warnings.join(" · ")}. Availability counts may be short until the missing feed returns.
          </p>
        ) : null}

        {data ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            <Kpi label="Active Players" value={data.summary.totalActive} />
            <Kpi label="Healthy / Available" value={data.summary.healthy} />
            <Kpi label="Listed on Injury Report" value={data.summary.listed} />
            <Kpi label="Out / Unavailable" value={data.summary.out} />
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <ViewSwitcher view={view} onChange={changeView} />
          <EmbedThisLink widget="player-health" />
        </div>

        {loading ? (
          <p className="text-sm" role="status" style={{ color: MUTED }}>
            {data ? "Updating live ESPN availability…" : "Loading live ESPN availability…"}
          </p>
        ) : null}
        {error ? (
          <div className="rounded-xl" role="alert" style={{ border: `1px solid ${BORDER}`, background: CARD, ...cardPad }}>
            <p className="text-sm" style={{ color: INK }}>
              {error}
            </p>
            <button
              type="button"
              onClick={() => void refresh()}
              className={`mt-2 min-h-11 rounded-lg text-sm font-semibold ${focusRing}`}
              style={{ border: `1px solid ${BORDER}`, background: PAPER, color: INK, ...controlPad }}
            >
              Retry
            </button>
          </div>
        ) : null}

        {view === "games" ? <ByGameView data={data} date={date} onDate={changeDate} gameId={gameId} /> : null}
        {data && view === "teams" ? (
          <ByTeamView
            teams={data.teams}
            onOpenTeam={(abbr) => {
              setTeamFilter(abbr);
              changeView("players");
            }}
          />
        ) : null}
        {data && view === "players" ? (
          <PlayersView players={data.players} teamFilter={teamFilter} onTeamFilter={setTeamFilter} />
        ) : null}
      </div>
    </ToolPageLayout>
  );
}
