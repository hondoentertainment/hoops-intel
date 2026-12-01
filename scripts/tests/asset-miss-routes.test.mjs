import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");

function phaseOf(routes, index) {
  let phase = null;
  for (let i = 0; i <= index; i++) {
    if (routes[i] && typeof routes[i].handle === "string") phase = routes[i].handle;
  }
  return phase;
}

test("missing /assets paths 404 as plain text and hashed files stay immutable", () => {
  const vercel = JSON.parse(readFileSync(join(ROOT, "vercel.json"), "utf8"));
  const routes = JSON.parse(readFileSync(join(ROOT, ".vercel_build_output/config/routes.json"), "utf8"));
  const body = readFileSync(join(ROOT, "public/asset-not-found.txt"), "utf8");

  assert.equal(
    (vercel.headers || []).some((rule) => rule.source === "/assets/(.*)"),
    false,
    "pre-filesystem /assets Cache-Control would mark a missing chunk immutable",
  );
  assert.equal((vercel.headers || []).some((rule) => rule.source === "/(.*)"), true);
  assert.equal((vercel.redirects || []).some((rule) => rule.source === "/picks"), true);
  assert.equal(
    (vercel.rewrites || []).some((rule) => String(rule.source).startsWith("/assets")),
    false,
    "asset misses are not SPA rewrites",
  );

  assert.equal(body.trim(), "Not found");
  assert.equal(/<html/i.test(body), false);

  const miss = routes
    .map((route, index) => ({ route, phase: phaseOf(routes, index) }))
    .filter((row) => row.phase === "miss" && row.route.src);
  const hit = routes
    .map((route, index) => ({ route, phase: phaseOf(routes, index) }))
    .filter((row) => row.phase === "hit" && row.route.src);
  const error = routes
    .map((route, index) => ({ route, phase: phaseOf(routes, index) }))
    .filter((row) => row.phase === "error" && row.route.src);

  assert.equal(miss.length, 1);
  assert.equal(hit.length, 1);
  assert.equal(error.length, 1);

  for (const row of [miss[0], error[0]]) {
    assert.equal(row.route.src, "^/assets/.+$");
    assert.equal(row.route.status, 404);
    assert.equal(row.route.check, true);
    assert.equal(row.route.dest, "/asset-not-found.txt");
    assert.equal(row.route.headers["content-type"], "text/plain; charset=utf-8");
    assert.equal(row.route.headers["cache-control"], "private, no-store");
    assert.equal(/immutable/i.test(row.route.headers["cache-control"]), false);
  }

  assert.equal(hit[0].route.src, "^/assets/.+$");
  assert.equal(hit[0].route.continue, true);
  assert.equal(hit[0].route.headers["cache-control"], "public, max-age=31536000, immutable");
  assert.equal(/^\/assets\/.+$/.test("/assets/index-Ab12cd.js"), true);
  assert.equal(/^\/assets\/.+$/.test("/assets/logo.png"), true);
  assert.equal(/^\/assets\/.+$/.test("/assets/__missing-chunk-test__.js"), true);
  assert.equal(/^\/assets\/.+$/.test("/nope"), false);
});
