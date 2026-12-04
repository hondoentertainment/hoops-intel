// Momentum Engine — Real-time narrative momentum shifts
// Last updated: December 4, 2026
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
  generatedDate: "2026-12-04",
  date: "December 4, 2026",
  gameOfTheNight: "WAS-MIA-20261203",
  topClutchPerformer: {
    player: "Bam Adebayo",
    team: "MIA",
    clutchRating: 91,
    description: "Adebayo was the architect of Miami's fourth-quarter closing sequence, orchestrating the offense through the paint and converting two critical mid-range jumpers in the final three minutes to keep Washington at arm's length. His 9 assists were a reflection of his poise when the Wizards pressed hardest.",
  },
  games: [
    {
      gameId: "WAS-MIA-20261203",
      teams: { home: "MIA", away: "WAS" },
      finalScore: { home: 125, away: 121 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "5:14",
          description: "Kyshawn George ignited a 10-2 Washington run with back-to-back threes, erasing a Miami lead and flipping the advantage to the Wizards heading into the half.",
          runScore: "10-2",
          momentum: "away",
          keyPlayer: "Kyshawn George",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "3:28",
          description: "Davion Mitchell answered Washington's halftime energy with a personal 7-0 burst — two pull-up jumpers and a floater — pushing Miami back in front by eight and quieting the Wizards' bench.",
          runScore: "7-0",
          momentum: "home",
          keyPlayer: "Davion Mitchell",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "2:51",
          description: "AJ Dybantsa crashed the offensive glass on consecutive possessions and scored to cut Miami's lead to two, sending Kaseya Center into an uneasy hush with under three minutes to play.",
          runScore: "4-0",
          momentum: "away",
          keyPlayer: "AJ Dybantsa",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Bam Adebayo",
          team: "MIA",
          description: "Adebayo converted a turnaround mid-range jumper over Dybantsa with 2:14 remaining to push the lead back to four, then immediately forced a Wizards turnover on the ensuing possession.",
          timeRemaining: "2:14",
          winProbabilityShift: 18,
        },
        {
          player: "Kyshawn George",
          team: "WAS",
          description: "George drilled a contested corner three to cut the deficit to three with 58 seconds left, forcing a Miami timeout and briefly threatening a stunning road comeback.",
          timeRemaining: "0:58",
          winProbabilityShift: -14,
        },
        {
          player: "Davion Mitchell",
          team: "MIA",
          description: "Mitchell split the pick-and-roll, absorbed contact at the rim, and converted both free throws to effectively ice the game at 123-118 with 31 seconds on the clock.",
          timeRemaining: "0:31",
          winProbabilityShift: 22,
        },
      ],
      narrative: "This was a game that refused to settle. Washington's young core — led by a fearless Kyshawn George and the physically imposing AJ Dybantsa — made Miami earn every possession down the stretch, turning what looked like a comfortable Heat victory into a genuine wire-to-wire fight. Miami's championship-caliber closing execution ultimately proved the difference, with Bam Adebayo and Davion Mitchell combining for the game's most composed clutch sequence when the Wizards had all the momentum.",
    },
    {
      gameId: "UTA-POR-20261203",
      teams: { home: "POR", away: "UTA" },
      finalScore: { home: 118, away: 109 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "4:02",
          description: "Darryn Peterson exploded out of the gate with six consecutive Utah points and a remarkable block on Clingan, giving the Jazz an early 14-9 lead and signaling they had not come to Moda Center to concede.",
          runScore: "8-2",
          momentum: "away",
          keyPlayer: "Darryn Peterson",
          impact: "notable",
        },
        {
          quarter: "Q2",
          timestamp: "7:33",
          description: "Portland's depth wave hit the floor and immediately generated a 15-4 run — Toumani Camara notched two steals and a three, Scoot Henderson threaded consecutive pull-up jumpers — turning a deficit into a commanding double-digit lead by halftime.",
          runScore: "15-4",
          momentum: "home",
          keyPlayer: "Toumani Camara",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "2:19",
          description: "Deni Avdija orchestrated a clinic in the third quarter, distributing out of the mid-post and punctuating a 9-2 Portland run with a step-back three that effectively salted the game away.",
          runScore: "9-2",
          momentum: "home",
          keyPlayer: "Deni Avdija",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Portland was simply too deep and too dialed in for a Jazz roster stretched to its limits. Deni Avdija's triple-double was the headliner, but it was the collective Blazer assault — four players in double figures, Toumani Camara's four-steal defensive performance, and Clingan's iron grip on the paint — that made this feel less like a basketball game and more like a stress test Utah was never equipped to pass. Darryn Peterson's 22-point, 6-block night is a genuine bright spot for the Jazz rebuild, but wins remain a distant destination.",
    },
    {
      gameId: "CLE-CHI-20261203",
      teams: { home: "CHI", away: "CLE" },
      finalScore: { home: 104, away: 116 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "6:45",
          description: "James Harden dialed up four consecutive assists in a dazzling two-minute stretch, generating a 12-3 Cleveland run that exposed Chicago's inability to stay in front of the Cavaliers' ball movement.",
          runScore: "12-3",
          momentum: "away",
          keyPlayer: "James Harden",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "4:11",
          description: "Buddy Hield hit three consecutive threes to ignite a 9-0 Chicago run, briefly trimming the deficit to six and injecting life into a United Center crowd that had grown quiet.",
          runScore: "9-0",
          momentum: "home",
          keyPlayer: "Buddy Hield",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "8:02",
          description: "Jarrett Allen and Donovan Mitchell combined for eight straight Cleveland points to open the fourth quarter, extending the lead back to 14 and effectively ending Chicago's comeback hopes before they could fully form.",
          runScore: "8-0",
          momentum: "away",
          keyPlayer: "Jarrett Allen",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "Cleveland came to Chicago with a three-headed efficiency monster and left without breaking a sweat in the fourth quarter. Jarrett Allen's plus-32 in a twelve-point win tells you everything about how thoroughly the Cavaliers controlled the game's physical margin — his presence neutralized Chicago's interior, opened the perimeter for Harden's orchestration, and gave Mitchell the driving lanes he needed. Buddy Hield's moment of three-point brilliance was real but fleeting; Cleveland simply had too many answers and too much depth for a Bulls team still searching for consistent offensive identity.",
    },
  ],
};