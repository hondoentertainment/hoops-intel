import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useSearchParams } from "wouter";
import ToolPageLayout from "../components/ToolPageLayout";
import EmbedThisLink from "../components/EmbedThisLink";
import TeamLogo from "../components/TeamLogo";
import ShareKit from "../components/ShareKit";
import { EmptyState } from "../components/enhanced/EnhancedUi";
import { playoffPictureShare } from "../lib/shareKit";
import { teamName } from "../lib/identity";
import {
  PLAYOFF_PICTURE_METHOD,
  PLAYOFF_PICTURE_RUNS,
  decodePins,
  encodePins,
  encodePictureSearch,
  formatMeanWins,
  formatShare,
  readPicturePinParam,
  readPictureTeam,
  simulatePlayoffPicture,
  teamsFromStandings,
  type RemainingGame,
  type SeedShare,
} from "../lib/playoffPicture";
import { fetchSeasonSchedule, type SeasonSchedule } from "../lib/seasonSchedule";
import { zoneLabel, type NbaStandings } from "../lib/standings";
import { useStandings } from "../lib/useStandings";

const focusRing =
  "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--hi-focus,#1D4E89)]";

const NEXT_GAMES = 8;

function tipLabel(date: string): string {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

function ShareBar({ width, tone }: { width: number; tone: "brand" | "muted" | "soft" }) {
  const background =
    tone === "brand" ? "var(--hi-brand,#C8102E)" : tone === "muted" ? "var(--hi-text-secondary,#686359)" : "var(--hi-border-soft,#E4E0D6)";
  return <div style={{ width: `${Math.max(0, Math.min(100, width))}%`, background }} />;
}

function ResultCard({ row }: { row: SeedShare }) {
  return (
    <li className="enhanced-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <a href={`/team/${row.team.toLowerCase()}`} className={`inline-flex items-center gap-2 min-h-11 font-bold ${focusRing}`} style={{ color: "var(--hi-text,#14120B)", fontFamily: "var(--hi-font-display)" }}>
            <TeamLogo team={row.team} size={20} />
            <span className="truncate">{row.name}</span>
          </a>
          <p className="mt-1 text-sm" style={{ color: "var(--hi-text-secondary,#686359)" }}>
            Now {row.wins}-{row.losses} · usual seed {row.modalSeed} · {zoneLabel(row.zone)} · avg wins {formatMeanWins(row.meanWins)}
          </p>
        </div>
      </div>
      <div
        className="mt-3 flex h-3 overflow-hidden rounded-full"
        role="img"
        aria-label={`${row.name}: top six ${formatShare(row.playoff)}, play-in ${formatShare(row.playIn)}, out ${formatShare(row.out)}`}
      >
        <ShareBar width={row.playoff * 100} tone="brand" />
        <ShareBar width={row.playIn * 100} tone="muted" />
        <ShareBar width={row.out * 100} tone="soft" />
      </div>
      <dl className="mt-3 grid grid-cols-3 gap-2 text-sm">
        <div>
          <dt style={{ color: "var(--hi-text-secondary,#686359)" }}>Top 6</dt>
          <dd className="mono-data font-semibold" style={{ color: "var(--hi-text,#14120B)" }}>{formatShare(row.playoff)}</dd>
        </div>
        <div>
          <dt style={{ color: "var(--hi-text-secondary,#686359)" }}>Play-in</dt>
          <dd className="mono-data font-semibold" style={{ color: "var(--hi-text,#14120B)" }}>{formatShare(row.playIn)}</dd>
        </div>
        <div>
          <dt style={{ color: "var(--hi-text-secondary,#686359)" }}>Out</dt>
          <dd className="mono-data font-semibold" style={{ color: "var(--hi-text,#14120B)" }}>{formatShare(row.out)}</dd>
        </div>
      </dl>
    </li>
  );
}

function ConferenceSeeds({ title, rows }: { title: string; rows: NbaStandings["east"] }) {
  return (
    <section aria-labelledby={`seeds-${title}`}>
      <h2 id={`seeds-${title}`} className="enhanced-kicker mb-3">
        {title}
      </h2>
          <ol className="flex flex-col gap-2">
        {[...rows].sort((a, b) => a.seed - b.seed).map((row) => (
          <li key={row.team}>
            <a
              href={`/team/${row.team.toLowerCase()}`}
              className={`flex items-center justify-between gap-3 min-h-11 rounded-lg px-1 ${focusRing}`}
              style={{ color: "var(--hi-text,#14120B)" }}
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <span className="mono-data w-6 shrink-0">{row.seed}</span>
                <TeamLogo team={row.team} size={18} />
                <span className="truncate font-semibold">{row.shortName || row.name}</span>
              </span>
              <span className="mono-data text-sm shrink-0" style={{ color: "var(--hi-text-secondary,#686359)" }}>
                {row.wins}-{row.losses} · {zoneLabel(row.zone)}
              </span>
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function PlayoffPicture() {
  const standings = useStandings();
  const [params, setParams] = useSearchParams();
  const [schedule, setSchedule] = useState<SeasonSchedule | null>(null);
  const [scheduleError, setScheduleError] = useState<string | null>(null);
  const [scheduleLoading, setScheduleLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);
  const [copied, setCopied] = useState(false);

  const standingsStamp = standings.data?.fetchedAt ?? 0;

  useEffect(() => {
    if (!standingsStamp) {
      if (!standings.loading) setScheduleLoading(false);
      return;
    }
    let active = true;
    // Drop the previous slate before the new one arrives. A fresh standings
    // table already includes games that finished while this tab was hidden.
    setSchedule(null);
    setScheduleError(null);
    setScheduleLoading(true);
    fetchSeasonSchedule()
      .then((next) => {
        if (!active) return;
        setSchedule(next);
        setScheduleError(null);
      })
      .catch(() => {
        if (!active) return;
        setSchedule(null);
        setScheduleError("Remaining schedule is unavailable");
      })
      .finally(() => {
        if (active) setScheduleLoading(false);
      });
    return () => {
      active = false;
    };
  }, [standingsStamp, standings.loading]);

  useEffect(() => {
    if (!schedule?.complete) return;
    const raw = readPicturePinParam(params.toString());
    const kept = decodePins(raw, schedule.games);
    const requested = raw.split(",").map((part) => part.trim()).filter(Boolean);
    if (requested.length === Object.keys(kept).length && encodePins(kept) === requested.sort().join(",")) return;
    const teamCode = readPictureTeam(params.toString()) || "";
    setParams(new URLSearchParams(encodePictureSearch(teamCode, kept).replace(/^\?/, "")));
  }, [schedule, params, setParams]);

  const teams = standings.data ? teamsFromStandings(standings.data) : null;
  const games = schedule?.complete ? schedule.games : [];
  const requestedTeam = readPictureTeam(params.toString());
  const team = requestedTeam || teams?.[0]?.team || "";
  const pins = useMemo(() => decodePins(readPicturePinParam(params.toString()), games), [params, games]);

  const picture = useMemo(() => {
    if (!teams || !schedule?.complete) return null;
    return simulatePlayoffPicture({
      teams,
      games,
      pins,
      iterations: PLAYOFF_PICTURE_RUNS,
    });
  }, [teams, games, pins, schedule?.complete]);

  const write = (nextTeam: string, nextPins: Record<string, string>) => {
    setCopied(false);
    setParams(new URLSearchParams(encodePictureSearch(nextTeam, nextPins).replace(/^\?/, "")));
  };

  const focusedGames = games.filter((game) => game.home === team || game.away === team);
  const visibleGames = showAll ? focusedGames : focusedGames.slice(0, NEXT_GAMES);

  const setWinner = (game: RemainingGame, winner: string | null) => {
    const next = { ...pins };
    if (!winner || next[game.id] === winner) delete next[game.id];
    else next[game.id] = winner;
    write(team, next);
  };

  return (
    <ToolPageLayout
      subtitle="TOOLS"
      sectionLabel="Seeding picture"
      title="Playoff picture"
      description="Start from the ESPN standings and the remaining regular-season schedule. Pin a result, or leave games open and run a simple simulation. The shares are how often each seed group came up. They are not betting odds."
      heroMeta={standings.data ? `${standings.data.seasonLabel} · ESPN` : "ESPN standings and schedule"}
      maxWidth="xl"
      breadcrumbs={[{ label: "Today's desk", href: "/" }, { label: "Tools", href: "/tools" }, { label: "Playoff picture" }]}
    >
      <div data-testid="playoff-picture" className="flex flex-col gap-8">
        <EmbedThisLink widget="playoff-picture" />
        <section className="enhanced-card p-4 sm:p-6" aria-labelledby="playoff-method">
          <h2 id="playoff-method" className="text-xl font-bold mb-3" style={{ fontFamily: "var(--hi-font-display)", color: "var(--hi-text,#14120B)" }}>
            How this picture is built
          </h2>
          <ol className="list-decimal pl-5 flex flex-col gap-2 text-sm" style={{ color: "var(--hi-text,#14120B)" }}>
            {PLAYOFF_PICTURE_METHOD.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>

        {standings.loading ? (
          <p role="status" style={{ color: "var(--hi-text-secondary,#686359)" }}>Loading the ESPN standings…</p>
        ) : null}
        {standings.error && !standings.data ? (
          <EmptyState
            compact
            kicker="Standings"
            title="Standings are unavailable"
            body="This picture starts from the ESPN standings table. That feed did not load, so there is no record to simulate from."
          >
            <button type="button" className={`desk-section-pill ${focusRing}`} onClick={() => void standings.refresh()}>
              Try standings again
            </button>
          </EmptyState>
        ) : null}

        {standings.data ? (
          <section aria-labelledby="espn-seeds">
            <h2 id="espn-seeds" className="text-xl font-bold mb-1" style={{ fontFamily: "var(--hi-font-display)", color: "var(--hi-text,#14120B)" }}>
              ESPN seeds right now
            </h2>
            <p className="mb-4 text-sm" style={{ color: "var(--hi-text-secondary,#686359)" }}>
              {standings.data.seasonLabel}
              {standings.data.stale ? " · last complete table, not a fresh pull" : ""}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <ConferenceSeeds title="East" rows={standings.data.east} />
              <ConferenceSeeds title="West" rows={standings.data.west} />
            </div>
          </section>
        ) : null}

        {scheduleLoading ? (
          <p role="status" style={{ color: "var(--hi-text-secondary,#686359)" }}>Loading the remaining regular-season schedule…</p>
        ) : null}
        {scheduleError ? (
          <EmptyState
            compact
            kicker="Schedule"
            title="Remaining schedule is unavailable"
            body="The seeding run needs every club’s remaining regular-season games from ESPN. That feed did not load, so no games were invented."
          />
        ) : null}
        {schedule && !schedule.complete ? (
          <EmptyState
            compact
            kicker="Schedule"
            title="The schedule is incomplete"
            body={`ESPN returned ${schedule.teamsReporting} of 30 regular-season schedules. Missing games are left out, and the simulation stays off rather than guessing them.`}
          />
        ) : null}

        {picture && teams ? (
          <section aria-labelledby="picture-runs" className="flex flex-col gap-6">
            <div>
              <h2 id="picture-runs" className="text-xl font-bold mb-1" style={{ fontFamily: "var(--hi-font-display)", color: "var(--hi-text,#14120B)" }}>
                Rest of the season
              </h2>
              <p className="text-sm" style={{ color: "var(--hi-text-secondary,#686359)" }}>
                {picture.iterations.toLocaleString("en-US")} runs · {picture.gamesUsed.toLocaleString("en-US")} games left
                {picture.gamesUsed === 0 ? " · the slate is finished, so seeds match the standings order" : ""}
                {picture.pinsApplied > 0 ? ` · ${picture.pinsApplied} pinned` : ""}
                {schedule?.seasonLabel ? ` · ${schedule.seasonLabel}` : ""}
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <label className="block flex-1" htmlFor="picture-team">
                <span className="enhanced-kicker">Set results for</span>
                <select
                  id="picture-team"
                  className={`desk-field mt-2 text-base outline-none ${focusRing}`}
                  value={team}
                  onChange={(event) => {
                    setShowAll(false);
                    write(event.target.value, pins);
                  }}
                >
                  <optgroup label="East">
                    {teams.filter((row) => row.conf === "east").map((row) => (
                      <option key={row.team} value={row.team}>{row.team} · {teamName(row.team)}</option>
                    ))}
                  </optgroup>
                  <optgroup label="West">
                    {teams.filter((row) => row.conf === "west").map((row) => (
                      <option key={row.team} value={row.team}>{row.team} · {teamName(row.team)}</option>
                    ))}
                  </optgroup>
                </select>
              </label>
              <div className="flex flex-wrap gap-2">
                <button type="button" className={`desk-section-pill ${focusRing}`} onClick={() => write(team, {})}>
                  Clear pins
                </button>
                <button
                  type="button"
                  className={`desk-section-pill ${focusRing}`}
                  onClick={() => {
                    navigator.clipboard?.writeText(window.location.href).then(
                      () => setCopied(true),
                      () => setCopied(false),
                    );
                  }}
                >
                  {copied ? "Link copied" : "Copy link"}
                </button>
              </div>
            </div>

            {focusedGames.length === 0 ? (
              <p className="text-sm" style={{ color: "var(--hi-text-secondary,#686359)" }}>
                ESPN lists no remaining regular-season games for {team}.
              </p>
            ) : (
              <ul className="flex flex-col gap-3" data-testid="picture-games">
                {visibleGames.map((game) => (
                  <GameRow key={game.id} game={game} team={team} winner={pins[game.id] ?? ""} onPick={setWinner} />
                ))}
              </ul>
            )}
            {focusedGames.length > NEXT_GAMES ? (
              <button type="button" className={`desk-section-pill self-start ${focusRing}`} onClick={() => setShowAll((open) => !open)}>
                {showAll ? "Show the next games" : `Show all ${focusedGames.length} remaining`}
              </button>
            ) : null}

            <div className="flex flex-wrap gap-4 text-sm" style={{ color: "var(--hi-text,#14120B)" }}>
              <span className="inline-flex items-center gap-2"><span className="inline-block h-3 w-3 rounded-sm" style={{ background: "var(--hi-brand,#C8102E)" }} aria-hidden />Top 6</span>
              <span className="inline-flex items-center gap-2"><span className="inline-block h-3 w-3 rounded-sm" style={{ background: "var(--hi-text-secondary,#686359)" }} aria-hidden />Play-in</span>
              <span className="inline-flex items-center gap-2"><span className="inline-block h-3 w-3 rounded-sm" style={{ background: "var(--hi-border-soft,#E4E0D6)", border: "1px solid var(--hi-control-border,#827C70)" }} aria-hidden />Out</span>
            </div>

            <ShareKit
              payload={playoffPictureShare({
                east: picture.east,
                west: picture.west,
                seasonLabel: standings.data?.seasonLabel,
                pins,
                games,
                team,
              })}
              heading="Share this picture"
            />
            <ConferenceResults title="East seeding share" rows={picture.east} />
            <ConferenceResults title="West seeding share" rows={picture.west} />
          </section>
        ) : null}
      </div>
    </ToolPageLayout>
  );
}

function ConferenceResults({ title, rows }: { title: string; rows: SeedShare[] }) {
  const id = title.toLowerCase().replace(/\s+/g, "-");
  return (
    <section aria-labelledby={id}>
      <h3 id={id} className="enhanced-kicker mb-3">{title}</h3>
      <ul className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {rows.map((row) => (
          <ResultCard key={row.team} row={row} />
        ))}
      </ul>
    </section>
  );
}

function GameRow({
  game,
  team,
  winner,
  onPick,
}: {
  game: RemainingGame;
  team: string;
  winner: string;
  onPick: (game: RemainingGame, winner: string | null) => void;
}) {
  const home = team === game.home;
  const opponent = home ? game.away : game.home;
  const spot = home ? "vs" : "at";
  return (
    <li className="enhanced-card p-4">
      <p className="text-sm mb-3" style={{ color: "var(--hi-text-secondary,#686359)" }}>
        {tipLabel(game.date)} · {spot} {opponent}
      </p>
      <div className="flex flex-wrap gap-2">
        <PinButton active={winner === team} tone="pin" onClick={() => onPick(game, team)}>
          {team} wins
        </PinButton>
        <PinButton active={winner === opponent} tone="pin" onClick={() => onPick(game, opponent)}>
          {opponent} wins
        </PinButton>
        <PinButton active={!winner} tone="open" onClick={() => onPick(game, null)}>
          Simulate
        </PinButton>
      </div>
    </li>
  );
}

function PinButton({
  active,
  tone,
  onClick,
  children,
}: {
  active: boolean;
  tone: "pin" | "open";
  onClick: () => void;
  children: ReactNode;
}) {
  const pinned = active && tone === "pin";
  const open = active && tone === "open";
  return (
    <button
      type="button"
      aria-pressed={active}
      className={`min-h-11 px-4 rounded-full border text-sm font-semibold ${focusRing}`}
      style={{
        borderColor: pinned || open ? "var(--hi-text,#14120B)" : "var(--hi-control-border,#827C70)",
        background: pinned ? "var(--hi-brand,#C8102E)" : "var(--hi-surface,#fff)",
        color: pinned ? "#fff" : "var(--hi-text,#14120B)",
        boxShadow: open ? "inset 0 0 0 1px var(--hi-text,#14120B)" : undefined,
      }}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
