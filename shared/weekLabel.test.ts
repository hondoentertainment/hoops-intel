import { describe, expect, it } from "vitest";
import {
  formatMondayWeekLabel,
  formatUpdatedDate,
  formatWeekRangeLabel,
  labelShowsYearAfterEdition,
  mondayOfWeek,
  parseCalendarDay,
  stampWeeklySnapshotFields,
  sundayOfWeek,
  weeklySnapshotChrome,
} from "./weekLabel";

describe("weekly snapshot calendar labels", () => {
  it("uses the real calendar year on Dec 28, 2026, not the Sunday year", () => {
    expect(formatUpdatedDate("December 28, 2026")).toBe("December 28, 2026");
    expect(formatUpdatedDate("2026-12-28")).toBe("2026-12-28");
    expect(formatWeekRangeLabel("2026-12-28")).toBe("Week of December 28, 2026 – January 3, 2027");
    expect(formatWeekRangeLabel("December 28, 2026", { monthStyle: "short" })).toBe(
      "Week of Dec 28, 2026 – Jan 3, 2027",
    );
    expect(weeklySnapshotChrome("December 28, 2027", "December 28, 2026")).toEqual({
      updatedDate: "December 28, 2026",
      weekLabel: "Week of December 28, 2026 – January 3, 2027",
    });
    expect(formatUpdatedDate("January 4, 2027", "December 28, 2026")).toBe("January 4, 2027");
    expect(
      weeklySnapshotChrome("March 23, 2026", "December 28, 2026", {
        storedWeekLabel: "Week of March 23–29, 2026",
      }).weekLabel,
    ).toBe("Week of March 23–29, 2026");
    expect(
      weeklySnapshotChrome("December 28, 2026", "December 28, 2026", {
        storedWeekLabel: "Week of December 28–3, 2027",
      }).weekLabel,
    ).toBe("Week of December 28, 2026 – January 3, 2027");
  });

  it("keeps Dec 31, 2026 on the Dec 28 week and names both years", () => {
    expect(formatUpdatedDate("December 31, 2026")).toBe("December 31, 2026");
    expect(formatWeekRangeLabel("2026-12-31")).toBe("Week of December 28, 2026 – January 3, 2027");
    expect(mondayOfWeek(parseCalendarDay("2026-12-31")!)).toEqual({ year: 2026, month: 12, day: 28 });
    expect(sundayOfWeek({ year: 2026, month: 12, day: 28 })).toEqual({ year: 2027, month: 1, day: 3 });
  });

  it("keeps Jan 1, 2027 on the week that started Dec 28, 2026", () => {
    expect(formatUpdatedDate("January 1, 2027")).toBe("January 1, 2027");
    expect(formatWeekRangeLabel("2027-01-01")).toBe("Week of December 28, 2026 – January 3, 2027");
    expect(formatWeekRangeLabel("January 1, 2027", { monthStyle: "short" })).toBe(
      "Week of Dec 28, 2026 – Jan 3, 2027",
    );
  });

  it("formats a mid-month week inside one month", () => {
    expect(formatWeekRangeLabel("2026-12-16")).toBe("Week of December 14–20, 2026");
    expect(formatWeekRangeLabel("December 16, 2026", { monthStyle: "short" })).toBe(
      "Week of Dec 14–20, 2026",
    );
    expect(formatMondayWeekLabel({ year: 2026, month: 12, day: 14 })).toBe("Week of Dec 14, 2026");
  });

  it("starts a new week on Monday and keeps Sunday on the prior Monday", () => {
    expect(formatWeekRangeLabel("2026-12-27")).toBe("Week of December 21–27, 2026");
    expect(formatWeekRangeLabel("2026-12-28")).toBe("Week of December 28, 2026 – January 3, 2027");
    expect(mondayOfWeek(parseCalendarDay("2026-12-27")!)).toEqual({ year: 2026, month: 12, day: 21 });
    expect(mondayOfWeek(parseCalendarDay("2026-12-28")!)).toEqual({ year: 2026, month: 12, day: 28 });
  });

  it("omits the year on a same-year month boundary", () => {
    expect(formatWeekRangeLabel("2026-11-30")).toBe("Week of November 30 – December 6");
    expect(formatWeekRangeLabel("2026-11-30", { monthStyle: "short" })).toBe("Week of Nov 30 – Dec 6");
  });

  it("flags a lone future year and allows a year-boundary range that names both years", () => {
    expect(labelShowsYearAfterEdition("Updated December 28, 2027", "December 28, 2026")).toBe(true);
    expect(labelShowsYearAfterEdition("Week of December 28–3, 2027", "December 28, 2026")).toBe(true);
    expect(
      labelShowsYearAfterEdition("Week of December 28, 2026 – January 3, 2027", "December 28, 2026"),
    ).toBe(false);
    expect(labelShowsYearAfterEdition("Week of December 28 – January 3", "December 28, 2026")).toBe(false);
  });

  it("stamps generatedDate and weekLabel after a model write", () => {
    const stamped = stampWeeklySnapshotFields(
      `// Week of December 28–3, 2027\nexport const tradeValueData = {\n  generatedDate: "December 28, 2027",\n  weekLabel: "Week of December 28–3, 2027",\n};\n`,
      {
        generatedDate: "December 28, 2026",
        weekLabel: "Week of December 28, 2026 – January 3, 2027",
      },
    );
    expect(stamped).toContain('generatedDate: "December 28, 2026"');
    expect(stamped).toContain('weekLabel: "Week of December 28, 2026 – January 3, 2027"');
    expect(stamped).toContain("// Week of December 28, 2026 – January 3, 2027");
    expect(stamped).not.toContain('generatedDate: "December 28, 2027"');
    expect(stamped).not.toContain("Week of December 28–3, 2027");
  });
});
