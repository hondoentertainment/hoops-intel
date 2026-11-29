import assert from "node:assert/strict";
import { test } from "node:test";
import {
  looksLikeSpaShell,
  parseJsonBody,
  standingsRosterOk,
  waitForJson,
} from "../lib/smoke-json.mjs";

const spa = `<!DOCTYPE html><html><body><div id="root"></div></body></html>`;
const table = {
  east: Array.from({ length: 15 }, (_, i) => ({ team: `E${i}` })),
  west: Array.from({ length: 15 }, (_, i) => ({ team: `W${i}` })),
};

test("looksLikeSpaShell catches the Vite index rewrite", () => {
  assert.equal(looksLikeSpaShell(spa), true);
  assert.equal(looksLikeSpaShell(JSON.stringify(table)), false);
});

test("parseJsonBody flags a standings SPA miss the way #544 smoke did", () => {
  const miss = parseJsonBody(spa);
  assert.equal(miss.ok, false);
  assert.equal(miss.spaShell, true);
  const hit = parseJsonBody(JSON.stringify(table));
  assert.equal(hit.ok, true);
  assert.equal(standingsRosterOk(hit.body), true);
});

test("waitForJson retries SPA HTML then accepts a 30-team table", async () => {
  const bodies = [spa, spa, JSON.stringify(table)];
  const parsed = await waitForJson(() => bodies.shift(), {
    retryMs: 1_000,
    intervalMs: 1,
    isReady: standingsRosterOk,
  });
  assert.equal(parsed.ok, true);
  assert.equal(standingsRosterOk(parsed.body), true);
});

test("a complete stale 503 standings body is ready", () => {
  const parsed = parseJsonBody(JSON.stringify({ ...table, stale: true }));
  assert.equal(parsed.ok, true);
  assert.equal(standingsRosterOk(parsed.body), true);
});

test("waitForJson does not retry a truncated non-HTML body", async () => {
  const parsed = await waitForJson(() => "{not-json", { retryMs: 1_000, intervalMs: 1 });
  assert.equal(parsed.ok, false);
  assert.equal(parsed.spaShell, false);
});
