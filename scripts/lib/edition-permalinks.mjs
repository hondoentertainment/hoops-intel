import { displayDateToIso } from "./edition-date-alignment.mjs";

export const SITE = "https://hoopsintel.net";
export const EDITION_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function editionIso(value) {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  if (EDITION_DATE_RE.test(trimmed)) return trimmed;
  const named = displayDateToIso(trimmed);
  if (named) return named;
  const parsed = Date.parse(trimmed);
  if (Number.isNaN(parsed)) return "";
  return new Date(parsed).toISOString().slice(0, 10);
}

export function editionPermalink(iso) {
  return `${SITE}/edition/${iso}`;
}

export function rfc822PubDate(iso) {
  return new Date(`${iso}T12:00:00Z`).toUTCString();
}

export function uniqueEditionsByDate(editions) {
  const seen = new Set();
  const unique = [];
  for (const edition of editions) {
    if (!edition?.date || seen.has(edition.date)) continue;
    seen.add(edition.date);
    unique.push(edition);
  }
  return unique;
}

export function recentNewsEditions(editions, { newestDate, windowDays = 2 } = {}) {
  const newest = newestDate || editions[0]?.date;
  if (!newest || !EDITION_DATE_RE.test(newest)) return [];
  const newestMs = Date.parse(`${newest}T12:00:00Z`);
  const minMs = newestMs - windowDays * 24 * 60 * 60 * 1000;
  return uniqueEditionsByDate(editions).filter((edition) => {
    const ms = Date.parse(`${edition.date}T12:00:00Z`);
    return Number.isFinite(ms) && ms >= minMs && ms <= newestMs;
  });
}

export function escapeXml(str) {
  return String(str ?? "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function buildNewsSitemapXml(editions, { publicationName = "Hoops Intel", language = "en" } = {}) {
  const urls = editions
    .map((edition) => {
      const title = edition.headline || edition.subheadline || `Hoops Intel — ${edition.date}`;
      return `  <url>
    <loc>${editionPermalink(edition.date)}</loc>
    <news:news>
      <news:publication>
        <news:name>${escapeXml(publicationName)}</news:name>
        <news:language>${escapeXml(language)}</news:language>
      </news:publication>
      <news:publication_date>${escapeXml(edition.date)}</news:publication_date>
      <news:title>${escapeXml(title)}</news:title>
    </news:news>
  </url>`;
    })
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${urls}
</urlset>
`;
}
