import { useState } from "react";
import type { EmbedSize, EmbedTheme } from "../../lib/embedSnippets";
import {
  parseStandingsConference,
  SEASON_WIDGET_FLAGSHIP,
  STANDINGS_CONFERENCES,
  type StandingsConference,
} from "../../lib/seasonWidgetOptions";
import { zoneLabel, type StandingRow } from "../../lib/standings";
import { useStandings } from "../../lib/useStandings";
import SeasonWidgetShell, { SeasonChip, SEASON_SIZE, seasonPalette } from "./SeasonWidgetShell";

export default function ConferenceStandingsWidget({
  theme = "light",
  size = "medium",
  conference: conferenceProp,
  onConferenceChange,
}: {
  theme?: EmbedTheme;
  size?: EmbedSize;
  conference?: StandingsConference;
  onConferenceChange?: (conference: StandingsConference) => void;
}) {
  const [internalConference, setInternalConference] = useState<StandingsConference>(() => {
    if (typeof window === "undefined") return "both";
    return parseStandingsConference(new URLSearchParams(window.location.search).get("conference"));
  });
  const conference = conferenceProp ?? internalConference;
  const setConference = (next: StandingsConference) => {
    setInternalConference(next);
    onConferenceChange?.(next);
  };

  const { data, loading, error } = useStandings();
  const palette = seasonPalette(theme);
  const cfg = SEASON_SIZE[size];
  const maxWidth = size === "large" ? 680 : size === "medium" ? 420 : 300;
  const showEast = conference !== "west";
  const showWest = conference !== "east";
  const stacked = conference === "both" && size !== "large";

  return (
    <SeasonWidgetShell
      theme={theme}
      size={size}
      kicker="Conference standings"
      title={conference === "both" ? "East and West" : conference === "east" ? "Eastern Conference" : "Western Conference"}
      flagshipPath={SEASON_WIDGET_FLAGSHIP["conference-standings"]}
      maxWidth={maxWidth}
      toolbar={STANDINGS_CONFERENCES.map((option) => (
        <SeasonChip
          key={option.id}
          theme={theme}
          label={option.label}
          active={conference === option.id}
          onClick={() => setConference(option.id)}
        />
      ))}
      status={
        loading
          ? "Loading the ESPN standings…"
          : !data
            ? error || "Live standings are unavailable."
            : null
      }
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: stacked || conference !== "both" ? "1fr" : "1fr 1fr",
          gap: 12,
        }}
      >
        {showEast && data ? (
          <ConferenceTable title="East" rows={data.east} palette={palette} fontSize={cfg.fontSize} compact={size === "small"} />
        ) : null}
        {showWest && data ? (
          <ConferenceTable title="West" rows={data.west} palette={palette} fontSize={cfg.fontSize} compact={size === "small"} />
        ) : null}
      </div>
    </SeasonWidgetShell>
  );
}

function ConferenceTable({
  title,
  rows,
  palette,
  fontSize,
  compact,
}: {
  title: string;
  rows: StandingRow[];
  palette: ReturnType<typeof seasonPalette>;
  fontSize: number;
  compact: boolean;
}) {
  const visible = compact ? rows.filter((row) => row.seed <= 10) : rows;
  return (
    <section>
      <h3 style={{ margin: "0 0 8px", fontSize: fontSize, color: palette.ink }}>{title}</h3>
      <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 4 }}>
        {[...visible]
          .sort((a, b) => a.seed - b.seed)
          .map((row) => (
            <li
              key={row.team}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                minHeight: 44,
                padding: "6px 8px",
                borderRadius: 8,
                background: palette.card,
              }}
            >
              <span style={{ width: 20, flexShrink: 0, fontWeight: 800, color: palette.brand, fontSize }}>{row.seed}</span>
              <span
                style={{
                  flex: 1,
                  minWidth: 0,
                  fontWeight: 700,
                  fontSize,
                  color: palette.ink,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {row.shortName || row.name}
              </span>
              <span style={{ flexShrink: 0, fontSize: fontSize - 1, color: palette.muted }}>
                {row.wins}-{row.losses}
              </span>
            </li>
          ))}
      </ol>
      {compact ? (
        <p style={{ margin: "8px 0 0", fontSize: fontSize - 2, color: palette.muted }}>
          Seeds 1–6 {zoneLabel("playoff").toLowerCase()}, 7–10 {zoneLabel("play-in").toLowerCase()}.
        </p>
      ) : null}
    </section>
  );
}
