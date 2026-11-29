import { describe, expect, it } from "vitest";
import {
  compactCountingLine,
  editionNumber,
  editionStandingLines,
  editionStories,
  finalScoreChips,
  finalsPagerLabel,
  mobileMastheadKicker,
  performerLastName,
  scoreLeaderLine,
  teamNickname,
  tonightScoreChips,
} from "../lib/mobileDesk";
import { gameResults, pulseEdition } from "../lib/pulseData";

describe("mobile desk copy", () => {
  it("formats the masthead kicker from the edition date and number", () => {
    expect(editionNumber("Vol. 2026 · No. 305")).toBe("305");
    expect(mobileMastheadKicker("November 28, 2026", "Vol. 2026 · No. 305")).toBe("SAT · NOV 28 · NO. 305");
    expect(mobileMastheadKicker(pulseEdition.date, pulseEdition.edition)).toMatch(/NO\.\s*\d+/);
  });

  it("builds last-night chips and a finals pager from the edition slate", () => {
    const first = gameResults[0]!;
    const chips = finalScoreChips();
    expect(chips).toHaveLength(gameResults.length);
    expect(chips[0]?.href).toBe(`/game/${first.gameId}`);
    const winner =
      first.awayScore === first.homeScore ? "tie" : first.awayScore > first.homeScore ? "away" : "home";
    expect(chips[0]?.winner).toBe(winner);
    expect(finalsPagerLabel()).toMatch(new RegExp(`${gameResults.length} final`));
    expect(tonightScoreChips().length).toBeGreaterThan(0);
    expect(tonightScoreChips()[0]?.caption).toMatch(/^\d{1,2}:\d{2}$/);
  });

  it("clips edition stories to a numbered recap", () => {
    const stories = editionStories(gameResults, 3);
    expect(stories.map((story) => story.indexLabel)).toEqual(["01", "02", "03"]);
    expect(stories[0]?.meta).toMatch(/^FINAL · /);
    expect(stories[0]?.title.length).toBeLessThanOrEqual(90);
    expect(stories[0]?.href).toContain("/game/");
  });

  it("keeps pulse stat lines and standings nicknames short enough for a phone row", () => {
    expect(compactCountingLine("34 PTS · 7 REB · 8 AST · 5 STL · 4 BLK")).toBe("34 PTS · 7 REB · 8 AST");
    const first = gameResults[0]!;
    const leader = scoreLeaderLine(first);
    expect(leader).toContain(performerLastName(first.topPerformer));
    expect(leader).toMatch(/\d+\s+PTS/);
    expect(leader.length).toBeLessThanOrEqual(48);
    expect(teamNickname("SAS")).toBe("Spurs");
    expect(teamNickname("POR")).toBe("Blazers");
    const lines = editionStandingLines();
    expect(lines.filter((row) => row.conf === "west").length).toBeGreaterThan(0);
    expect(lines.filter((row) => row.conf === "east").length).toBeGreaterThan(0);
    expect(lines[0]?.record).toMatch(/^\d+-\d+$/);
  });
});
