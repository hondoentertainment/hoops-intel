import { describe, expect, it } from "vitest";
import {
  LEADER_QUERIES,
  byAthleteUrl,
  isLeagueLeadersPayload,
  leagueLeadersJsonLd,
  parseLeaderBoard,
  parseSeasonStamp,
} from "../lib/leagueLeaders";

const payload = {
  categories: [
    { name: "general", names: ["gamesPlayed", "avgRebounds"] },
    { name: "offensive", names: ["avgPoints", "avgAssists"] },
    { name: "defensive", names: ["avgSteals", "avgBlocks"] },
  ],
  athletes: [
    {
      athlete: { displayName: "Ada Lovelace", teams: [{ abbreviation: "BKN" }] },
      categories: [
        { name: "general", totals: ["40", "8.1"] },
        { name: "offensive", totals: ["22.5", "6.0"] },
        { name: "defensive", totals: ["1.2", "0.4"] },
      ],
    },
    {
      athlete: { displayName: "", teams: [{ abbreviation: "LAL" }] },
      categories: [
        { name: "general", totals: ["10", "1"] },
        { name: "offensive", totals: ["99", "1"] },
        { name: "defensive", totals: ["1", "1"] },
      ],
    },
  ],
};

describe("league leaders parser", () => {
  it("reads ESPN's display string and maps Brooklyn's abbreviation", () => {
    const points = parseLeaderBoard(payload, LEADER_QUERIES[0]);
    expect(points).toEqual([{ rank: 1, name: "Ada Lovelace", team: "BRK", value: "22.5", games: "40" }]);
    const assists = parseLeaderBoard(payload, LEADER_QUERIES[2]);
    expect(assists[0]?.value).toBe("6.0");
    expect(parseLeaderBoard({ athletes: [] }, LEADER_QUERIES[0])).toEqual([]);
    expect(parseLeaderBoard({ categories: [], athletes: payload.athletes }, LEADER_QUERIES[0])).toEqual([]);
  });

  it("refuses a season stamp with no label", () => {
    expect(parseSeasonStamp({ season: { year: 2027, type: 2, displayName: "2026-27", name: "Regular Season" } })).toEqual({
      year: 2027,
      type: 2,
      label: "2026-27",
      typeName: "Regular Season",
    });
    expect(parseSeasonStamp({ season: { year: 2027, type: 2, displayName: "  " } })).toBeNull();
    expect(byAthleteUrl(2027, 2, "offensive.avgPoints:desc")).toContain("isqualified=true");
    expect(byAthleteUrl(2027, 2, "offensive.avgPoints:desc")).toContain("season=2027");
  });

  it("accepts only a complete ESPN payload", () => {
    const good = {
      seasonLabel: "2026-27",
      seasonType: "Regular Season",
      qualified: true as const,
      source: "ESPN" as const,
      fetchedAt: 1,
      categories: [{ id: "points" as const, label: "Points per game", leaders: [{ rank: 1, name: "Ada Lovelace", team: "BRK", value: "22.5", games: "40" }] }],
    };
    expect(isLeagueLeadersPayload(good)).toBe(true);
    expect(isLeagueLeadersPayload({ ...good, categories: [] })).toBe(false);
    expect(isLeagueLeadersPayload({ ...good, seasonLabel: "" })).toBe(false);
    const json = leagueLeadersJsonLd(good);
    expect(JSON.stringify(json)).toContain("Ada Lovelace");
    expect(JSON.stringify(json)).toContain("22.5");
  });
});
