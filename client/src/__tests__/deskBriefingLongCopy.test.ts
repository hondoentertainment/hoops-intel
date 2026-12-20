import { describe, expect, it, vi } from "vitest";

vi.mock("../lib/pulseData", () => ({
  gamePreviews: [],
  narrative: { subhead: "" },
  pulseEdition: { subtitle: "", editionContext: "regular" },
  pulseIndex: [
    {
      player: "Cooper Flagg",
      team: "DAL",
      rationale:
        "Flagg ranks first because 48 points with 8 assists and a +31 differential in a 21-point blowout is the most dominant single-player line on the slate, clearly above every other performer by both volume and impact.",
    },
  ],
  tickerItems: [
    {
      text: "FINAL: DAL 128, CHI 107 — Cooper Flagg 48 PTS, 7 REB, 8 AST, 3 STL, 2 BLK, +31 after a 21-point blowout that never let Chicago settle.",
    },
  ],
}));

vi.mock("../lib/playoffData", () => ({
  isPlayoffsActive: () => true,
  playoffMovers: [
    {
      player: "Victor Wembanyama",
      direction: "riser",
      note: "Playoff MVP odds shortened overnight after a two-way closeout that flipped the series momentum before Game 3.",
    },
  ],
  playoffSeries: [],
}));

vi.mock("../lib/playoffAnalytics", () => ({
  nextPlayoffGameAcross: () => null,
}));

vi.mock("../lib/deskMode", () => ({
  activeEditionContext: () => "regular",
  editionContextDeskLabel: () => "Regular desk",
  isDraftDesk: () => false,
  isOffseasonDesk: () => false,
}));

import { buildSixtySecondBullets } from "../lib/deskBriefing";

function assertCleanClip(bullet: string, source: string) {
  expect(bullet.endsWith("…")).toBe(true);
  expect(bullet.includes("...")).toBe(false);
  const clipped = bullet.slice(bullet.indexOf("—") + 1).trim();
  expect(clipped.endsWith("…")).toBe(true);
  const stem = clipped.slice(0, -1);
  expect(source.startsWith(stem)).toBe(true);
  expect(stem.endsWith(" ")).toBe(false);
  const stemWords = stem.trim().split(/\s+/);
  const lastWord = stemWords[stemWords.length - 1];
  expect(source.split(/\s+/)).toContain(lastWord);
  expect(source[stem.length] === undefined || /\s/.test(source[stem.length] ?? "")).toBe(true);
}

describe("deskBriefing long copy", () => {
  it("clips long Pulse rationales and playoff notes on word boundaries", () => {
    const bullets = buildSixtySecondBullets();
    const rationale =
      "Flagg ranks first because 48 points with 8 assists and a +31 differential in a 21-point blowout is the most dominant single-player line on the slate, clearly above every other performer by both volume and impact.";
    const note =
      "Playoff MVP odds shortened overnight after a two-way closeout that flipped the series momentum before Game 3.";

    const flagg = bullets.find((bullet) => bullet.startsWith("Cooper Flagg"));
    const playoff = bullets.find((bullet) => bullet.startsWith("Playoff pulse:"));
    expect(flagg).toBeDefined();
    expect(playoff).toBeDefined();
    expect(flagg).not.toContain("blowout is t");
    assertCleanClip(flagg!, rationale);
    assertCleanClip(playoff!, note);
  });
});
