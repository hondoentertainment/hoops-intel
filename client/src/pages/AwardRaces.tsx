import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import ToolPageLayout from "../components/ToolPageLayout";
import EmbedThisLink from "../components/EmbedThisLink";
import TeamLogo from "../components/TeamLogo";
import ShareKit from "../components/ShareKit";
import { EmptyState } from "../components/enhanced/EnhancedUi";
import { awardsShare } from "../lib/shareKit";
import {
  MVP_MIN_GAMES,
  ROOKIE_MIN_GAMES,
  rankRace,
  readAwardArchive,
  snapshotRace,
  threadFor,
  upsertRaceSnapshot,
  writeAwardArchive,
  type AwardFeed,
  type AwardFeedHold,
  type RaceBeat,
  type RaceCandidate,
  type RaceId,
  type RaceSnapshot,
} from "../lib/awardRaces";
import { playerSlug, teamSlug } from "../lib/identity";
import { pacificWeekKey, weekLabel } from "../lib/powerRankings";

function browserStorage(): Storage | null {
  try {
    if (typeof localStorage === "undefined") return null;
    return localStorage;
  } catch {
    return null;
  }
}

function isHold(value: unknown): value is AwardFeedHold {
  if (typeof value !== "object" || value === null) return false;
  const body = value as { ok?: unknown; reason?: unknown };
  return body.ok === false && typeof body.reason === "string";
}

function isAwardFeed(value: unknown): value is AwardFeed {
  if (typeof value !== "object" || value === null) return false;
  const body = value as { ok?: unknown; players?: unknown };
  return body.ok === true && Array.isArray(body.players);
}

function useAwardFeed() {
  const [feed, setFeed] = useState<AwardFeed | AwardFeedHold | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/award-races", { headers: { Accept: "application/json" } });
      const body: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const reason = isHold(body) ? body.reason : "Award races are unavailable.";
        setError(reason);
        setFeed(isHold(body) ? body : null);
        return;
      }
      if (isHold(body)) {
        setFeed(body);
        setError(null);
        return;
      }
      if (!isAwardFeed(body)) throw new Error("Award races did not come back in a readable form.");
      setFeed(body);
      setError(null);
    } catch (err) {
      setFeed(null);
      setError(err instanceof Error ? err.message : "Award races are unavailable.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  return { feed, loading, error, refresh };
}

function RaceList({ rows }: { rows: RaceCandidate[] }) {
  return (
    <ol className="space-y-4" aria-label="Race board">
      {rows.map((row) => (
        <li
          key={row.id}
          className="rounded-2xl border px-4 py-5 sm:px-5"
          style={{ background: "var(--hi-surface, #FFFFFF)", borderColor: "var(--hi-control-border, #827C70)" }}
        >
          <div className="flex items-start gap-3">
            <p className="display-heading text-2xl leading-none w-10 shrink-0 pt-1 text-center" style={{ color: "var(--hi-brand, #C8102E)" }}>
              {row.rank}
            </p>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <TeamLogo team={row.team} size={28} />
                <Link
                  href={`/player/${playerSlug(row.name)}`}
                  className="display-heading text-xl leading-tight inline-flex items-center min-h-11"
                  style={{ color: "var(--hi-text, #14120B)" }}
                >
                  {row.name}
                </Link>
                <Link
                  href={`/team/${teamSlug(row.team)}`}
                  className="text-sm font-semibold inline-flex items-center min-h-11"
                  style={{ color: "var(--hi-accent-text, #1D4E89)" }}
                >
                  {row.team}
                </Link>
              </div>
              <p className="text-base mt-1" style={{ color: "var(--hi-text, #14120B)" }}>
                {row.line}
              </p>
              <p className="text-sm mt-1" style={{ color: "var(--hi-muted, #686359)" }}>
                Desk score {row.score.toFixed(1)} · {row.games} games · team win percentage {row.winPct.toFixed(3).replace(/^0/, "")}
                {" · "}
                {row.spg.toFixed(1)} steals, {row.bpg.toFixed(1)} blocks, {row.tov.toFixed(1)} turnovers per game
              </p>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}

function Thread({ beats }: { beats: RaceBeat[] }) {
  if (!beats.length) {
    return (
      <p className="text-sm" style={{ color: "var(--hi-muted, #686359)" }}>
        The thread starts when this desk stores a week. Earlier weeks are not filled in.
      </p>
    );
  }
  return (
    <ol className="space-y-3" aria-label="Season thread">
      {beats.map((beat) => (
        <li key={beat.weekKey} className="border-l-2 pl-4" style={{ borderColor: "var(--hi-brand, #C8102E)" }}>
          <p className="text-base" style={{ color: "var(--hi-text, #14120B)" }}>
            {beat.text}
          </p>
        </li>
      ))}
    </ol>
  );
}

function RaceSection({
  id,
  title,
  kicker,
  minimum,
  held,
  rows,
  omitted,
  beats,
}: {
  id: string;
  title: string;
  kicker: string;
  minimum: number;
  held: string | null;
  rows: RaceCandidate[];
  omitted: number;
  beats: RaceBeat[];
}) {
  return (
    <section aria-labelledby={id} className="mb-10">
      <p className="enhanced-kicker mb-2">{kicker}</p>
      <h2 id={id} className="display-heading text-3xl mb-2" style={{ color: "var(--hi-text, #14120B)" }}>
        {title}
      </h2>
      <p className="text-sm mb-4" style={{ color: "var(--hi-muted, #686359)" }}>
        Desk score is points, rebounds, assists, steals, and blocks per game, minus turnovers, multiplied by 0.5 plus the team win percentage. Minimum {minimum} games. The top 10 are shown.
      </p>
      {held ? (
        <EmptyState kicker="Held" title="This race is waiting on a complete table" body={held} compact />
      ) : (
        <>
          <RaceList rows={rows} />
          {omitted > 0 ? (
            <p className="text-sm mt-3" style={{ color: "var(--hi-muted, #686359)" }}>
              {omitted} {omitted === 1 ? "player was" : "players were"} left off because their team was not on the ESPN standings table.
            </p>
          ) : null}
          <h3 className="display-heading text-xl mt-6 mb-3" style={{ color: "var(--hi-text, #14120B)" }}>
            The thread
          </h3>
          <Thread beats={beats} />
        </>
      )}
    </section>
  );
}

export default function AwardRaces() {
  const { feed, loading, error, refresh } = useAwardFeed();
  const [archive, setArchive] = useState<RaceSnapshot[]>([]);
  const [archiveSaved, setArchiveSaved] = useState(true);
  const ready = feed?.ok === true ? feed : null;
  const now = useMemo(() => new Date(), [ready?.fetchedAt]);
  const weekKey = pacificWeekKey(now);

  const boards = useMemo(() => {
    if (!ready?.winPct) return null;
    const winPct = new Map(Object.entries(ready.winPct));
    const mvp = rankRace(ready.players, winPct, { minGames: MVP_MIN_GAMES, rookiesOnly: false });
    const rookie = ready.rookieRosterComplete
      ? rankRace(ready.players, winPct, { minGames: ROOKIE_MIN_GAMES, rookiesOnly: true })
      : null;
    return { mvp, rookie };
  }, [ready]);

  useEffect(() => {
    if (!ready || !boards) return;
    const storage = browserStorage();
    let next = readAwardArchive(storage);
    const label = weekLabel(weekKey);
    const savedAt = now.getTime();
    const season = ready.seasonLabel ?? "";
    const mvpSnap = snapshotRace("mvp", boards.mvp.ranked, season, weekKey, label, savedAt);
    const rookieSnap = boards.rookie ? snapshotRace("rookie", boards.rookie.ranked, season, weekKey, label, savedAt) : null;
    if (mvpSnap) next = upsertRaceSnapshot(next, mvpSnap);
    if (rookieSnap) next = upsertRaceSnapshot(next, rookieSnap);
    setArchiveSaved(writeAwardArchive(storage, next));
    setArchive(next);
  }, [ready, boards, now, weekKey]);

  const season = ready?.seasonLabel ?? "";
  const beats = (race: RaceId) => threadFor(archive, race, season);

  const mvpHeld = !ready
    ? null
    : ready.standingsReason
      ? ready.standingsReason
      : boards && boards.mvp.ranked.length === 0
        ? `No qualified player has ${MVP_MIN_GAMES} games on the ESPN table.`
        : null;
  const rookieHeld = !ready
    ? null
    : !ready.rookieRosterComplete
      ? "ESPN roster experience did not load for every team, so the rookie race is held. A player is a rookie only when the roster lists zero years of experience."
      : ready.standingsReason
        ? ready.standingsReason
        : boards?.rookie && boards.rookie.ranked.length === 0
          ? `No player with zero years of ESPN experience has ${ROOKIE_MIN_GAMES} games on the statistics table.`
          : null;

  const feedHold = feed && feed.ok === false ? feed.reason : null;

  return (
    <ToolPageLayout
      subtitle="SEASON THREAD"
      title="Award races"
      sectionLabel="MVP and Rookie of the Year"
      description="Two season-long boards ranked from ESPN counting stats and each team's win percentage. The thread under each race is written from the weeks this desk has stored."
      heroMeta={ready?.seasonLabel ? `${ready.seasonLabel} · ESPN` : "ESPN season statistics"}
      breadcrumbs={[{ label: "Today's desk", href: "/" }, { label: "Award races" }]}
      maxWidth="full"
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mb-6">
        <Link
          href="/power-rankings"
          className="inline-flex items-center min-h-11 text-sm font-semibold"
          style={{ color: "var(--hi-accent-text, #1D4E89)" }}
        >
          Weekly power rankings
        </Link>
        <EmbedThisLink widget="awards-ladder" />
      </div>
      {!archiveSaved && ready ? (
        <p className="text-sm mb-4" style={{ color: "var(--hi-muted, #686359)" }}>
          This browser could not keep the season thread. Today's board is still live.
        </p>
      ) : null}

      {loading ? (
        <p role="status" className="text-sm" style={{ color: "var(--hi-muted, #686359)" }}>
          Loading season statistics from ESPN…
        </p>
      ) : null}

      {!loading && (error || feedHold) && !ready ? (
        <EmptyState kicker="Held" title="The races are waiting on ESPN" body={feedHold || error || "Award races are unavailable."}>
          <button type="button" onClick={() => void refresh()} className="inline-flex items-center min-h-11 px-4 rounded-full text-sm font-semibold" style={{ background: "var(--hi-cta, #14120B)", color: "var(--hi-cta-ink, #F6F4EF)" }}>
            Retry
          </button>
        </EmptyState>
      ) : null}

      {ready && !boards ? (
        <EmptyState
          kicker="Held"
          title="The races need team records"
          body={ready.standingsReason ?? "ESPN standings did not include a win percentage, so the desk score is held."}
          footnote="The formula uses each team's win percentage. It is not replaced with a league-average guess."
        >
          <button type="button" onClick={() => void refresh()} className="inline-flex items-center min-h-11 px-4 rounded-full text-sm font-semibold" style={{ background: "var(--hi-cta, #14120B)", color: "var(--hi-cta-ink, #F6F4EF)" }}>
            Retry
          </button>
        </EmptyState>
      ) : null}

      {ready && boards ? (
        <>
          {boards.mvp.ranked.length > 0 || (boards.rookie?.ranked.length ?? 0) > 0 ? (
            <ShareKit
              payload={awardsShare({
                mvp: boards.mvp.ranked,
                rookie: boards.rookie?.ranked ?? [],
                seasonLabel: ready.seasonLabel ?? undefined,
              })}
              heading="Share these races"
            />
          ) : null}
          <RaceSection
            id="mvp-race"
            kicker="Most valuable player"
            title="MVP race"
            minimum={MVP_MIN_GAMES}
            held={mvpHeld}
            rows={boards.mvp.ranked}
            omitted={boards.mvp.omittedTeam}
            beats={beats("mvp")}
          />
          <RaceSection
            id="rookie-race"
            kicker="Rookie of the Year"
            title="Rookie of the Year race"
            minimum={ROOKIE_MIN_GAMES}
            held={rookieHeld}
            rows={boards.rookie?.ranked ?? []}
            omitted={boards.rookie?.omittedTeam ?? 0}
            beats={beats("rookie")}
          />
        </>
      ) : null}
    </ToolPageLayout>
  );
}
