import { describe, expect, it } from "vitest";
import {
  compactCountingLine,
  editionNumber,
  editionStandingLines,
  editionStories,
  finalScoreChips,
  finalsPagerLabel,
  mobileMastheadKicker,
  scoreLeaderLine,
  teamNickname,
  tonightScoreChips,
} from "../lib/mobileDesk";
import { pulseEdition } from "../lib/pulseData";

const LONG_RECAP =
  "Cooper Flagg delivered arguably the most complete rookie box score in decades on a night that ran long enough to force the desk to clip the first sentence. Dallas closed it on the road.";

/** Fixed slate. Daily edition commits must not be able to change these expectations. */
const FINALS = Array.from({ length: 11 }, (_, index) => ({
  homeTeam: "PHX",
  homeScore: index === 0 ? 109 : 120,
  awayTeam: "DAL",
  awayScore: index === 0 ? 113 : 100,
  status: "final" as const,
  topPerformer: index === 0 ? "Cooper Flagg" : "Devin Booker",
  topLine: "34 PTS · 7 REB · 8 AST · 5 STL · 4 BLK",
  recap: LONG_RECAP,
  gameId: `DAL-PHX-20261127`,
}));

const TONIGHT = [
  {
    homeTeam: "SAS",
    awayTeam: "BOS",
    time: "4:00 PM ET",
    gameId: "BOS-SAS-20261129",
  },
];

const WEST = [
  { rank: 1, team: "SAS", wins: 16, losses: 4, pct: ".800", gb: "—", streak: "W1", last10: "10-0", conf: "west" as const },
];
const EAST = [
  { rank: 1, team: "BOS", wins: 12, losses: 7, pct: ".632", gb: "—", streak: "L1", last10: "6-4", conf: "east" as const },
];

describe("mobile desk copy", () => {
  it("formats the masthead kicker from the edition date and number", () => {
    expect(editionNumber("Vol. 2026 · No. 305")).toBe("305");
    expect(mobileMastheadKicker("November 28, 2026", "Vol. 2026 · No. 305")).toBe("SAT · NOV 28 · NO. 305");
    expect(mobileMastheadKicker(pulseEdition.date, pulseEdition.edition)).toMatch(/NO\.\s*\d+/);
  });

  it("builds last-night chips and a finals pager from the edition slate", () => {
    const chips = finalScoreChips(FINALS);
    expect(chips).toHaveLength(FINALS.length);
    expect(chips[0]?.href).toBe(`/game/${FINALS[0]?.gameId}`);
    expect(chips[0]?.winner).toBe("away");
    expect(chips[1]?.winner).toBe("home");
    expect(finalsPagerLabel(FINALS)).toMatch(/Nov 27 · 11 finals/);
    const tonight = tonightScoreChips(TONIGHT);
    expect(tonight.length).toBeGreaterThan(0);
    expect(tonight[0]?.caption).toMatch(/^\d{1,2}:\d{2}$/);
    expect(tonight[0]?.caption).toBe("4:00");
  });

  it("clips edition stories to a numbered recap", () => {
    const stories = editionStories(FINALS, 3);
    expect(stories.map((story) => story.indexLabel)).toEqual(["01", "02", "03"]);
    expect(stories[0]?.meta).toMatch(/^FINAL · /);
    expect(stories[0]?.meta).toBe("FINAL · DAL 113, PHX 109");
    expect(stories[0]?.title.length).toBeLessThanOrEqual(90);
    expect(stories[0]?.title.endsWith("…")).toBe(true);
    expect(stories[0]?.href).toContain("/game/");
  });

  it("keeps pulse stat lines and standings nicknames short enough for a phone row", () => {
    expect(compactCountingLine("34 PTS · 7 REB · 8 AST · 5 STL · 4 BLK")).toBe("34 PTS · 7 REB · 8 AST");
    expect(scoreLeaderLine(FINALS[0]!)).toMatch(/Flagg/);
    expect(scoreLeaderLine(FINALS[0]!)).toBe("Flagg · 34 PTS 7 REB 8 AST");
    expect(teamNickname("SAS")).toBe("Spurs");
    expect(teamNickname("POR")).toBe("Blazers");
    const lines = editionStandingLines(WEST, EAST);
    expect(lines.filter((row) => row.conf === "west").length).toBeGreaterThan(0);
    expect(lines.filter((row) => row.conf === "east").length).toBeGreaterThan(0);
    expect(lines[0]?.record).toMatch(/^\d+-\d+$/);
    expect(lines[0]?.record).toBe("16-4");
    expect(lines[0]?.name).toBe("Spurs");
  });
});
