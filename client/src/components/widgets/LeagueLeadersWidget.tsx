import { useState } from "react";
import type { EmbedSize, EmbedTheme } from "../../lib/embedSnippets";
import { LEADER_PREVIEW, LEADER_QUERIES, type LeaderRow } from "../../lib/leagueLeaders";
import {
  parseLeaderCategory,
  SEASON_WIDGET_FLAGSHIP,
  type LeaderCategory,
} from "../../lib/seasonWidgetOptions";
import { useLeagueLeaders } from "../../lib/useLeagueLeaders";
import SeasonWidgetShell, { SeasonChip, SEASON_SIZE, seasonPalette } from "./SeasonWidgetShell";

const SHORT_LABEL: Record<LeaderCategory, string> = {
  points: "PPG",
  rebounds: "RPG",
  assists: "APG",
  steals: "SPG",
  blocks: "BPG",
};

export default function LeagueLeadersWidget({
  theme = "light",
  size = "medium",
  category: categoryProp,
  onCategoryChange,
}: {
  theme?: EmbedTheme;
  size?: EmbedSize;
  category?: LeaderCategory;
  onCategoryChange?: (category: LeaderCategory) => void;
}) {
  const [internalCategory, setInternalCategory] = useState<LeaderCategory>(() => {
    if (typeof window === "undefined") return "points";
    return parseLeaderCategory(new URLSearchParams(window.location.search).get("category"));
  });
  const category = categoryProp ?? internalCategory;
  const setCategory = (next: LeaderCategory) => {
    setInternalCategory(next);
    onCategoryChange?.(next);
  };

  const { data, loading, error } = useLeagueLeaders();
  const board = data?.categories.find((item) => item.id === category) ?? null;
  const palette = seasonPalette(theme);
  const cfg = SEASON_SIZE[size];
  const maxWidth = size === "large" ? 520 : cfg.maxWidth;
  const limit = size === "large" ? 25 : LEADER_PREVIEW;
  const query = LEADER_QUERIES.find((item) => item.id === category);

  return (
    <SeasonWidgetShell
      theme={theme}
      size={size}
      kicker="League leaders"
      title={query?.label ?? "Qualified per game"}
      flagshipPath={SEASON_WIDGET_FLAGSHIP["league-leaders"]}
      maxWidth={maxWidth}
      toolbar={LEADER_QUERIES.map((item) => (
        <SeasonChip
          key={item.id}
          theme={theme}
          label={SHORT_LABEL[item.id]}
          active={category === item.id}
          onClick={() => setCategory(item.id)}
        />
      ))}
      status={
        loading
          ? "Loading qualified leaders from ESPN."
          : !board
            ? error || "ESPN did not return a qualified leader list."
            : null
      }
    >
      <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 6 }}>
        {(board?.leaders ?? []).slice(0, limit).map((row) => (
          <LeaderLine key={`${row.rank}-${row.name}`} row={row} palette={palette} fontSize={cfg.fontSize} rowPad={cfg.rowPad} />
        ))}
      </ol>
    </SeasonWidgetShell>
  );
}

function LeaderLine({
  row,
  palette,
  fontSize,
  rowPad,
}: {
  row: LeaderRow;
  palette: ReturnType<typeof seasonPalette>;
  fontSize: number;
  rowPad: number;
}) {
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
          {row.team || "Team not on the feed"}
          {row.games !== "—" ? ` · ${row.games} GP` : ""}
        </span>
      </span>
      <span style={{ flexShrink: 0, fontWeight: 800, fontSize, color: palette.ink }}>{row.value}</span>
    </li>
  );
}
