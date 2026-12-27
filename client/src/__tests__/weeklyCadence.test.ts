import { describe, expect, it } from "vitest";
import {
  formatWeeklyShortDate,
  nextWeeklyUpdateIso,
  weeklyCadence,
  weeklySnapshotIso,
} from "../lib/weeklyCadence";

describe("weekly snapshot cadence", () => {
  it("parses ISO and long display snapshot dates", () => {
    expect(weeklySnapshotIso("2026-12-21")).toBe("2026-12-21");
    expect(weeklySnapshotIso("December 21, 2026")).toBe("2026-12-21");
    expect(weeklySnapshotIso("")).toBeNull();
  });

  it("schedules the next Monday after a Monday snapshot", () => {
    expect(nextWeeklyUpdateIso("2026-12-21")).toBe("2026-12-28");
    expect(nextWeeklyUpdateIso("December 21, 2026")).toBe("2026-12-28");
  });

  it("schedules the next Monday after a midweek or Sunday snapshot", () => {
    expect(nextWeeklyUpdateIso("2026-12-23")).toBe("2026-12-28");
    expect(nextWeeklyUpdateIso("2026-12-27")).toBe("2026-12-28");
    expect(nextWeeklyUpdateIso("2026-12-28")).toBe("2027-01-04");
  });

  it("builds a snapshot and next-update indicator from the snapshot date", () => {
    expect(formatWeeklyShortDate("2026-12-21")).toBe("Dec 21");
    expect(weeklyCadence("2026-12-21")).toMatchObject({
      snapshotIso: "2026-12-21",
      nextUpdateIso: "2026-12-28",
      snapshotLabel: "Weekly snapshot · Generated Dec 21",
      nextUpdateLabel: "Next update: Dec 28",
      indicator: "Weekly snapshot · Generated Dec 21 · Next update: Dec 28",
    });
  });
});
