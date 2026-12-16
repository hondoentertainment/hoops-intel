#!/usr/bin/env node
// Pair saved morning reads with later finals. Never invents a pick or a score.
//
//   node scripts/grade-desk-record.mjs --from-git   # rebuild the ledger from committed editions
//   node scripts/grade-desk-record.mjs capture      # snapshot today's previews before overwrite
//   node scripts/grade-desk-record.mjs settle       # grade those reads against the new finals
//
// PRED_WIN_RE stays in sync with client/src/lib/seasonPerformanceStats.ts.

import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { extractExportLiteral } from "./lib/pulse-export-parse.mjs";
import { extractPulseExport } from "./lib/read-pulse-exports.mjs";

const REGULAR_SEASON_START = "2026-10-20";
const PRED_WIN_RE = /^([A-Z]{2,4})\s+wins\b/i;

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const LEDGER_PATH = join(ROOT, "client/src/lib/seasonPerformanceLedger.ts");
const PENDING_PATH = join(ROOT, "client/src/lib/seasonPerformancePending.ts");

function parseWinner(read) {
  const match = String(read ?? "").trim().match(PRED_WIN_RE);
  return match ? match[1].toUpperCase() : null;
}

function gameDateFromId(gameId) {
  const match = String(gameId ?? "").match(/(\d{8})$/);
  if (!match) return null;
  const stamp = match[1];
  return `${stamp.slice(0, 4)}-${stamp.slice(4, 6)}-${stamp.slice(6, 8)}`;
}

function matchKey(home, away, date) {
  return `${[String(home).toUpperCase(), String(away).toUpperCase()].sort().join("-")}|${date}`;
}

function cleanSpread(spread) {
  const raw = String(spread ?? "").trim();
  return raw ? raw : null;
}

function createState() {
  return {
    graded: new Map(),
    pending: new Map(),
    excluded: new Set(),
    closed: new Set(),
  };
}

function ingestResult(state, result) {
  const date = gameDateFromId(result?.gameId);
  if (!date) return;
  if (String(result.status || "").toLowerCase() !== "final") return;
  const home = String(result.homeTeam || "").toUpperCase();
  const away = String(result.awayTeam || "").toUpperCase();
  if (!home || !away) return;
  const homeScore = Number(result.homeScore);
  const awayScore = Number(result.awayScore);
  if (!Number.isFinite(homeScore) || !Number.isFinite(awayScore)) return;
  const key = matchKey(home, away, date);
  const existing = state.graded.get(key);
  if (existing) {
    existing.gameId = result.gameId || existing.gameId;
    existing.homeTeam = home;
    existing.awayTeam = away;
    existing.homeScore = homeScore;
    existing.awayScore = awayScore;
    return;
  }
  if (state.closed.has(key)) return;

  const pred = state.pending.get(key);
  const read = String(pred?.read ?? "").trim();
  const picked = parseWinner(read);
  const sides = new Set([home, away]);
  const countable = picked && sides.has(picked) && homeScore !== awayScore;
  if (countable) {
    state.graded.set(key, {
      gameId: result.gameId,
      date,
      homeTeam: home,
      awayTeam: away,
      homeScore,
      awayScore,
      read,
      spread: pred.spread ?? null,
      featured: pred.featured === true,
      season: date >= REGULAR_SEASON_START ? "regular" : "preseason",
    });
    if (result.gameId) state.excluded.delete(result.gameId);
  } else if (date >= REGULAR_SEASON_START && result.gameId) {
    state.excluded.add(result.gameId);
  }
  state.pending.delete(key);
  state.closed.add(key);
}

function ingestPreview(state, preview) {
  const date = gameDateFromId(preview?.gameId);
  if (!date || !preview?.homeTeam || !preview?.awayTeam) return;
  const home = String(preview.homeTeam).toUpperCase();
  const away = String(preview.awayTeam).toUpperCase();
  const key = matchKey(home, away, date);
  if (state.closed.has(key) || state.graded.has(key)) return;
  const read = String(preview.prediction ?? preview.read ?? "").trim();
  const picked = parseWinner(read);
  if (!picked || (picked !== home && picked !== away)) return;
  state.pending.set(key, {
    gameId: preview.gameId,
    date,
    homeTeam: home,
    awayTeam: away,
    read,
    spread: cleanSpread(preview.spread),
    featured: preview.featured === true,
  });
}

function materialize(state) {
  const graded = [...state.graded.values()].sort((a, b) => a.date.localeCompare(b.date) || a.gameId.localeCompare(b.gameId));
  const maxDate = graded.reduce((max, row) => (row.date > max ? row.date : max), "");
  // Keep the read until a final shows up, including nights the desk never recapped.
  // ungradedPreviewIds is the disclosure list; it is not a reason to delete the read.
  const pending = [...state.pending.values()].sort(
    (a, b) => a.date.localeCompare(b.date) || a.gameId.localeCompare(b.gameId),
  );
  const ungradedPreviewIds = pending
    .filter((row) => maxDate && row.date <= maxDate)
    .map((row) => row.gameId)
    .sort();
  return {
    ledger: {
      graded,
      excludedFinalIds: [...state.excluded].sort(),
      ungradedPreviewIds,
    },
    pending,
  };
}

function stateFromParts(ledger, pendingRows) {
  const state = createState();
  for (const row of ledger?.graded ?? []) {
    state.graded.set(matchKey(row.homeTeam, row.awayTeam, row.date), { ...row });
    state.closed.add(matchKey(row.homeTeam, row.awayTeam, row.date));
  }
  for (const id of ledger?.excludedFinalIds ?? []) state.excluded.add(id);
  for (const row of pendingRows ?? []) {
    const key = matchKey(row.homeTeam, row.awayTeam, row.date);
    if (state.closed.has(key) || state.graded.has(key)) continue;
    state.pending.set(key, { ...row });
  }
  return state;
}

function readExport(path, name) {
  const src = readFileSync(path, "utf8");
  return extractExportLiteral(src, name);
}

function banner(kind) {
  return `// Generated by scripts/grade-desk-record.mjs — ${kind}.
// Each graded row is a straight-up read saved before the final. Do not hand-edit scores or reads.
`;
}

function writeLedger(ledger) {
  const body = `${banner("ledger")}
import type { SeasonPerformanceLedger } from "./seasonPerformanceStats";

export const seasonPerformanceLedger: SeasonPerformanceLedger = ${JSON.stringify(ledger, null, 2)};
`;
  writeFileSync(LEDGER_PATH, body);
}

function writePending(pending) {
  const body = `${banner("open reads waiting on a final")}
import type { OpenDeskRead } from "./seasonPerformanceStats";

export type OpenDeskReads = OpenDeskRead[];

export const seasonPerformancePending: OpenDeskReads = ${JSON.stringify(pending, null, 2)};
`;
  writeFileSync(PENDING_PATH, body);
}

function writeState(state) {
  const next = materialize(state);
  writeLedger(next.ledger);
  writePending(next.pending);
  return next;
}

export function rebuildFromGit() {
  const commits = execFileSync(
    "git",
    ["log", "--reverse", "--format=%H", "--", "client/src/lib/pulseData.ts"],
    { cwd: ROOT, encoding: "utf8" },
  ).trim().split("\n").filter(Boolean);
  const state = createState();
  let parsed = 0;
  for (const sha of commits) {
    let src;
    try {
      src = execFileSync("git", ["show", `${sha}:client/src/lib/pulseData.ts`], {
        cwd: ROOT,
        encoding: "utf8",
        maxBuffer: 20 * 1024 * 1024,
      });
    } catch {
      continue;
    }
    let previews = [];
    let results = [];
    try {
      previews = extractExportLiteral(src, "gamePreviews") || [];
      results = extractExportLiteral(src, "gameResults") || [];
    } catch {
      continue;
    }
    parsed += 1;
    for (const result of results) ingestResult(state, result);
    for (const preview of previews) ingestPreview(state, preview);
  }
  const next = writeState(state);
  const regular = next.ledger.graded.filter((row) => row.season === "regular");
  const preseason = next.ledger.graded.filter((row) => row.season === "preseason");
  const waiting = next.pending.length - next.ledger.ungradedPreviewIds.length;
  console.log(
    `Desk record: ${regular.length} regular-season grades, ${preseason.length} preseason, ` +
    `${next.ledger.excludedFinalIds.length} finals with no saved read, ` +
    `${next.ledger.ungradedPreviewIds.length} reads with no final, ` +
    `${waiting} waiting on a final. Parsed ${parsed}/${commits.length} editions.`,
  );
  return next;
}

export function captureOpenReads() {
  const ledger = readExport(LEDGER_PATH, "seasonPerformanceLedger");
  const pending = readExport(PENDING_PATH, "seasonPerformancePending");
  const state = stateFromParts(ledger, pending);
  const previews = extractPulseExport("gamePreviews") || [];
  for (const preview of previews) ingestPreview(state, preview);
  const next = writeState(state);
  console.log(`Captured ${next.pending.length} open desk reads before edition overwrite.`);
  return next;
}

export function settleOpenReads() {
  const ledger = readExport(LEDGER_PATH, "seasonPerformanceLedger");
  const pending = readExport(PENDING_PATH, "seasonPerformancePending");
  const before = ledger.graded.length;
  const state = stateFromParts(ledger, pending);
  const results = extractPulseExport("gameResults") || [];
  const previews = extractPulseExport("gamePreviews") || [];
  for (const result of results) ingestResult(state, result);
  for (const preview of previews) ingestPreview(state, preview);
  const next = writeState(state);
  const added = next.ledger.graded.length - before;
  console.log(`Settled desk record: ${added} new graded ${added === 1 ? "game" : "games"} (${next.ledger.graded.length} total).`);
  return next;
}

function main() {
  const cmd = process.argv[2];
  if (cmd === "--from-git") rebuildFromGit();
  else if (cmd === "capture") captureOpenReads();
  else if (cmd === "settle") settleOpenReads();
  else {
    console.error("Usage: node scripts/grade-desk-record.mjs --from-git|capture|settle");
    process.exit(1);
  }
}

const invoked = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (invoked) main();
