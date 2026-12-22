import { describe, expect, it } from "vitest";
import {
  LEADER_LIMIT,
  LEADER_QUERIES,
  applyCompetitionRanks,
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
    expect(LEADER_LIMIT).toBe(25);
    expect(byAthleteUrl(2027, 2, "offensive.avgPoints:desc")).toContain("limit=25");
  });

  it("parses a 25-row payload and stops at the 25-row limit", () => {
    const athletes = Array.from({ length: 26 }, (_, index) => ({
      athlete: { displayName: `Player ${index + 1}`, teams: [{ abbreviation: "LAL" }] },
      categories: [
        { name: "general", totals: ["30", "8.1"] },
        { name: "offensive", totals: [`${30 - index}.0`, "6.0"] },
        { name: "defensive", totals: ["1.2", "0.4"] },
      ],
    }));
    const points = parseLeaderBoard({ ...payload, athletes }, LEADER_QUERIES[0]);
    expect(points).toHaveLength(25);
    expect(points[0]).toMatchObject({ rank: 1, name: "Player 1", value: "30.0" });
    expect(points[24]).toMatchObject({ rank: 25, name: "Player 25", value: "6.0" });
    expect(points.some((row) => row.name === "Player 26")).toBe(false);
  });

  it("gives tied displayed values the same competition rank", () => {
    const athletes = [
      { name: "Trae Young", value: "8.9" },
      { name: "Davion Mitchell", value: "8.9" },
      { name: "Nikola Jokic", value: "8.7" },
      { name: "Josh Giddey", value: "8.7" },
      { name: "Luka Doncic", value: "7.8" },
    ].map((row) => ({
      athlete: { displayName: row.name, teams: [{ abbreviation: "WAS" }] },
      categories: [
        { name: "general", totals: ["28", "4.0"] },
        { name: "offensive", totals: ["18.0", row.value] },
        { name: "defensive", totals: ["1.1", "0.2"] },
      ],
    }));
    const assists = parseLeaderBoard({ ...payload, athletes }, LEADER_QUERIES[2]);
    expect(assists.map((row) => row.rank)).toEqual([1, 1, 3, 3, 5]);
    expect(applyCompetitionRanks([
      { name: "A", team: "WAS", value: "8.9", games: "28" },
      { name: "B", team: "MIA", value: "8.90", games: "26" },
      { name: "C", team: "DEN", value: "8.7", games: "26" },
    ]).map((row) => row.rank)).toEqual([1, 1, 3]);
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
