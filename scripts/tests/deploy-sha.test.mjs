import assert from "node:assert/strict";
import test from "node:test";
import { normalizeSha, remoteShaReady } from "../lib/deploy-sha.mjs";

const SHA = "8725bb4c60da776a7f4a45ccbf2070767c41b39f";
const OTHER = "ce9892b41a96bf54ca05854cee2d09e7aa3aeed5";

test("a feed.xml date match is not a deploy of this SHA", () => {
  assert.equal(remoteShaReady("Sun, 29 Nov 2026 13:00:00 GMT", SHA), false);
  assert.equal(remoteShaReady("", SHA), false);
  assert.equal(remoteShaReady(OTHER, SHA), false);
});

test("the served build file must be the merge SHA", () => {
  assert.equal(remoteShaReady(`${SHA}\n`, SHA), true);
  assert.equal(remoteShaReady(SHA.toUpperCase(), SHA), true);
  assert.equal(normalizeSha("not-a-sha"), "");
  assert.equal(normalizeSha(SHA.slice(0, 7)), "");
});
