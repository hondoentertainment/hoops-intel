/**
 * Calendar-year week labels for weekly snapshots.
 * Years come from the Gregorian calendar date, never ISO week-year
 * (date-fns YYYY / RRRR / GGGG) and never the week's Sunday alone.
 */

const LONG_MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
] as const;

const SHORT_MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
] as const;

export type MonthStyle = "long" | "short";

export interface CalendarDay {
  year: number;
  month: number;
  day: number;
}

export interface WeekLabelOptions {
  monthStyle?: MonthStyle;
}

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

function monthName(month: number, style: MonthStyle): string {
  const names = style === "short" ? SHORT_MONTHS : LONG_MONTHS;
  return names[month - 1] ?? "";
}

function utcDate(day: CalendarDay): Date {
  return new Date(Date.UTC(day.year, day.month - 1, day.day));
}

function fromUtc(date: Date): CalendarDay {
  return {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
  };
}

function isValidDay(day: CalendarDay): boolean {
  if (!day.year || day.month < 1 || day.month > 12 || day.day < 1 || day.day > 31) return false;
  const utc = utcDate(day);
  return utc.getUTCFullYear() === day.year && utc.getUTCMonth() === day.month - 1 && utc.getUTCDate() === day.day;
}

/** ISO `YYYY-MM-DD`, `December 28, 2026`, or `Dec 28, 2026`. Date-only; no timezone shift. */
export function parseCalendarDay(value: string | null | undefined): CalendarDay | null {
  const raw = String(value ?? "").trim();
  if (!raw) return null;
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(raw);
  if (iso) {
    const day = { year: Number(iso[1]), month: Number(iso[2]), day: Number(iso[3]) };
    return isValidDay(day) ? day : null;
  }
  const named = /^([A-Za-z]+)\s+(\d{1,2}),\s+(\d{4})$/.exec(raw);
  if (!named) return null;
  const token = named[1]!.toLowerCase();
  const month =
    LONG_MONTHS.findIndex((name) => name.toLowerCase() === token) + 1 ||
    SHORT_MONTHS.findIndex((name) => name.toLowerCase() === token) + 1;
  const day = { year: Number(named[3]), month, day: Number(named[2]) };
  return isValidDay(day) ? day : null;
}

export function addCalendarDays(day: CalendarDay, delta: number): CalendarDay {
  const utc = utcDate(day);
  utc.setUTCDate(utc.getUTCDate() + delta);
  return fromUtc(utc);
}

/** Monday-start week. Sunday belongs to the week that began the previous Monday. */
export function mondayOfWeek(day: CalendarDay): CalendarDay {
  const dow = utcDate(day).getUTCDay();
  const delta = dow === 0 ? -6 : 1 - dow;
  return addCalendarDays(day, delta);
}

export function sundayOfWeek(monday: CalendarDay): CalendarDay {
  return addCalendarDays(monday, 6);
}

export function formatCalendarDay(day: CalendarDay, style: MonthStyle = "long"): string {
  return `${monthName(day.month, style)} ${day.day}, ${day.year}`;
}

export function toIsoDay(day: CalendarDay): string {
  return `${day.year}-${pad2(day.month)}-${pad2(day.day)}`;
}

/**
 * Claude copied the Sunday year onto the run date (`December 28, 2027` on a
 * December 28, 2026 edition). Only that same month-day, next-year stamp is
 * rewritten. A real January date in the next year stays in that year.
 */
export function clampDayToEditionYear(day: CalendarDay, editionDate?: string | null): CalendarDay {
  const edition = parseCalendarDay(editionDate);
  if (!edition) return day;
  if (day.year === edition.year + 1 && day.month === edition.month && day.day === edition.day) {
    const clamped = { ...day, year: edition.year };
    return isValidDay(clamped) ? clamped : day;
  }
  return day;
}

/** Updated / Generated stamp. Always the real calendar year of that date. */
export function formatUpdatedDate(value: string, editionDate?: string | null): string {
  const parsed = parseCalendarDay(value);
  if (!parsed) return value;
  const honest = clampDayToEditionYear(parsed, editionDate);
  if (/^\d{4}-\d{2}-\d{2}/.test(value.trim())) return toIsoDay(honest);
  return formatCalendarDay(honest, "long");
}

/**
 * Week range for the Monday–Sunday window that contains `anchor`.
 * Same month: `Week of December 22–28, 2026`.
 * Cross-month, same year: `Week of December 28 – January 3`.
 * Cross-year: `Week of December 28, 2026 – January 3, 2027`.
 */
export function formatWeekRangeLabel(
  anchor: string | CalendarDay,
  options?: WeekLabelOptions,
): string {
  const day = typeof anchor === "string" ? parseCalendarDay(anchor) : anchor;
  if (!day || !isValidDay(day)) return typeof anchor === "string" ? anchor : "";
  const style = options?.monthStyle ?? "long";
  const monday = mondayOfWeek(day);
  const sunday = sundayOfWeek(monday);
  const startMonth = monthName(monday.month, style);
  const endMonth = monthName(sunday.month, style);

  if (monday.year !== sunday.year) {
    return `Week of ${startMonth} ${monday.day}, ${monday.year} – ${endMonth} ${sunday.day}, ${sunday.year}`;
  }
  if (monday.month !== sunday.month) {
    return `Week of ${startMonth} ${monday.day} – ${endMonth} ${sunday.day}`;
  }
  return `Week of ${startMonth} ${monday.day}–${sunday.day}, ${monday.year}`;
}

/** Power-rankings / award-races Monday stamp. Calendar year of that Monday. */
export function formatMondayWeekLabel(monday: CalendarDay, monthStyle: MonthStyle = "short"): string {
  return `Week of ${monthName(monday.month, monthStyle)} ${monday.day}, ${monday.year}`;
}

export function weeklySnapshotChrome(
  generatedDate: string,
  editionDate?: string | null,
  options?: WeekLabelOptions & { storedWeekLabel?: string | null },
): { updatedDate: string; weekLabel: string } {
  const updatedDate = formatUpdatedDate(generatedDate, editionDate);
  const computed = formatWeekRangeLabel(updatedDate, options);
  const stored = options?.storedWeekLabel?.trim() ?? "";
  const storedOk =
    stored.startsWith("Week of ") &&
    !(editionDate && labelShowsYearAfterEdition(stored, editionDate)) &&
    !/–\d{1,2}, 20\d{2}$/.test(stored);
  return {
    updatedDate,
    weekLabel: storedOk ? stored : computed,
  };
}

/** Years named in a label, in order. */
export function yearsInLabel(label: string): number[] {
  return [...String(label).matchAll(/\b(20\d{2})\b/g)].map((match) => Number(match[1]));
}

/**
 * True when a header year is later than the edition year and the edition year
 * is missing — the Dec 28 → 2027 rollover signature.
 */
export function labelShowsYearAfterEdition(label: string, editionDate: string): boolean {
  const edition = parseCalendarDay(editionDate);
  if (!edition) return false;
  const years = yearsInLabel(label);
  if (years.length === 0) return false;
  const later = years.filter((year) => year > edition.year);
  if (later.length === 0) return false;
  return !years.includes(edition.year);
}

/** Rewrite generatedDate / weekLabel / displayDate after a model write. */
export function stampWeeklySnapshotFields(
  fileText: string,
  fields: { generatedDate?: string; weekLabel?: string; displayDate?: string },
): string {
  let out = fileText;
  if (fields.weekLabel) {
    out = out.replace(/^\/\/ Week of .+$/m, `// ${fields.weekLabel}`);
    if (/\bweekLabel:\s*(?:"[^"]*"|'[^']*')/.test(out)) {
      out = out.replace(/\bweekLabel:\s*(?:"[^"]*"|'[^']*')/, `weekLabel: "${fields.weekLabel}"`);
    }
  }
  if (fields.generatedDate && /\bgeneratedDate:\s*(?:"[^"]*"|'[^']*')/.test(out)) {
    out = out.replace(/\bgeneratedDate:\s*(?:"[^"]*"|'[^']*')/, `generatedDate: "${fields.generatedDate}"`);
  }
  if (fields.displayDate && /\bdisplayDate:\s*(?:"[^"]*"|'[^']*')/.test(out)) {
    out = out.replace(/\bdisplayDate:\s*(?:"[^"]*"|'[^']*')/, `displayDate: "${fields.displayDate}"`);
  }
  return out;
}
