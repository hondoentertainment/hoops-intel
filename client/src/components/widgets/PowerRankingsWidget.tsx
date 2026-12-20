import { useEffect, useMemo, useState } from "react";
import type { EmbedSize, EmbedTheme } from "../../lib/embedSnippets";
import {
  movementBetween,
  pacificWeekKey,
  priorWeek,
  rankMap,
  rankPowerTeams,
  readPowerArchive,
  type Movement,
  type PowerFeed,
  type PowerRankRow,
} from "../../lib/powerRankings";
import {
  parsePowerCount,
  POWER_COUNT_OPTIONS,
  SEASON_WIDGET_FLAGSHIP,
  type PowerCount,
} from "../../lib/seasonWidgetOptions";
import SeasonWidgetShell, { SeasonChip, SEASON_SIZE, seasonPalette } from "./SeasonWidgetShell";

function embedStorage(): Storage | null {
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

function movementLabel(movement: Movement): string {
  if (movement.kind === "up") return `↑${movement.spots}`;
  if (movement.kind === "down") return `↓${movement.spots}`;
  if (movement.kind === "entered") return "New";
  return "—";
}

export default function PowerRankingsWidget({
  theme = "light",
  size = "medium",
  count: countProp,
  onCountChange,
}: {
  theme?: EmbedTheme;
  size?: EmbedSize;
  count?: PowerCount;
  onCountChange?: (count: PowerCount) => void;
}) {
  const [internalCount, setInternalCount] = useState<PowerCount>(() => {
    if (typeof window === "undefined") return 10;
    return parsePowerCount(new URLSearchParams(window.location.search).get("count"));
  });
  const count = countProp ?? internalCount;
  const setCount = (next: PowerCount) => {
    setInternalCount(next);
    onCountChange?.(next);
  };

  const [feed, setFeed] = useState<PowerFeed | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let canceled = false;
    setLoading(true);
    fetch("/api/power-rankings", { headers: { Accept: "application/json" } })
      .then(async (response) => {
        const body: unknown = await response.json().catch(() => null);
        if (canceled) return;
        if (!isPowerFeed(body)) {
          setError("Power rankings did not come back in a readable form.");
          setFeed(null);
          return;
        }
        setFeed(body);
        setError(body.ok ? null : body.reason);
      })
      .catch(() => {
        if (!canceled) {
          setFeed(null);
          setError("Power rankings are unavailable.");
        }
      })
      .finally(() => {
        if (!canceled) setLoading(false);
      });
    return () => {
      canceled = true;
    };
  }, []);

  const rows = useMemo(() => {
    if (!feed?.ok) return null;
    try {
      return rankPowerTeams(feed.teams);
    } catch {
      return null;
    }
  }, [feed]);

  const movement = useMemo(() => {
    if (!feed?.ok || !rows) return { hasPrior: false, prior: new Map<string, number>() };
    const weeks = readPowerArchive(embedStorage());
    const key = pacificWeekKey(new Date());
    const prior = rankMap(priorWeek(weeks, feed.seasonLabel, key));
    return { hasPrior: prior.size > 0, prior };
  }, [feed, rows]);

  const palette = seasonPalette(theme);
  const cfg = SEASON_SIZE[size];
  const visible = rows?.slice(0, count) ?? [];
  const maxWidth = size === "large" ? 520 : cfg.maxWidth;

  return (
    <SeasonWidgetShell
      theme={theme}
      size={size}
      kicker="Power rankings"
      title={`Top ${count}`}
      flagshipPath={SEASON_WIDGET_FLAGSHIP["power-rankings"]}
      maxWidth={maxWidth}
      toolbar={POWER_COUNT_OPTIONS.map((option) => (
        <SeasonChip
          key={option}
          theme={theme}
          label={String(option)}
          active={count === option}
          onClick={() => setCount(option)}
        />
      ))}
      status={
        loading
          ? "Loading this week's board from ESPN…"
          : error || !rows
            ? error || "The board is incomplete, so nothing is ranked."
            : null
      }
    >
      <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 6 }}>
        {visible.map((row) => (
          <PowerRow
            key={row.team}
            row={row}
            movement={movementBetween(row.rank, movement.prior.get(row.team), movement.hasPrior)}
            palette={palette}
            fontSize={cfg.fontSize}
            rowPad={cfg.rowPad}
          />
        ))}
      </ol>
    </SeasonWidgetShell>
  );
}

function PowerRow({
  row,
  movement,
  palette,
  fontSize,
  rowPad,
}: {
  row: PowerRankRow;
  movement: Movement;
  palette: ReturnType<typeof seasonPalette>;
  fontSize: number;
  rowPad: number;
}) {
  const moveColor =
    movement.kind === "up" ? palette.success : movement.kind === "down" ? palette.danger : palette.muted;
  return (
    <li
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        minHeight: 44,
        padding: `${rowPad}px 8px`,
        borderRadius: 8,
        background: palette.card,
      }}
    >
      <span style={{ width: 22, flexShrink: 0, fontWeight: 800, color: palette.brand, fontSize }}>{row.rank}</span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span
          style={{
            display: "block",
            fontWeight: 700,
            fontSize,
            color: palette.ink,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {row.name}
        </span>
        <span style={{ display: "block", fontSize: fontSize - 2, color: palette.muted }}>
          {row.team} · {row.wins}-{row.losses}
        </span>
      </span>
      {movement.kind === "none" ? null : (
        <span style={{ flexShrink: 0, fontWeight: 700, fontSize: fontSize - 1, color: moveColor }} aria-label="Movement">
          {movementLabel(movement)}
        </span>
      )}
    </li>
  );
}
