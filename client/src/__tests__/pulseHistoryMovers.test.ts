import { describe, it, expect, vi } from "vitest";

// A player buried in an older edition (rank = list index + 2) who is now
// inside the top 2. Rank 1 is the top spot, so the climb is current − prior.
vi.mock("../lib/pulseData", () => ({
  pulseIndex: [
    { rank: 1, player: "Breakout One", team: "NOP", indexScore: 98.1 },
    { rank: 2, player: "Breakout Two", team: "DET", indexScore: 96.3 },
    { rank: 9, player: "Sliding Guard", team: "OKC", indexScore: 80 },
  ],
}));

vi.mock("../lib/archiveData", () => {
  const players = Array.from({ length: 50 }, (_, i) => `Bench ${i + 1}`);
  players[38] = "Breakout One"; // prior rank 40
  players[49] = "Breakout Two"; // prior rank 51
  return {
    archiveEditions: [
      {
        date: "2026-11-17",
        displayDate: "November 17",
        topPlayer: "Sliding Guard",
        players,
        teams: [],
        headline: "Test",
        subheadline: "",
        topStory: "",
        gamesCount: 1,
        tags: [],
      },
    ],
  };
});

describe("pulse history mover direction", () => {
  it("treats a jump into the top 2 as a rise, with the spot count and an up arrow", async () => {
    const { getPlayerTrends, getBiggestMovers, moverDirection } = await import("../lib/pulseHistory");
    const trends = getPlayerTrends();
    const { risers, fallers } = getBiggestMovers();

    const intoFirst = trends.find((t) => t.player === "Breakout One");
    const intoSecond = trends.find((t) => t.player === "Breakout Two");
    const dropped = trends.find((t) => t.player === "Sliding Guard");

    expect(intoFirst).toMatchObject({ currentRank: 1, weeklyChange: 1 - 40 });
    expect(intoSecond).toMatchObject({ currentRank: 2, weeklyChange: 2 - 51 });
    expect(dropped).toMatchObject({ currentRank: 9, weeklyChange: 9 - 1 });

    expect(moverDirection(intoFirst!.weeklyChange)).toBe("up");
    expect(moverDirection(intoSecond!.weeklyChange)).toBe("up");
    expect(moverDirection(dropped!.weeklyChange)).toBe("down");

    expect(Math.abs(intoFirst!.weeklyChange)).toBe(39);
    expect(Math.abs(intoSecond!.weeklyChange)).toBe(49);

    expect(risers.map((t) => t.player)).toEqual(["Breakout Two", "Breakout One"]);
    expect(fallers.map((t) => t.player)).toEqual(["Sliding Guard"]);
  });
});

describe("pulse history mover delta label", () => {
  it("signs falling movers and uses the singular rank label", async () => {
    const { formatMoverDelta } = await import("../lib/pulseHistory");
    expect(formatMoverDelta(-1)).toBe("+1 rank");
    expect(formatMoverDelta(-8)).toBe("+8 ranks");
    expect(formatMoverDelta(1)).toBe("-1 rank");
    expect(formatMoverDelta(8)).toBe("-8 ranks");
  });
});

