import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { transform } from "esbuild";
import {
  archiveEntryFromPulse,
  resolveArchiveEntry,
  serializeArchiveEntry,
} from "../lib/archive-entry.mjs";
import { collectCommittedEditionDateErrors } from "../lib/edition-date-alignment.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const pulseSource = readFileSync(join(ROOT, "client/src/lib/pulseData.ts"), "utf8");
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

function pulseEditionStamp(source) {
  const display = source.match(/export const pulseEdition\s*=\s*\{[^}]*\bdate:\s*"([^"]+)"/)?.[1];
  const parts = display?.match(/^([A-Za-z]+) (\d{1,2}), (\d{4})$/);
  if (!parts) return { display: null, iso: null };
  return {
    display,
    iso: `${parts[3]}-${String(MONTHS.indexOf(parts[1]) + 1).padStart(2, "0")}-${String(parts[2]).padStart(2, "0")}`,
  };
}

test("stamped archive JSON parses and matches the pulse edition date", async () => {
  const { display, iso } = pulseEditionStamp(pulseSource);
  assert.ok(display);
  assert.ok(iso);
  const entry = archiveEntryFromPulse(pulseSource, { editionISO: iso, editionDisplay: display });
  assert.equal(entry.id, iso);
  assert.equal(entry.displayDate, display);
  assert.ok(entry.headline);
  assert.ok(entry.topPlayer);
  assert.ok(entry.gamesCount >= 0);
  const literal = serializeArchiveEntry(entry);
  await transform(`const __entry = ${literal};`, { loader: "ts", format: "esm" });
  assert.equal(literal.includes("\n"), false);
});

test("truncated Claude archive text falls back to a pulse stamp", async () => {
  const { display, iso } = pulseEditionStamp(pulseSource);
  const resolved = await resolveArchiveEntry({
    claudeText: `{id:"${iso}",date:"${iso}",headline:"Wemby 40 PTS`,
    pulseSource,
    editionISO: iso,
    editionDisplay: display,
    transform,
  });
  assert.equal(resolved.source, "pulse");
  await transform(`const __entry = ${resolved.entry};`, { loader: "ts", format: "esm" });
  const parsed = JSON.parse(resolved.entry);
  assert.equal(parsed.id, iso);
  assert.equal(parsed.displayDate, display);
});

test("preview-only slates still index tonight's teams and section players", () => {
  const pulse = `
export const pulseEdition = {date:"December 10, 2026"};
export const narrative = {headline:"PHI hosts DET",subhead:"East measuring stick",body:["Preview slate."]};
export const pulseIndex = [{rank:1,player:"Victor Wembanyama",team:"SAS",keyStats:"35 PTS"}];
export const gameResults = [];
export const gamePreviews = [
  {homeTeam:"PHI",awayTeam:"DET",gameId:"DET-PHI-20261210"},
  {homeTeam:"LAL",awayTeam:"UTA",gameId:"UTA-LAL-20261210"},
];
export const rookieWatch = [{rank:1,player:"Cooper Flagg",team:"DAL"}];
export const fantasyAlerts = [{player:"Franz Wagner",team:"ORL"}];
export const injuryUpdates = [{player:"Chet Holmgren",team:"OKC"}];
export const statLeaders = [];
`;
  const entry = archiveEntryFromPulse(pulse, { editionISO: "2026-12-10", editionDisplay: "December 10, 2026" });
  assert.ok(entry.teams.includes("PHI"));
  assert.ok(entry.teams.includes("Philadelphia 76ers"));
  assert.ok(entry.teams.includes("DET"));
  assert.ok(entry.teams.includes("UTA"));
  assert.ok(entry.players.includes("Cooper Flagg"));
  assert.ok(entry.players.includes("Franz Wagner"));
  assert.ok(entry.players.includes("Chet Holmgren"));
  assert.equal(entry.gamesCount, 2);
});

test("a pulse-stamped archive satisfies the committed date gate", async () => {
  const { display, iso } = pulseEditionStamp(pulseSource);
  const resolved = await resolveArchiveEntry({
    claudeText: "{unterminated",
    pulseSource,
    editionISO: iso,
    editionDisplay: display,
    transform,
  });
  const errors = collectCommittedEditionDateErrors({
    pulseSource,
    archiveSource: `export const archiveEditions = [\n  ${resolved.entry},\n];`,
    sitemapXml: `<?xml version="1.0"?><urlset><url><loc>https://hoopsintel.net/</loc><lastmod>${iso}</lastmod></url><url><loc>https://hoopsintel.net/players</loc><lastmod>${iso}</lastmod></url><url><loc>https://hoopsintel.net/injuries</loc><lastmod>${iso}</lastmod></url><url><loc>https://hoopsintel.net/tonight</loc><lastmod>${iso}</lastmod></url></urlset>`,
  });
  assert.equal(errors.filter((line) => /publication date|parses to|gamePreviews slug/.test(line)).length, 0);
});
