import { extractExportLiteral } from "./pulse-export-parse.mjs";
import { TEAM_NAME_TO_ABBR } from "./team-names.mjs";

const ABBR_TO_NAME = Object.fromEntries(
  Object.entries(TEAM_NAME_TO_ABBR).map(([name, abbr]) => [abbr, name]),
);

function unique(values) {
  const seen = new Set();
  const out = [];
  for (const value of values) {
    const item = String(value ?? "").trim();
    if (!item || seen.has(item)) continue;
    seen.add(item);
    out.push(item);
  }
  return out;
}

function firstSentence(text) {
  const raw = String(text ?? "").trim();
  if (!raw) return "";
  const cut = raw.match(/^[\s\S]{1,320}?(?:[.!?](?=\s|$)|$)/);
  return (cut?.[0] ?? raw).trim();
}

export function cleanArchiveLiteral(text) {
  return String(text ?? "")
    .trim()
    .replace(/^```(?:json|ts|typescript|js|javascript)?\n?/m, "")
    .replace(/\n?```$/m, "")
    .trim()
    .replace(/[;,]+$/, "");
}

export function archiveEntryFromPulse(pulseSource, { editionISO, editionDisplay } = {}) {
  if (!editionISO || !editionDisplay) {
    throw new Error("archive stamp needs editionISO and editionDisplay");
  }
  const pulseEdition = extractExportLiteral(pulseSource, "pulseEdition");
  const narrative = extractExportLiteral(pulseSource, "narrative");
  const pulseIndex = extractExportLiteral(pulseSource, "pulseIndex");
  const gameResults = extractExportLiteral(pulseSource, "gameResults");
  const leader = Array.isArray(pulseIndex) ? pulseIndex[0] ?? {} : {};
  const results = Array.isArray(gameResults) ? gameResults : [];
  const players = unique([
    leader.player,
    ...results.map((game) => game.topPerformer),
    ...(Array.isArray(pulseIndex) ? pulseIndex.map((row) => row.player) : []),
  ]);
  const abbrs = unique(results.flatMap((game) => [game.awayTeam, game.homeTeam]));
  const teams = abbrs.flatMap((abbr) => [abbr, ABBR_TO_NAME[abbr] ?? abbr]);
  const tags = unique([
    leader.player,
    leader.team,
    ...results.slice(0, 4).map((game) => game.topPerformer?.split(" ").pop()),
    "NBA",
  ]).slice(0, 7);
  while (tags.length < 5) tags.push("NBA");

  return {
    id: editionISO,
    date: editionISO,
    displayDate: editionDisplay,
    headline: String(narrative?.headline || pulseEdition?.subtitle || editionDisplay),
    subheadline: String(narrative?.subhead || pulseEdition?.subtitle || ""),
    gamesCount: results.length,
    topStory: firstSentence(results[0]?.recap || narrative?.body?.[0] || narrative?.headline || ""),
    topPlayer: String(leader.player || results[0]?.topPerformer || ""),
    topStatLine: String(leader.keyStats || results[0]?.topLine || ""),
    tags,
    players,
    teams,
  };
}

export function serializeArchiveEntry(entry) {
  return JSON.stringify(entry);
}

export async function resolveArchiveEntry({
  claudeText,
  pulseSource,
  editionISO,
  editionDisplay,
  transform,
} = {}) {
  const cleaned = cleanArchiveLiteral(claudeText);
  if (cleaned && typeof transform === "function") {
    try {
      await transform(`const __entry = ${cleaned};`, { loader: "ts", format: "esm" });
      return { source: "claude", entry: cleaned };
    } catch {
      // 13-game slates routinely blow the 1024-token archive call mid-string.
    }
  }
  const stamped = serializeArchiveEntry(archiveEntryFromPulse(pulseSource, { editionISO, editionDisplay }));
  if (typeof transform === "function") {
    await transform(`const __entry = ${stamped};`, { loader: "ts", format: "esm" });
  }
  return { source: "pulse", entry: stamped };
}
