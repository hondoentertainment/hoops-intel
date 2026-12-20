import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";

vi.mock("../lib/pulseData", () => ({
  gamePreviews: [{ homeTeam: "NYK", awayTeam: "CLE" }],
  narrative: { subhead: "ECF opens at MSG tonight." },
  pulseEdition: { subtitle: "Knicks rested · Cavs on 48h turnaround", editionContext: "playoffs" },
  pulseIndex: [{ player: "Jalen Brunson", team: "NYK", rationale: "Eight days rest before ECF Game 1." }],
  tickerItems: [{ text: "Wembanyama 41 in WCF Game 1 OT thriller" }],
}));

vi.mock("../lib/playoffData", () => ({
  isPlayoffsActive: () => true,
  playoffMovers: [{ player: "Victor Wembanyama", direction: "riser", note: "Playoff MVP odds shortened overnight." }],
  playoffSeries: [],
}));

vi.mock("../lib/playoffAnalytics", () => ({
  nextPlayoffGameAcross: () => ({
    series: { seriesId: "E1-1" },
    game: {
      awayTeam: "CLE",
      homeTeam: "NYK",
      date: "2026-05-19",
      time: "8:00 PM ET",
    },
  }),
}));

import { buildSixtySecondBullets, editionContextLabel, truncateAtWordBoundary } from "../lib/deskBriefing";

describe("deskBriefing", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    vi.setSystemTime(new Date(Date.UTC(2026, 4, 19)));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("buildSixtySecondBullets returns up to five desk bullets", () => {
    const bullets = buildSixtySecondBullets();
    expect(bullets.length).toBeGreaterThan(0);
    expect(bullets.length).toBeLessThanOrEqual(5);
    expect(bullets.some((b) => b.includes("Knicks") || b.includes("rested"))).toBe(true);
  });

  it("editionContextLabel reflects playoffs desk", () => {
    expect(editionContextLabel()).toBe("Playoffs desk");
  });

  it("truncates long copy on a word boundary with a clean ellipsis", () => {
    const rationale =
      "Flagg ranks first because 48 points with 8 assists and a +31 differential in a 21-point blowout is the most dominant single-player line on the slate, clearly above every other performer by both volume and impact.";
    const clipped = truncateAtWordBoundary(rationale, 100);
    expect(clipped.endsWith("…")).toBe(true);
    expect(clipped.includes("...")).toBe(false);
    expect(clipped).not.toMatch(/\bis t…$/);
    expect(rationale.startsWith(clipped.slice(0, -1))).toBe(true);
    expect(clipped.slice(0, -1).endsWith(" ")).toBe(false);
    const rationaleWords = clipped.slice(0, -1).trim().split(" ");
    const lastWord = rationaleWords[rationaleWords.length - 1];
    expect(rationale.split(/\s+/)).toContain(lastWord);

    const note =
      "Playoff MVP odds shortened overnight after a two-way closeout that flipped the series momentum before Game 3.";
    const noteClip = truncateAtWordBoundary(note, 90);
    expect(noteClip.endsWith("…")).toBe(true);
    expect(note.startsWith(noteClip.slice(0, -1))).toBe(true);
    expect(noteClip.slice(0, -1).endsWith(" ")).toBe(false);
    const noteWords = noteClip.slice(0, -1).trim().split(" ");
    expect(note.split(/\s+/)).toContain(noteWords[noteWords.length - 1]);
  });
});

