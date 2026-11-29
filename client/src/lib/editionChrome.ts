import { activeEditionContext, type EditionContext } from "./deskMode";

export const ENHANCED_ACCENT = "#C8102E";

/** "November 28, 2026" at noon local, so the calendar day does not shift across timezones. */
export function parseEditionDisplayDate(display: string): Date | null {
  const parsed = new Date(`${display} 12:00:00`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function editionNumber(edition: string): string {
  return String(edition ?? "").match(/No\.\s*(\d+)/i)?.[1] ?? "";
}

/** Masthead line under the wordmark: SAT · NOV 28 · NO. 305 */
export function mobileMastheadKicker(display: string, edition: string): string {
  const parsed = parseEditionDisplayDate(display);
  const number = editionNumber(edition);
  const no = number ? `NO. ${number}` : "";
  if (!parsed) return [display, no].filter(Boolean).join(" · ");
  const weekday = parsed.toLocaleDateString("en-US", { weekday: "short" }).toUpperCase();
  const month = parsed.toLocaleDateString("en-US", { month: "short" }).toUpperCase();
  return [`${weekday} · ${month} ${parsed.getDate()}`, no].filter(Boolean).join(" · ");
}

export function headerDateLabel(display: string): string {
  const parsed = parseEditionDisplayDate(display);
  if (!parsed) return display;
  return parsed.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function seasonChipLabel(ctx: EditionContext = activeEditionContext()): string | null {
  switch (ctx) {
    case "preseason":
      return "PRESEASON";
    case "playoffs":
      return "PLAYOFFS";
    case "finals":
      return "FINALS";
    case "draft":
      return "DRAFT";
    case "free-agency":
      return "FREE AGENCY";
    case "summer-league":
      return "SUMMER";
    case "dead-period":
      return "OFFSEASON";
    default:
      return null;
  }
}
