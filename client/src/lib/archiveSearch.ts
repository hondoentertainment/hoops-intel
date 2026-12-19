// Normalize archive editions for richer client-side matching (Pulse cards + tags).

const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;
const MONTH_LONG = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
] as const;

function monthKeyFromStamp(value: unknown): string | null {
  const raw = String(value ?? "").trim();
  if (!raw) return null;
  const iso = raw.match(/^(\d{4})-(\d{2})(?:-\d{2})?/);
  if (iso) {
    const month = Number(iso[2]);
    if (month >= 1 && month <= 12) return `${iso[1]}-${iso[2]}`;
  }
  const named = raw.match(/^([A-Za-z]+)\s+\d{1,2},?\s+(\d{4})\b/);
  if (named) {
    const idx = MONTH_LONG.indexOf(named[1].toLowerCase() as (typeof MONTH_LONG)[number]);
    if (idx >= 0) return `${named[2]}-${String(idx + 1).padStart(2, "0")}`;
  }
  return null;
}

/** Canonical YYYY-MM key from ISO dates, display dates, or edition ids. */
export function archiveMonthKey(edition: { date?: unknown; displayDate?: unknown; id?: unknown }): string | null {
  return monthKeyFromStamp(edition.date) ?? monthKeyFromStamp(edition.displayDate) ?? monthKeyFromStamp(edition.id);
}

export function archiveMonthLabel(key: string): string {
  const match = String(key).match(/^(\d{4})-(\d{2})$/);
  if (!match) return key;
  const idx = Number(match[2]) - 1;
  const short = MONTH_SHORT[idx];
  return short ? `${short} ${match[1]}` : key;
}

export function archiveMonthOptions(
  editions: Array<{ date?: unknown; displayDate?: unknown; id?: unknown }>,
): Array<{ key: string; label: string }> {
  const keys = [...new Set(editions.map(archiveMonthKey).filter((key): key is string => Boolean(key)))];
  keys.sort().reverse();
  return keys.map((key) => ({ key, label: archiveMonthLabel(key) }));
}

export function editionMatchesMonth(
  edition: { date?: unknown; displayDate?: unknown; id?: unknown },
  month: string,
): boolean {
  if (!month) return true;
  return archiveMonthKey(edition) === month;
}

/** Collect primitive string values recursively for full-text-ish search over an edition blob. */
function collectStrings(v: unknown, out: string[], depth = 0): void {
  if (depth > 8 || v == null) return;
  if (typeof v === "string") {
    out.push(v);
    return;
  }
  if (typeof v === "number" || typeof v === "boolean") {
    out.push(String(v));
    return;
  }
  if (Array.isArray(v)) {
    for (const item of v) collectStrings(item, out, depth + 1);
    return;
  }
  if (typeof v === "object") {
    for (const k of Object.keys(v as object)) collectStrings((v as Record<string, unknown>)[k], out, depth + 1);
  }
}

export function editionSearchHaystack(edition: Record<string, unknown>): string {
  const parts: string[] = [];
  collectStrings(edition, parts);
  return parts.join("\n").toLowerCase();
}
