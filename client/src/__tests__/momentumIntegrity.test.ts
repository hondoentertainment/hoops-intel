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
