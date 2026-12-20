import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import ToolPageLayout from "../components/ToolPageLayout";
import EmbedThisLink from "../components/EmbedThisLink";
import TeamLogo from "../components/TeamLogo";
import ShareKit from "../components/ShareKit";
import { EmptyState } from "../components/enhanced/EnhancedUi";
import { powerRankingsShare } from "../lib/shareKit";
import { teamSlug } from "../lib/identity";
import {
  deskNote,
  movementBetween,
  pacificWeekKey,
  priorWeek,
  rankMap,
  rankPowerTeams,
  readPowerArchive,
  snapshotWeek,
  upsertPowerWeek,
  writePowerArchive,
  type Movement,
  type PowerFeed,
  type PowerRankRow,
  type PowerWeek,
} from "../lib/powerRankings";

function browserStorage(): Storage | null {
  try {
    if (typeof localStorage === "undefined") return null;
    return localStorage;
  } catch {
    return null;
  }
}

function isPowerFeed(value: unknown): value is PowerFeed {
  if (typeof value !== "object" || value === null) return false;
  const body = value as { ok?: unknown; reason?: unknown; teams?: unknown; seasonLabel?: unknown };
  if (body.ok === false) return typeof body.reason === "string";
  return body.ok === true && typeof body.seasonLabel === "string" && Array.isArray(body.teams);
}

function usePowerFeed() {
  const [feed, setFeed] = useState<PowerFeed | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/power-rankings", { headers: { Accept: "application/json" } });
      const body: unknown = await response.json().catch(() => null);
      if (!isPowerFeed(body)) {
        throw new Error("Power rankings did not come back in a readable form.");
      }
      if (!response.ok && body.ok === false) {
        setFeed(body);
        setError(body.reason);
        return;
      }
      setFeed(body);
      setError(body.ok ? null : null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Power rankings are unavailable.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  return { feed, loading, error, refresh };
}

function MovementMark({ movement }: { movement: Movement }) {
  if (movement.kind === "up" || movement.kind === "down") {
    const up = movement.kind === "up";
    const label = `${up ? "Up" : "Down"} ${movement.spots} from last week`;
    return (
      <span className="text-sm font-semibold tabular-nums" style={{ color: up ? "var(--hi-success, #1B7A45)" : "var(--hi-danger, #9B2C2C)" }} aria-label={label}>
        {up ? "↑" : "↓"} {movement.spots}
      </span>
    );
  }
  if (movement.kind === "entered") {
    return <span className="text-sm font-semibold" style={{ color: "var(--hi-ink-secondary, #3F3C36)" }}>New</span>;
  }
  const label = movement.kind === "flat" ? "Unchanged from last week" : "No prior week";
  return (
    <span className="text-sm font-semibold" style={{ color: "var(--hi-muted, #686359)" }} aria-label={label}>
      —
    </span>
  );
}

function BoardRow({ row, movement }: { row: PowerRankRow; movement: Movement }) {
  return (
    <li
      className="rounded-2xl border px-4 py-5 sm:px-5"
      style={{ background: "var(--hi-surface, #FFFFFF)", borderColor: "var(--hi-control-border, #827C70)" }}
    >
      <div className="flex items-start gap-3">
        <p className="display-heading text-2xl leading-none w-10 shrink-0 pt-1 text-center" style={{ color: "var(--hi-brand, #C8102E)" }}>
          {row.rank}
        </p>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <MovementMark movement={movement} />
            <TeamLogo team={row.team} size={28} />
            <Link
              href={`/team/${teamSlug(row.team)}`}
              className="display-heading text-xl leading-tight inline-flex items-center min-h-11"
              style={{ color: "var(--hi-text, #14120B)" }}
            >
              {row.name}
            </Link>
          </div>
          <p className="text-sm mt-1" style={{ color: "var(--hi-muted, #686359)" }}>
            {row.wins}-{row.losses}
            {" · "}
            {row.margin > 0 ? "+" : ""}
            {row.margin.toFixed(1)} per game
            {" · "}
            Last 10 {row.last10}
            {row.streak ? ` · ${row.streak}` : ""}
          </p>
          <p className="text-base mt-2" style={{ color: "var(--hi-text, #14120B)" }}>
            {deskNote(row, movement)}
          </p>
        </div>
      </div>
    </li>
  );
}

export default function PowerRankings() {
  const { feed, loading, error, refresh } = usePowerFeed();
  const [archive, setArchive] = useState<PowerWeek[]>([]);
  const [archiveSaved, setArchiveSaved] = useState(true);
  const [selectedWeek, setSelectedWeek] = useState<string | null>(null);
  const now = useMemo(() => new Date(), [feed?.fetchedAt]);
  const currentKey = pacificWeekKey(now);

  const liveRows = useMemo(() => {
    if (!feed?.ok) return null;
    try {
      return rankPowerTeams(feed.teams);
    } catch {
      return null;
    }
  }, [feed]);

  useEffect(() => {
    if (!feed?.ok || !liveRows) return;
    const storage = browserStorage();
    const existing = readPowerArchive(storage);
    const week = snapshotWeek(liveRows, feed.seasonLabel, now);
    const next = upsertPowerWeek(existing, week);
    setArchiveSaved(writePowerArchive(storage, next));
    setArchive(next);
  }, [feed, liveRows, now]);

  const seasonLabel = feed?.ok ? feed.seasonLabel : "";
  const weeks = archive.filter((week) => week.seasonLabel === seasonLabel);
  const viewingKey = selectedWeek && weeks.some((week) => week.weekKey === selectedWeek) ? selectedWeek : currentKey;
  const viewing = weeks.find((week) => week.weekKey === viewingKey) ?? null;
  const rows = viewing?.rows ?? liveRows;
  const priorRanks = rankMap(priorWeek(weeks, seasonLabel, viewingKey));
  const hasPrior = priorRanks.size > 0;

  const held = feed?.ok === false ? feed.reason : null;

  return (
    <ToolPageLayout
      subtitle="WEEKLY BOARD"
      title="Power Rankings"
      sectionLabel="All 30 teams"
      description="Every team, ranked from the ESPN record, point differential per game, and last-10 record. The note under each club is written from those numbers."
      heroMeta={feed?.ok ? `${feed.seasonLabel} · ESPN standings` : "ESPN standings"}
      breadcrumbs={[{ label: "Today's desk", href: "/" }, { label: "Power Rankings" }]}
      maxWidth="full"
    >
      <p className="text-sm mb-4" style={{ color: "var(--hi-muted, #686359)" }}>
        Half the score is win percentage, 30 percent is point differential scaled across the league, and 20 percent is the last-10 win percentage. Ties break on point differential, then win percentage, then team code.
      </p>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mb-6">
        <Link
          href="/awards"
          className="inline-flex items-center min-h-11 text-sm font-semibold"
          style={{ color: "var(--hi-accent-text, #1D4E89)" }}
        >
          MVP and Rookie of the Year races
        </Link>
        <EmbedThisLink widget="power-rankings" />
      </div>

      {loading ? (
        <p role="status" className="text-sm" style={{ color: "var(--hi-muted, #686359)" }}>
          Loading this week's board from ESPN…
        </p>
      ) : null}

      {!loading && error && !feed ? (
        <EmptyState kicker="Held" title="The board is waiting on ESPN" body={error}>
          <button type="button" onClick={() => void refresh()} className="inline-flex items-center min-h-11 px-4 rounded-full text-sm font-semibold" style={{ background: "var(--hi-cta, #14120B)", color: "var(--hi-cta-ink, #F6F4EF)" }}>
            Retry
          </button>
        </EmptyState>
      ) : null}

      {!loading && held ? (
        <EmptyState kicker="Held" title="No ranking until the table is complete" body={held} footnote="Nothing is filled in when record, point differential, or last 10 is missing.">
          <button type="button" onClick={() => void refresh()} className="inline-flex items-center min-h-11 px-4 rounded-full text-sm font-semibold" style={{ background: "var(--hi-cta, #14120B)", color: "var(--hi-cta-ink, #F6F4EF)" }}>
            Retry
          </button>
        </EmptyState>
      ) : null}

      {!loading && feed?.ok && !rows ? (
        <EmptyState kicker="Held" title="The board is incomplete" body="ESPN did not return a full 30-team table, so nothing is ranked." />
      ) : null}

      {rows ? (
        <>
          <div className="flex gap-2 overflow-x-auto pb-2 mb-4" role="tablist" aria-label="Stored weeks">
            <button
              type="button"
              role="tab"
              aria-selected={viewingKey === currentKey}
              onClick={() => setSelectedWeek(null)}
              className="shrink-0 inline-flex items-center justify-center min-h-11 px-5 rounded-full text-sm font-semibold leading-none border"
              style={{
                borderColor: "var(--hi-control-border, #827C70)",
                background: viewingKey === currentKey ? "var(--hi-cta, #14120B)" : "var(--hi-surface, #FFFFFF)",
                color: viewingKey === currentKey ? "var(--hi-cta-ink, #F6F4EF)" : "var(--hi-text, #14120B)",
              }}
            >
              This week
            </button>
            {weeks
              .filter((week) => week.weekKey !== currentKey)
              .sort((a, b) => b.weekKey.localeCompare(a.weekKey))
              .map((week) => (
                <button
                  key={week.weekKey}
                  type="button"
                  role="tab"
                  aria-selected={viewingKey === week.weekKey}
                  onClick={() => setSelectedWeek(week.weekKey)}
                  className="shrink-0 inline-flex items-center justify-center min-h-11 px-5 rounded-full text-sm font-semibold leading-none border"
                  style={{
                    borderColor: "var(--hi-control-border, #827C70)",
                    background: viewingKey === week.weekKey ? "var(--hi-cta, #14120B)" : "var(--hi-surface, #FFFFFF)",
                    color: viewingKey === week.weekKey ? "var(--hi-cta-ink, #F6F4EF)" : "var(--hi-text, #14120B)",
                  }}
                >
                  {week.weekLabel}
                </button>
              ))}
          </div>
          <ShareKit payload={powerRankingsShare(rows, seasonLabel)} heading="Share these rankings" />
          {!hasPrior ? (
            <p className="text-sm mb-4" style={{ color: "var(--hi-muted, #686359)" }}>
              No earlier week is stored on this desk yet, so there are no movement arrows. The next Monday starts the comparison.
              {archiveSaved ? "" : " This browser could not keep an archive."}
            </p>
          ) : (
            <p className="text-sm mb-4" style={{ color: "var(--hi-muted, #686359)" }}>
              Arrows compare this board with the previous week stored on this desk.
              {viewing && viewing.weekKey !== currentKey ? " You are reading a stored week." : ""}
            </p>
          )}
          <ol className="space-y-4" aria-label="Power rankings">
            {rows.map((row) => (
              <BoardRow key={row.team} row={row} movement={movementBetween(row.rank, priorRanks.get(row.team), hasPrior)} />
            ))}
          </ol>
        </>
      ) : null}
    </ToolPageLayout>
  );
}
