import { pulseEdition } from "virtual:pulse-edition-meta";

/** Mirrors scripts/lib/season-mode.mjs — client-safe calendar windows. */
export type ClientSeasonMode =
  | "regular-season"
  | "playoffs"
  | "finals"
  | "draft"
  | "free-agency"
  | "summer-league"
  | "dead-period"
  | "preseason";

export type EditionContext =
  | "regular"
  | "playoffs"
  | "finals"
  | "draft"
  | "free-agency"
  | "summer-league"
  | "preseason"
  | "dead-period";

const EDITION_CONTEXTS = new Set<string>([
  "regular",
  "playoffs",
  "finals",
  "draft",
  "free-agency",
  "summer-league",
  "preseason",
  "dead-period",
]);

const OFFSEASON_CONTEXTS = new Set<EditionContext>([
  "draft",
  "free-agency",
  "summer-league",
  "preseason",
  "dead-period",
]);

/**
 * Opening night on the UTC calendar. Keep in sync with
 * REGULAR_SEASON_OPEN_* in scripts/lib/season-mode.mjs.
 * 2026–27 tips off October 20, 2026.
 */
export const REGULAR_SEASON_OPEN_MONTH = 10;
export const REGULAR_SEASON_OPEN_DAY = 20;

/** UTC calendar mode — keep in sync with scripts/lib/season-mode.mjs */
export function clientSeasonMode(date = new Date()): ClientSeasonMode {
  const month = date.getUTCMonth() + 1;
  const day = date.getUTCDate();

  if (month === 9) return "preseason";
  if (month === REGULAR_SEASON_OPEN_MONTH && day < REGULAR_SEASON_OPEN_DAY) return "preseason";

  if (month >= 10 || month <= 3) return "regular-season";
  if (month === 4 && day <= 15) return "regular-season";
  if (month === 4 && day > 15) return "playoffs";
  if (month === 5) return "playoffs";
  if (month === 6 && day <= 22) return "finals";
  if (month === 6 && day > 22) return "draft";
  if (month === 7 && day <= 10) return "free-agency";
  if (month === 7 && day > 10 && day <= 22) return "summer-league";
  if (month === 7 && day > 22) return "dead-period";
  if (month === 8) return "dead-period";
  return "regular-season";
}

/** Prior-season final standings, shown until opening night. */
export function priorSeasonStandingsCopy(date = new Date()): { kicker: string; note: string } | null {
  if (clientSeasonMode(date) !== "preseason") return null;
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + 1;
  const upcomingStart = month >= 7 ? year : year - 1;
  const priorStart = upcomingStart - 1;
  const priorLabel = `${priorStart}–${String(upcomingStart).slice(-2)}`;
  const nextLabel = `${upcomingStart}–${String(upcomingStart + 1).slice(-2)}`;
  return {
    kicker: `${priorLabel} final`,
    note: `Prior-season records (${priorLabel}). Playoff and play-in marks are last year's cut line. The ${nextLabel} regular season has not started, so these are not current-season records.`,
  };
}

/**
 * Scores and injury crons stay dark in July–September (UTC), matching
 * the month check in the scores and injury workflows.
 * October through June those wires are in season even when tonight's slate is empty.
 */
export function liveWireMonthGateClosed(date = new Date()): boolean {
  const month = date.getUTCMonth() + 1;
  return month >= 7 && month <= 9;
}

export function seasonModeToEditionContext(mode: ClientSeasonMode): EditionContext {
  switch (mode) {
    case "playoffs":
      return "playoffs";
    case "finals":
      return "finals";
    case "draft":
      return "draft";
    case "free-agency":
      return "free-agency";
    case "summer-league":
      return "summer-league";
    case "preseason":
      return "preseason";
    case "dead-period":
      return "dead-period";
    default:
      return "regular";
  }
}

/**
 * Chrome follows the calendar for `date`. Edition metadata can only pull
 * regular-season chrome into playoffs/finals (series started early).
 * Stale "regular" or leftover "dead-period" never overrides a later window.
 */
export function activeEditionContext(date = new Date()): EditionContext {
  const cal = seasonModeToEditionContext(clientSeasonMode(date));
  const raw = pulseEdition.editionContext;
  const fromData = raw && EDITION_CONTEXTS.has(raw) ? (raw as EditionContext) : null;

  if (OFFSEASON_CONTEXTS.has(cal)) return cal;
  if (cal === "regular" && (fromData === "playoffs" || fromData === "finals")) return fromData;
  return cal;
}

export function isOffseasonDesk(date = new Date()): boolean {
  return OFFSEASON_CONTEXTS.has(activeEditionContext(date));
}

export function isDraftDesk(date = new Date()): boolean {
  return activeEditionContext(date) === "draft";
}

export function offseasonPrimaryHref(date = new Date()): string {
  switch (activeEditionContext(date)) {
    case "draft":
      return "/draft";
    case "free-agency":
      return "/trade-value";
    case "summer-league":
      return "/draft";
    case "preseason":
      return "/lineups";
    case "dead-period":
      return "/projections";
    default:
      return "/tools";
  }
}

export function offseasonPrimaryCta(date = new Date()): { label: string; href: string } {
  switch (activeEditionContext(date)) {
    case "draft":
      return { label: "Draft big board", href: "/draft" };
    case "free-agency":
      return { label: "Free agency desk", href: "/trade-value" };
    case "summer-league":
      return { label: "Summer League watch", href: "/draft" };
    case "preseason":
      return { label: "Rotation battles", href: "/lineups" };
    case "dead-period":
      return { label: "Season projections", href: "/projections" };
    default:
      return { label: "All tools", href: "/tools" };
  }
}

/** Pulse upsell line on /pro — follows the live desk window, not leftover playoff copy. */
export function pulseProFeatureBody(ctx: EditionContext = activeEditionContext()): string {
  if (ctx === "playoffs" || ctx === "finals") {
    return "Every ranked player with editorial rationale, trends, and playoff context — not just the free preview.";
  }
  if (ctx === "preseason") {
    return "Every ranked player with editorial rationale, camp trends, and preseason desk context — not just the free preview.";
  }
  if (ctx === "draft" || ctx === "free-agency" || ctx === "summer-league" || ctx === "dead-period") {
    return "Every ranked player with editorial rationale, trends, and offseason desk context — not just the free preview.";
  }
  return "Every ranked player with editorial rationale, trends, and regular-season context — not just the free preview.";
}

export function editionContextDeskLabel(ctx: EditionContext = activeEditionContext()): string {
  switch (ctx) {
    case "finals":
      return "NBA Finals desk";
    case "playoffs":
      return "Playoffs desk";
    case "draft":
      return "Draft desk";
    case "free-agency":
      return "Free agency desk";
    case "summer-league":
      return "Summer League desk";
    case "preseason":
      return "Preseason desk";
    case "dead-period":
      return "Offseason desk";
    default:
      return "Regular season desk";
  }
}

/** Primary daily generator script for the active calendar window (mirrors season-mode.mjs). */
export function activeGeneratorScript(date = new Date()): string {
  switch (clientSeasonMode(date)) {
    case "draft":
      return "generate-draft.mjs";
    case "free-agency":
    case "summer-league":
    case "preseason":
    case "dead-period":
      return "generate-edition.mjs";
    default:
      return "generate-edition.mjs";
  }
}
