import { describe, expect, it } from "vitest";
import {
  deskRailTools,
  deskSectionLinks,
  FOOTER_QUICK_LINKS,
  headerMoreNavLinks,
  headerNavLinks,
  mainNavLinks,
  mobileBottomNavLinks,
  navItemActive,
  publicToolsDirectory,
  SEASON_DESK_LINKS,
  SEASON_NAV_LINKS,
  TOOLS_DIRECTORY,
} from "../lib/siteNav";

const ENHANCED_HEADER = ["Today", "Scores", "Standings", "Players", "Injuries", "Archive"];
const ENHANCED_MOBILE = ["Today", "Scores", "Pulse", "Pick 'Em", "More"];

describe("siteNav", () => {
  it("uses Enhanced IA in August dead period", () => {
    const august = new Date(Date.UTC(2026, 7, 29));
    const header = headerNavLinks(august).map((l) => l.label);
    const mobile = mobileBottomNavLinks(august).map((l) => l.label);

    expect(header).toEqual(ENHANCED_HEADER);
    expect(mobile).toEqual(ENHANCED_MOBILE);
    expect(header).toContain("Scores");
    expect(mobile).not.toContain("Live");
  });

  it("uses the same Enhanced IA in January", () => {
    const january = new Date(Date.UTC(2026, 0, 15));
    const header = headerNavLinks(january).map((l) => l.label);
    const mobile = mobileBottomNavLinks(january).map((l) => l.label);

    expect(header).toEqual(ENHANCED_HEADER);
    expect(mobile).toEqual(ENHANCED_MOBILE);
    expect(header).toContain("Scores");
    expect(mobile).not.toContain("Picks");
    expect(mobile).toContain("Pick 'Em");
    expect(headerNavLinks(january).find((l) => l.label === "Scores")?.href).toBe("/scores");
    expect(headerNavLinks(january).find((l) => l.label === "Standings")?.href).toBe("/standings");
    expect(headerNavLinks(january).find((l) => l.label === "Injuries")?.href).toBe("/injuries");
    expect(headerNavLinks(january).some((l) => l.label === "Teams")).toBe(false);
  });

  it("jumps the offseason desk to camp intel instead of a game-night slate", () => {
    const september = new Date(Date.UTC(2026, 8, 2));
    const hrefs = deskSectionLinks(september).map((l) => l.href);
    expect(hrefs).toContain("#camp-intel");
    expect(hrefs).not.toContain("#tonight");
  });

  it("drops camp intel from the desk card once the July–September gate is open", () => {
    const october = new Date(Date.UTC(2026, 9, 4));
    const july = new Date(Date.UTC(2026, 6, 20));
    const octoberDesk = publicToolsDirectory(october).find((t) => t.href === "/");
    const julyDesk = publicToolsDirectory(july).find((t) => t.href === "/");
    expect(octoberDesk?.description).toMatch(/empty ESPN slate stays empty/i);
    expect(octoberDesk?.description).not.toMatch(/camp/i);
    expect(julyDesk?.description).toMatch(/camp intel/i);
    expect(TOOLS_DIRECTORY.find((t) => t.href === "/")?.description).toMatch(/July–September camp/i);
  });

  it("hides admin and opt-out routes from the public tools grid", () => {
    const hrefs = publicToolsDirectory().map((t) => t.href);
    expect(hrefs).not.toContain("/creator-queue");
    expect(hrefs).not.toContain("/unsubscribe");
    expect(hrefs).not.toContain("/embed-stats");
    expect(TOOLS_DIRECTORY.some((t) => t.href === "/creator-queue")).toBe(true);
    expect(TOOLS_DIRECTORY.some((t) => t.href === "/tonight")).toBe(true);
    expect(hrefs).toContain("/players");
    expect(TOOLS_DIRECTORY.some((t) => t.href === "/players")).toBe(true);
  });

  it("links every live tool route from the public directory", () => {
    const hrefs = publicToolsDirectory().map((t) => t.href);
    for (const path of [
      "/compare-players",
      "/tools/compare",
      "/tools/playoff-picture",
      "/trade-simulator",
      "/clutch",
      "/refs",
      "/watch-guide",
      "/podcast-companion",
      "/draft",
      "/sentiment",
      "/tactics",
      "/projections",
      "/rivals",
      "/82-0",
      "/pick-em",
      "/badges",
      "/betting-intel",
      "/tonight",
      "/players",
      "/player-health",
    ]) {
      expect(hrefs).toContain(path);
    }
    expect(hrefs.filter((href) => href === "/betting-intel")).toHaveLength(1);
  });

  it("groups play tools and exposes a homepage desk rail", () => {
    const play = publicToolsDirectory().filter((t) => t.category === "play").map((t) => t.href);
    expect(play).toEqual(expect.arrayContaining(["/82-0", "/pick-em", "/badges", "/trivia"]));
    expect(deskRailTools().map((t) => t.href)).toEqual([
      "/82-0",
      "/clutch",
      "/draft",
      "/pick-em",
      "/badges",
      "/trade-simulator",
    ]);
    expect(mobileBottomNavLinks().map((l) => l.label)).toEqual([
      "Today",
      "Scores",
      "Pulse",
      "Pick 'Em",
      "More",
    ]);
    expect(mobileBottomNavLinks().find((link) => link.label === "More")?.href).toBe("/more");
  });

  it("lights the matching desk item and leaves Today off on detail routes", () => {
    expect(navItemActive("/", "/")).toBe(true);
    expect(navItemActive("/", "/team/nyk")).toBe(false);
    expect(navItemActive("/", "/pro")).toBe(false);
    expect(navItemActive("/scores", "/game/NYK-BOS-20261107")).toBe(true);
    expect(navItemActive("/scores", "/scores")).toBe(true);
    expect(navItemActive("/pulse", "/pulse")).toBe(true);
    expect(navItemActive("/standings", "/team/nyk")).toBe(true);
    expect(navItemActive("/standings", "/standings")).toBe(true);
    expect(navItemActive("/injuries", "/injuries")).toBe(true);
    expect(navItemActive("/#standings", "/team/nyk")).toBe(true);
    expect(navItemActive("/players", "/player/jalen-brunson")).toBe(true);
    expect(navItemActive("/pulse", "/pulse-history")).toBe(true);
    expect(navItemActive("/ask", "/ask")).toBe(true);
    expect(navItemActive("/more", "/more")).toBe(true);
    expect(navItemActive("/more", "/")).toBe(false);
    expect(navItemActive("/archive", "/archive")).toBe(true);
  });

  it("lists flagship season pages in the More extras, footer, and desk strip", () => {
    const extras = mainNavLinks().filter((link) => !headerNavLinks().some((header) => header.href === link.href));
    const extraHrefs = extras.map((link) => link.href);
    const playoffsAt = extraHrefs.indexOf("/playoffs");
    expect(playoffsAt).toBeGreaterThanOrEqual(0);
    expect(extraHrefs.slice(playoffsAt, playoffsAt + 6)).toEqual([
      "/playoffs",
      "/power-rankings",
      "/awards",
      "/league-leaders",
      "/tools/playoff-picture",
      "/tools/compare",
    ]);
    expect(extras.find((link) => link.href === "/compare-players")?.label).toBe("Pulse compare");
    expect(extras.some((link) => link.label === "Compare")).toBe(false);
    expect(SEASON_NAV_LINKS.map((link) => link.href)).toEqual([
      "/power-rankings",
      "/awards",
      "/league-leaders",
      "/tools/playoff-picture",
      "/tools/compare",
      "/playoffs",
    ]);
    expect(SEASON_DESK_LINKS.map((link) => link.label)).toEqual([
      "Power rankings",
      "Awards",
      "League leaders",
      "Playoff picture",
      "Season compare",
    ]);
    for (const href of SEASON_NAV_LINKS.map((link) => link.href)) {
      expect(FOOTER_QUICK_LINKS.map((link) => link.href)).toContain(href);
    }
    expect(headerNavLinks().map((link) => link.label)).toEqual(ENHANCED_HEADER);
    expect(headerMoreNavLinks().map((link) => link.label)).toEqual([
      "Pulse Index",
      "Tools",
      "Compare",
      "Power rankings",
      "Awards",
      "League leaders",
      "Pick 'Em",
      "Widgets",
      "Ask",
      "Playoffs",
      "Playoff picture",
      "Player health",
      "Betting intel",
      "Tonight",
      "My Pulse",
    ]);
    expect(mobileBottomNavLinks().map((link) => link.label)).toEqual(ENHANCED_MOBILE);
  });

  it("lights season routes without confusing Pulse compare and Season compare", () => {
    expect(navItemActive("/power-rankings", "/power-rankings")).toBe(true);
    expect(navItemActive("/awards", "/awards")).toBe(true);
    expect(navItemActive("/league-leaders", "/league-leaders")).toBe(true);
    expect(navItemActive("/tools/playoff-picture", "/tools/playoff-picture")).toBe(true);
    expect(navItemActive("/tools/compare", "/tools/compare")).toBe(true);
    expect(navItemActive("/playoffs", "/playoffs")).toBe(true);
    expect(navItemActive("/playoffs", "/playoffs/series/east-1")).toBe(true);
    expect(navItemActive("/compare-players", "/compare-players")).toBe(true);
    expect(navItemActive("/tools/compare", "/compare-players")).toBe(false);
    expect(navItemActive("/compare-players", "/tools/compare")).toBe(false);
    expect(navItemActive("/tools/playoff-picture", "/tools/compare")).toBe(false);
    expect(navItemActive("/awards", "/power-rankings")).toBe(false);
    expect(navItemActive("/power-rankings", "/")).toBe(false);
  });
});
