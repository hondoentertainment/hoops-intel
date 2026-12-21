import { displayDateFromYyyymmdd } from "../../lib/playerHealth";
import type { EmbedSize, EmbedTheme } from "../../lib/embedSnippets";
import { usePlayerHealth } from "../../lib/usePlayerHealth";
import SeasonWidgetShell, { SEASON_SIZE, seasonPalette } from "./SeasonWidgetShell";

export default function PlayerHealthWidget({
  theme = "light",
  size = "medium",
}: {
  theme?: EmbedTheme;
  size?: EmbedSize;
}) {
  const { data, loading, error } = usePlayerHealth();
  const palette = seasonPalette(theme);
  const cfg = SEASON_SIZE[size];
  const maxWidth = size === "large" ? 560 : size === "medium" ? 400 : 300;
  const games = data?.games.slice(0, size === "small" ? 4 : size === "medium" ? 6 : 10) ?? [];

  return (
    <SeasonWidgetShell
      theme={theme}
      size={size}
      kicker="Player health"
      title="Tonight's slate"
      flagshipPath="/player-health"
      maxWidth={maxWidth}
      status={
        loading && !data
          ? "Loading live ESPN availability…"
          : !data
            ? error || "Live player health is unavailable."
            : null
      }
    >
      {data ? (
        <div>
          <p style={{ margin: "0 0 10px", fontSize: cfg.fontSize - 1, lineHeight: 1.4, color: palette.muted }}>
            {displayDateFromYyyymmdd(data.slateDate)} · {data.summary.totalActive} active · {data.summary.listed} listed ·{" "}
            {data.summary.out} out
          </p>
          {data.slateNotice ? (
            <p style={{ margin: "0 0 10px", fontSize: cfg.fontSize - 1, lineHeight: 1.4, color: palette.muted }}>
              {data.slateNotice}
            </p>
          ) : null}
          {games.length === 0 ? (
            <p style={{ margin: 0, fontSize: cfg.fontSize, color: palette.muted }}>No games on this ESPN slate.</p>
          ) : (
            <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 8 }}>
              {games.map((game) => (
                <li
                  key={game.id}
                  style={{
                    minHeight: 44,
                    padding: "8px 10px",
                    borderRadius: 8,
                    background: palette.card,
                    border: `1px solid ${palette.rule}`,
                  }}
                >
                  <div style={{ fontWeight: 800, fontSize: cfg.fontSize, color: palette.ink }}>
                    {game.away.abbr} @ {game.home.abbr}
                  </div>
                  <div style={{ marginTop: 4, fontSize: cfg.fontSize - 1, lineHeight: 1.4, color: palette.muted }}>
                    {game.away.abbr} {game.away.outCount} out · {game.away.dtdCount} DTD
                    {" · "}
                    {game.home.abbr} {game.home.outCount} out · {game.home.dtdCount} DTD
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </SeasonWidgetShell>
  );
}
