import { displayDateToIso } from "./dataTrust";

const SHORT_MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

/** Weekly modules regenerate on Monday. Next update is the following Monday. */
export const WEEKLY_UPDATE_WEEKDAY = 1;

export interface WeeklyCadence {
  snapshotIso: string;
  nextUpdateIso: string;
  snapshotShort: string;
  nextUpdateShort: string;
  snapshotLabel: string;
  nextUpdateLabel: string;
  indicator: string;
}

function isoParts(iso: string): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (!year || month < 1 || month > 12 || day < 1 || day > 31) return null;
  return { year, month, day };
}

function utcDate(iso: string): Date | null {
  const parts = isoParts(iso);
  if (!parts) return null;
  return new Date(Date.UTC(parts.year, parts.month - 1, parts.day));
}

function toIsoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** ISO day or a long US display date → YYYY-MM-DD. Timezone-safe date-only math. */
export function weeklySnapshotIso(value: string | null | undefined): string | null {
  const raw = String(value ?? "").trim();
  if (!raw) return null;
  const iso = raw.match(/^(\d{4}-\d{2}-\d{2})/);
  if (iso?.[1] && isoParts(iso[1])) return iso[1];
  return displayDateToIso(raw);
}

export function formatWeeklyShortDate(iso: string): string | null {
  const parts = isoParts(iso);
  if (!parts) return null;
  const month = SHORT_MONTHS[parts.month - 1];
  if (!month) return null;
  return `${month} ${parts.day}`;
}

/**
 * Next scheduled weekly update: the Monday strictly after the snapshot date.
 * A Monday snapshot therefore lands on the following Monday, matching the
 * weekly generator cadence without hardcoding a calendar day.
 */
export function nextWeeklyUpdateIso(snapshot: string | null | undefined): string | null {
  const iso = weeklySnapshotIso(snapshot);
  if (!iso) return null;
  const date = utcDate(iso);
  if (!date) return null;
  date.setUTCDate(date.getUTCDate() + 1);
  while (date.getUTCDay() !== WEEKLY_UPDATE_WEEKDAY) {
    date.setUTCDate(date.getUTCDate() + 1);
  }
  return toIsoDay(date);
}

export function weeklyCadence(snapshot: string | null | undefined): WeeklyCadence | null {
  const snapshotIso = weeklySnapshotIso(snapshot);
  const nextUpdateIso = nextWeeklyUpdateIso(snapshotIso);
  if (!snapshotIso || !nextUpdateIso) return null;
  const snapshotShort = formatWeeklyShortDate(snapshotIso);
  const nextUpdateShort = formatWeeklyShortDate(nextUpdateIso);
  if (!snapshotShort || !nextUpdateShort) return null;
  const snapshotLabel = `Weekly snapshot · Generated ${snapshotShort}`;
  const nextUpdateLabel = `Next update: ${nextUpdateShort}`;
  return {
    snapshotIso,
    nextUpdateIso,
    snapshotShort,
    nextUpdateShort,
    snapshotLabel,
    nextUpdateLabel,
    indicator: `${snapshotLabel} · ${nextUpdateLabel}`,
  };
}
