import { describe, expect, it } from "vitest";
import { archiveEditions } from "../lib/archiveData";
import {
  archiveMonthKey,
  archiveMonthLabel,
  archiveMonthOptions,
  editionMatchesMonth,
} from "../lib/archiveSearch";

describe("archive month normalization", () => {
  it("maps ISO and display dates onto a single YYYY-MM key", () => {
    expect(archiveMonthKey({ date: "2026-12-19" })).toBe("2026-12");
    expect(archiveMonthKey({ date: "May 24, 2026" })).toBe("2026-05");
    expect(archiveMonthKey({ date: "May 11, 2026" })).toBe("2026-05");
    expect(archiveMonthKey({ displayDate: "May 24, 2026" })).toBe("2026-05");
    expect(archiveMonthKey({ id: "2026-05-24-155" })).toBe("2026-05");
    expect(archiveMonthLabel("2026-12")).toBe("Dec 2026");
    expect(archiveMonthLabel("2026-05")).toBe("May 2026");
  });

  it("builds clean month options from the live archive without day-slice leftovers", () => {
    const options = archiveMonthOptions(archiveEditions);
    expect(options.length).toBeGreaterThan(1);
    expect(options.every((row) => /^\d{4}-\d{2}$/.test(row.key))).toBe(true);
    expect(options.every((row) => /^[A-Z][a-z]{2} \d{4}$/.test(row.label))).toBe(true);
    expect(options.map((row) => row.label)).not.toContain("May 24,");
    expect(options.map((row) => row.key)).not.toContain("May 24,");
    expect(options.map((row) => row.key)).toEqual([...options.map((row) => row.key)].sort().reverse());
    expect(options.some((row) => row.key === "2026-12" && row.label === "Dec 2026")).toBe(true);
    expect(options.some((row) => row.key === "2026-05" && row.label === "May 2026")).toBe(true);
  });

  it("filters every May edition, including display-date rows, under 2026-05", () => {
    const may = archiveEditions.filter((edition) => editionMatchesMonth(edition, "2026-05"));
    expect(may.length).toBeGreaterThan(0);
    expect(may.every((edition) => archiveMonthKey(edition) === "2026-05")).toBe(true);
    expect(archiveEditions.some((edition) => String(edition.date).startsWith("May 24"))).toBe(true);
    expect(may.some((edition) => String(edition.date).startsWith("May"))).toBe(true);
    expect(archiveEditions.filter((edition) => editionMatchesMonth(edition, "2026-12")).length).toBeGreaterThan(0);
  });
});
