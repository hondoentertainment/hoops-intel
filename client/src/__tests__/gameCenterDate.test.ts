import { describe, expect, it } from "vitest";
import {
  calendarFromGameId,
  gameSlateDisplayDate,
  getAllGameCenterGames,
  sportsEventJsonLd,
  sportsEventStartDate,
  type GameCenterResponse,
} from "../lib/gameCenter";

function fixture(overrides: Partial<GameCenterResponse> = {}): GameCenterResponse {
  return {
    gameId: "OKC-MIL-20261128",
    source: "pulse-result",
    status: "final",
    date: "November 28, 2026",
    time: "7:30 PM ET",
    venue: "Fiserv Forum",
    title: "OKC at MIL — Final",
    subtitle: "Final score",
    whyItMatters: "Milwaukee stunned Oklahoma City.",
    home: { abbr: "MIL", fullName: "Milwaukee Bucks", score: 119 },
    away: { abbr: "OKC", fullName: "Oklahoma City Thunder", score: 111 },
    injuries: [],
    relatedPlayers: [],
    relatedTeams: ["OKC", "MIL"],
    relatedStories: [],
    insights: [],
    updatedAt: "November 29, 2026",
    meta: {
      contractVersion: 1,
      generatedAt: "November 29, 2026",
      fallbackUsed: true,
      stale: false,
      sourceLabel: "Generated daily edition",
    },
    ...overrides,
  };
}

describe("game center dates", () => {
  it("reads the slate day from the game id without shifting timezones", () => {
    expect(calendarFromGameId("OKC-MIL-20261128")).toEqual({
      iso: "2026-11-28",
      display: "November 28, 2026",
    });
    expect(gameSlateDisplayDate("OKC-MIL-20261128", "November 29, 2026")).toBe("November 28, 2026");
    expect(calendarFromGameId("OKC-MIL-20261131")).toBeNull();
  });

  it("publishes SportsEvent startDate as ISO 8601 with an Eastern offset", () => {
    expect(sportsEventStartDate("OKC-MIL-20261128", "7:30 PM ET")).toBe("2026-11-28T19:30:00-05:00");
    expect(sportsEventStartDate("BOS-SAS-20260704", "4:00 PM ET")).toBe("2026-07-04T16:00:00-04:00");
    expect(sportsEventStartDate("OKC-MIL-20261128")).toBe("2026-11-28T00:00:00-05:00");
  });

  it("includes teams, final scores, and venue only when those values exist", () => {
    const linked = sportsEventJsonLd(fixture());
    expect(linked).toMatchObject({
      "@type": "SportsEvent",
      startDate: "2026-11-28T19:30:00-05:00",
      homeTeam: { "@type": "SportsTeam", name: "Milwaukee Bucks", score: "119" },
      awayTeam: { "@type": "SportsTeam", name: "Oklahoma City Thunder", score: "111" },
      location: { "@type": "Place", name: "Fiserv Forum" },
    });
    const preview = sportsEventJsonLd(fixture({
      status: "preview",
      venue: "",
      time: undefined,
      home: { abbr: "MIL", score: null },
      away: { abbr: "OKC", score: null },
    }));
    expect(preview?.startDate).toBe("2026-11-28T00:00:00-05:00");
    expect(preview?.homeTeam).not.toHaveProperty("score");
    expect(preview?.awayTeam).not.toHaveProperty("score");
    expect(preview).not.toHaveProperty("location");
  });

  it("stamps every published game with the date in its id", () => {
    for (const game of getAllGameCenterGames()) {
      const calendar = calendarFromGameId(game.gameId);
      if (!calendar) continue;
      expect(game.date).toBe(calendar.display);
    }
  });
});
