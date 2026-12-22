import { archiveEditions } from "./archiveData";
import { displayDateToIso, isoToDisplayDate } from "./dataTrust";
import { pulseEdition } from "./pulseEditionMeta";

const SITE_ORIGIN = "https://hoopsintel.net";
const SITE_NAME = "Hoops Intel";

export const EDITION_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export interface ArchiveEditionRecord {
  id: string;
  date?: string;
  displayDate?: string;
  edition?: string;
  headline?: string;
  subheadline?: string;
  gamesCount?: number;
  gamesPlayed?: number;
  topStory?: string;
  topPlayer?: string;
  topStatLine?: string;
  tags?: string[];
  players?: string[];
  teams?: string[];
}

export function isEditionDate(value: string | null | undefined): value is string {
  return Boolean(value && EDITION_DATE_RE.test(value));
}

/** Calendar-valid YYYY-MM-DD, rejecting impossible days such as 2026-02-31. */
export function isStrictIsoDate(value: string | null | undefined): value is string {
  if (!isEditionDate(value)) return false;
  const year = Number(value.slice(0, 4));
  const month = Number(value.slice(5, 7));
  const day = Number(value.slice(8, 10));
  const utc = new Date(Date.UTC(year, month - 1, day));
  return utc.getUTCFullYear() === year && utc.getUTCMonth() === month - 1 && utc.getUTCDate() === day;
}

export function editionOgImageUrl(iso: string): string {
  return `${SITE_ORIGIN}/api/og?type=edition&date=${iso}`;
}

export function editionPermalinkPath(iso: string): string {
  return `/edition/${iso}`;
}

export function editionCanonicalUrl(iso: string): string {
  return `${SITE_ORIGIN}${editionPermalinkPath(iso)}`;
}

/** ISO 8601 timestamp for an edition calendar day. Noon UTC matches the RSS pubDate. */
export function editionIsoTimestamp(iso: string): string {
  return `${iso}T12:00:00.000Z`;
}

export function archiveEditionIso(edition: ArchiveEditionRecord): string | null {
  const rawDate = String(edition.date ?? "").trim();
  if (isEditionDate(rawDate)) return rawDate;
  const fromDisplay = displayDateToIso(rawDate) ?? displayDateToIso(edition.displayDate);
  if (fromDisplay) return fromDisplay;
  const idPrefix = String(edition.id ?? "").slice(0, 10);
  return isEditionDate(idPrefix) ? idPrefix : null;
}

export function liveEditionIso(): string | null {
  return displayDateToIso(pulseEdition.date);
}

export function archiveEditionHeadline(edition: ArchiveEditionRecord): string {
  return (
    edition.headline?.trim() ||
    edition.subheadline?.trim() ||
    edition.edition?.trim() ||
    edition.topStory?.trim() ||
    "Hoops Intel edition"
  );
}

export function archiveEditionSummary(edition: ArchiveEditionRecord): string {
  return (
    edition.subheadline?.trim() ||
    edition.topStory?.trim() ||
    archiveEditionHeadline(edition)
  );
}

const records = archiveEditions as ArchiveEditionRecord[];

export function allArchiveEditions(): ArchiveEditionRecord[] {
  return records;
}

export function editionsForDate(iso: string): ArchiveEditionRecord[] {
  if (!isEditionDate(iso)) return [];
  return records.filter((edition) => archiveEditionIso(edition) === iso);
}

export function uniqueEditionDatesNewestFirst(): string[] {
  const dates = new Set<string>();
  for (const edition of records) {
    const iso = archiveEditionIso(edition);
    if (iso) dates.add(iso);
  }
  const live = liveEditionIso();
  if (live) dates.add(live);
  return [...dates].sort((a, b) => b.localeCompare(a));
}

export function neighboringEditionDates(iso: string): { newer: string | null; older: string | null } {
  const dates = uniqueEditionDatesNewestFirst();
  const index = dates.indexOf(iso);
  if (index < 0) return { newer: null, older: null };
  return {
    newer: dates[index - 1] ?? null,
    older: dates[index + 1] ?? null,
  };
}

export function editionPageTitle(iso: string, editions: ArchiveEditionRecord[]): string {
  const display = isoToDisplayDate(iso) ?? iso;
  const headline = editions[0] ? archiveEditionHeadline(editions[0]) : "Edition";
  const title = `${display}: ${headline} | ${SITE_NAME}`;
  return title.length > 70 ? `${display} NBA edition | ${SITE_NAME}` : title;
}

export function editionPageDescription(iso: string, editions: ArchiveEditionRecord[]): string {
  const display = isoToDisplayDate(iso) ?? iso;
  const summary = editions[0] ? archiveEditionSummary(editions[0]) : "";
  const description = summary
    ? `${display} Hoops Intel morning edition. ${summary}`
    : `${display} Hoops Intel morning edition with scores, Pulse Index notes, and desk storylines.`;
  return description.length > 300 ? `${description.slice(0, 297).trim()}…` : description;
}

export function editionNewsArticleJsonLd(iso: string, editions: ArchiveEditionRecord[]) {
  const canonical = editionCanonicalUrl(iso);
  const stamp = editionIsoTimestamp(iso);
  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: editions[0] ? archiveEditionHeadline(editions[0]) : `Hoops Intel edition ${iso}`,
    description: editionPageDescription(iso, editions),
    datePublished: stamp,
    dateModified: stamp,
    author: { "@id": `${SITE_ORIGIN}/#organization` },
    publisher: { "@id": `${SITE_ORIGIN}/#organization` },
    mainEntityOfPage: { "@type": "WebPage", "@id": canonical },
    image: [editionOgImageUrl(iso)],
    url: canonical,
  };
}

