import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { gameResultBoxErrors, stampMissingGameResults } from "../lib/edition-box-guard.mjs";
import { collectCommittedEditionGameErrors } from "../lib/edition-results-integrity.mjs";
import { archiveEntryFromPulse, resolveArchiveEntry, upsertArchiveEntry } from "../lib/archive-entry.mjs";
import { extractExportLiteral } from "../lib/pulse-export-parse.mjs";

const editionISO = "2026-12-17";
const editionDisplay = "December 17, 2026";
const date = "20261216";
const PHX = {
  eventId: "phx-det-fixture", awayTeam: "PHX", homeTeam: "DET", awayScore: 120, homeScore: 108,
  playerLines: [{ player: "Devin Booker", team: "PHX", pts: 40, reb: 4, ast: 5, stl: 1, blk: 0, tpm: 6 }],
};
const LAL = {
  eventId: "lal-min-fixture", awayTeam: "LAL", homeTeam: "MIN", awayScore: 121, homeScore: 118,
  playerLines: [{ player: "Luka Doncic", team: "LAL", pts: 42, reb: 4, ast: 4, stl: 2, blk: 0, tpm: 8 }],
};
function result(game) {
  const { awayTeam, homeTeam, awayScore, homeScore, playerLines: [line] } = game;
  return {
    awayTeam, homeTeam, awayScore, homeScore, status: "final",
    gameId: `${awayTeam}-${homeTeam}-${date}`,
    topPerformer: line.player, topLine: `${line.pts} PTS`, recap: "Editorial recap {with punctuation}; and quotes.",
  };
}
const correct = result(PHX);
const other = result(LAL);
const reversed = { ...correct, awayTeam: "DET", homeTeam: "PHX", awayScore: 108, homeScore: 120 };
const preview = { awayTeam: "CHI", homeTeam: "SAS", gameId: "CHI-SAS-20261217" };
const source = (results, previews = []) => `
export const pulseEdition = {date:${JSON.stringify(editionDisplay)}};
export const narrative = {headline:"The desk",body:[]};
export const gameResults = ${JSON.stringify(results)};
export const gamePreviews = ${JSON.stringify(previews)};
`;
const archive = (count) => `export const archiveEditions = [{id:"${editionISO}",gamesCount:${JSON.stringify(count)}}];`;
const guard = (rows, finals = [PHX, LAL]) => gameResultBoxErrors(rows, finals, date);
const staticGuard = (rows, count, previews = []) => collectCommittedEditionGameErrors({
  pulseSource: source(rows, previews), archiveSource: archive(count),
});
const contains = (errors, re) => assert.ok(errors.some((error) => re.test(error)), errors.join("\n"));

test("PR #616: a correct fallback cannot mask the reversed editorial row with the same ID", () => {
  const errors = guard([reversed, other, correct]);
  contains(errors, /3 rows; ESPN finals has 2/);
  contains(errors, /duplicate gameId PHX-DET-20261216/);
  contains(errors, /duplicate matchup/);
  contains(errors, /orientation mismatch/);
  contains(staticGuard([reversed, other, correct], 3), /duplicate gameId/);
  assert.deepEqual(staticGuard([correct, other], 2), []);
  assert.deepEqual(guard([correct, other]), []);
});

test("same-length duplicate replaces a missing final (count equality alone is insufficient)", () => {
  const errors = guard([correct, { ...correct }]);
  contains(errors, /duplicate gameId/);
  contains(errors, /missing gameResults for LAL @ MIN/);
});

test("reversed row with its own otherwise valid ID still fails official orientation", () => {
  const reversedId = { ...reversed, gameId: "DET-PHX-20261216" };
  contains(guard([reversedId, other]), /orientation mismatch/);
  contains(staticGuard([correct, reversedId], 2), /duplicate matchup/);
});

test("unexpected matchup replacing a final is rejected even at exact cardinality", () => {
  const invented = { ...other, awayTeam: "BOS", gameId: "BOS-MIN-20261216" };
  const errors = guard([correct, invented]);
  contains(errors, /unexpected gameResults for BOS @ MIN/);
  contains(errors, /missing gameResults for LAL @ MIN/);
});

test("every duplicate row is inspected for independently wrong scores", () => {
  const errors = guard([correct, other, { ...correct, awayScore: 108, homeScore: 120 }]);
  contains(errors, /duplicate gameId/);
  contains(errors, /score mismatch PHX @ DET.*expected 120-108/);
});

test("numeric but incorrect final scores, missing score, tie and scheduled status fail", () => {
  contains(guard([{ ...correct, awayScore: 119 }, other]), /score mismatch/);
  for (const awayScore of [null, "120", NaN, Infinity, -1, 120.5, 108]) {
    contains(guard([{ ...correct, awayScore }, other]), /nonnegative integer final scores/);
  }
  contains(guard([{ ...correct, status: "scheduled" }, other]), /status final/);
});

test("game ID must match ordered teams and yesterday's actual date", () => {
  for (const gameId of ["DET-PHX-20261216", "PHX-DET-20261217", undefined]) {
    contains(guard([{ ...correct, gameId }, other]), /gameId/);
    contains(staticGuard([{ ...correct, gameId }, other], 2), /gameId/);
  }
});

test("invalid source scores and duplicate source matchups / event IDs fail closed", () => {
  contains(guard([correct], [{ ...PHX, awayScore: null }]), /invalid ESPN final/);
  contains(guard([correct, correct], [PHX, PHX]), /duplicate ESPN final/);
  contains(guard([correct, other], [PHX, { ...LAL, eventId: PHX.eventId }]), /duplicate ESPN final/);
});

test("fallback adds only missing matchups and preserves valid editorial text", () => {
  const original = source([correct]);
  const stamped = stampMissingGameResults(original, [PHX, LAL], date);
  const rows = extractExportLiteral(stamped, "gameResults");
  assert.deepEqual(rows[0], correct);
  assert.deepEqual(guard(rows), []);
  assert.equal(stampMissingGameResults(stamped, [PHX, LAL], date), stamped);
});

test("fallback does not manufacture a second row for reversed editorial matchup", () => {
  const original = source([reversed, other]);
  assert.equal(stampMissingGameResults(original, [PHX, LAL], date), original);
  contains(guard(extractExportLiteral(original, "gameResults")), /orientation mismatch/);
});

test("zero finals requires zero results, but a preview-only archive counts previews", () => {
  assert.deepEqual(guard([], []), []);
  contains(guard([correct], []), /unexpected gameResults/);
  assert.deepEqual(staticGuard([], 1, [preview]), []);
  assert.deepEqual(staticGuard([], 0), []);
  contains(staticGuard([], 0, [preview]), /gamesCount.*expected 1/);
  contains(staticGuard([], 2, [preview, preview]), /duplicate matchup/);
});

test("archive count reflects finals rather than finals plus previews or model guesses", async () => {
  const pulseSource = source([correct, other], [preview]);
  for (const wrongCount of [3, 0, "2", null]) {
    contains(staticGuard([correct, other], wrongCount, [preview]), /gamesCount.*expected 2/);
  }
  const resolved = await resolveArchiveEntry({
    claudeText: JSON.stringify({ id: "wrong", gamesCount: 14, headline: "Editorial headline" }),
    pulseSource, editionISO, editionDisplay,
  });
  assert.equal(resolved.source, "claude");
  const row = JSON.parse(resolved.entry);
  assert.equal(row.gamesCount, 2);
  assert.equal(row.id, editionISO);
  assert.equal(row.headline, "Editorial headline");
  assert.throws(() => archiveEntryFromPulse(source([correct, correct]), { editionISO, editionDisplay }), /duplicate gameId/);
});

test("archive rerun replaces the one matching entry and preserves surrounding rows", () => {
  const oldSource = `export const archiveEditions = [
    {id:"2026-12-18",gamesCount:3,headline:"Newer"},
    {id:"${editionISO}",gamesCount:14,headline:"Old with } and \\"quote\\""},
    {id:"2026-12-16",gamesCount:1,headline:"Older"}
  ];`;
  const entry = JSON.stringify({ id: editionISO, gamesCount: 2 });
  const next = upsertArchiveEntry(oldSource, entry, editionISO);
  assert.deepEqual(extractExportLiteral(next, "archiveEditions").map((r) => [r.id, r.gamesCount]), [
    ["2026-12-18", 3], [editionISO, 2], ["2026-12-16", 1],
  ]);
  assert.equal(upsertArchiveEntry(next, entry, editionISO), next);
  assert.ok(next.includes('{id:"2026-12-16",gamesCount:1,headline:"Older"}'));
  assert.throws(() => upsertArchiveEntry(`export const archiveEditions = [${entry},${entry}];`, entry, editionISO), /duplicate archive id/);
  const inserted = upsertArchiveEntry("export const archiveEditions = [];", entry, editionISO);
  assert.deepEqual(extractExportLiteral(inserted, "archiveEditions"), [JSON.parse(entry)]);
});

test("committed gate rejects missing/duplicate archive entry or malformed exports", () => {
  for (const archiveSource of ["export const archiveEditions = [];", `export const archiveEditions = [{id:"${editionISO}"},{id:"${editionISO}"}];`]) {
    contains(collectCommittedEditionGameErrors({ pulseSource: source([correct]), archiveSource }), /exactly one entry/);
  }
  contains(collectCommittedEditionGameErrors({ pulseSource: source(null), archiveSource: archive(0) }), /must be an array/);
  contains(collectCommittedEditionGameErrors({ pulseSource: "bad source", archiveSource: archive(0) }), /could not parse/);
});

test("current committed edition and archive satisfy the offline gate", () => {
  assert.deepEqual(collectCommittedEditionGameErrors({
    pulseSource: readFileSync(new URL("../../client/src/lib/pulseData.ts", import.meta.url), "utf8"),
    archiveSource: readFileSync(new URL("../../client/src/lib/archiveData.ts", import.meta.url), "utf8"),
  }), []);
});

test("December 16 slate from corrected PR #616: 13 unique finals, never 14", () => {
  // Matchup/score fields of the actual corrected edition, not a live API call.
  const rows = [
    ["LAL", 121, "MIN", 118], ["SAS", 106, "TOR", 93],
    ["DAL", 124, "BRK", 118], ["CLE", 130, "ORL", 112],
    ["GSW", 106, "IND", 129], ["PHX", 120, "DET", 108],
    ["UTA", 96, "CHI", 131], ["MIL", 111, "HOU", 122],
    ["MIA", 106, "MEM", 113], ["NYK", 114, "NOP", 113],
    ["SAC", 102, "OKC", 113], ["WAS", 114, "BOS", 119],
    ["LAC", 86, "CHA", 109],
  ].map(([awayTeam, awayScore, homeTeam, homeScore]) => ({
    awayTeam, awayScore, homeTeam, homeScore, status: "final",
    gameId: `${awayTeam}-${homeTeam}-${date}`,
  }));
  assert.equal(rows.length, 13);
  assert.deepEqual(staticGuard(rows, 13), []);
  contains(staticGuard(rows, 14), /gamesCount.*expected 13/);
  const broken = rows.map((row) => row.gameId === correct.gameId ? reversed : row);
  broken.push(correct);
  assert.equal(broken.length, 14);
  contains(staticGuard(broken, 14), /duplicate gameId PHX-DET-20261216/);
});
