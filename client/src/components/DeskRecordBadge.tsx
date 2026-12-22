import { seasonPerformanceLedger } from "../lib/seasonPerformanceLedger";
import {
  deskRecordBadgeModel,
  indexDeskLedger,
  straightUpSide,
  type DeskRecordBadgeModel,
} from "../lib/deskRecordBadge";

const publishedIndex = indexDeskLedger(seasonPerformanceLedger);

const focusRing =
  "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--hi-focus,#1D4E89)]";

export function DeskRecordBadgeView({ model }: { model: DeskRecordBadgeModel | null }) {
  if (!model) return null;
  return (
    <a
      href={model.href}
      data-testid="desk-record-badge"
      className={focusRing}
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "flex-start",
        gap: 2,
        boxSizing: "border-box",
        minHeight: 44,
        width: "100%",
        marginTop: 8,
        padding: "8px 12px",
        background: "#F6F4EF",
        color: "#14120B",
        border: "1px solid #827C70",
        textDecoration: "none",
        fontFamily: 'var(--hi-font-display), "Source Serif 4", Palatino, serif',
      }}
    >
      <span
        style={{
          color: "#C8102E",
          fontSize: 12,
          fontWeight: 700,
          letterSpacing: "0.06em",
          lineHeight: "16px",
          textTransform: "uppercase",
        }}
      >
        Straight up
      </span>
      <span style={{ fontSize: 14, lineHeight: "20px", textDecoration: "underline", textUnderlineOffset: 3 }}>
        {model.text}
      </span>
    </a>
  );
}

export function DeskRecordBadge({
  picked = null,
  featured = false,
}: {
  picked?: string | null;
  featured?: boolean;
}) {
  return (
    <DeskRecordBadgeView
      model={deskRecordBadgeModel(publishedIndex, { picked, featured })}
    />
  );
}

/**
 * The published straight-up call, then the graded record when the ledger has one.
 * Renders nothing when this game has no countable call.
 */
export function DeskCallRecord({
  prediction,
  picked: pickedProp,
  homeTeam,
  awayTeam,
  featured = false,
}: {
  prediction?: string | null;
  picked?: string | null;
  homeTeam?: string | null;
  awayTeam?: string | null;
  featured?: boolean;
}) {
  const picked =
    pickedProp !== undefined
      ? straightUpSide(`${pickedProp ?? ""} wins`, homeTeam, awayTeam)
      : straightUpSide(prediction, homeTeam, awayTeam);
  if (!picked && !featured) return null;
  return (
    <div data-testid="desk-call">
      {picked ? (
        <p
          style={{
            margin: "8px 0 0",
            fontSize: 14,
            lineHeight: "20px",
            color: "#14120B",
            fontFamily: 'var(--hi-font-display), "Source Serif 4", Palatino, serif',
          }}
        >
          Desk call · {picked} wins
        </p>
      ) : null}
      <DeskRecordBadge picked={picked} featured={featured} />
    </div>
  );
}
