import { describe, expect, it } from "vitest";
import { zoneForSeed, type StandingRow } from "../lib/standings";
import { scheduleDifficulty } from "../lib/scheduleDifficulty";
import { arcMismatchSentence, buildTeamDeskModel, pictureSentence } from "../lib/teamDesk";
import { arcRecord, parseTeamSchedule, recordArc, type DecidedGame } from "../lib/teamResults";
import type { RemainingGame, SeedShare } from "../lib/playoffPicture";

function standing(partial: Partial<StandingRow> & Pick<StandingRow, "team" | "wins" | "losses" | "seed">): StandingRow {
  return {
    name: partial.team,
    shortName: partial.team,
    pct: ".500",
    pctValue: 0.5,
    gb: "—",
    gbValue: 0,
    streak: "W1",
    streakValue: 1,
    last10: "5-5",
    home: "3-2",
    away: "2-3",
    conf: "west",
    zone: zoneForSeed(partial.seed),
    ...partial,
  };
}

function decided(partial: Partial<DecidedGame> & Pick<DecidedGame, "date" | "win">): DecidedGame {
  return {
    opponent: "BOS",
    home: true,
    teamScore: partial.win ? 110 : 100,
    oppScore: partial.win ? 100 : 110,
    ...partial,
  };
}

describe("team schedule arc", () => {
  it("builds a running winning percentage and skips a result that disagrees with itself", () => {
    const parsed = parseTeamSchedule(
      {
        status: "success",
        season: { displayName: "2026-27" },
        events: [
          {
            competitions: [
              {
                date: "2026-10-22T02:00:00Z",
                status: { type: { state: "post", completed: true } },
                competitors: [
                  { homeAway: "home", winner: false, score: { value: 90 }, team: { abbreviation: "SAS" } },
                  { homeAway: "away", winner: true, score: { value: 99 }, team: { abbreviation: "DEN" } },
                ],
              },
            ],
          },
          {
            competitions: [
              {
                date: "2026-10-24T02:00:00Z",
                status: { type: { state: "post", completed: true } },
                competitors: [
                  { homeAway: "away", winner: false, score: { value: 120 }, team: { abbreviation: "SAS" } },
                  { homeAway: "home", winner: true, score: { value: 80 }, team: { abbreviation: "LAL" } },
                ],
              },
            ],
          },
        ],
      },
      "SAS",
    );
    expect(parsed?.games).toHaveLength(1);
    expect(parsed?.games[0]).toMatchObject({ opponent: "DEN", win: false });
    const games = [
      decided({ date: "2026-10-21", win: true, opponent: "DEN" }),
      decided({ date: "2026-10-23", win: false, opponent: "LAL" }),
    ];
    expect(arcRecord(games)).toEqual({ wins: 1, losses: 1 });
    const arc = recordArc(games);
    expect(arc.map((point) => point.value)).toEqual([1, 0.5]);
    expect(arcMismatchSentence({ wins: 10, losses: 2, rank: 1, conf: "west", streak: "W1", last10: "8-2" }, games)).toContain(
      "does not match today's edition table (10-2)",
    );
    expect(arcMismatchSentence({ wins: 1, losses: 1, rank: 1, conf: "west", streak: null, last10: null }, games)).toBeNull();
  });
});

describe("remaining schedule difficulty", () => {
  const board = [
    standing({ team: "SAS", wins: 22, losses: 5, seed: 1, conf: "west" }),
    standing({ team: "BOS", wins: 18, losses: 8, seed: 2, conf: "east" }),
    standing({ team: "DET", wins: 8, losses: 18, seed: 12, conf: "east" }),
  ];

  it("averages opponent winning percentage from the standings and leaves out unknown clubs", () => {
    const games: RemainingGame[] = [
      { id: "SAS-BOS-20261220", date: "2026-12-20", away: "SAS", home: "BOS" },
      { id: "DET-SAS-20261222", date: "2026-12-22", away: "DET", home: "SAS" },
      { id: "SAS-BOS-20261228", date: "2026-12-28", away: "SAS", home: "BOS" },
      { id: "XXX-SAS-20261230", date: "2026-12-30", away: "XXX", home: "SAS" },
    ];
    const result = scheduleDifficulty({ team: "SAS", name: "San Antonio Spurs", games, board });
    expect(result?.matched).toBe(3);
    expect(result?.unmatched).toBe(1);
    expect(result?.topSeeds).toBe(2);
    expect(result?.sentence).toContain("easier than");
    expect(result?.sentence).toContain("left out of that average");
    expect(result?.next[0]).toMatchObject({ where: "at BOS", record: "18-8" });
    expect(result?.sentence).not.toMatch(/odds|spread|moneyline|wager/i);
  });

  it("says when the slate has no games left", () => {
    const result = scheduleDifficulty({ team: "SAS", name: "San Antonio Spurs", games: [], board });
    expect(result?.sentence).toContain("no remaining regular-season games");
    expect(result?.avgOppPct).toBeNull();
  });
});

describe("team desk take", () => {
  const picture: SeedShare = {
    team: "SAS",
    name: "San Antonio Spurs",
    conf: "west",
    wins: 22,
    losses: 5,
    meanWins: 58.4,
    modalSeed: 1,
    zone: "playoff",
    playoff: 0.92,
    playIn: 0.06,
    out: 0.02,
  };

  it("keeps the picture as a seeding share and shows an empty injury wire", () => {
    const model = buildTeamDeskModel({
      name: "San Antonio Spurs",
      abbr: "SAS",
      edition: { wins: 22, losses: 5, rank: 1, conf: "west", streak: "W5", last10: "9-1" },
      arcStatus: "ready",
      arcGames: [decided({ date: "2026-10-21", win: true }), decided({ date: "2026-10-23", win: true })],
      arcSeasonLabel: "2026-27",
      slateStatus: "ready",
      boardStatus: "ready",
      difficulty: null,
      picture,
      injuries: [],
    });
    const text = model.paragraphs.join(" ");
    expect(text).toContain("22-5 on today's edition, 1st in the West");
    expect(text).toContain("The standings streak is W5");
    expect(text).toContain("2 decided regular-season games: 2-0");
    expect(text).toContain("not on the standings table");
    expect(model.picture?.sentence).toContain("not a betting line");
    expect(model.picture?.sentence).toContain("92%");
    expect(model.picture?.href).toBe("/tools/playoff-picture?team=SAS");
    expect(model.injuries.sentence).toContain("does not list anyone");
    expect(model.arc).toHaveLength(2);
    expect(pictureSentence("San Antonio Spurs", picture)).not.toMatch(/odds|moneyline|wager/i);
  });

  it("uses the live ESPN table when that is the record source", () => {
    const model = buildTeamDeskModel({
      name: "Oklahoma City Thunder",
      abbr: "OKC",
      edition: { wins: 15, losses: 13, rank: 9, conf: "west", streak: "W1", last10: "5-5", source: "live" },
      arcStatus: "ready",
      arcGames: [decided({ date: "2026-12-20", win: true })],
      arcSeasonLabel: "2026-27",
      slateStatus: "ready",
      boardStatus: "ready",
      difficulty: null,
      picture: null,
      injuries: [],
    });
    const text = model.paragraphs.join(" ");
    expect(text).toContain("15-13 on live ESPN standings, 9th in the West");
    expect(text).toContain("does not match live ESPN standings (15-13)");
    expect(model.source).toContain("live ESPN standings table");
    expect(text).not.toContain("today's edition");
  });

  it("waits to call the board incomplete while the seeding run is still going", () => {
    const model = buildTeamDeskModel({
      name: "San Antonio Spurs",
      abbr: "SAS",
      edition: { wins: 22, losses: 5, rank: 1, conf: "west", streak: "W5", last10: "9-1" },
      arcStatus: "ready",
      arcGames: [],
      arcSeasonLabel: "2026-27",
      slateStatus: "ready",
      boardStatus: "ready",
      difficulty: null,
      picture: null,
      picturePending: true,
      injuries: [],
    });
    expect(model.paragraphs.join(" ")).toContain("Running the seeding picture");
    expect(model.paragraphs.join(" ")).not.toContain("not a full 30-team board");
    expect(model.picture).toBeNull();
  });

  it("does not draw an arc or a picture when the feeds are down", () => {
    const model = buildTeamDeskModel({
      name: "Boston Celtics",
      abbr: "BOS",
      edition: null,
      arcStatus: "error",
      arcGames: [],
      arcSeasonLabel: null,
      slateStatus: "error",
      boardStatus: "error",
      difficulty: null,
      picture: null,
      injuries: [{ player: "Jayson Tatum", status: "Out", injury: "Ankle" }],
    });
    const text = model.paragraphs.join(" ");
    expect(text).toContain("does not list a standings row");
    expect(text).toContain("season arc is not shown");
    expect(text).toContain("not averaging opponents");
    expect(text).toContain("not estimating a seed");
    expect(model.arc).toBeNull();
    expect(model.picture).toBeNull();
    expect(model.difficulty).toBeNull();
    expect(model.injuries.rows[0]?.href).toBe("/player/jayson-tatum");
    expect(text).not.toMatch(/\b0-0\b/);
  });
});
