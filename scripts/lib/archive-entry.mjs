import { exportLiteralBounds, extractExportLiteral } from "./pulse-export-parse.mjs";
import { editionGamesCount, gameRowsStructureErrors, previousEspnDate } from "./edition-results-integrity.mjs";
import { isoToEspnDate } from "./edition-date-alignment.mjs";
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

function optionalArray(pulseSource, name) {
  try {
    const value = extractExportLiteral(pulseSource, name);
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function matchupAbbrs(games) {
  return games.flatMap((game) => [game.awayTeam, game.homeTeam]);
}

export function archiveEntryFromPulse(pulseSource, { editionISO, editionDisplay } = {}) {
  if (!editionISO || !editionDisplay) {
    throw new Error("archive stamp needs editionISO and editionDisplay");
  }
  const pulseEdition = extractExportLiteral(pulseSource, "pulseEdition");
  const narrative = extractExportLiteral(pulseSource, "narrative");
  const pulseIndex = optionalArray(pulseSource, "pulseIndex");
  const results = extractExportLiteral(pulseSource, "gameResults");
  const previews = extractExportLiteral(pulseSource, "gamePreviews");
  const errors = [
    ...gameRowsStructureErrors(results, { dateEspn: previousEspnDate(editionISO) }),
    ...gameRowsStructureErrors(previews, { name: "gamePreviews", dateEspn: isoToEspnDate(editionISO) }),
  ];
  if (errors.length) throw new Error(errors.join("; "));
  const rookies = optionalArray(pulseSource, "rookieWatch");
  const fantasy = optionalArray(pulseSource, "fantasyAlerts");
  const injuries = optionalArray(pulseSource, "injuryUpdates");
  const leaders = optionalArray(pulseSource, "statLeaders");
  const leader = pulseIndex[0] ?? {};
  const players = unique([
    ...pulseIndex.map((row) => row.player),
    ...results.map((game) => game.topPerformer),
    ...rookies.map((row) => row.player),
    ...fantasy.map((row) => row.player),
    ...injuries.map((row) => row.player),
    ...leaders.map((row) => row.player),
  ]);
  const abbrs = unique([...matchupAbbrs(results), ...matchupAbbrs(previews)]);
  const teams = abbrs.flatMap((abbr) => [abbr, ABBR_TO_NAME[abbr] ?? abbr]);
  const tags = unique([
    leader.player,
    leader.team,
    ...results.slice(0, 4).map((game) => game.topPerformer?.split(" ").pop()),
    ...previews.slice(0, 3).map((game) => game.homeTeam),
    "NBA",
  ]).slice(0, 7);
  while (tags.length < 5) tags.push("NBA");

  return {
    id: editionISO,
    date: editionISO,
    displayDate: editionDisplay,
    headline: String(narrative?.headline || pulseEdition?.subtitle || editionDisplay),
    subheadline: String(narrative?.subhead || pulseEdition?.subtitle || ""),
    gamesCount: editionGamesCount(results, previews),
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
  // The count and publication identity are data, not editorial decisions.
  const official = archiveEntryFromPulse(pulseSource, { editionISO, editionDisplay });
  const cleaned = cleanArchiveLiteral(claudeText);
  if (cleaned) {
    try {
      const draft = JSON.parse(cleaned);
      if (!draft || typeof draft !== "object" || Array.isArray(draft)) throw new Error("expected JSON object");
      const entry = serializeArchiveEntry({
        ...official,
        ...draft,
        id: official.id,
        date: official.date,
        displayDate: official.displayDate,
        gamesCount: official.gamesCount,
      });
      if (typeof transform === "function") {
        await transform(`const __entry = ${entry};`, { loader: "ts", format: "esm" });
      }
      return { source: "claude", entry };
    } catch {
      // Invalid/truncated JSON falls back to the deterministic pulse entry.
    }
  }
  const stamped = serializeArchiveEntry(official);
  if (typeof transform === "function") {
    await transform(`const __entry = ${stamped};`, { loader: "ts", format: "esm" });
  }
  return { source: "pulse", entry: stamped };
}

/** Replace a same-date entry on rerun, without reserializing historical rows. */
export function upsertArchiveEntry(archiveSource, entryLiteral, editionISO) {
  const entries = extractExportLiteral(archiveSource, "archiveEditions");
  const entry = JSON.parse(entryLiteral);
  if (entry.id !== editionISO) throw new Error("archive entry has the wrong edition id");
  if (!Array.isArray(entries)) throw new Error("archiveEditions must be an array");
  const indexes = entries.flatMap((row, index) => row?.id === editionISO ? [index] : []);
  if (indexes.length > 1) throw new Error(`duplicate archive id ${editionISO}`);
  const { start, end } = exportLiteralBounds(archiveSource, "archiveEditions");
  if (archiveSource[start] !== "[") throw new Error("archiveEditions must be an array literal");
  if (!indexes.length) {
    return archiveSource.slice(0, start + 1) + `\n  ${entryLiteral}${entries.length ? "," : ""}\n` + archiveSource.slice(start + 1);
  }
  // Locate the matching top-level object by position; respect nested objects,
  // arrays and quoted braces in editorial text. Verify the parsed id before editing.
  let depth = 0, quote = "", escaped = false, rowStart = -1, index = 0;
  for (let i = start + 1; i < end; i++) {
    const ch = archiveSource[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === quote) quote = "";
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") { quote = ch; continue; }
    if (ch === "{" || ch === "[") {
      if (depth === 0) rowStart = i;
      depth++;
    } else if (ch === "}" || ch === "]") {
      if (--depth === 0) {
        if (index++ !== indexes[0]) continue;
        const old = archiveSource.slice(rowStart, i + 1);
        if (extractExportLiteral(`export const row = ${old};`, "row")?.id !== editionISO) break;
        return archiveSource.slice(0, rowStart) + entryLiteral + archiveSource.slice(i + 1);
      }
    }
  }
  throw new Error(`could not locate archive row ${editionISO} for retry`);
}
