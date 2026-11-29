import { describe, expect, it } from "vitest";
import {
  compactPulseStats,
  daysUntilIso,
  deskAskChips,
  formatPulseScore,
  hasTonightSlate,
  headerDateLabel,
  heroStats,
  injuryChipTone,
  injuryCounts,
  lastNameOf,
  mobileHeroStats,
  padRank,
  pulseTrendMark,
  seasonChipLabel,
  shortInjuryLine,
  campOpenDisplay,
  deskKickerLine,
} from "../lib/enhancedDesk";
import { gamePreviews, pulseIndex } from "../lib/pulseData";

describe("enhancedDesk", () => {
  it("formats pulse scores and ranks for the homepage module", () => {
    expect(formatPulseScore(99)).toBe("99");
    expect(formatPulseScore(96.5)).toBe("96.5");
    expect(padRank(1)).toBe("01");
    expect(pulseTrendMark("up").mark).toBe("▲");
    expect(pulseTrendMark("stable").mark).toBe("●");
  });

  it("derives hero stats from live edition data, not invented scores", () => {
    const cards = heroStats(new Date("2026-09-15T18:00:00Z"));
    expect(cards[0]?.kicker).toBe("PULSE LEADER");
    expect(cards[0]?.value).toBe(lastNameOf(pulseIndex[0]!.player));
    expect(cards[0]?.sub).toContain(formatPulseScore(pulseIndex[0]!.indexScore));
    expect(cards.some((c) => c.kicker === "CAMP OPENS")).toBe(true);
    expect(cards.some((c) => c.kicker === "WEST NO. 1")).toBe(gamePreviews.length > 0);
    expect(cards.some((c) => c.kicker === "UNRESOLVED")).toBe(gamePreviews.length === 0);
    expect(hasTonightSlate()).toBe(gamePreviews.length > 0);
  });

  it("counts injury statuses for the full report header", () => {
    const counts = injuryCounts();
    expect(counts.all).toBeGreaterThan(0);
    expect(counts.dtd + counts.probable + counts.out + counts.questionable).toBe(counts.all);
    expect(injuryChipTone("Day-to-Day")).toBe("warn");
    expect(injuryChipTone("Probable")).toBe("success");
    expect(shortInjuryLine("Right knee soreness (chronic management)")).toMatch(/knee/i);
  });

  it("compacts Pulse stat lines and hero chips for a 390px desk", () => {
    expect(compactPulseStats("32.8 PPG · 12.1 RPG · 4.2 BPG · Locked 2030-31")).toBe(
      "32.8 · 12.1 · 4.2 · Locked 2030-31",
    );
    const chips = mobileHeroStats(new Date("2026-09-15T18:00:00Z"));
    expect(chips).toHaveLength(2);
    expect(chips[0]?.kicker).toBe("PULSE");
    expect(chips[1]?.kicker).toBe("CAMP");
    expect(chips[1]?.value).toMatch(/d$|Today|Open|—/);
  });

  it("swaps the camp-opens chip for a clear slate once October's wire gate opens", () => {
    const october = new Date("2026-10-02T18:00:00Z");
    const cards = heroStats(october);
    expect(cards.some((c) => c.kicker === "CAMP OPENS")).toBe(false);
    const tonightValue = gamePreviews.length === 0 ? "Clear" : String(gamePreviews.length);
    expect(cards.some((c) => c.kicker === "TONIGHT" && c.value === tonightValue)).toBe(true);
    expect(mobileHeroStats(october)[1]?.kicker).toBe("SLATE");
    expect(mobileHeroStats(october)[1]?.value).toBe(tonightValue);
  });

  it("uses closed-slate Ask chips when there are no games", () => {
    const chips = deskAskChips();
    if (gamePreviews.length === 0) {
      expect(chips).toContain("Who leads Camp Pulse?");
    } else {
      const featured = gamePreviews.find((g) => g.featured) || gamePreviews[0];
      expect(chips[0]).toBe(`Matchup keys: ${featured.awayTeam} @ ${featured.homeTeam}`);
    }
    expect(daysUntilIso("2026-10-03", new Date("2026-09-01T12:00:00"))).toBe(32);
    expect(seasonChipLabel("preseason")).toBe("PRESEASON");
    expect(headerDateLabel("September 9, 2026")).toBe("Sep 9, 2026");
    expect(campOpenDisplay("2026-10-03")).toBe("October 3");
    expect(deskKickerLine("preseason")).toMatch(/PRESEASON DESK/);
  });
});
