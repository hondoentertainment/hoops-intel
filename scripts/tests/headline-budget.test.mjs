import assert from "node:assert/strict";
import { collectHeadlineBudgetErrors, GENERATOR_HEADLINE_MAX } from "../lib/headline-budget.mjs";

const longHeadline =
  "Giannis Posts 33-Point, 10-Rebound, 6-Block Masterpiece as Miami Cruises Past Sacramento, SGA Leads OKC Past Atlanta, and San Antonio's Wembanyama Dominates New Orleans";

assert.equal(collectHeadlineBudgetErrors({ narrative: { headline: "Giannis posts 33 as Miami rolls", subhead: "Heat won at home." } }).length, 0);
assert.ok(longHeadline.length > GENERATOR_HEADLINE_MAX);
assert.match(collectHeadlineBudgetErrors({ narrative: { headline: longHeadline, subhead: "Short dek." } })[0], /headline/);
assert.match(
  collectHeadlineBudgetErrors({
    narrative: { headline: "Short lead", subhead: "x".repeat(241) },
  })[0],
  /subhead/,
);

console.log("headline-budget tests passed");
