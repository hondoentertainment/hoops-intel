import { describe, expect, it } from "vitest";
import { isoToDisplayDate } from "../lib/dataTrust";
import { seasonPerformanceLedger } from "../lib/seasonPerformanceLedger";
import type { DeskGradeRow, SeasonPerformanceLedger } from "../lib/seasonPerformanceStats";
import {
  atsSubtext,
  formatSplit,
  gradeDeskRow,
  gradeLedger,
  parseRecordedSpread,
  parseStraightUpWinner,
  performancePageModel,
  summarizeGrades,
} from "../lib/seasonPerformanceStats";

function row(partial: Partial<DeskGradeRow> & Pick<DeskGradeRow, "read" | "homeScore" | "awayScore">): DeskGradeRow {
  return {
    gameId: "BOS-BRK-20261213",
    date: "2026-12-13",
    homeTeam: "BRK",
    awayTeam: "BOS",
    spread: "BOS -7.5",
    featured: false,
    season: "regular",
    ...partial,
  };
}

const emptyLedger: SeasonPerformanceLedger = {
  graded: [],
  excludedFinalIds: ["SAS-BOS-20261211"],
  ungradedPreviewIds: ["CHI-ORL-20261210"],
};

describe("desk record grading", () => {
  it("grades a saved straight-up read and the recorded line", () => {
    const cover = gradeDeskRow(row({
      read: "BOS wins — road depth",
      homeScore: 105,
      awayScore: 115,
      spread: "BOS -7.5",
    }));
    expect(cover).toMatchObject({ picked: "BOS", winner: "BOS", suCorrect: true, ats: "cover" });

    const miss = gradeDeskRow(row({
      gameId: "HOU-CHI-20261213",
      date: "2026-12-13",
      homeTeam: "CHI",
      awayTeam: "HOU",
      read: "HOU wins — road efficiency",
      homeScore: 115,
      awayScore: 107,
      spread: "HOU -5.5",
    }));
    expect(miss).toMatchObject({ picked: "HOU", winner: "CHI", suCorrect: false, ats: "miss" });
  });

  it("covers a dog, pushes an integer line, and leaves a missing line out of ATS", () => {
    const dog = gradeDeskRow(row({
      homeTeam: "LAL",
      awayTeam: "NOP",
      read: "NOP wins — back-to-back",
      homeScore: 110,
      awayScore: 105,
      spread: "LAL -8.5",
    }));
    expect(dog).toMatchObject({ suCorrect: false, ats: "cover" });

    const push = gradeDeskRow(row({
      read: "BOS wins — home",
      homeTeam: "BOS",
      awayTeam: "WAS",
      homeScore: 110,
      awayScore: 100,
      spread: "BOS -10",
    }));
    expect(push?.ats).toBe("push");

    const noLine = gradeDeskRow(row({
      read: "BOS wins — home",
      homeTeam: "BOS",
      awayTeam: "WAS",
      homeScore: 110,
      awayScore: 100,
      spread: null,
    }));
    expect(noLine).toMatchObject({ suCorrect: true, ats: "no-line" });
    expect(parseRecordedSpread("EVEN", "ATL", "PHX")).toEqual({ favorite: null, points: 0 });
    expect(parseRecordedSpread("not a line", "ATL", "PHX")).toBeNull();
  });

  it("drops ties, unparseable reads, and winners who were not in the game", () => {
    expect(parseStraightUpWinner("Boston wins big")).toBeNull();
    expect(gradeDeskRow(row({ read: "Boston wins big", homeScore: 110, awayScore: 100 }))).toBeNull();
    expect(gradeDeskRow(row({ read: "BOS wins", homeScore: 100, awayScore: 100 }))).toBeNull();
    expect(gradeDeskRow(row({ read: "LAL wins — wrong game", homeScore: 110, awayScore: 100 }))).toBeNull();
  });

  it("splits months, featured games, and pushes out of the ATS sample", () => {
    const grades = [
      gradeDeskRow(row({ gameId: "A-B-20261020", date: "2026-10-20", read: "BOS wins", homeScore: 90, awayScore: 100, featured: true, spread: "BOS -3" })),
      gradeDeskRow(row({ gameId: "C-D-20261021", date: "2026-10-21", read: "BOS wins", homeScore: 100, awayScore: 110, featured: false, spread: "BOS -10" })),
      gradeDeskRow(row({ gameId: "E-F-20261102", date: "2026-11-02", read: "BOS wins", homeScore: 90, awayScore: 100, featured: false, spread: null })),
    ].filter((g) => g !== null);
    const summary = summarizeGrades(grades, "regular");
    expect(summary.through).toBe("2026-11-02");
    expect(summary.straightUp).toMatchObject({ correct: 3, total: 3 });
    expect(summary.featured).toMatchObject({ correct: 1, total: 1 });
    expect(summary.ats).toMatchObject({ correct: 1, total: 1 });
    expect(summary.atsPushes).toBe(1);
    expect(summary.atsNoLine).toBe(1);
    expect(summary.monthly.map((m) => m.month)).toEqual(["October", "November"]);
    expect(formatSplit(summary.straightUp)).toBe("3-0");
    expect(atsSubtext(summary)).toContain("1 push left out");
    expect(atsSubtext(summary)).toContain("1 with no recorded line");
  });

  it("switches to an honest placeholder when no 2026–27 grade is stored", () => {
    const model = performancePageModel(emptyLedger);
    expect(model.mode).toBe("untracked");
    expect(model.summary).toBeNull();
    expect(model.lede).toMatch(/no graded desk record is stored yet/);
    expect(model.disclosure).toMatch(/straight-up read was saved/);
    expect(model.excludedNote).toMatch(/1 final has no saved straight-up read/);
    expect(model.ungradedNote).toMatch(/1 saved read has no stored final/);
    expect(model.lede).not.toMatch(/hasn't started/);
  });

  it("grades the committed ledger only from saved reads and finals", () => {
    const grades = gradeLedger(seasonPerformanceLedger);
    expect(grades.length).toBe(seasonPerformanceLedger.graded.length);
    const regularThrough = seasonPerformanceLedger.graded
      .filter((row) => row.season === "regular")
      .reduce((max, row) => (row.date > max ? row.date : max), "");
    const throughDisplay = isoToDisplayDate(regularThrough);
    const live = performancePageModel(seasonPerformanceLedger);
    expect(regularThrough >= "2026-10-20").toBe(true);
    expect(throughDisplay).toBeTruthy();
    expect(live.mode).toBe("live");
    expect(live.summary?.through).toBe(regularThrough);
    expect(live.summary?.throughDisplay).toBe(throughDisplay);
    expect(live.summary && live.summary.straightUp.total).toBeGreaterThan(0);
    expect(live.lede).toBe(`2026–27 season · through ${throughDisplay}`);

    const bos = seasonPerformanceLedger.graded.find((g) => g.gameId === "BOS-BRK-20261213");
    const hou = seasonPerformanceLedger.graded.find((g) => g.gameId === "HOU-CHI-20261213");
    expect(gradeDeskRow(bos!)).toMatchObject({ suCorrect: true, ats: "cover" });
    expect(gradeDeskRow(hou!)).toMatchObject({ suCorrect: false, ats: "miss" });

    const gradedIds = new Set(seasonPerformanceLedger.graded.map((g) => g.gameId));
    for (const id of seasonPerformanceLedger.excludedFinalIds) {
      expect(gradedIds.has(id)).toBe(false);
      expect(id.slice(-8) >= "20261020").toBe(true);
    }
    for (const g of seasonPerformanceLedger.graded) {
      expect(parseStraightUpWinner(g.read)).toBe(
        g.read.trim().match(/^([A-Z]{2,4})\s+wins\b/i)?.[1]?.toUpperCase(),
      );
      const picked = parseStraightUpWinner(g.read);
      expect([g.homeTeam, g.awayTeam]).toContain(picked);
      expect(g.homeScore).not.toBe(g.awayScore);
    }
  });
});
