import { describe, expect, it } from "vitest";
import { pulseEdition } from "../lib/pulseEditionMeta";
import { tradeValueData } from "../lib/tradeValueData";
import { communityPulseData as communityPulseRaw } from "../lib/communityPulseData";
import { clutchData } from "../lib/clutchData";
import { tacticsData } from "../lib/tacticsData";
import { projectionsData } from "../lib/projectionsData";
import { lineupData } from "../lib/lineupData";
import { draftData } from "../lib/draftData";
import { tradeSimData } from "../lib/tradeSimData";
import { weeklyPageChrome, weeklyUpdatedDate } from "../lib/weeklySnapshot";
import { labelShowsYearAfterEdition } from "../../../shared/weekLabel";

const weeklySnapshots = [
  { name: "trade-value", generatedDate: tradeValueData.generatedDate, weekLabel: tradeValueData.weekLabel },
  { name: "community-pulse", generatedDate: communityPulseRaw.generatedDate, weekLabel: communityPulseRaw.weekLabel },
  { name: "clutch", generatedDate: clutchData.generatedDate, weekLabel: clutchData.weekLabel },
  { name: "tactics", generatedDate: tacticsData.generatedDate, weekLabel: tacticsData.weekLabel },
  { name: "projections", generatedDate: projectionsData.generatedDate, weekLabel: projectionsData.weekLabel },
  { name: "lineups", generatedDate: lineupData.generatedDate, weekLabel: lineupData.weekLabel },
  { name: "draft", generatedDate: draftData.generatedDate, weekLabel: draftData.weekLabel },
];

describe("weekly snapshot headers", () => {
  it("keeps Updated years on the edition calendar and names both years across New Year", () => {
    for (const snapshot of weeklySnapshots) {
      const chrome = weeklyPageChrome(snapshot.generatedDate);
      expect(labelShowsYearAfterEdition(chrome.updatedDate, pulseEdition.date), snapshot.name).toBe(false);
      expect(labelShowsYearAfterEdition(chrome.weekLabel, pulseEdition.date), snapshot.name).toBe(false);
      expect(chrome.weekLabel).toBe("Week of December 28, 2026 – January 3, 2027");
      expect(snapshot.weekLabel).toBe(chrome.weekLabel);
    }
    expect(weeklyUpdatedDate(tradeSimData.generatedDate)).toBe("December 28, 2026");
    expect(tradeValueData.generatedDate).toBe("December 28, 2026");
    expect(communityPulseRaw.weekLabel).toBe("Week of December 28, 2026 – January 3, 2027");
  });
});
