import { useMemo, useState } from "react";
import EditorialShell from "../components/EditorialShell";
import { CampDeskEmpty } from "../components/enhanced/CampDeskUi";
import { EmptyState, InjuryChip, PageHero } from "../components/enhanced/EnhancedUi";
import { matchesPlayerQuery, readQueryParam } from "../lib/playerToolLinks";
import { editionContextDeskLabel, isOffseasonDesk, liveWireMonthGateClosed } from "../lib/deskMode";
import { deskStaleNote, lastUpdatedStamp } from "../lib/dataTrust";
import { injuryCounts } from "../lib/enhancedDesk";
import { deskInjuryUpdates } from "../lib/injuryFeed";
import { fantasyAlerts, pulseEdition, pulseIndex } from "../lib/pulseData";
import { slugify } from "../lib/searchUtils";
import TeamLogo from "../components/TeamLogo";
import { listedPlayersFromHealth, MORNING_WIRE_LABEL, playerHealthHref, playerHealthInjuryFeedIncomplete } from "../lib/playerAvailability";
import { usePlayerHealth } from "../lib/usePlayerHealth";

// ═══════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════

type FilterType = "all" | "out" | "questionable" | "high-impact";

// ═══════════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════════

const statusLabel = (status: string): string => {
  switch (status.toLowerCase()) {
    case "out": return "OUT";
    case "questionable": return "QUESTIONABLE";
    case "day-to-day": return "DAY-TO-DAY";
    case "probable": return "PROBABLE";
    default: return status.toUpperCase();
  }
};

const statusStyles = (status: string): { color: string; bg: string; border: string } => {
  switch (status.toLowerCase()) {
    case "out":
      return { color: "#F43F5E", bg: "rgba(244,63,94,0.12)", border: "rgba(244,63,94,0.3)" };
    case "questionable":
      return { color: "#F59E0B", bg: "rgba(245,158,11,0.12)", border: "rgba(245,158,11,0.3)" };
    case "day-to-day":
      return { color: "#EAB308", bg: "rgba(234,179,8,0.12)", border: "rgba(234,179,8,0.3)" };
    default:
      return { color: "#10B981", bg: "rgba(16,185,129,0.12)", border: "rgba(16,185,129,0.3)" };
  }
};

// Impact rating derived from the injury data's impact field
const impactRating = (impact: string): number => {
  switch (impact?.toLowerCase()) {
    case "high": return 9;
    case "medium": return 5;
    case "low": return 2;
    default: return 5;
  }
};

const impactBarColor = (rating: number): string => {
  if (rating >= 8) return "#F43F5E";
  if (rating >= 5) return "#F59E0B";
  return "#10B981";
};

const impactBarBg = (rating: number): string => {
  if (rating >= 8) return "rgba(244,63,94,0.15)";
  if (rating >= 5) return "rgba(245,158,11,0.15)";
  return "rgba(16,185,129,0.15)";
};

// Fantasy action mapped from fantasyAlerts data
const fantasyActionForPlayer = (playerName: string): { action: string; color: string; bg: string } | null => {
  const alert = fantasyAlerts.find(
    (a) => a.player.toLowerCase() === playerName.toLowerCase()
  );
  if (!alert) return null;
  const actionMap: Record<string, { color: string; bg: string }> = {
    add: { color: "#10B981", bg: "rgba(16,185,129,0.12)" },
    stream: { color: "#10B981", bg: "rgba(16,185,129,0.12)" },
    hold: { color: "#9CA3AF", bg: "rgba(156,163,175,0.12)" },
    drop: { color: "#F43F5E", bg: "rgba(244,63,94,0.12)" },
    monitor: { color: "#F59E0B", bg: "rgba(245,158,11,0.12)" },
  };
  const key = alert.action.toLowerCase();
  const style = actionMap[key] || actionMap.hold;
  return { action: alert.action.toUpperCase(), ...style };
};

// Who steps up — look for matching player in pulseIndex or fantasyAlerts
const replacementInfo = (injury: (typeof deskInjuryUpdates)[0]): { name: string; role: string } | null => {
  // Check fantasyAlerts for replacement players on the same team
  const teamAlert = fantasyAlerts.find(
    (a) =>
      a.team.toUpperCase() === injury.team.toUpperCase() &&
      a.player.toLowerCase() !== injury.player.toLowerCase() &&
      (a.action === "add" || a.action === "stream")
  );
  if (teamAlert) {
    return {
      name: teamAlert.player,
      role: teamAlert.reason.split(".")[0],
    };
  }

  // Fallback: check pulseIndex for same team
  const pulsePlayer = pulseIndex.find(
    (p) =>
      p.team.toUpperCase() === injury.team.toUpperCase() &&
      p.player.toLowerCase() !== injury.player.toLowerCase()
  );
  if (pulsePlayer) {
    return {
      name: pulsePlayer.player,
      role: `Steps into expanded role for ${injury.team}`,
    };
  }

  return null;
};

// ═══════════════════════════════════════════════════════════
// INJURY CARD
// ═══════════════════════════════════════════════════════════

function InjuryCard({ injury }: { injury: (typeof deskInjuryUpdates)[0] }) {
  const ss = statusStyles(injury.status);
  const rating = impactRating(injury.impact);
  const barColor = impactBarColor(rating);
  const barBg = impactBarBg(rating);
  const fantasyAction = fantasyActionForPlayer(injury.player);
  const replacement = replacementInfo(injury);

  // Determine the fantasy badge — if not in fantasyAlerts, derive from status
  const badge = fantasyAction || (() => {
    if (injury.status.toLowerCase() === "out") {
      return { action: "MONITOR", color: "#F59E0B", bg: "rgba(245,158,11,0.12)" };
    }
    return { action: "HOLD", color: "#9CA3AF", bg: "rgba(156,163,175,0.12)" };
  })();

  return (
    <div
      className="rounded-xl overflow-hidden transition-all duration-200"
      style={{
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.08)",
        borderLeft: `3px solid ${ss.color}`,
      }}
    >
      <div className="p-5">
        {/* Header row */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <a
              href={`/player/${slugify(injury.player)}`}
              className="text-base font-bold text-white hover:text-[var(--hi-text)] transition-colors block leading-tight"
            >
              {injury.player}
            </a>
            <div className="flex items-center gap-2 mt-1">
              <a
                href={`/team/${injury.team.toLowerCase()}`}
                className="inline-flex items-center gap-1.5 text-xs px-1.5 py-0.5 rounded hover:bg-white/10 transition-colors"
                style={{ background: "var(--hi-surface-2,#f3f3f0)", color: "var(--hi-muted,#5c5c58)" }}
              >
                <TeamLogo team={injury.team} size={16} />
                {injury.team}
              </a>
            </div>
          </div>
          <span
            className="text-xs font-bold px-2.5 py-1 rounded-full flex-shrink-0"
            style={{ background: ss.bg, color: ss.color, border: `1px solid ${ss.border}` }}
          >
            {statusLabel(injury.status)}
          </span>
        </div>

        {/* Injury description */}
        <div className="mb-1 text-xs font-semibold" style={{ color: "var(--hi-muted,#5c5c58)" }}>
          {injury.injury}
        </div>
        <div className="text-xs leading-relaxed mb-4" style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>
          {injury.timeline}
        </div>

        {/* Impact rating bar */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>
              Team Impact
            </span>
            <span className="text-xs font-bold mono-data" style={{ color: barColor }}>
              {rating}/10
            </span>
          </div>
          <div
            className="h-1.5 rounded-full overflow-hidden"
            style={{ background: "rgba(255,255,255,0.06)" }}
          >
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${(rating / 10) * 100}%`,
                background: barColor,
                boxShadow: `0 0 6px ${barColor}`,
              }}
            />
          </div>
        </div>

        {/* Who steps up */}
        {replacement && (
          <div
            className="rounded-lg p-3 mb-3"
            style={{ background: "rgba(142,200,240,0.06)", border: "1px solid rgba(142,200,240,0.12)" }}
          >
            <div className="text-xs font-semibold mb-1" style={{ color: "rgba(142,200,240,0.7)" }}>
              WHO STEPS UP
            </div>
            <div className="flex items-start gap-2">
              <div className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ background: "var(--hi-accent)" }} />
              <div>
                <a
                  href={`/player/${slugify(replacement.name)}`}
                  className="text-sm font-semibold text-white hover:text-[var(--hi-text)] transition-colors"
                >
                  {replacement.name}
                </a>
                <div className="text-xs mt-0.5 leading-relaxed" style={{ color: "var(--hi-muted,#5c5c58)" }}>
                  {replacement.role}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Fantasy action badge */}
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>
            Fantasy
          </span>
          <span
            className="text-xs font-bold px-3 py-1 rounded-full"
            style={{ background: badge.bg, color: badge.color }}
          >
            {badge.action}
          </span>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// FILTER BUTTON
// ═══════════════════════════════════════════════════════════

function FilterButton({
  label,
  active,
  onClick,
  count,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  count: number;
}) {
  return (
    <button
      onClick={onClick}
      className="desk-section-pill gap-2"
      data-active={active ? "true" : undefined}
    >
      {label}
      <span
        className="rounded-full px-1.5 py-0.5 text-[10px] font-bold"
        style={
          active
            ? { background: "var(--hi-surface-2,#f3f3f0)", color: "var(--hi-text,#0a0a0a)" }
            : { background: "rgba(10,10,10,0.06)", color: "var(--hi-text-secondary,#5c5c58)" }
        }
      >
        {count}
      </span>
    </button>
  );
}

// ═══════════════════════════════════════════════════════════
// INJURY REPORT PAGE
// ═══════════════════════════════════════════════════════════

function formatLiveStamp(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function InjuryReport() {
  const health = usePlayerHealth();
  const incompleteFeed = playerHealthInjuryFeedIncomplete(health.data);
  const liveListed = health.data && !health.error ? listedPlayersFromHealth(health.data) : [];
  const liveReady = Boolean(health.data) && !health.error && (!incompleteFeed || liveListed.length > 0);
  const [club, setClub] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "out" | "dtd">("all");
  const tallies = injuryCounts();
  const liveRows = liveReady ? liveListed : [];
  const clubs = useMemo(() => {
    const source = liveReady ? liveRows.map((row) => row.team) : deskInjuryUpdates.map((row) => row.team);
    return ["all", ...Array.from(new Set(source)).sort()];
  }, [liveReady, liveRows]);
  const playerQuery = readQueryParam("player") || readQueryParam("q");
  const morningRows = deskInjuryUpdates.filter((injury) => {
    if (club !== "all" && injury.team !== club) return false;
    if (playerQuery && !matchesPlayerQuery(playerQuery, injury.player)) return false;
    return true;
  });
  const rows = (liveReady ? liveRows : morningRows.map((injury) => ({
    player: injury.player,
    team: injury.team,
    status: injury.status,
    injury: injury.injury,
    timeline: injury.timeline,
  }))).filter((injury) => {
    if (club !== "all" && injury.team !== club) return false;
    if (playerQuery && !matchesPlayerQuery(playerQuery, injury.player)) return false;
    if (statusFilter === "out" && injury.status.toLowerCase() !== "out") return false;
    if (statusFilter === "dtd" && injury.status.toLowerCase() === "out") return false;
    return true;
  });
  const grouped = useMemo(() => {
    const map = new Map<string, typeof rows>();
    for (const row of rows) {
      const list = map.get(row.team) ?? [];
      list.push(row);
      map.set(row.team, list);
    }
    return [...map.entries()];
  }, [rows]);
  const stale = deskStaleNote();
  const wireHeld = liveWireMonthGateClosed();
  const lastKnown = !liveReady && !health.loading && ((wireHeld && isOffseasonDesk()) || Boolean(stale));
  const morningFallback = !liveReady && (Boolean(health.error) || incompleteFeed);
  const nextClub = () => {
    const idx = clubs.indexOf(club);
    setClub(clubs[(idx + 1) % clubs.length] ?? "all");
  };
  const liveOut = liveRows.filter((row) => row.status === "Out").length;
  const liveDtd = liveRows.filter((row) => row.status !== "Out").length;
  const shortDate = pulseEdition.date.replace(/,.*/, "").replace(/(\w+)\s+(\d+)/, (_, m, d) => {
    const months: Record<string, string> = {
      January: "Jan",
      February: "Feb",
      March: "Mar",
      April: "Apr",
      May: "May",
      June: "Jun",
      July: "Jul",
      August: "Aug",
      September: "Sep",
      October: "Oct",
      November: "Nov",
      December: "Dec",
    };
    return `${months[m] ?? m} ${d}`;
  });

  return (
    <EditorialShell>
      <div className="desk-page-stack">
        <div className="flex flex-col gap-3 min-w-0">
          <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between min-w-0">
            <PageHero
              kicker="Injury wire"
              title={lastKnown ? "Last-known injury report" : "Injury report"}
              description={
                liveReady
                  ? `Live ESPN · ${liveRows.length} listed · ${liveDtd} day-to-day · ${liveOut} out`
                  : `${shortDate} · ${editionContextDeskLabel().toLowerCase()} · ${tallies.dtd} day-to-day · ${tallies.probable} probable · ${tallies.out} out`
              }
              meta={liveReady && health.data ? `Updated ${formatLiveStamp(health.data.updatedAt)}` : lastUpdatedStamp()}
              badge={
                lastKnown ? (
                  <span className="desk-chip" style={{ background: "#fff4e5", color: "#7c2d12" }}>
                    Not live
                  </span>
                ) : liveReady ? (
                  <span className="desk-chip" style={{ background: "#E5F4EB", color: "#1B7A45" }}>
                    Live ESPN
                  </span>
                ) : undefined
              }
            />
            <button
              type="button"
              onClick={nextClub}
              className="text-sm font-medium min-h-11 shrink-0 inline-flex items-end pb-1 self-start"
              style={{ color: "var(--hi-accent-text,#146a8c)" }}
            >
              {club === "all" ? "Filter · all clubs" : `Filter · ${club}`}
            </button>
          </div>
          {lastKnown ? (
            <p className="hi-notice-warn text-sm" role="status" data-testid="injuries-stale-note">
              {stale ?? "Last-known editorial tags. This is not a live injury wire."}
            </p>
          ) : null}
          {morningFallback ? (
            <p className="hi-notice-warn text-sm" role="status" data-testid="injuries-morning-wire-note">
              {MORNING_WIRE_LABEL}. Live ESPN availability is unavailable, so this page is showing this morning's editorial injury wire.
            </p>
          ) : null}
          {incompleteFeed && liveReady ? (
            <p className="hi-notice-warn text-sm" role="status" data-testid="injuries-incomplete-feed-note">
              Injury feed unavailable. Listed players come from ESPN roster notes and may be incomplete.
            </p>
          ) : null}
          {health.loading && !health.data ? (
            <p className="text-sm" role="status" style={{ color: "var(--hi-muted,#686359)" }}>
              Checking live ESPN availability…
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2">
            {(["all", "out", "dtd"] as const).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setStatusFilter(id)}
                className="desk-section-pill min-h-11"
                data-active={statusFilter === id ? "true" : undefined}
              >
                {id === "all" ? "All listed" : id === "out" ? "Out" : "Day-to-Day"}
              </button>
            ))}
          </div>
          <a
            href={playerHealthHref(club !== "all" ? { team: club } : undefined)}
            className="text-sm font-semibold min-h-11 inline-flex items-center underline"
            style={{ color: "#C8102E" }}
          >
            View full Player Health Dashboard by game →
          </a>
        </div>

        {liveReady && deskInjuryUpdates.length > 0 ? (
          <section className="enhanced-card p-4" data-testid="injuries-editorial-highlights">
            <div className="section-label mb-2">Morning wire highlights</div>
            <p className="text-sm mb-3" style={{ color: "var(--hi-muted,#686359)" }}>
              Editorial notes from this morning's edition. Live ESPN statuses below are the current availability.
            </p>
            <ul className="list-none m-0 p-0 flex flex-col gap-2">
              {deskInjuryUpdates.map((injury) => (
                <li key={`${injury.player}-${injury.team}`}>
                  <a href={`/player/${slugify(injury.player)}`} className="min-h-11 inline-flex flex-col justify-center">
                    <span className="text-sm font-semibold hi-title">{injury.player} · {injury.team}</span>
                    <span className="text-sm" style={{ color: "var(--hi-muted,#686359)" }}>
                      {injury.status} · {injury.injury}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {!liveReady && deskInjuryUpdates.length === 0 ? (
          <CampDeskEmpty
            title={wireHeld ? "Injury wire is last-known only" : "No injury tags on this edition"}
            body={
              wireHeld
                ? "No live injury tags on this edition. Desk, tools, archive, and Ask stay live; the injury cron is held until ~Oct 1."
                : "The injury wire is in season. This edition has no tags — Hoops Intel is not inventing availability."
            }
            pill={wireHeld ? "LAST KNOWN" : "WIRE CLEAR"}
          />
        ) : rows.length === 0 ? (
          <EmptyState
            kicker="Injury wire"
            title="No matches"
            body={playerQuery ? `No injury tag matches ${playerQuery}.` : "No injuries match this club filter."}
            pill="CLEAR FILTER"
            pillTone="accent"
            compact
          />
        ) : (
          <div className="flex flex-col gap-4" data-testid="injuries-live-list">
            {grouped.map(([team, teamRows]) => (
              <section key={team} className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-3 min-w-0">
                  <h2 className="text-base font-semibold hi-title">{team}</h2>
                  <a
                    href={playerHealthHref({ team })}
                    className="text-sm font-semibold min-h-11 inline-flex items-center underline"
                    style={{ color: "#C8102E" }}
                  >
                    {team} health
                  </a>
                </div>
                {teamRows.map((injury) => (
                  <a
                    key={`${injury.player}-${injury.team}`}
                    href={`/player/${slugify(injury.player)}`}
                    className="enhanced-card flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-4 p-3.5 min-w-0 overflow-hidden min-h-11"
                  >
                    <div className="w-full sm:w-[220px] shrink-0 min-w-0">
                      <p className="text-base font-semibold leading-6 hi-title text-[var(--hi-text,#0a0a0a)]">{injury.player}</p>
                      <p className="text-sm font-bold tracking-[0.6px] leading-5 hi-accent-text">
                        {injury.team}
                      </p>
                    </div>
                    <div className="self-start">
                      <InjuryChip status={injury.status} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-base font-medium leading-6 hi-title text-[var(--hi-text,#0a0a0a)]">{injury.injury}</p>
                      {injury.timeline ? (
                        <p className="editorial-body mobile-readable mt-1" style={{ color: "var(--hi-muted,#5c5c58)" }}>
                          {injury.timeline}
                        </p>
                      ) : null}
                      {"returnDate" in injury && injury.returnDate ? (
                        <p className="text-sm mt-1" style={{ color: "var(--hi-muted,#686359)" }}>
                          Expected return {injury.returnDate}
                        </p>
                      ) : null}
                    </div>
                  </a>
                ))}
              </section>
            ))}
          </div>
        )}
      </div>
    </EditorialShell>
  );
}
