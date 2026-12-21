import { describe, expect, it } from "vitest";
import type { RemainingGame } from "../lib/playoffPicture";
import { zoneForSeed, type NbaStandings, type StandingRow } from "../lib/standings";
import {
  computeStandingsRace,
  cutlineSummary,
  formatElim,
  formatGbOfSeed,
  formatMagic,
  formatRaceGames,
  formatSos,
  formatSosCell,
  formatUpOnSeed,
  formatWinLoss,
  magicRaceCell,
  raceCutlineLines,
  raceForTeam,
  raceSummaryLine,
  remainingGamesForRace,
  topSixRaceCell,
  topTenRaceCell,
} from "../lib/standingsRace";
import type { SeasonSchedule } from "../lib/seasonSchedule";

const EAST = ["BOS", "PHI", "MIA", "ATL", "DET", "NYK", "ORL", "TOR", "CHI", "IND", "CLE", "BRK", "WAS", "CHA", "MIL"];
const WEST = ["SAS", "LAL", "HOU", "MIN", "MEM", "POR", "DAL", "DEN", "OKC", "GSW", "PHX", "NOP", "UTA", "LAC", "SAC"];

function row(
  conf: StandingRow["conf"],
  seed: number,
  team: string,
  wins: number,
  losses: number,
): StandingRow {
  const played = wins + losses;
  const pctValue = played === 0 ? 0 : wins / played;
  return {
    seed,
    team,
    name: team,
    shortName: team,
    wins,
    losses,
    pct: pctValue.toFixed(3).replace(/^0/, ""),
    pctValue,
    gb: seed === 1 ? "—" : String(seed - 1),
    gbValue: seed - 1,
    streak: "W1",
    streakValue: 1,
    last10: "6-4",
    home: "4-2",
    away: "3-3",
    conf,
    zone: zoneForSeed(seed),
  };
}

function board(
  eastRecords: Array<[number, number]> = EAST.map((_, index) => [20 - index, 8 + index]),
  westRecords: Array<[number, number]> = WEST.map((_, index) => [22 - index, 6 + index]),
): NbaStandings {
  return {
    seasonLabel: "2026-27",
    east: EAST.map((team, index) => row("east", index + 1, team, eastRecords[index][0], eastRecords[index][1])),
    west: WEST.map((team, index) => row("west", index + 1, team, westRecords[index][0], westRecords[index][1])),
    fetchedAt: 1,
  };
}

function game(away: string, home: string, date = "20270101"): RemainingGame {
  return { id: `${away}-${home}-${date.replace(/-/g, "")}`, date, away, home };
}

describe("computeStandingsRace cutlines", () => {
  it("computes games behind 6th and 10th and cushions above the cutlines", () => {
    const race = computeStandingsRace(board(), []);
    const bos = raceForTeam(race, "BOS")!;
    const orl = raceForTeam(race, "ORL")!;
    const cle = raceForTeam(race, "CLE")!;
    const mil = raceForTeam(race, "MIL")!;

    expect(bos.cushion7).toBe(6);
    expect(bos.cushion11).toBe(10);
    expect(bos.gb6).toBeNull();
    expect(bos.gb10).toBeNull();

    expect(orl.gb6).toBe(1);
    expect(orl.cushion11).toBe(4);
    expect(orl.cushion7).toBeNull();
    expect(orl.gb10).toBeNull();

    expect(cle.gb6).toBe(5);
    expect(cle.gb10).toBe(1);
    expect(cle.cushion7).toBeNull();
    expect(cle.cushion11).toBeNull();

    expect(mil.gb6).toBe(9);
    expect(mil.gb10).toBe(5);
    expect(race.east.sixth).toBe("NYK");
    expect(race.east.seventh).toBe("ORL");
    expect(race.east.tenth).toBe("IND");
    expect(race.east.eleventh).toBe("CLE");
  });

  it("uses the games-behind formula when clubs have played a different number of games", () => {
    const eastRecords: Array<[number, number]> = EAST.map((_, index) => [20 - index, 8 + index]);
    eastRecords[5] = [15, 12];
    eastRecords[6] = [14, 14];
    const race = computeStandingsRace(board(eastRecords), []);
    expect(raceForTeam(race, "ORL")?.gb6).toBe(1.5);
    expect(formatRaceGames(1.5)).toBe("1.5");
    expect(formatRaceGames(0)).toBe("—");
  });

  it("shows a dash when a chaser is level with the cutline on wins and losses", () => {
    const eastRecords: Array<[number, number]> = EAST.map((_, index) => [20 - index, 8 + index]);
    eastRecords[6] = [15, 13];
    const race = computeStandingsRace(board(eastRecords), []);
    expect(raceForTeam(race, "ORL")?.gb6).toBe(0);
    expect(formatRaceGames(raceForTeam(race, "ORL")!.gb6)).toBe("—");
  });
});

describe("computeStandingsRace magic and elimination", () => {
  it("computes simple pre-tiebreaker magic and elimination numbers from remaining games", () => {
    const games = [
      game("ORL", "BOS"),
      game("NYK", "CLE"),
      game("IND", "MIL"),
      game("TOR", "CHI"),
    ];
    const race = computeStandingsRace(board(), games);
    const bos = raceForTeam(race, "BOS")!;
    const orl = raceForTeam(race, "ORL")!;
    const nyk = raceForTeam(race, "NYK")!;
    const cle = raceForTeam(race, "CLE")!;

    // BOS 20 wins. ORL (7th) has 14 wins and 1 remaining, max 15. Magic = 15 - 20 + 1 = -4 → clinched.
    expect(bos.magicPlayoff).toBe(-4);
    expect(formatMagic(bos.magicPlayoff)).toBe("—");
    expect(bos.magicPlayIn).toBe(10 + 1 - 20 + 1);

    // NYK is 6th, so elimination vs 6th is blank. Magic vs 7th: 14 + 1 - 15 + 1 = 1.
    expect(nyk.elimPlayoff).toBeNull();
    expect(nyk.magicPlayoff).toBe(1);

    // ORL cannot magic-clinch against itself. Elimination vs 6th: 14 + 1 - 15 + 1 = 1.
    expect(orl.magicPlayoff).toBeNull();
    expect(orl.elimPlayoff).toBe(1);

    // CLE is 11th. Magic vs 11th is blank. Elimination vs 10th: 10 + 1 - 11 + 1 = 1.
    expect(cle.magicPlayIn).toBeNull();
    expect(cle.elimPlayIn).toBe(1);
    expect(cle.remaining).toBe(1);
  });

  it("marks a team eliminated when it cannot finish with more wins than the cutline club", () => {
    const eastRecords: Array<[number, number]> = EAST.map((_, index) => [20 - index, 8 + index]);
    eastRecords[14] = [5, 24];
    const games = [game("MIL", "BOS"), game("NYK", "PHI")];
    const race = computeStandingsRace(board(eastRecords), games);
    const mil = raceForTeam(race, "MIL")!;
    // MIL max wins = 6. NYK has 15. Elim vs 6th = 6 - 15 + 1 = -8.
    expect(mil.elimPlayoff).toBe(-8);
    expect(formatElim(mil.elimPlayoff)).toBe("E");
    expect(formatElim(3)).toBe("3");
  });

  it("leaves magic, elimination, remaining, and SOS blank when the schedule is missing", () => {
    const race = computeStandingsRace(board(), null);
    const bos = raceForTeam(race, "BOS")!;
    expect(race.scheduleReady).toBe(false);
    expect(race.remainingGames).toBeNull();
    expect(bos.remaining).toBeNull();
    expect(bos.magicPlayoff).toBeNull();
    expect(bos.elimPlayIn).toBeNull();
    expect(bos.sos).toBeNull();
    expect(bos.cushion7).toBe(6);
  });

  it("ignores an incomplete schedule instead of treating an outage as zero games left", () => {
    const incomplete: SeasonSchedule = {
      seasonLabel: "2026-27",
      fetchedAt: 1,
      complete: false,
      teamsReporting: 12,
      games: [],
    };
    expect(remainingGamesForRace(null)).toBeNull();
    expect(remainingGamesForRace(incomplete)).toBeNull();
    const race = computeStandingsRace(board(), remainingGamesForRace(incomplete));
    expect(race.scheduleReady).toBe(false);
    expect(raceForTeam(race, "BOS")?.remaining).toBeNull();
    expect(raceForTeam(race, "BOS")?.elimPlayoff).toBeNull();
    expect(raceForTeam(race, "ORL")?.gb6).toBe(1);
  });
});

describe("computeStandingsRace remaining games and SOS", () => {
  it("counts remaining games and averages current opponent win percentage", () => {
    const games = [
      game("BOS", "MIL"),
      game("SAS", "BOS"),
      game("PHI", "NYK"),
    ];
    const standings = board();
    const race = computeStandingsRace(standings, games);
    const bos = raceForTeam(race, "BOS")!;
    const milPct = standings.east.find((row) => row.team === "MIL")!.pctValue;
    const sasPct = standings.west.find((row) => row.team === "SAS")!.pctValue;

    expect(bos.remaining).toBe(2);
    expect(bos.sos).toBeCloseTo((milPct + sasPct) / 2, 10);
    expect(formatSos(bos.sos)).toMatch(/^\.\d{3}$/);
    expect(race.remainingGames).toBe(3);
    expect(raceForTeam(race, "PHI")?.remaining).toBe(1);
    expect(raceForTeam(race, "LAL")?.remaining).toBe(0);
    expect(raceForTeam(race, "LAL")?.sos).toBeNull();
  });

  it("marks the hardest and easiest remaining schedules", () => {
    const games = [
      game("MIL", "BOS"),
      game("SAS", "PHI"),
      game("BOS", "MIL"),
    ];
    const race = computeStandingsRace(board(), games);
    const hardest = race.east.teams.concat(race.west.teams).filter((row) => row.sosCue === "hardest");
    const easiest = race.east.teams.concat(race.west.teams).filter((row) => row.sosCue === "easiest");
    expect(hardest.length).toBeGreaterThan(0);
    expect(easiest.length).toBeGreaterThan(0);
    expect(hardest[0]!.sos!).toBeGreaterThan(easiest[0]!.sos!);
  });

  it("does not invent SOS when a club has no remaining games", () => {
    const race = computeStandingsRace(board(), [game("PHI", "NYK")]);
    expect(raceForTeam(race, "BOS")?.sos).toBeNull();
    expect(raceForTeam(race, "BOS")?.sosCue).toBeNull();
    expect(formatSos(null)).toBe("—");
  });
});

describe("standings race copy helpers", () => {
  it("summarizes the relevant cutline for each seed band", () => {
    const race = computeStandingsRace(board(), []);
    expect(cutlineSummary(raceForTeam(race, "BOS")!)).toBe("+7 6 · +11 10");
    expect(cutlineSummary(raceForTeam(race, "ORL")!)).toBe("GB6 1 · +11 4");
    expect(cutlineSummary(raceForTeam(race, "CLE")!)).toBe("GB6 5 · GB10 1");
  });

  it("writes plain-English cutlines, grouped desktop cells, and a compact race summary", () => {
    const games = [
      game("ORL", "BOS"),
      game("NYK", "CLE"),
      game("IND", "MIL"),
      game("TOR", "CHI"),
    ];
    const race = computeStandingsRace(board(), games);
    const bos = raceForTeam(race, "BOS")!;
    const nyk = raceForTeam(race, "NYK")!;
    const orl = raceForTeam(race, "ORL")!;
    const ind = raceForTeam(race, "IND")!;
    const cle = raceForTeam(race, "CLE")!;

    expect(formatWinLoss(20, 8)).toBe("20-8");
    expect(formatUpOnSeed(6.5, 7)).toBe("+6.5 up on 7th");
    expect(formatGbOfSeed(1.5, 6)).toBe("1.5 GB of 6th");
    expect(formatGbOfSeed(2, 10)).toBe("2 GB of 10th");
    expect(formatUpOnSeed(0, 7)).toBe("Level with 7th");

    expect(raceCutlineLines(bos)).toEqual(["+6 up on 7th", "+10 up on 11th"]);
    expect(raceCutlineLines(orl)).toEqual(["1 GB of 6th", "+4 up on 11th"]);
    expect(raceCutlineLines(cle)).toEqual(["5 GB of 6th", "1 GB of 10th"]);

    expect(topSixRaceCell(bos)).toEqual({ primary: "++6 cushion", secondary: "elimination 7" });
    expect(topSixRaceCell(nyk)).toEqual({ primary: "++1 cushion", secondary: "holds 6th" });
    expect(topSixRaceCell(orl)).toEqual({ primary: "1 GB", secondary: "elimination 1" });
    expect(topTenRaceCell(ind)).toEqual({ primary: "++1 cushion", secondary: "holds 10th" });
    expect(topTenRaceCell(cle)).toEqual({ primary: "1 GB", secondary: "elimination 1" });
    expect(magicRaceCell(bos).secondary).toBe("top 6 · top 10");
    expect(magicRaceCell(orl).primary.startsWith("—")).toBe(true);

    expect(raceSummaryLine(bos)).toMatch(/^Magic .+ · Elim .+ · \d+ left · .+ SOS/);
    expect(formatSosCell({ ...bos, sos: 0.526, sosCue: null })).toBe(".526");
    expect(formatSosCell({ ...bos, sos: 0.534, sosCue: "hardest" })).toBe(".534 · Hardest");
  });

  it("rejects a conference that is missing a cutline seed", () => {
    const broken = board();
    broken.east = broken.east.filter((row) => row.seed !== 6);
    expect(() => computeStandingsRace(broken, [])).toThrow(/seeds 1 through 15/);
  });
});
