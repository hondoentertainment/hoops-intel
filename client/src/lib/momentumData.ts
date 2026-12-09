// Momentum Engine — Real-time narrative momentum shifts
// Last updated: December 9, 2026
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
  generatedDate: "2026-12-09",
  date: "December 9, 2026",
  gameOfTheNight: "BOS-ATL-20261208",
  topClutchPerformer: {
    player: "Jayson Tatum",
    team: "BOS",
    clutchRating: 81,
    description: "Tatum wasn't tested in a true wire-to-wire thriller, but his 7-of-11 shooting from three kept every Atlanta rally from gaining traction — whenever the Hawks trimmed the deficit, Tatum had an answer from distance, functionally ending the game as a contest before it ever felt like one.",
  },
  games: [
    {
      gameId: "SAS-MEM-20261208",
      teams: { home: "MEM", away: "SAS" },
      finalScore: { home: 91, away: 109 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "3:41",
          description: "Wembanyama opened the game with a mid-range jumper, two paint finishes, and a punishing block on a Coward drive — San Antonio jumped out 18-9 and never looked back. The sequence set the physical and psychological tone for the entire night.",
          runScore: "14-2 SAS run",
          momentum: "away",
          keyPlayer: "Victor Wembanyama",
          impact: "game-changing",
        },
        {
          quarter: "Q2",
          timestamp: "7:15",
          description: "Memphis strung together a 9-2 answer to open the second, with Coward hitting back-to-back mid-range jumpers and forcing a Wembanyama turnover. The Grizzlies cut it to single digits and the crowd awoke, but the run stalled the moment Wembanyama swatted a layup attempt and pushed in transition for a dunk at the other end.",
          runScore: "9-2 MEM run",
          momentum: "home",
          keyPlayer: "Cedric Coward",
          impact: "notable",
        },
        {
          quarter: "Q3",
          timestamp: "5:02",
          description: "Stephon Castle caught fire in the third — back-to-back pull-up threes and a steal-and-finish pushed the Spurs lead to 22 and officially broke Memphis's spirit. De'Aaron Fox fed the break relentlessly, finishing the quarter with a plus-27 that told the whole story.",
          runScore: "17-4 SAS run",
          momentum: "away",
          keyPlayer: "Stephon Castle",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "This was a coronation more than a contest. Victor Wembanyama imposed his will from the opening tip — blocking, scoring, and altering Memphis's offensive DNA in ways that made 91 points feel generous for the Grizzlies. San Antonio's 20-5 record now carries genuine weight; this is a team that knows exactly what it is, and what it is right now is the most suffocating defensive unit in the Western Conference.",
    },
    {
      gameId: "BOS-ATL-20261208",
      teams: { home: "ATL", away: "BOS" },
      finalScore: { home: 97, away: 111 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "2:18",
          description: "Tatum drilled three consecutive corner threes in a two-minute stretch to close the first quarter, erasing an early Atlanta lead and swinging the margin from minus-5 to plus-9 Boston. The Hawks had no answer for his shot-making off movement and the building went quiet.",
          runScore: "16-3 BOS run",
          momentum: "away",
          keyPlayer: "Jayson Tatum",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "6:44",
          description: "Onyeka Okongwu orchestrated a genuine Atlanta charge — 8 points and 5 assists in a six-minute stretch pulled the Hawks within 7 and drew real energy from the State Farm Arena crowd. His passing out of the high post was surgical, forcing Boston into scramble rotations.",
          runScore: "13-4 ATL run",
          momentum: "home",
          keyPlayer: "Onyeka Okongwu",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "9:03",
          description: "Payton Pritchard and Derrick White combined for 11 consecutive Boston points to open the fourth, burying Atlanta's momentum before it could carry into the final frame. Mitchell Robinson's offensive rebound and put-back punctuated the run and pushed the lead back to 18.",
          runScore: "11-2 BOS run",
          momentum: "away",
          keyPlayer: "Payton Pritchard",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "Boston never needed a hero moment because Jayson Tatum made heroics feel routine — seven threes before halftime turned a competitive game into a clinic. Atlanta's Okongwu was the most fascinating counter-narrative, a one-man proof-of-concept for what the Hawks could be with better spacing around him, but his 19-14-8 line in a loss captures everything about where this Atlanta team stands right now. The Celtics are deeper than anyone and more dangerous than their 16-8 record suggests.",
    },
  ],
};