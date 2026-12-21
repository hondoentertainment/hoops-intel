import { describe, expect, it } from "vitest";
import { pulseComparePageSeo, seasonComparePageSeo } from "../lib/compareSeo";
import { headForRoute } from "../lib/prerenderHead";
import {
  availablePulseComparePresets,
  defaultPulseCompareIndexes,
} from "../lib/pulseCompare";
import { playerSlug } from "../lib/identity";
import { pulseIndex } from "../lib/pulseData";
import { formatRedditShare, formatXShare, seasonCompareShare, xWeightedLength } from "../lib/shareKit";
import { isPageLevelSeoRoute, resolveRouteSeo, toMetaTags } from "../lib/seoConfig";
import type { SeasonStatLine } from "../lib/playerSeasonStats";

const line = (overrides: Partial<SeasonStatLine> = {}): SeasonStatLine => ({
  pts: 33.1,
  reb: 8.2,
  ast: 8.1,
  stl: 1.4,
  blk: 0.5,
  to: 3.6,
  min: 35.2,
  fg: 48.1,
  tp: 36.4,
  ft: 78.2,
  gp: 24,
  pf: 2.1,
  ...overrides,
});

describe("season compare share kit", () => {
  it("builds a Reddit head-to-head table and a tight X stat line from ESPN averages", () => {
    const payload = seasonCompareShare({
      aName: "Luka Doncic",
      bName: "Shai Gilgeous-Alexander",
      aSlug: "luka-doncic",
      bSlug: "shai-gilgeous-alexander",
      aStats: line(),
      bStats: line({ pts: 32.4, reb: 5.5, ast: 6.2, fg: 51.2, tp: 37.1 }),
      seasonLabel: "2026-27",
    });
    const reddit = formatRedditShare(payload);
    expect(reddit).toContain("| Stat | Luka Doncic | Shai Gilgeous-Alexander |");
    expect(reddit).toContain("| Points | 33.1 | 32.4 |");
    expect(reddit).toContain("| Field goal % | 48.1 | 51.2 |");
    expect(reddit).toContain("https://hoopsintel.net/tools/compare?a=luka-doncic&b=shai-gilgeous-alexander");
    expect(payload.ogPath).toBe("/api/og?type=compare&a=luka-doncic&b=shai-gilgeous-alexander");

    const x = formatXShare(payload);
    expect(x).toContain("Luka Doncic vs Shai Gilgeous-Alexander");
    expect(x).toContain("Luka Doncic 33.1 PPG, 8.2 RPG, 8.1 APG");
    expect(x).toContain("Shai Gilgeous-Alexander 32.4 PPG, 5.5 RPG, 6.2 APG");
    expect(x).toContain("https://hoopsintel.net/tools/compare?a=luka-doncic&b=shai-gilgeous-alexander");
    expect(xWeightedLength(x)).toBeLessThanOrEqual(280);
  });

  it("does not invent a season line when ESPN averages are missing", () => {
    const payload = seasonCompareShare({
      aName: "Luka Doncic",
      bName: "Shai Gilgeous-Alexander",
      aSlug: "luka-doncic",
      bSlug: "shai-gilgeous-alexander",
      aStats: null,
      bStats: null,
    });
    expect(formatRedditShare(payload)).toContain("| Points | — | — |");
    expect(formatXShare(payload)).toContain("— PPG");
  });
});

describe("compare pairing SEO", () => {
  it("points a valid /tools/compare pairing at the dynamic PNG card", () => {
    const seo = seasonComparePageSeo("?a=luka-doncic&b=shai-gilgeous-alexander");
    const meta = toMetaTags(seo);
    expect(seo.title).toContain("Luka");
    expect(seo.title).toContain("Shai Gilgeous-Alexander");
    expect(meta.ogImage).toBe("https://hoopsintel.net/api/og?type=compare&a=luka-doncic&b=shai-gilgeous-alexander");
    expect(meta.ogUrl).toBe("https://hoopsintel.net/tools/compare?a=luka-doncic&b=shai-gilgeous-alexander");
    expect(meta.canonicalUrl).toBe(meta.ogUrl);
    expect(headForRoute("/tools/compare?a=luka-doncic&b=shai-gilgeous-alexander").ogImage).toBe(meta.ogImage);
    expect(toMetaTags(resolveRouteSeo("/tools/compare")!).ogImage).toBe("https://hoopsintel.net/api/og?type=compare");
    expect(isPageLevelSeoRoute("/tools/compare")).toBe(true);
  });

  it("keeps the hub card when a compare slug is missing", () => {
    const seo = seasonComparePageSeo("?a=luka-doncic");
    expect(seo.canonicalPath).toBe("/tools/compare");
    expect(seo.ogImage).toBe("https://hoopsintel.net/api/og?type=compare");
  });
});

describe("/compare-players default pairing", () => {
  it("defaults Player A to #1 and Player B to #2 without duplicating the leader", () => {
    expect(pulseIndex[0]?.player).toBeTruthy();
    expect(pulseIndex[1]?.player).toBeTruthy();
    expect(pulseIndex[0]?.player).not.toBe(pulseIndex[1]?.player);
    const pair = defaultPulseCompareIndexes(pulseIndex);
    expect(pair).toEqual({ aIdx: 0, bIdx: 1 });
    expect(pulseIndex[pair.aIdx]?.player).toBe(pulseIndex[0]?.player);
    expect(pulseIndex[pair.bIdx]?.player).toBe(pulseIndex[1]?.player);
  });

  it("moves Player B off Player A when a query names the default second player", () => {
    const second = pulseIndex[1]!.player;
    const pair = defaultPulseCompareIndexes(pulseIndex, second, "");
    expect(pulseIndex[pair.aIdx]?.player).toBe(second);
    expect(pair.bIdx).not.toBe(pair.aIdx);
    expect(pulseIndex[pair.bIdx]?.player).toBe(pulseIndex[0]?.player);
  });

  it("hides a quick matchup only when one of its players is missing from the index", () => {
    const visible = availablePulseComparePresets(pulseIndex, [
      { label: "Top two", a: pulseIndex[0]!.player, b: pulseIndex[1]!.player },
      { label: "Missing star", a: pulseIndex[0]!.player, b: "Not On The Board" },
    ]);
    expect(visible.map((preset) => preset.label)).toEqual(["Top two"]);
  });

  it("wires the default Pulse compare OG image to the dynamic compare card", () => {
    const seo = pulseComparePageSeo("");
    expect(seo.ogImage).toBe(
      `https://hoopsintel.net/api/og?type=compare&a=${playerSlug(pulseIndex[0]!.player)}&b=${playerSlug(pulseIndex[1]!.player)}`,
    );
    expect(headForRoute("/compare-players").ogImage).toBe(seo.ogImage);
    expect(isPageLevelSeoRoute("/compare-players")).toBe(true);
  });
});
