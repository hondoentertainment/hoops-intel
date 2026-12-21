import { describe, expect, it } from "vitest";
import { compareCandidateBySlug, searchCompareCandidates } from "../lib/compareCatalog";
import {
  compareBarWidths,
  formatStat,
  parseAthleteOverview,
  readCompareSlugs,
  readSeasonStatPayload,
  seasonLabelFromYear,
  writeCompareSearch,
} from "../lib/playerSeasonStats";

const OVERVIEW = {
  nextGame: { league: { events: [{ season: 2027 }] } },
  statistics: {
    names: ["gamesPlayed", "avgMinutes", "fieldGoalPct", "avgPoints", "avgRebounds"],
    splits: [
      { displayName: "Regular Season", stats: ["25", "31.6", "53.5", "32.4", "12.4"] },
      { displayName: "Career", stats: ["200", "30.0", "49.0", "24.0", "11.0"] },
    ],
  },
};

describe("player season stats", () => {
  it("reads the regular-season split and ignores the career line", () => {
    const parsed = parseAthleteOverview(OVERVIEW, 5104157);
    expect(parsed.split).toBe("Regular Season");
    expect(parsed.seasonLabel).toBe("2026-27");
    expect(parsed.stats).toMatchObject({ gp: 25, min: 31.6, fg: 53.5, pts: 32.4, reb: 12.4, ast: null });
    expect(seasonLabelFromYear(2027)).toBe("2026-27");
    expect(seasonLabelFromYear("2027")).toBeNull();
  });

  it("stays empty when ESPN has no regular-season split", () => {
    const parsed = parseAthleteOverview({ statistics: { names: ["avgPoints"], splits: [{ displayName: "Career", stats: ["20"] }] } }, 1);
    expect(parsed.stats).toBeNull();
    expect(parsed.split).toBeNull();
  });

  it("rejects a payload that is not the slim season line", () => {
    expect(readSeasonStatPayload({ espnId: 5, split: "Career", stats: null })).toBeNull();
    const ok = readSeasonStatPayload({
      espnId: 5,
      split: "Regular Season",
      seasonLabel: "2026-27",
      stats: { pts: "10.5", reb: null },
    });
    expect(ok?.stats?.pts).toBe(10.5);
    expect(ok?.stats?.reb).toBeNull();
    expect(formatStat(null, "average")).toBe("—");
  });

  it("scales bars to the larger average and to 100 for percentages", () => {
    expect(compareBarWidths(20, 10, "average")).toEqual({ aPct: 100, bPct: 50 });
    expect(compareBarWidths(null, 10, "average")).toEqual({ aPct: 0, bPct: 100 });
    expect(compareBarWidths(40, 80, "percent")).toEqual({ aPct: 40, bPct: 80 });
    expect(compareBarWidths(0, 0, "count")).toEqual({ aPct: 0, bPct: 0 });
  });

  it("round-trips compare slugs and drops junk", () => {
    expect(writeCompareSearch("victor-wembanyama", "nikola-jokic")).toBe("?a=victor-wembanyama&b=nikola-jokic");
    expect(readCompareSlugs("?a=victor-wembanyama&b=nikola-jokic")).toEqual({
      a: "victor-wembanyama",
      b: "nikola-jokic",
    });
    expect(readCompareSlugs("?a=../etc&b=")).toEqual({ a: "", b: "" });
  });

  it("finds roster players who already have an ESPN headshot id", () => {
    const wemby = compareCandidateBySlug("victor-wembanyama");
    const jokic = compareCandidateBySlug("nikola-jokic");
    expect(wemby?.espnId).toBe(5104157);
    expect(wemby?.team).toBe("SAS");
    expect(jokic?.espnId).toBe(3112335);
    expect(searchCompareCandidates("wembanyama").map((player) => player.slug)).toContain("victor-wembanyama");
    expect(searchCompareCandidates("v")).toEqual([]);
    expect(compareCandidateBySlug("not-a-player")).toBeNull();
    expect(compareCandidateBySlug("alex-sarr")?.espnId).toBe(5160992);
    expect(compareCandidateBySlug("aj-green")?.espnId).toBe(4397475);
    expect(compareCandidateBySlug("a-j-green")?.espnId).toBe(4397475);
  });
});
