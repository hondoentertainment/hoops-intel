import { describe, expect, it } from "vitest";
import { gamePreviews, gameResults } from "../lib/pulseData";
import { dynamicPrerenderPaths, headForRoute } from "../lib/prerenderHead";

describe("prerender head", () => {
  it("gives standings a title and canonical that are not the homepage", () => {
    const home = headForRoute("/");
    const standings = headForRoute("/standings");
    expect(standings.title).toContain("Standings");
    expect(standings.title).not.toBe(home.title);
    expect(standings.canonicalUrl).toBe("https://hoopsintel.net/standings");
    expect(standings.noindex).toBe(false);
  });

  it("keeps thin player shells noindex", () => {
    for (const slug of ["kawhi-leonard", "vj-edgecombe", "ja-morant", "jamal-murray"]) {
      const head = headForRoute(`/player/${slug}`);
      expect(head.noindex, slug).toBe(true);
      expect(head.canonicalUrl).toBe(`https://hoopsintel.net/player/${slug}`);
    }
  });

  it("emits SportsEvent JSON-LD with an ISO startDate for an edition game", () => {
    const ids = [...gameResults, ...gamePreviews].map((game) => game.gameId).filter(Boolean);
    expect(ids.length).toBeGreaterThan(1);
    const head = headForRoute(`/game/${ids[0]}`);
    expect(head.jsonLd?.["@type"]).toBe("SportsEvent");
    expect(String(head.jsonLd?.startDate)).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}$/);
    expect(head.title).not.toBe(headForRoute(`/game/${ids[1]}`).title);
  });

  it("keeps the player directory on one indexable route", () => {
    const head = headForRoute("/players");
    expect(head.title).toContain("NBA Player Directory");
    expect(head.canonicalUrl).toBe("https://hoopsintel.net/players");
    expect(head.noindex).toBe(false);
    expect(head.jsonLd?.["@type"]).toBe("ItemList");
    const paths = dynamicPrerenderPaths();
    expect(paths.filter((path) => path === "/players" || path.startsWith("/players/"))).toEqual([]);
    expect(paths.filter((path) => path.startsWith("/player/")).length).toBeLessThan(80);
  });

  it("includes a Lakers team page and the pulse leader", () => {
    const paths = dynamicPrerenderPaths();
    expect(paths).toContain("/team/lal");
    expect(paths.some((path) => path.startsWith("/player/"))).toBe(true);
    const lakers = headForRoute("/team/lal");
    expect(lakers.title).toContain("Lakers");
    expect(lakers.noindex).toBe(false);
  });
});
