import { describe, expect, it } from "vitest";
import { gamePreviews, gameResults, pulseIndex } from "../lib/pulseData";
import { playerHasSubstantiveDeskCard } from "../lib/playerRosterStatus";
import { dynamicPrerenderPaths, headForRoute } from "../lib/prerenderHead";

describe("prerender head", () => {
  it("gives standings a title and canonical that are not the homepage", () => {
    const home = headForRoute("/");
    const standings = headForRoute("/standings");
    expect(standings.title).toContain("Standings");
    expect(standings.title).not.toBe(home.title);
    expect(standings.canonicalUrl).toBe("https://hoopsintel.net/standings");
    expect(standings.ogImage).toBe("https://hoopsintel.net/api/og?type=standings");
    expect(standings.noindex).toBe(false);
  });

  it("indexes a thin-shell player only with a substantive Pulse card", () => {
    for (const { slug, name } of [
      { slug: "kawhi-leonard", name: "Kawhi Leonard" },
      { slug: "vj-edgecombe", name: "VJ Edgecombe" },
      { slug: "ja-morant", name: "Ja Morant" },
      { slug: "jamal-murray", name: "Jamal Murray" },
    ]) {
      const head = headForRoute(`/player/${slug}`);
      const card = pulseIndex.find((row) => row.player === name);
      expect(head.noindex, slug).toBe(!playerHasSubstantiveDeskCard(card));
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
    expect(lakers.ogImage).toBe("https://hoopsintel.net/api/og?type=team&team=LAL");
    expect(lakers.noindex).toBe(false);
    const flagg = headForRoute("/player/cooper-flagg");
    expect(flagg.ogImage).toBe("https://hoopsintel.net/api/og?player=cooper-flagg");
  });
});
