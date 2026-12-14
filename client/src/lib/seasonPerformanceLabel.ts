import { displayDateToIso, isoToDisplayDate } from "./dataTrust";

/**
 * Date label for the committed 2025–26 snapshot.
 * The 2026–27 record is graded separately from saved reads.
 * A cutoff before the current edition must not wear an "Updated" stamp.
 */
export const PERFORMANCE_ARCHIVE_THROUGH_ISO = "2026-03-24";
export const PERFORMANCE_ARCHIVE_SEASON = "2025–26";

export const PERFORMANCE_ARCHIVE_NOTE =
  "Prior season. These rows are the committed 2025–26 snapshot through March 24, 2026, kept separate from the 2026–27 record above.";

const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const CURRENT_STAMP = /\bupdated\b/i;

export function performanceSnapshotIsStale(throughIso: string, editionDate: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(throughIso)) return true;
  const editionIso = displayDateToIso(editionDate);
  if (!editionIso) return true;
  return throughIso < editionIso;
}

function shortThrough(iso: string): string {
  const match = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return iso;
  const month = SHORT_MONTHS[Number(match[2]) - 1];
  if (!month) return iso;
  return `${month} ${Number(match[3])}, ${match[1]}`;
}

/** A freshness stamp ("Updated …", "Last updated …") reads as a live date. */
export function dateLabelReadsAsCurrent(label: string): boolean {
  return CURRENT_STAMP.test(label);
}

export function performanceDateLabel(throughIso: string, editionDate: string, season = PERFORMANCE_ARCHIVE_SEASON): string {
  if (!performanceSnapshotIsStale(throughIso, editionDate)) {
    const shown = isoToDisplayDate(throughIso) ?? throughIso;
    return `Updated ${shown}`;
  }
  return `${season} season · final through ${shortThrough(throughIso)}`;
}

export function performanceArchiveCopy(
  editionDate: string,
  throughIso = PERFORMANCE_ARCHIVE_THROUGH_ISO,
  season = PERFORMANCE_ARCHIVE_SEASON,
) {
  const stale = performanceSnapshotIsStale(throughIso, editionDate);
  return {
    stale,
    label: performanceDateLabel(throughIso, editionDate, season),
    note: stale ? PERFORMANCE_ARCHIVE_NOTE : "",
    trendCaption: stale ? `${season} season` : "Win rate by month",
  };
}
