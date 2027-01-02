import { describe, expect, it } from "vitest";
import { verifiedMomentumView } from "../lib/momentumIntegrity";
import type { MomentumData, MomentumSwing } from "../lib/momentumData";
import { gameResults } from "../lib/pulseData";
import { momentumData } from "../lib/momentumData";

const deskFinals = [
  {
    awayTeam: "MIN",
    homeTeam: "DEN",
    awayScore: 113,
    homeScore: 101,
    status: "final",
    gameId: "MIN-DEN-20261228",
  },
];

function game(overrides: Partial<MomentumSwing> = {}): MomentumSwing {
  return {
    gameId: "MIN-DEN-20261228",
    teams: { home: "DEN", away: "MIN" },
    finalScore: { home: 101, away: 113 },
    swings: [],
    clutchPlays: [
      {
        player: "Rudy Gobert",
        team: "MIN",
        description: "Gobert finished the possession.",
        timeRemaining: "0:40",
        winProbabilityShift: 12,
      },
    ],
    narrative: "Minnesota closed the road win.",
    ...overrides,
  };
}

function payload(games: MomentumSwing[], extra: Partial<MomentumData> = {}): MomentumData {
  return {
    generatedDate: "2026-12-29",
    date: "December 28, 2026",
    games,
    gameOfTheNight: games[0]?.gameId ?? "",
    topClutchPerformer: {
      player: "Rudy Gobert",
      team: "MIN",
      clutchRating: 91,
      description: "Gobert finished the possession.",
    },
    ...extra,
  };
}

describe("verifiedMomentumView", () => {
  it("keeps a valid game that matches the desk final", () => {
    const view = verifiedMomentumView(payload([game()]), deskFinals);
    expect(view.unavailable).toBe(false);
    expect(view.games).toHaveLength(1);
    expect(view.games[0]?.gameId).toBe("MIN-DEN-20261228");
    expect(view.date).toBe("December 28, 2026");
  });

  it("drops a mismatched matchup and recomputes the featured game", () => {
    const invented = game({
      gameId: "MIN-GSW-20261227",
      teams: { home: "GSW", away: "MIN" },
      finalScore: { home: 105, away: 104 },
    });
    const view = verifiedMomentumView(
      payload([invented, game()], { gameOfTheNight: invented.gameId }),
      deskFinals,
    );
    expect(view.games.map((row) => row.gameId)).toEqual(["MIN-DEN-20261228"]);
    expect(view.gameOfTheNight).toBe("MIN-DEN-20261228");
    expect(view.topClutchPerformer?.player).toBe("Rudy Gobert");
    expect(view.topClutchPerformer?.clutchRating).toBe(91);
  });

  it("drops a clutch performer from a removed game instead of inventing a rating", () => {
    const invented = game({
      gameId: "MIN-GSW-20261227",
      teams: { home: "GSW", away: "MIN" },
      finalScore: { home: 105, away: 104 },
      clutchPlays: [
        {
          player: "Stephen Curry",
          team: "GSW",
          description: "Curry closed a game that was not on this slate.",
          timeRemaining: "0:22",
          winProbabilityShift: 28,
        },
      ],
    });
    const view = verifiedMomentumView(
      payload([invented, game()], {
        gameOfTheNight: invented.gameId,
        topClutchPerformer: {
          player: "Stephen Curry",
          team: "GSW",
          clutchRating: 97,
          description: "Curry closed a game that was not on this slate.",
        },
      }),
      deskFinals,
    );
    expect(view.games).toHaveLength(1);
    expect(view.topClutchPerformer).toBeNull();
  });

  it("drops a mismatched score", () => {
    const view = verifiedMomentumView(
      payload([game({ finalScore: { home: 105, away: 104 } })]),
      deskFinals,
    );
    expect(view.unavailable).toBe(true);
    expect(view.games).toHaveLength(0);
  });

  it("drops a wrong date", () => {
    const view = verifiedMomentumView(payload([game({ gameId: "MIN-DEN-20261227" })]), deskFinals);
    expect(view.unavailable).toBe(true);
    expect(view.games).toHaveLength(0);
  });

  it("keeps every January 1 desk final that matches teams, score, winner, and slate date", () => {
    const jan1Desk = [
      { homeTeam: "WAS", homeScore: 101, awayTeam: "SAS", awayScore: 120, status: "final", gameId: "SAS-WAS-20270101" },
      { homeTeam: "TOR", homeScore: 130, awayTeam: "LAC", awayScore: 95, status: "final", gameId: "LAC-TOR-20270101" },
      { homeTeam: "UTA", homeScore: 107, awayTeam: "BOS", awayScore: 121, status: "final", gameId: "BOS-UTA-20270101" },
      { homeTeam: "HOU", homeScore: 104, awayTeam: "DAL", awayScore: 114, status: "final", gameId: "DAL-HOU-20270101" },
      { homeTeam: "DET", homeScore: 119, awayTeam: "ORL", awayScore: 104, status: "final", gameId: "ORL-DET-20270101" },
      { homeTeam: "MIL", homeScore: 101, awayTeam: "PHI", awayScore: 113, status: "final", gameId: "PHI-MIL-20270101" },
    ];
    const games = jan1Desk.map((row) =>
      game({
        gameId: row.gameId,
        teams: { home: row.homeTeam, away: row.awayTeam },
        finalScore: { home: row.homeScore, away: row.awayScore },
      }),
    );
    const view = verifiedMomentumView(
      payload(games, { generatedDate: "2027-01-02", date: "January 1, 2027", gameOfTheNight: "DAL-HOU-20270101" }),
      jan1Desk,
    );
    expect(view.unavailable).toBe(false);
    expect(view.games).toHaveLength(6);
    expect(view.date).toBe("January 1, 2027");
    expect(view.games.map((row) => row.gameId).sort()).toEqual(jan1Desk.map((row) => row.gameId).sort());
  });

  it("rejects a December 31 game against the January 1 desk slate and keeps last processed", () => {
    const stale = game({
      gameId: "MIA-OKC-20261231",
      teams: { home: "OKC", away: "MIA" },
      finalScore: { home: 114, away: 109 },
    });
    const view = verifiedMomentumView(
      payload([stale], { generatedDate: "2027-01-01", date: "December 31, 2026" }),
      [
        { homeTeam: "WAS", homeScore: 101, awayTeam: "SAS", awayScore: 120, status: "final", gameId: "SAS-WAS-20270101" },
      ],
    );
    expect(view.unavailable).toBe(true);
    expect(view.games).toHaveLength(0);
    expect(view.date).toBe("January 1, 2027");
    expect(view.lastProcessed).toBe("December 31, 2026");
  });

  it("does not publish the committed file's unverified games against the current desk slate", () => {
    const view = verifiedMomentumView(momentumData, gameResults);
    for (const row of view.games) {
      const final = gameResults.find((item) => item.gameId === row.gameId);
      expect(final).toBeTruthy();
      expect(row.teams.away).toBe(final?.awayTeam);
      expect(row.teams.home).toBe(final?.homeTeam);
      expect(row.finalScore.away).toBe(final?.awayScore);
      expect(row.finalScore.home).toBe(final?.homeScore);
    }
    expect(view.games.some((row) => row.gameId.startsWith("MIN-GSW-"))).toBe(false);
  });
});
