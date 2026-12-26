import { describe, it, expect } from "vitest";
import { searchContext } from "../lib/hoopsSearch";
import { getAllTeams, globalSearch, slugify } from "../lib/searchUtils";
import { narrative, pulseEdition, pulseIndex } from "../lib/pulseData";
import { archiveEditions } from "../lib/archiveData";
import { TEAM_NAMES } from "../lib/identity";
import { listActiveSearchPlayers } from "../lib/siteSearchCatalog";
import { archiveEditionIso, liveEditionIso } from "../lib/editionPermalinks";

describe("searchUtils", () => {
  describe("slugify", () => {
    it("converts a simple name to lowercase slug", () => {
      expect(slugify("LeBron James")).toBe("lebron-james");
    });

    it("handles multiple spaces", () => {
      expect(slugify("Shai  Gilgeous  Alexander")).toBe("shai-gilgeous-alexander");
    });

    it("removes accented characters", () => {
      expect(slugify("Luka Dončić")).toBe("luka-doncic");
    });

    it("removes special characters", () => {
      expect(slugify("Kevin O'Brien")).toBe("kevin-o-brien");
    });

    it("trims leading and trailing hyphens", () => {
      expect(slugify(" -LeBron James- ")).toBe("lebron-james");
    });

    it("handles empty string", () => {
      expect(slugify("")).toBe("");
    });

    it("handles single word", () => {
      expect(slugify("Wembanyama")).toBe("wembanyama");
    });

    it("replaces non-alphanumeric characters with hyphens", () => {
      expect(slugify("Player #1 (Test)")).toBe("player-1-test");
    });

    it("handles numbers correctly", () => {
      expect(slugify("Player 23")).toBe("player-23");
    });

    it("normalizes unicode combining characters", () => {
      expect(slugify("José Alvarado")).toBe("jose-alvarado");
    });

    it("handles Turkish and Serbian Latin letters like production sitemap", () => {
      expect(slugify("Alperen Şengün")).toBe("alperen-sengun");
      expect(slugify("Nikola Jokić")).toBe("nikola-jokic");
    });
  });

  describe("site search", () => {
    it("finds the Pulse Index leader and builds Ask context for that question", () => {
      const leader = pulseIndex[0];
      expect(leader).toBeTruthy();
      const hits = globalSearch(leader.player);
      expect(hits.some((hit) => hit.type === "player" && hit.title === leader.player && hit.link?.startsWith("/player/"))).toBe(true);

      const context = searchContext("Who leads the Pulse Index?");
      expect(context).not.toMatch(/No specific context found/);
      expect(context.toLowerCase()).toContain("pulse");
      // The card itself, not a name dropped inside a lower-ranked blurb.
      expect(context).toContain(`${leader.player} (#${leader.rank} Pulse Index)`);
    });

    it("still retrieves a named Pulse player when the question is not who leads", () => {
      const namedPlayers = pulseIndex.filter((row) => row.player !== pulseIndex[0]?.player);
      if (namedPlayers.length === 0) throw new Error("edition has no second Pulse Index player");
      for (const named of namedPlayers) {
        const context = searchContext(`Why is ${named.player} on the Pulse Index?`);
        expect(context).toContain(`${named.player} (#${named.rank} Pulse Index)`);
      }
    });

    it("links thin archive names without inventing a counting line", () => {
      const edgeCard = pulseIndex.find((row) => row.player === "VJ Edgecombe");
      const edge = globalSearch("Edgecombe").find(
        (hit) => hit.type === "player" && hit.link === "/player/vj-edgecombe",
      );
      expect(edge?.title).toMatch(/Edgecombe/);
      if (edgeCard) {
        expect(edge?.subtitle).toContain(edgeCard.team);
        expect(edge?.subtitle).toContain(edgeCard.keyStats);
      } else {
        expect(edge?.subtitle?.toLowerCase()).toContain("prospect");
        expect(edge?.subtitle).not.toMatch(/PPG|RPG|APG/);
      }

      const harperCard = pulseIndex.find((row) => row.player === "Dylan Harper");
      const harper = globalSearch("Dylan Harper").find(
        (hit) => hit.type === "player" && hit.link === "/player/dylan-harper",
      );
      expect(harper).toBeTruthy();
      if (harperCard) {
        expect(harper?.subtitle).toContain(harperCard.keyStats);
      } else {
        expect(harper?.subtitle).not.toMatch(/PPG|RPG|APG/);
      }

      expect(globalSearch("Michael Jordan").some((hit) => hit.link === "/player/michael-jordan")).toBe(false);

      const ask = searchContext("VJ Edgecombe");
      expect(ask).toContain("VJ Edgecombe");
      if (edgeCard) {
        expect(ask).toContain(`#${edgeCard.rank}`);
      } else {
        expect(ask).toContain("No live counting line");
      }
    });

    it("uses the live edition permalink and deduplicates the same archived headline", () => {
      const iso = liveEditionIso();
      expect(iso).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      const stories = globalSearch(narrative.headline, 40).filter(
        (hit) => hit.type === "story" && hit.title === narrative.headline && hit.date === pulseEdition.date,
      );
      expect(stories).toHaveLength(1);
      expect(stories[0]?.link).toBe(`/edition/${iso}`);
    });

    // One globalSearch per archived edition. CI runners have less headroom
    // than the 5s default once the archive is 100+ days deep.
    it("links every archive edition result to /edition/<id>", () => {
      expect(archiveEditions.length).toBeGreaterThan(100);
      for (const edition of archiveEditions) {
        const iso = archiveEditionIso(edition);
        expect(iso, edition.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        const hits = globalSearch(edition.id, 12);
        const story = hits.find((hit) => hit.type === "story" && hit.link === `/edition/${iso}`);
        expect(story, edition.id).toBeTruthy();
        expect(story?.link).toBe(`/edition/${iso}`);
      }

      const headlineHit = globalSearch(archiveEditions[0]!.headline, 40).find(
        (hit) => hit.type === "story" && hit.date === archiveEditions[0]!.displayDate,
      );
      expect(headlineHit?.link).toBe(`/edition/${archiveEditionIso(archiveEditions[0]!)}`);
    }, 15_000);

    it("returns all 30 NBA teams by abbreviation, nickname, city, and full name", () => {
      expect(Object.keys(TEAM_NAMES)).toHaveLength(30);
      expect(getAllTeams()).toHaveLength(30);

      for (const abbr of Object.keys(TEAM_NAMES)) {
        const hits = globalSearch(abbr);
        expect(
          hits.some((hit) => hit.type === "team" && hit.link === `/team/${abbr.toLowerCase()}`),
          abbr,
        ).toBe(true);
      }

      const nicknameCases: Array<[string, string]> = [
        ["Wolves", "min"],
        ["Timberwolves", "min"],
        ["Dubs", "gsw"],
        ["Cavs", "cle"],
        ["Sixers", "phi"],
        ["Blazers", "por"],
      ];
      for (const [query, slug] of nicknameCases) {
        expect(globalSearch(query).some((hit) => hit.type === "team" && hit.link === `/team/${slug}`), query).toBe(true);
      }

      expect(globalSearch("Minnesota").some((hit) => hit.link === "/team/min")).toBe(true);
      expect(globalSearch("Oklahoma City").some((hit) => hit.link === "/team/okc")).toBe(true);
      expect(globalSearch("Minnesota Timberwolves").some((hit) => hit.link === "/team/min")).toBe(true);
      expect(globalSearch("BKN").some((hit) => hit.link === "/team/brk")).toBe(true);
    });

    // One full-catalog search per active roster row (~530). Locally ~2s;
    // GitHub-hosted runners have timed out at the 5s Vitest default.
    it("finds every active-roster player and links to /player/<slug>", () => {
      const roster = listActiveSearchPlayers();
      expect(roster.length).toBeGreaterThanOrEqual(530);

      const missing: string[] = [];
      for (const player of roster) {
        const hits = globalSearch(player.name, 12);
        if (!hits.some((hit) => hit.type === "player" && hit.link === `/player/${player.slug}`)) {
          missing.push(player.name);
        }
      }
      expect(missing).toEqual([]);

      const thiero = globalSearch("Adou Thiero").find((hit) => hit.link === "/player/adou-thiero");
      expect(thiero?.type).toBe("player");
      expect(thiero?.subtitle).not.toMatch(/PPG|RPG|APG/);
    }, 20_000);

    it("surfaces desk page shortcuts", () => {
      const shortcuts: Array<[string, string]> = [
        ["standings", "/standings"],
        ["player health", "/player-health"],
        ["tonight", "/tonight"],
        ["playoff picture", "/tools/playoff-picture"],
        ["compare", "/tools/compare"],
        ["power rankings", "/power-rankings"],
        ["awards", "/awards"],
        ["league leaders", "/league-leaders"],
        ["widgets", "/widgets"],
      ];
      for (const [query, href] of shortcuts) {
        const hits = globalSearch(query);
        expect(hits.some((hit) => hit.type === "page" && hit.link === href), query).toBe(true);
      }
    });
  });
});
