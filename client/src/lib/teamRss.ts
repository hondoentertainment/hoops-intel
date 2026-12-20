import { archiveEditions } from "./archiveData";
import { TEAM_NAMES, resolveTeamAbbr } from "./identity";

export const TEAM_RSS_ITEM_LIMIT = 30;
const SITE = "https://hoopsintel.net";

export interface TeamRssEdition {
  id?: string;
  date?: string;
  displayDate?: string;
  headline?: string;
  subheadline?: string;
  topStory?: string;
  teams?: readonly string[];
}

export function escapeXml(value: string): string {
  return String(value ?? "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function rfc822PubDate(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toUTCString();
}

export function editionMentionsTeam(edition: TeamRssEdition, abbr: string): boolean {
  const code = resolveTeamAbbr(abbr);
  if (!code) return false;
  const fullName = TEAM_NAMES[code] ?? "";
  const teams = edition.teams ?? [];
  if (teams.includes(code) || (fullName && teams.includes(fullName))) return true;
  const blob = [edition.headline, edition.subheadline, edition.topStory].filter(Boolean).join(" ");
  if (fullName && blob.includes(fullName)) return true;
  return new RegExp(`\\b${code}\\b`).test(blob);
}

export function teamRssEditions(
  abbr: string,
  editions: readonly TeamRssEdition[] = archiveEditions,
  limit = TEAM_RSS_ITEM_LIMIT,
): TeamRssEdition[] {
  const code = resolveTeamAbbr(abbr);
  if (!code) return [];
  const seen = new Set<string>();
  const rows: TeamRssEdition[] = [];
  for (const edition of editions) {
    const iso = String(edition.date || edition.id || "");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso) || seen.has(iso)) continue;
    if (!editionMentionsTeam(edition, code)) continue;
    seen.add(iso);
    rows.push(edition);
    if (rows.length >= limit) break;
  }
  return rows;
}

export function teamFeedPath(abbr: string): string | null {
  const code = resolveTeamAbbr(abbr);
  return code ? `/team/${code.toLowerCase()}/feed.xml` : null;
}

export function buildTeamRssXml(abbr: string, editions: readonly TeamRssEdition[] = archiveEditions): string | null {
  const code = resolveTeamAbbr(abbr);
  const fullName = code ? TEAM_NAMES[code] : "";
  if (!code || !fullName) return null;
  const items = teamRssEditions(code, editions);
  const feedUrl = `${SITE}/team/${code.toLowerCase()}/feed.xml`;
  const pageUrl = `${SITE}/team/${code.toLowerCase()}`;
  const lastIso = String(items[0]?.date || items[0]?.id || "");
  const lastBuild = /^\d{4}-\d{2}-\d{2}$/.test(lastIso) ? rfc822PubDate(lastIso) : new Date().toUTCString();
  const itemXml = items
    .map((edition) => {
      const iso = String(edition.date || edition.id || "");
      const link = `${SITE}/edition/${iso}`;
      const title = edition.headline || `${fullName} · ${edition.displayDate || iso}`;
      const description = [edition.subheadline, edition.topStory].filter(Boolean).join(" — ");
      return [
        "    <item>",
        `      <title>${escapeXml(title)}</title>`,
        `      <description>${escapeXml(description)}</description>`,
        `      <link>${escapeXml(link)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
        `      <pubDate>${rfc822PubDate(iso)}</pubDate>`,
        "    </item>",
      ].join("\n");
    })
    .join("\n");

  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">`,
    `  <channel>`,
    `    <title>${escapeXml(`${fullName} on Hoops Intel`)}</title>`,
    `    <link>${escapeXml(pageUrl)}</link>`,
    `    <description>${escapeXml(`Hoops Intel morning editions that mention the ${fullName}.`)}</description>`,
    `    <language>en-us</language>`,
    `    <lastBuildDate>${escapeXml(lastBuild)}</lastBuildDate>`,
    `    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml"/>`,
    itemXml,
    `  </channel>`,
    `</rss>`,
    ``,
  ]
    .filter((line) => line !== "")
    .join("\n");
}
