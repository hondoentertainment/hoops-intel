// Momentum Engine — Real-time narrative momentum shifts
// Last updated: December 12, 2026
// Live at: https://hoopsintel.net/momentum

export interface MomentumSwing {
  gameId: string;
  teams: { home: string; away: string };
  finalScore: { home: number; away: number };
  swings: {
    quarter: string;
    timestamp: string;
    description: string;
    runScore: string;
    momentum: "home" | "away";
    keyPlayer: string;
    impact: "game-changing" | "significant" | "notable";
  }[];
  clutchPlays: {
    player: string;
    team: string;
    description: string;
    timeRemaining: string;
    winProbabilityShift: number;
  }[];
  narrative: string;
}

export interface MomentumData {
  generatedDate: string;
  date: string;
  games: MomentumSwing[];
  gameOfTheNight: string;
  topClutchPerformer: { player: string; team: string; clutchRating: number; description: string };
}

export const momentumData: MomentumData = {
  generatedDate: "2026-12-12",
  date: "December 12, 2026",
  gameOfTheNight: "SAS-BOS-20261211",
  topClutchPerformer: {
    player: "Paul George",
    team: "BOS",
    clutchRating: 84,
    description: "George's four three-pointers served as recurring momentum anchors throughout the night — each time San Antonio threatened to tighten the margin, George provided the decisive spacer that pushed Boston back to a comfortable cushion.",
  },
  games: [
    {
      gameId: "SAS-BOS-20261211",
      teams: { home: "BOS", away: "SAS" },
      finalScore: { home: 94, away: 84 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "3:42",
          description: "Victor Wembanyama ignited the Spurs early with a pair of pull-up mid-range jumpers and a thunderous put-back slam, forcing Boston's coaching staff into an immediate defensive adjustment and briefly seizing crowd attention even in a neutral-site setting.",
          runScore: "14-8 SAS",
          momentum: "away",
          keyPlayer: "Victor Wembanyama",
          impact: "significant",
        },
        {
          quarter: "Q2",
          timestamp: "6:15",
          description: "Paul George responded with back-to-back triples on consecutive Boston possessions, triggering a 12-3 Celtics run that erased the early deficit and established the tone Boston would carry for the rest of the half. Derrick White's pull-up jumper capped the burst and flipped the scoreboard decisively.",
          runScore: "38-29 BOS",
          momentum: "home",
          keyPlayer: "Paul George",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "4:50",
          description: "Wembanyama re-asserted himself with a dazzling stretch of seven straight Spurs points — including a step-back three over Jayson Tatum — cutting the Boston lead to four and briefly making Hinkle Fieldhouse feel like a genuine championship fight rather than a coronation.",
          runScore: "62-58 BOS",
          momentum: "away",
          keyPlayer: "Victor Wembanyama",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "7:30",
          description: "Baylor Scheierman delivered the dagger — back-to-back hustle sequences, including an offensive rebound and putback followed by a corner three — as part of a 10-2 Boston run that pushed the lead to double digits and effectively ended any Spurs hope of a comeback. The bench burst was the final, fatal blow.",
          runScore: "84-68 BOS",
          momentum: "home",
          keyPlayer: "Baylor Scheierman",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "The NBA Cup championship at Hinkle Fieldhouse was Victor Wembanyama's showcase and Boston's statement. Wembanyama was genuinely unguardable in stretches — his 30-point, 14-rebound masterpiece should have been enough to win most games — but the Spurs' supporting cast crumbled under Boston's relentless defensive pressure. Paul George and Derrick White provided the perimeter execution, Jayson Tatum controlled the structural rhythm with 18 rebounds and 7 assists, and Scheierman's fourth-quarter bench eruption buried the final nail, leaving San Antonio's minus-heavy lineup differentials as the blunt statistical verdict on a game that was closer in feel than the final scoreline suggests.",
    },
  ],
};