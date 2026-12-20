import type { EmbedSize, EmbedTheme } from "../../lib/embedSnippets";
import { SEASON_WIDGET_FLAGSHIP } from "../../lib/seasonWidgetOptions";
import { PLAYIN_CUTOFF_SEED, PLAYOFF_CUTOFF_SEED, type StandingRow } from "../../lib/standings";
import { useStandings } from "../../lib/useStandings";
import SeasonWidgetShell, { SEASON_SIZE, seasonPalette } from "./SeasonWidgetShell";

export default function PlayoffPictureWidget({
  theme = "light",
  size = "medium",
}: {
  theme?: EmbedTheme;
  size?: EmbedSize;
}) {
  const { data, loading, error } = useStandings();
  const palette = seasonPalette(theme);
  const cfg = SEASON_SIZE[size];
  const maxWidth = size === "large" ? 680 : size === "medium" ? 440 : 300;
  const stacked = size !== "large";

  return (
    <SeasonWidgetShell
      theme={theme}
      size={size}
      kicker="Playoff picture"
      title="Seeds and Play-In"
      flagshipPath={SEASON_WIDGET_FLAGSHIP["playoff-picture"]}
      maxWidth={maxWidth}
      status={
        loading
          ? "Loading the ESPN standings…"
          : !data
            ? error || "Live standings are unavailable."
            : null
      }
    >
      {data ? (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: stacked ? "1fr" : "1fr 1fr",
            gap: 12,
          }}
        >
          <SeedColumn title="East" rows={data.east} palette={palette} fontSize={cfg.fontSize} />
          <SeedColumn title="West" rows={data.west} palette={palette} fontSize={cfg.fontSize} />
        </div>
      ) : null}
    </SeasonWidgetShell>
  );
}

function SeedColumn({
  title,
  rows,
  palette,
  fontSize,
}: {
  title: string;
  rows: StandingRow[];
  palette: ReturnType<typeof seasonPalette>;
  fontSize: number;
}) {
  const ordered = [...rows].sort((a, b) => a.seed - b.seed).filter((row) => row.seed <= PLAYIN_CUTOFF_SEED);
  return (
    <section>
      <h3 style={{ margin: "0 0 8px", fontSize, color: palette.ink }}>{title}</h3>
      <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 4 }}>
        {ordered.map((row) => (
          <li key={row.team}>
            {row.seed === PLAYOFF_CUTOFF_SEED + 1 ? (
              <div
                role="separator"
                aria-label={`${title} Play-In line`}
                style={{
                  margin: "6px 0",
                  padding: "6px 8px",
                  borderTop: `2px solid ${palette.brand}`,
                  color: palette.brand,
                  fontSize: fontSize - 2,
                  fontWeight: 800,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                }}
              >
                Play-In
              </div>
            ) : null}
            <div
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
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
