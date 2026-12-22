import { describe, expect, it } from "vitest";
import {
  archiveEditionIso,
  editionIsoTimestamp,
  editionNewsArticleJsonLd,
  editionOgImageUrl,
  editionPageTitle,
  editionsForDate,
  isStrictIsoDate,
  liveEditionIso,
  uniqueEditionDatesNewestFirst,
} from "../lib/editionPermalinks";
import { headForRoute, dynamicPrerenderPaths } from "../lib/prerenderHead";
import { resolveRouteSeo } from "../lib/seoConfig";

describe("edition permalinks", () => {
  it("maps archive rows onto YYYY-MM-DD permalinks", () => {
    const live = liveEditionIso();
    expect(live).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    const dates = uniqueEditionDatesNewestFirst();
    expect(dates[0]).toBe(live);
    expect(dates.length).toBeGreaterThan(10);
    expect(editionsForDate(live!).length).toBeGreaterThan(0);
    expect(archiveEditionIso({ id: "2026-05-11-137", date: "May 11, 2026" })).toBe("2026-05-11");
  });

  it("emits unique edition titles, canonicals, and ISO NewsArticle dates", () => {
    const live = liveEditionIso()!;
    const older = uniqueEditionDatesNewestFirst()[1]!;
    const liveHead = headForRoute(`/edition/${live}`);
    const olderHead = headForRoute(`/edition/${older}`);
    expect(liveHead.title).not.toBe(olderHead.title);
    expect(liveHead.canonicalUrl).toBe(`https://hoopsintel.net/edition/${live}`);
    expect(olderHead.canonicalUrl).toBe(`https://hoopsintel.net/edition/${older}`);
    expect(liveHead.jsonLd?.["@type"]).toBe("NewsArticle");
    expect(String(liveHead.jsonLd?.datePublished)).toBe(editionIsoTimestamp(live));
    expect(liveHead.ogImage).toBe(editionOgImageUrl(live));
    expect(olderHead.ogImage).toBe(editionOgImageUrl(older));
    expect(liveHead.ogImage).not.toBe(olderHead.ogImage);
    expect(editionNewsArticleJsonLd(live, editionsForDate(live)).image).toEqual([editionOgImageUrl(live)]);
    expect(dynamicPrerenderPaths()).toContain(`/edition/${live}`);
    expect(editionPageTitle(live, editionsForDate(live)).length).toBeGreaterThan(18);
    expect(editionNewsArticleJsonLd(live, editionsForDate(live)).dateModified).toMatch(
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/,
    );
  });

  it("accepts only calendar-valid YYYY-MM-DD edition dates", () => {
    expect(isStrictIsoDate("2026-12-16")).toBe(true);
    expect(isStrictIsoDate("2026-02-31")).toBe(false);
    expect(isStrictIsoDate("12-16-2026")).toBe(false);
    expect(isStrictIsoDate("yesterday")).toBe(false);
  });

  it("keeps ItemList JSON-LD on the season boards", () => {
    expect(resolveRouteSeo("/power-rankings")?.jsonLd?.["@type"]).toBe("ItemList");
    expect(resolveRouteSeo("/awards")?.jsonLd?.["@type"]).toBe("ItemList");
    expect(resolveRouteSeo("/league-leaders")?.jsonLd?.["@type"]).toBe("ItemList");
  });
});
