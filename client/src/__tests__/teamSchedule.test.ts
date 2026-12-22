import { describe, expect, it } from "vitest";
import {
  formatHomeAway,
  formatRestOutlook,
  formatTipDate,
  restDaysBetween,
  teamRecentResults,
  teamUpcomingOutlook,
} from "../lib/teamSchedule";

describe("team schedule rest outlook", () => {
  it("counts rest days and marks consecutive tips as back-to-backs", () => {
    expect(restDaysBetween("2026-12-18", "2026-12-19")).toBe(0);
    expect(restDaysBetween("2026-12-18", "2026-12-20")).toBe(1);
    expect(restDaysBetween("2026-12-18", "2026-12-22")).toBe(3);
    expect(formatRestOutlook(0)).toBe("Back-to-back");
    expect(formatRestOutlook(1)).toBe("1 day rest");
    expect(formatRestOutlook(3)).toBe("3 days rest");
    expect(formatHomeAway(true, "BOS")).toBe("vs BOS");
    expect(formatHomeAway(false, "LAL")).toBe("at LAL");
    expect(formatTipDate("2026-12-20")).toMatch(/Dec 20/);
  });

  it("builds the next games from the remaining slate and the last decided date", () => {
    const upcoming = teamUpcomingOutlook({
      team: "MIN",
      lastPlayed: "2026-12-18",
      remaining: [
        { id: "MIN-OKC-20261219", date: "2026-12-19", away: "MIN", home: "OKC" },
        { id: "BOS-NYK-20261219", date: "2026-12-19", away: "BOS", home: "NYK" },
        { id: "LAL-MIN-20261221", date: "2026-12-21", away: "LAL", home: "MIN" },
        { id: "MIN-DEN-20261223", date: "2026-12-23", away: "MIN", home: "DEN" },
      ],
    });
    expect(upcoming).toHaveLength(3);
    expect(upcoming[0]).toMatchObject({
      opponent: "OKC",
      home: false,
      restDays: 0,
      backToBack: true,
    });
    expect(upcoming[1]).toMatchObject({
      opponent: "LAL",
      home: true,
      restDays: 1,
      backToBack: false,
    });
    expect(upcoming[2]?.restDays).toBe(1);
  });

  it("lists recent decided games newest first", () => {
    const recent = teamRecentResults(
      [
        { date: "2026-12-16", opponent: "DAL", home: true, teamScore: 110, oppScore: 101, win: true },
        { date: "2026-12-18", opponent: "LAL", home: false, teamScore: 118, oppScore: 121, win: false },
      ],
      8,
    );
    expect(recent.map((game) => game.date)).toEqual(["2026-12-18", "2026-12-16"]);
    expect(recent[0]?.win).toBe(false);
  });
});
