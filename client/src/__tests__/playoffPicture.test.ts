import { describe, expect, it } from "vitest";
import { TEAM_NAMES } from "../lib/identity";
import {
  PLAYOFF_PICTURE_METHOD,
  decodePins,
  encodePins,
  encodePictureSearch,
  homeWinProbability,
  log5,
  pictureSeed,
  rankConference,
  readPictureTeam,
  simulatePlayoffPicture,
  winPct,
  type PictureTeam,
  type RemainingGame,
} from "../lib/playoffPicture";
import {
  dedupeRemainingGames,
  easternTipDate,
  espnScheduleTargets,
  isNbaCupChampionship,
  remainingGamesFromTeamSchedule,
} from "../lib/seasonSchedule";

const CODES = Object.keys(TEAM_NAMES);

function club(team: string, conf: "east" | "west", wins: number, losses: number, home = "10-5", away = "8-7"): PictureTeam {
  return {
    team,
    name: TEAM_NAMES[team] ?? team,
    conf,
    wins,
    losses,
    homeWins: Number(home.split("-")[0]),
    homeLosses: Number(home.split("-")[1]),
    awayWins: Number(away.split("-")[0]),
    awayLosses: Number(away.split("-")[1]),
  };
}

function board(): PictureTeam[] {
  return [
    ...CODES.slice(0, 15).map((team, index) => club(team, "east", 40 - index, 10 + index)),
    ...CODES.slice(15).map((team, index) => club(team, "west", 42 - index, 12 + index)),
  ];
}

describe("playoff picture", () => {
  it("explains the seeding picture without turning it into a betting line", () => {
    const text = PLAYOFF_PICTURE_METHOD.join(" ");
    expect(text).toMatch(/log5/i);
    expect(text).toMatch(/not a betting line/i);
    expect(text).toMatch(/head-to-head/i);
    expect(text).not.toMatch(/moneyline|point spread|wager/i);
  });

  it("uses log5, and home/road splits only when both clubs have them", () => {
    expect(log5(0.6, 0.4)).toBeCloseTo(0.36 / 0.52, 6);
    expect(log5(0, 0)).toBe(0.5);
    expect(winPct(0, 0)).toBe(0.5);
    const home = club("BOS", "east", 10, 10, "8-2", "2-8");
    const away = club("NYK", "east", 10, 10, "8-2", "2-8");
    expect(homeWinProbability(home, away)).toBeCloseTo(log5(8 / 10, 2 / 10), 6);
    const noSplit = { ...home, homeWins: null, homeLosses: null };
    expect(homeWinProbability(noSplit, away)).toBeCloseTo(0.5, 6);
  });

  it("breaks percentage ties by wins, then abbreviation", () => {
    const ranked = rankConference([
      { team: "MIL", wins: 30, losses: 20 },
      { team: "BOS", wins: 41, losses: 10 },
      { team: "DET", wins: 20, losses: 30 },
      { team: "ATL", wins: 30, losses: 20 },
    ]);
    expect(ranked.map((row) => row.team)).toEqual(["BOS", "ATL", "MIL", "DET"]);
    expect(ranked[0]?.zone).toBe("playoff");
    expect(ranked[3]?.zone).toBe("playoff");
  });

  it("is deterministic and moves mean wins when a game is pinned", () => {
    const teams = board();
    const games: RemainingGame[] = [
      { id: "BOS-ATL-20261220", date: "2026-12-20", away: "BOS", home: "ATL" },
      { id: "SAS-TOR-20261221", date: "2026-12-21", away: "SAS", home: "TOR" },
    ];
    const open = simulatePlayoffPicture({ teams, games, pins: {}, iterations: 400, seed: 7 });
    const again = simulatePlayoffPicture({ teams, games, pins: {}, iterations: 400, seed: 7 });
    expect(again).toEqual(open);
    expect(open?.gamesUsed).toBe(2);
    expect(open?.pinsApplied).toBe(0);

    const pinned = simulatePlayoffPicture({
      teams,
      games,
      pins: { "BOS-ATL-20261220": "ATL" },
      iterations: 200,
      seed: 7,
    });
    const atl = teams.find((team) => team.team === "ATL")!;
    const openAtl = open?.east.find((row) => row.team === "ATL");
    const pinnedAtl = pinned?.east.find((row) => row.team === "ATL");
    expect(pinned?.pinsApplied).toBe(1);
    expect(pinnedAtl?.meanWins).toBeCloseTo(atl.wins + 1, 5);
    expect(pinnedAtl && openAtl ? pinnedAtl.meanWins : 0).toBeGreaterThan(openAtl?.meanWins ?? 0);
    expect(pictureSeed(teams, games, {})).toBe(pictureSeed(teams, games, {}));
    expect(pictureSeed(teams, games, { "BOS-ATL-20261220": "ATL" })).not.toBe(pictureSeed(teams, games, {}));
  });

  it("encodes only real winners from the remaining slate", () => {
    const games: RemainingGame[] = [{ id: "BOS-NYK-20261220", date: "2026-12-20", away: "BOS", home: "NYK" }];
    expect(encodePins({ "BOS-NYK-20261220": "NYK", "NOPE-SAS-20260101": "SAS" })).toBe(
      "BOS-NYK-20261220:NYK,NOPE-SAS-20260101:SAS",
    );
    expect(decodePins("BOS-NYK-20261220:NYK,BOS-NYK-20261220:LAL,MISSING:BOS", games)).toEqual({
      "BOS-NYK-20261220": "NYK",
    });
    expect(encodePictureSearch("bos", { "BOS-NYK-20261220": "BOS" })).toBe("?team=BOS&pin=BOS-NYK-20261220%3ABOS");
    expect(readPictureTeam("?team=nyk")).toBe("NYK");
    expect(readPictureTeam("?team=ZZZ")).toBe("");
  });

  it("keeps upcoming games and stamps them on the Eastern tip date", () => {
    expect(easternTipDate("2026-12-17T00:30:00Z")).toBe("2026-12-16");
    const games = remainingGamesFromTeamSchedule({
      status: "success",
      events: [
        {
          date: "2026-12-17T00:30:00Z",
          competitions: [
            {
              date: "2026-12-17T00:30:00Z",
              status: { type: { state: "pre", completed: false } },
              competitors: [
                { homeAway: "home", team: { abbreviation: "TOR" } },
                { homeAway: "away", team: { abbreviation: "SA" } },
              ],
            },
          ],
        },
        {
          date: "2026-12-15T00:00:00Z",
          competitions: [
            {
              date: "2026-12-15T00:00:00Z",
              status: { type: { state: "post", completed: true } },
              competitors: [
                { homeAway: "home", team: { abbreviation: "CLE" } },
                { homeAway: "away", team: { abbreviation: "SA" } },
              ],
            },
          ],
        },
      ],
    });
    expect(games).toEqual([{ id: "SAS-TOR-20261216", date: "2026-12-16", away: "SAS", home: "TOR" }]);
    expect(dedupeRemainingGames([...games, ...games])).toHaveLength(1);
    expect(espnScheduleTargets()).toHaveLength(30);
    const cupFinal = {
      date: "2026-12-17T02:00:00Z",
      competitions: [
        {
          date: "2026-12-17T02:00:00Z",
          type: { id: "39", abbreviation: "CC" },
          notes: [{ headline: "NBA Cup Championship" }],
          status: { type: { state: "pre", completed: false } },
          competitors: [
            { homeAway: "home", team: { abbreviation: "NY" } },
            { homeAway: "away", team: { abbreviation: "SA" } },
          ],
        },
      ],
    };
    expect(isNbaCupChampionship(cupFinal.competitions[0])).toBe(true);
    const withCup = remainingGamesFromTeamSchedule({
      status: "success",
      events: [
        {
          date: "2026-12-17T00:30:00Z",
          competitions: [
            {
              date: "2026-12-17T00:30:00Z",
              status: { type: { state: "pre", completed: false } },
              competitors: [
                { homeAway: "home", team: { abbreviation: "TOR" } },
                { homeAway: "away", team: { abbreviation: "SA" } },
              ],
            },
          ],
        },
        cupFinal,
      ],
    });
    expect(withCup.map((game) => game.id)).toEqual(["SAS-TOR-20261216"]);
    expect(remainingGamesFromTeamSchedule({ status: "error", events: [] })).toEqual([]);
  });
});
