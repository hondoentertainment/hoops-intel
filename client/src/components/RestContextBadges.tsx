import {
  availabilityFromHealth,
  availabilityLabel,
  type MatchupRestContext,
  type TeamAvailability,
} from "../lib/restContext";
import type { PlayerHealthPayload } from "../lib/playerHealth";

const focusRing =
  "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--hi-focus,#1D4E89)]";

function Chip({
  children,
  tone = "neutral",
}: {
  children: string;
  tone?: "neutral" | "alert" | "edge";
}) {
  const styles =
    tone === "alert"
      ? { background: "var(--hi-brand-soft,#F8E6E8)", color: "var(--hi-brand,#C8102E)", borderColor: "var(--hi-control-border,#827C70)" }
      : tone === "edge"
        ? { background: "var(--hi-canvas-soft,#FBF9F4)", color: "var(--hi-text,#141414)", borderColor: "var(--hi-control-border,#827C70)" }
        : { background: "var(--hi-surface,#fff)", color: "var(--hi-ink-secondary,#4A4740)", borderColor: "var(--hi-hairline,#E2DDD1)" };
  return (
    <span className="rest-chip" style={styles}>
      {children}
    </span>
  );
}

function sideChips(side: MatchupRestContext["away"]): string[] {
  const chips: string[] = [];
  if (side.restLabel) chips.push(`${side.abbr} ${side.restLabel}`);
  for (const flag of side.denseFlags) chips.push(`${side.abbr} ${flag}`);
  return chips;
}

export default function RestContextBadges({
  context,
  health,
  away,
  home,
  compact = false,
}: {
  context: MatchupRestContext | null;
  health?: PlayerHealthPayload | null;
  away?: string;
  home?: string;
  compact?: boolean;
}) {
  const awayAbbr = context?.away.abbr ?? away ?? "";
  const homeAbbr = context?.home.abbr ?? home ?? "";
  const awayHealth = availabilityFromHealth(health, awayAbbr);
  const homeHealth = availabilityFromHealth(health, homeAbbr);
  if (!context && !awayHealth && !homeHealth) return null;

  const restChips = context ? [...sideChips(context.away), ...sideChips(context.home)] : [];
  const healthRows = [awayHealth, homeHealth].filter((row): row is TeamAvailability => Boolean(row));

  return (
    <div
      className="rest-chip-row"
      data-testid="rest-context-badges"
      style={compact ? { padding: "0 16px 12px" } : { padding: "0 4px" }}
    >
      {restChips.map((label) => (
        <Chip key={label} tone={label.includes("B2B") || label.includes("3 in 4") || label.endsWith(" 0d") ? "alert" : "neutral"}>
          {label}
        </Chip>
      ))}
      {context?.restEdge ? <Chip tone="edge">{context.restEdge}</Chip> : null}
      {context?.seasonSeries ? <Chip>{context.seasonSeries}</Chip> : null}
      {healthRows.map((row) => (
        <a
          key={row.abbr}
          href="/player-health"
          className={`rest-chip ${focusRing}`}
          style={{
            background: "var(--hi-surface,#fff)",
            color: "var(--hi-text,#141414)",
            borderColor: "var(--hi-control-border,#827C70)",
          }}
        >
          {availabilityLabel(row)}
        </a>
      ))}
    </div>
  );
}
