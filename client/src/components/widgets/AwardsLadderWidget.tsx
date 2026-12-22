import { useEffect, useMemo, useState } from "react";
import type { EmbedSize, EmbedTheme } from "../../lib/embedSnippets";
import {
  MVP_MIN_GAMES,
  ROOKIE_MIN_GAMES,
  rankRace,
  type AwardFeed,
  type AwardFeedHold,
  type RaceCandidate,
} from "../../lib/awardRaces";
import {
  AWARD_LADDER_RACES,
  parseAwardRace,
  rankDpoy,
  SEASON_WIDGET_FLAGSHIP,
  type AwardLadderRace,
} from "../../lib/seasonWidgetOptions";
import SeasonWidgetShell, { SeasonChip, SEASON_SIZE, seasonPalette } from "./SeasonWidgetShell";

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

const RACE_TITLE: Record<AwardLadderRace, string> = {
  mvp: "MVP ladder",
  roy: "Rookie of the Year",
  dpoy: "Defensive Player of the Year",
};

export default function AwardsLadderWidget({
  theme = "light",
  size = "medium",
  race: raceProp,
  onRaceChange,
}: {
  theme?: EmbedTheme;
  size?: EmbedSize;
  race?: AwardLadderRace;
  onRaceChange?: (race: AwardLadderRace) => void;
}) {
  const [internalRace, setInternalRace] = useState<AwardLadderRace>(() => {
    if (typeof window === "undefined") return "mvp";
    return parseAwardRace(new URLSearchParams(window.location.search).get("race"));
  });
  const race = raceProp ?? internalRace;
  const setRace = (next: AwardLadderRace) => {
    setInternalRace(next);
    onRaceChange?.(next);
  };

  const [feed, setFeed] = useState<AwardFeed | AwardFeedHold | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let canceled = false;
    setLoading(true);
    fetch("/api/award-races", { headers: { Accept: "application/json" } })
      .then(async (response) => {
        const body: unknown = await response.json().catch(() => null);
        if (canceled) return;
        if (!response.ok) {
          setError(isHold(body) ? body.reason : "Award races are unavailable.");
          setFeed(isHold(body) ? body : null);
          return;
        }
        if (isHold(body)) {
          setFeed(body);
          setError(body.reason);
          return;
        }
        if (!isAwardFeed(body)) {
          setFeed(null);
          setError("Award races did not come back in a readable form.");
          return;
        }
        setFeed(body);
        setError(null);
      })
      .catch(() => {
        if (!canceled) {
          setFeed(null);
          setError("Award races are unavailable.");
        }
      })
      .finally(() => {
        if (!canceled) setLoading(false);
      });
    return () => {
      canceled = true;
    };
  }, []);

  const ready = feed?.ok === true ? feed : null;
  const board = useMemo(() => {
    if (!ready?.winPct) return null;
    const winPct = new Map(Object.entries(ready.winPct));
    if (race === "mvp") return rankRace(ready.players, winPct, { minGames: MVP_MIN_GAMES, rookiesOnly: false });
    if (race === "roy") {
      if (!ready.rookieRosterComplete) return null;
      return rankRace(ready.players, winPct, { minGames: ROOKIE_MIN_GAMES, rookiesOnly: true });
    }
    return rankDpoy(ready.players, winPct);
  }, [ready, race]);

  const hold =
    error ||
    (ready && !ready.winPct ? ready.standingsReason || "ESPN standings did not include a win percentage." : null) ||
    (race === "roy" && ready && !ready.rookieRosterComplete
      ? "ESPN roster experience did not load for every team, so the rookie race is held."
      : null) ||
    (ready && board && board.ranked.length === 0 ? "No qualified player is on this ESPN board yet." : null);

  const palette = seasonPalette(theme);
  const cfg = SEASON_SIZE[size];
  const maxWidth = size === "large" ? 520 : cfg.maxWidth;
  const limit = size === "small" ? 5 : size === "medium" ? 8 : 10;

  return (
    <SeasonWidgetShell
      theme={theme}
      size={size}
      kicker="Awards ladder"
      title={RACE_TITLE[race]}
      flagshipPath={SEASON_WIDGET_FLAGSHIP["awards-ladder"]}
      maxWidth={maxWidth}
      toolbar={AWARD_LADDER_RACES.map((option) => (
        <SeasonChip
          key={option.id}
          theme={theme}
          label={option.label}
          active={race === option.id}
          onClick={() => setRace(option.id)}
        />
      ))}
      status={loading ? "Loading season statistics from ESPN…" : hold}
    >
      <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 6 }}>
        {(board?.ranked ?? []).slice(0, limit).map((row) => (
          <AwardRow key={row.id} row={row} palette={palette} fontSize={cfg.fontSize} rowPad={cfg.rowPad} />
        ))}
      </ol>
    </SeasonWidgetShell>
  );
}

function AwardRow({
  row,
  palette,
  fontSize,
  rowPad,
}: {
  row: RaceCandidate;
  palette: ReturnType<typeof seasonPalette>;
  fontSize: number;
  rowPad: number;
}) {
  return (
    <li
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: 8,
        minHeight: 44,
        padding: `${rowPad}px 8px`,
        borderRadius: 8,
        background: palette.card,
      }}
    >
      <span style={{ width: 22, flexShrink: 0, fontWeight: 800, color: palette.brand, fontSize, paddingTop: 2 }}>
        {row.rank}
      </span>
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
        <span style={{ display: "block", fontSize: fontSize - 2, color: palette.muted, lineHeight: 1.35, overflowWrap: "anywhere" }}>
          {row.team} · {row.line}
        </span>
      </span>
    </li>
  );
}
