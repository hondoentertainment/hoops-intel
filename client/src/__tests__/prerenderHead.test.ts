import { describe, expect, it } from "vitest";
import { gamePreviews, gameResults, pulseIndex } from "../lib/pulseData";
import { playerHasSubstantiveDeskCard } from "../lib/playerRosterStatus";
import { dynamicPrerenderPaths, headForRoute } from "../lib/prerenderHead";

describe("prerender head", () => {
  it("gives /pro a reader-facing coming-soon description", () => {
    const head = headForRoute("/pro");
    expect(head.description).toBe(
      "Hoops Intel Pro is coming soon: full Pulse ranks, My Pulse alerts, an ad-free desk and early morning delivery for $5/month or $40/year.",
    );
    expect(head.description).not.toMatch(/Stripe keys/i);
    expect(head.description).not.toMatch(/pending/i);
    expect(head.canonicalUrl).toBe("https://hoopsintel.net/pro");
  });

  it("gives standings a title and canonical that are not the homepage", () => {
    const home = headForRoute("/");
    const standings = headForRoute("/standings");
    expect(standings.title).toContain("Standings");
    expect(standings.title).not.toBe(home.title);
    expect(standings.canonicalUrl).toBe("https://hoopsintel.net/standings");
    expect(standings.ogImage).toBe("https://hoopsintel.net/api/og?type=standings");
    expect(standings.noindex).toBe(false);
    const health = headForRoute("/player-health");
    expect(health.ogImage).toBe("https://hoopsintel.net/api/og?type=player-health");
    expect(health.canonicalUrl).toBe("https://hoopsintel.net/player-health");
    expect(headForRoute("/player-health?date=2026-12-25&view=games").ogImage).toBe(
      "https://hoopsintel.net/api/og?type=player-health&date=2026-12-25",
    );
  });

  it("indexes a thin-shell player only with a substantive Pulse card", () => {
    for (const { slug, name } of [
      { slug: "kawhi-leonard", name: "Kawhi Leonard" },
      { slug: "vj-edgecombe", name: "VJ Edgecombe" },
    ]) {
      const head = headForRoute(`/player/${slug}`);
      const card = pulseIndex.find((row) => row.player === name);
      expect(head.noindex, slug).toBe(!playerHasSubstantiveDeskCard(card));
      expect(head.canonicalUrl).toBe(`https://hoopsintel.net/player/${slug}`);
    }
  });

  it("indexes Ja Morant and Jamal Murray with a Pulse card or ESPN roster data", () => {
    for (const { slug, name } of [
      { slug: "ja-morant", name: "Ja Morant" },
      { slug: "jamal-murray", name: "Jamal Murray" },
    ]) {
      const head = headForRoute(`/player/${slug}`);
      expect(head.noindex, slug).toBe(false);
      expect(head.canonicalUrl).toBe(`https://hoopsintel.net/player/${slug}`);
      expect(head.jsonLd?.["@type"]).toBe("Person");
      expect(name.length).toBeGreaterThan(0);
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
    expect(head.ogImage).toBe("https://hoopsintel.net/api/og?type=players");
    expect(head.noindex).toBe(false);
    expect(head.jsonLd?.["@type"]).toBe("ItemList");
    const paths = dynamicPrerenderPaths();
    expect(paths.filter((path) => path === "/players" || path.startsWith("/players/"))).toEqual([]);
    expect(paths.filter((path) => path.startsWith("/player/")).length).toBeLessThan(400);
    expect(paths.filter((path) => path.startsWith("/player/")).length).toBeGreaterThan(10);
  });

  it("includes a Lakers team page and the pulse leader", () => {
    const paths = dynamicPrerenderPaths();
    expect(paths).toContain("/team/lal");
    expect(paths.some((path) => path.startsWith("/player/"))).toBe(true);
    const lakers = headForRoute("/team/lal");
    expect(lakers.title).toContain("Lakers");
    expect(lakers.ogImage).toBe("https://hoopsintel.net/api/og?type=team&team=LAL");
    expect(lakers.rssUrl).toBe("https://hoopsintel.net/team/lal/feed.xml");
    expect(lakers.noindex).toBe(false);
    const flagg = headForRoute("/player/cooper-flagg");
    expect(flagg.ogImage).toBe("https://hoopsintel.net/api/og?player=cooper-flagg");
    expect(headForRoute("/tools/compare").ogImage).toBe("https://hoopsintel.net/api/og?type=compare");
    expect(headForRoute("/tools/compare?a=luka-doncic&b=shai-gilgeous-alexander").ogImage).toBe(
      "https://hoopsintel.net/api/og?type=compare&a=luka-doncic&b=shai-gilgeous-alexander",
    );
  });

  it("prerenders linked stars with a self-canonical and Person JSON-LD", () => {
    const paths = dynamicPrerenderPaths();
    for (const slug of ["luka-doncic", "anthony-edwards", "anthony-davis", "bam-adebayo", "amen-thompson"]) {
      expect(paths, slug).toContain(`/player/${slug}`);
      const head = headForRoute(`/player/${slug}`);
      expect(head.canonicalUrl).toBe(`https://hoopsintel.net/player/${slug}`);
      expect(head.noindex, slug).toBe(false);
      expect(head.title).not.toBe("Hoops Intel — Daily NBA Scores & Analysis");
      expect(head.title.toLowerCase()).toContain(slug.split("-")[0] === "luka" ? "luka" : slug.split("-")[0]);
      expect(head.jsonLd?.["@type"]).toBe("Person");
      expect(head.jsonLd?.url).toBe(`https://hoopsintel.net/player/${slug}`);
    }
  });

  it("resolves linked ESPN roster players that are missing from the archive catalog", () => {
    const head = headForRoute("/player/blake-wesley");
    expect(head.title).not.toMatch(/not found/i);
    expect(head.canonicalUrl).toBe("https://hoopsintel.net/player/blake-wesley");
    expect(head.jsonLd?.["@type"]).toBe("Person");
    expect(head.noindex).toBe(false);
  });

  it("keeps chris-paul, kawhi-leonard, and vj-edgecombe noindex without a Pulse card", () => {
    for (const slug of ["chris-paul", "kawhi-leonard", "vj-edgecombe"]) {
      const head = headForRoute(`/player/${slug}`);
      const name = slug === "chris-paul" ? "Chris Paul" : slug === "kawhi-leonard" ? "Kawhi Leonard" : "VJ Edgecombe";
      const card = pulseIndex.find((row) => row.player === name);
      if (!playerHasSubstantiveDeskCard(card)) {
        expect(head.noindex, slug).toBe(true);
      }
      expect(head.canonicalUrl).toBe(`https://hoopsintel.net/player/${slug}`);
    }
  });
});
