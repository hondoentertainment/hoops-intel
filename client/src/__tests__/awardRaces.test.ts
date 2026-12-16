import { describe, expect, it } from "vitest";
import {
  applyExperience,
  boxPerGame,
  deskRaceScore,
  MVP_MIN_GAMES,
  parseAthleteStatsPage,
  parseRosterExperience,
  parseTeamIds,
  raceThread,
  rankRace,
  snapshotRace,
  threadFor,
  upsertRaceSnapshot,
  type AwardPlayerInput,
} from "../lib/awardRaces";

function player(partial: Partial<AwardPlayerInput> & Pick<AwardPlayerInput, "id" | "name" | "team">): AwardPlayerInput {
  return {
    games: 20,
    ppg: 20,
    rpg: 5,
    apg: 5,
    spg: 1,
    bpg: 1,
    tov: 2,
    experienceYears: 4,
    ...partial,
  };
}

const winPct = new Map<string, number>([
  ["SAS", 0.8],
  ["LAL", 0.6],
  ["MIL", 0.2],
]);

describe("award desk score", () => {
  it("uses the box score and the team win percentage, and does not invent a record", () => {
    const star = player({ id: "1", name: "Ada Star", team: "SAS", ppg: 30, rpg: 10, apg: 8, spg: 1, bpg: 1, tov: 3 });
    const box = boxPerGame(star);
    expect(box).toBe(30 + 10 + 8 + 1 + 1 - 3);
    expect(deskRaceScore(box, 0.8)).toBeCloseTo(box * 1.3);
    const ranked = rankRace(
      [
        star,
        player({ id: "2", name: "Bea Bench", team: "LAL", ppg: 30, rpg: 10, apg: 8, spg: 1, bpg: 1, tov: 3 }),
        player({ id: "3", name: "No Team", team: "XXX", ppg: 40 }),
        player({ id: "4", name: "Short Sample", team: "SAS", games: MVP_MIN_GAMES - 1, ppg: 50 }),
      ],
      winPct,
      { minGames: MVP_MIN_GAMES, rookiesOnly: false },
    );
    expect(ranked.ranked.map((row) => row.name)).toEqual(["Ada Star", "Bea Bench"]);
    expect(ranked.omittedTeam).toBe(1);
    expect(ranked.ranked[0]?.rank).toBe(1);
    expect(ranked.ranked[0]?.line).toContain("30.0 points");
  });

  it("keeps the rookie race to ESPN experience of zero", () => {
    const ranked = rankRace(
      [
        player({ id: "r", name: "Rookie One", team: "MIL", experienceYears: 0, ppg: 18 }),
        player({ id: "v", name: "Veteran", team: "SAS", experienceYears: 2, ppg: 32 }),
        player({ id: "u", name: "Unknown", team: "LAL", experienceYears: null, ppg: 28 }),
      ],
      winPct,
      { minGames: MVP_MIN_GAMES, rookiesOnly: true },
    );
    expect(ranked.ranked.map((row) => row.name)).toEqual(["Rookie One"]);
  });
});

describe("season thread", () => {
  it("opens on the first stored week and records a lead change after that", () => {
    const first = snapshotRace(
      "mvp",
      [
        { id: "a", name: "Ada Star", team: "SAS", games: 20, ppg: 30, rpg: 10, apg: 8, spg: 1, bpg: 1, tov: 3, winPct: 0.8, box: 47, score: 61, rank: 1, line: "30.0 points, 10.0 rebounds, 8.0 assists per game" },
        { id: "b", name: "Bea Bench", team: "LAL", games: 20, ppg: 28, rpg: 6, apg: 6, spg: 1, bpg: 0, tov: 2, winPct: 0.6, box: 39, score: 42.9, rank: 2, line: "28.0 points, 6.0 rebounds, 6.0 assists per game" },
      ],
      "2026-27",
      "2026-W50",
      "Week of Dec 7, 2026",
      1,
    );
    const second = snapshotRace(
      "mvp",
      [
        { id: "b", name: "Bea Bench", team: "LAL", games: 22, ppg: 29, rpg: 6, apg: 7, spg: 1, bpg: 0, tov: 2, winPct: 0.6, box: 41, score: 45, rank: 1, line: "29.0 points, 6.0 rebounds, 7.0 assists per game" },
        { id: "a", name: "Ada Star", team: "SAS", games: 22, ppg: 27, rpg: 9, apg: 7, spg: 1, bpg: 1, tov: 3, winPct: 0.8, box: 42, score: 40, rank: 2, line: "27.0 points, 9.0 rebounds, 7.0 assists per game" },
      ],
      "2026-27",
      "2026-W51",
      "Week of Dec 14, 2026",
      2,
    );
    if (!first || !second) throw new Error("snapshots");
    const beats = raceThread([second, first]);
    expect(beats[0]?.text).toContain("Ada Star leads at 61.0");
    expect(beats[0]?.text).toContain("Bea Bench is next");
    expect(beats[1]?.text).toContain("Bea Bench takes the lead from Ada Star");
    const stored = upsertRaceSnapshot([first], { ...first, leaderScore: 62 });
    expect(stored).toHaveLength(1);
    expect(stored[0]?.leaderScore).toBe(62);
    expect(threadFor([first, { ...second, race: "rookie" }], "mvp", "2026-27")).toHaveLength(1);
  });

  it("does not name a runner-up who is not on the board", () => {
    const only = snapshotRace(
      "rookie",
      [
        { id: "r", name: "Rookie One", team: "MIL", games: 12, ppg: 16, rpg: 4, apg: 3, spg: 1, bpg: 0.5, tov: 2, winPct: 0.2, box: 22.5, score: 15.75, rank: 1, line: "16.0 points, 4.0 rebounds, 3.0 assists per game" },
      ],
      "2026-27",
      "2026-W51",
      "Week of Dec 14, 2026",
      1,
    );
    if (!only) throw new Error("snapshot");
    expect(raceThread([only])[0]?.text).toContain("only candidate at the games minimum");
    expect(raceThread([only])[0]?.text).not.toMatch(/is next/);
  });
});

describe("ESPN stat parsing", () => {
  it("reads counting averages by category name and roster experience", () => {
    const page = parseAthleteStatsPage({
      pagination: { pages: 2 },
      categories: [
        { name: "general", names: ["gamesPlayed", "avgRebounds"] },
        { name: "offensive", names: ["avgPoints", "avgAssists", "avgTurnovers"] },
        { name: "defensive", names: ["avgSteals", "avgBlocks"] },
      ],
      athletes: [
        {
          athlete: { id: 9, displayName: "Rookie One", teams: [{ abbreviation: "MIL" }] },
          categories: [
            { name: "general", values: [12, 4] },
            { name: "offensive", values: [16, 3, 2] },
            { name: "defensive", values: [1, 0.5] },
          ],
        },
      ],
    });
    if ("error" in page) throw new Error(page.error);
    expect(page.pages).toBe(2);
    const withYears = applyExperience(page.players, new Map([["9", 0]]));
    expect(withYears[0]).toMatchObject({ name: "Rookie One", team: "MIL", ppg: 16, experienceYears: 0 });
    expect(parseRosterExperience({ athletes: [{ id: "9", experience: { years: 0 } }] })?.get("9")).toBe(0);
    expect(parseRosterExperience({ athletes: [] })).toBeNull();
  });

  it("holds the rookie check when the team list is short", () => {
    const teams = parseTeamIds({ sports: [{ leagues: [{ teams: [{ team: { id: "1", abbreviation: "BOS" } }] }] }] });
    expect("error" in teams).toBe(true);
  });
});
