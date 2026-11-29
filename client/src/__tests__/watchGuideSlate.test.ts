import { describe, expect, it } from "vitest";
import { watchGuideIsCurrentSlate } from "../pages/WatchGuide";

describe("watch guide slate date", () => {
  it("matches a guide generated for the desk night", () => {
    expect(watchGuideIsCurrentSlate("2026-11-28", "November 28, 2026", "November 28, 2026")).toBe(true);
    expect(watchGuideIsCurrentSlate("", "November 28, 2026", "November 28, 2026")).toBe(true);
  });

  it("rejects a guide from another night", () => {
    expect(watchGuideIsCurrentSlate("2026-11-27", "November 27, 2026", "November 28, 2026")).toBe(false);
    expect(watchGuideIsCurrentSlate("", "November 27, 2026", "November 28, 2026")).toBe(false);
    expect(watchGuideIsCurrentSlate("not-a-date", "not a date", "November 28, 2026")).toBe(false);
  });
});
