import type { CSSProperties, ReactNode } from "react";
import { EMBED_ORIGIN, type EmbedSize, type EmbedTheme } from "../../lib/embedSnippets";

export const SEASON_WIDGET_FONT = '"Source Serif 4", Palatino, serif';

export const SEASON_SIZE = {
  small: { maxWidth: 280, fontSize: 13, padding: 12, rowPad: 8 },
  medium: { maxWidth: 360, fontSize: 14, padding: 16, rowPad: 10 },
  large: { maxWidth: 520, fontSize: 15, padding: 20, rowPad: 12 },
} as const;

export function seasonPalette(theme: EmbedTheme) {
  const light = theme === "light";
  return {
    bg: light ? "#F6F4EF" : "#14120B",
    card: light ? "#FFFFFF" : "rgba(246,244,239,0.06)",
    ink: light ? "#14120B" : "#F6F4EF",
    muted: light ? "#686359" : "#C8C2B4",
    rule: "#827C70",
    brand: "#C8102E",
    success: light ? "#1B7A45" : "#34D399",
    danger: light ? "#9B2C2C" : "#FB7185",
  };
}

export function SeasonChip({
  active,
  label,
  onClick,
  theme,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
  theme: EmbedTheme;
}) {
  const palette = seasonPalette(theme);
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      style={{
        minHeight: 44,
        minWidth: 44,
        padding: "0 12px",
        borderRadius: 999,
        border: `1px solid ${active ? palette.brand : palette.rule}`,
        background: active ? palette.brand : palette.card,
        color: active ? "#FFFFFF" : palette.ink,
        fontFamily: SEASON_WIDGET_FONT,
        fontSize: 13,
        fontWeight: 700,
        cursor: "pointer",
      }}
    >
      {label}
    </button>
  );
}

export default function SeasonWidgetShell({
  theme = "light",
  size = "medium",
  kicker,
  title,
  flagshipPath,
  maxWidth,
  toolbar,
  children,
  status,
}: {
  theme?: EmbedTheme;
  size?: EmbedSize;
  kicker: string;
  title: string;
  flagshipPath: string;
  maxWidth?: number;
  toolbar?: ReactNode;
  children?: ReactNode;
  status?: ReactNode;
}) {
  const cfg = SEASON_SIZE[size];
  const palette = seasonPalette(theme);
  const width = maxWidth ?? cfg.maxWidth;
  const shell: CSSProperties = {
    width: "100%",
    maxWidth: width,
    boxSizing: "border-box",
    background: palette.bg,
    borderRadius: 12,
    border: `1px solid ${palette.rule}`,
    padding: cfg.padding,
    fontFamily: SEASON_WIDGET_FONT,
    color: palette.ink,
    overflow: "hidden",
  };

  return (
    <article style={shell} data-season-widget="">
      <header style={{ marginBottom: cfg.padding }}>
        <div
          style={{
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: "0.12em",
            color: palette.brand,
            textTransform: "uppercase",
            marginBottom: 4,
          }}
        >
          {kicker}
        </div>
        <h2 style={{ margin: 0, fontSize: cfg.fontSize + 6, fontWeight: 800, lineHeight: 1.2, color: palette.ink }}>
          {title}
        </h2>
      </header>
      {toolbar ? (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: cfg.padding }}>{toolbar}</div>
      ) : null}
      {status ? (
        <p role="status" style={{ margin: 0, fontSize: cfg.fontSize, lineHeight: 1.45, color: palette.muted }}>
          {status}
        </p>
      ) : (
        children
      )}
      <footer
        style={{
          marginTop: cfg.padding,
          paddingTop: cfg.rowPad,
          borderTop: `1px solid ${palette.rule}`,
        }}
      >
        <a
          href={`${EMBED_ORIGIN}${flagshipPath}`}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: "inline-flex",
            alignItems: "center",
            minHeight: 44,
            color: palette.brand,
            fontSize: 14,
            fontWeight: 700,
            textDecoration: "underline",
          }}
        >
          Powered by Hoops Intel
        </a>
      </footer>
    </article>
  );
}
