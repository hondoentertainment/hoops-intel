// Momentum Engine — Real-time narrative momentum shifts
// Last updated: January 1, 2027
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
  topClutchPerformer: { player: string; team: string; clutchRating: number; description: string } | null;
  unavailable?: boolean;
  unavailableReason?: string;
}

export const momentumData: MomentumData = {
  generatedDate: "2027-01-02",
  date: "January 1, 2027",
  gameOfTheNight: "DAL-HOU-20270101",
  topClutchPerformer: null,
  games: [
    {
      gameId: "SAS-WAS-20270101",
      teams: {
        home: "WAS",
        away: "SAS",
      },
      finalScore: {
        home: 101,
        away: 120,
      },
      swings: [
        {
          quarter: "Q1",
          timestamp: "3:18",
          description: "SAS scored a 14-5 run. Devin Vassell makes 17-foot pullup jump shot (Jordan McLaughlin assists)",
          runScore: "14-5",
          momentum: "away",
          keyPlayer: "Ja'Kobi Gillespie",
          impact: "game-changing",
        },
        {
          quarter: "Q2",
          timestamp: "11:22",
          description: "SAS scored a 12-3 run. Victor Wembanyama makes 25-foot three point jumper (Harrison Barnes assists)",
          runScore: "12-3",
          momentum: "away",
          keyPlayer: "Victor Wembanyama",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "8:08",
          description: "SAS scored a 16-0 run. Victor Wembanyama makes free throw 2 of 2",
          runScore: "16-0",
          momentum: "away",
          keyPlayer: "Devin Vassell",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "2:17",
          description: "SAS scored a 16-2 run. Tobias Harris makes 22-foot three point jumper (Jordan McLaughlin assists)",
          runScore: "16-2",
          momentum: "away",
          keyPlayer: "Dylan Harper",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "2:57",
          description: "WAS scored a 12-2 run. Tre Johnson makes 27-foot running pullup jump shot (Bilal Coulibaly assists)",
          runScore: "12-2",
          momentum: "home",
          keyPlayer: "Tre Johnson",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "SAS beat WAS 120-101. The largest swing was a 16-0 SAS run in Q3. Victor Wembanyama led all scorers with 24 points.",
    },
    {
      gameId: "LAC-TOR-20270101",
      teams: {
        home: "TOR",
        away: "LAC",
      },
      finalScore: {
        home: 130,
        away: 95,
      },
      swings: [
        {
          quarter: "Q1",
          timestamp: "2:16",
          description: "TOR scored a 16-2 run. RJ Barrett makes running layup",
          runScore: "16-2",
          momentum: "home",
          keyPlayer: "Jamison Battle",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "9:05",
          description: "TOR scored a 17-4 run. Immanuel Quickley makes 23-foot three point jumper (RJ Barrett assists)",
          runScore: "17-4",
          momentum: "home",
          keyPlayer: "Collin Murray-Boyles",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "2:27",
          description: "LAC scored a 13-2 run. Max Strus makes two point shot",
          runScore: "13-2",
          momentum: "away",
          keyPlayer: "Keaton Wagler",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "7:26",
          description: "TOR scored a 13-2 run. Alijah Martin makes 23-foot three point jumper (RJ Barrett assists)",
          runScore: "13-2",
          momentum: "home",
          keyPlayer: "Immanuel Quickley",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "3:39",
          description: "TOR scored a 17-0 run. Malachi Smith makes 18-foot pullup jump shot (Alijah Martin assists)",
          runScore: "17-0",
          momentum: "home",
          keyPlayer: "RJ Barrett",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "TOR beat LAC 130-95. The largest swing was a 17-0 TOR run in Q4. Collin Murray-Boyles led all scorers with 28 points.",
    },
    {
      gameId: "BOS-UTA-20270101",
      teams: {
        home: "UTA",
        away: "BOS",
      },
      finalScore: {
        home: 107,
        away: 121,
      },
      swings: [
        {
          quarter: "Q1",
          timestamp: "6:37",
          description: "BOS scored a 14-3 run. Paul George makes 24-foot three point jumper (Baylor Scheierman assists)",
          runScore: "14-3",
          momentum: "away",
          keyPlayer: "Jordan Walsh",
          impact: "game-changing",
        },
        {
          quarter: "Q1",
          timestamp: "3:16",
          description: "UTA scored a 13-3 run. Mo Bamba makes 5-foot running dunk (Isaiah Collier assists)",
          runScore: "13-3",
          momentum: "home",
          keyPlayer: "Lauri Markkanen",
          impact: "game-changing",
        },
        {
          quarter: "Q2",
          timestamp: "8:33",
          description: "UTA scored a 14-4 run. Cam Thomas makes 23-foot pullup jump shot",
          runScore: "14-4",
          momentum: "home",
          keyPlayer: "Cam Thomas",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "9:14",
          description: "BOS scored a 17-2 run. Derrick White makes 26-foot three pointer",
          runScore: "17-2",
          momentum: "away",
          keyPlayer: "Chris Cenac Jr.",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "2:37",
          description: "UTA scored a 13-4 run. Cam Thomas makes driving layup (Mo Bamba assists)",
          runScore: "13-4",
          momentum: "home",
          keyPlayer: "Cam Thomas",
          impact: "significant",
        },
      ],
      clutchPlays: [
        {
          player: "Derrick White",
          team: "BOS",
          description: "Derrick White makes 26-foot three pointer",
          timeRemaining: "2:06",
          winProbabilityShift: 1,
        },
      ],
      narrative: "BOS beat UTA 121-107. The largest swing was a 17-2 BOS run in Q4. Paul George led all scorers with 33 points.",
    },
    {
      gameId: "DAL-HOU-20270101",
      teams: {
        home: "HOU",
        away: "DAL",
      },
      finalScore: {
        home: 104,
        away: 114,
      },
      swings: [
        {
          quarter: "Q1",
          timestamp: "6:10",
          description: "DAL scored a 13-2 run. Sergio de Larrea makes free throw 1 of 1",
          runScore: "13-2",
          momentum: "away",
          keyPlayer: "Zaccharie Risacher",
          impact: "game-changing",
        },
        {
          quarter: "Q2",
          timestamp: "6:43",
          description: "DAL scored a 14-6 run. Marcus Sasser makes driving layup (Morez Johnson Jr. assists)",
          runScore: "14-6",
          momentum: "away",
          keyPlayer: "Marcus Sasser",
          impact: "significant",
        },
        {
          quarter: "Q2",
          timestamp: "2:53",
          description: "DAL scored a 13-2 run. Santi Aldama makes layup (Morez Johnson Jr. assists)",
          runScore: "13-2",
          momentum: "away",
          keyPlayer: "Marcus Sasser",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "9:06",
          description: "DAL scored a 14-5 run. Santi Aldama makes driving layup (Sergio de Larrea assists)",
          runScore: "14-5",
          momentum: "away",
          keyPlayer: "Naji Marshall",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "1:58",
          description: "HOU scored a 15-7 run. Amen Thompson makes 7-foot turnaround jump shot",
          runScore: "15-7",
          momentum: "home",
          keyPlayer: "Jabari Smith Jr.",
          impact: "significant",
        },
      ],
      clutchPlays: [
        {
          player: "Santi Aldama",
          team: "DAL",
          description: "Santi Aldama makes 25-foot three point jumper (Morez Johnson Jr. assists)",
          timeRemaining: "4:16",
          winProbabilityShift: 1,
        },
        {
          player: "Kevin Durant",
          team: "HOU",
          description: "Kevin Durant makes 25-foot three point jumper (Amen Thompson assists)",
          timeRemaining: "3:15",
          winProbabilityShift: -1,
        },
        {
          player: "Amen Thompson",
          team: "HOU",
          description: "Amen Thompson makes 7-foot turnaround jump shot",
          timeRemaining: "1:58",
          winProbabilityShift: -2,
        },
        {
          player: "Naji Marshall",
          team: "DAL",
          description: "Naji Marshall makes two point shot",
          timeRemaining: "1:20",
          winProbabilityShift: 2,
        },
      ],
      narrative: "DAL beat HOU 114-104. The largest swing was a 13-2 DAL run in Q1. Santi Aldama led all scorers with 23 points.",
    },
    {
      gameId: "ORL-DET-20270101",
      teams: {
        home: "DET",
        away: "ORL",
      },
      finalScore: {
        home: 119,
        away: 104,
      },
      swings: [
        {
          quarter: "Q1",
          timestamp: "44.2",
          description: "DET scored a 18-2 run. Ebuka Okorie makes driving layup",
          runScore: "18-2",
          momentum: "home",
          keyPlayer: "Kevin Huerter",
          impact: "game-changing",
        },
        {
          quarter: "Q2",
          timestamp: "8:59",
          description: "DET scored a 15-5 run. Ronald Holland II makes 24-foot three point jumper (Kevin Huerter assists)",
          runScore: "15-5",
          momentum: "home",
          keyPlayer: "Ronald Holland II",
          impact: "game-changing",
        },
        {
          quarter: "Q2",
          timestamp: "4:45",
          description: "ORL scored a 14-4 run. Desmond Bane makes free throw 1 of 2",
          runScore: "14-4",
          momentum: "away",
          keyPlayer: "Kevin Porter Jr.",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "8:17",
          description: "DET scored a 13-5 run. Ausar Thompson makes tip in dunk",
          runScore: "13-5",
          momentum: "home",
          keyPlayer: "Isaiah Joe",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "6:21",
          description: "DET scored a 15-7 run. Ausar Thompson makes alley oop layup (Isaiah Joe assists)",
          runScore: "15-7",
          momentum: "home",
          keyPlayer: "Daniss Jenkins",
          impact: "significant",
        },
      ],
      clutchPlays: [
        {
          player: "Desmond Bane",
          team: "ORL",
          description: "Desmond Bane makes free throw 1 of 2",
          timeRemaining: "4:43",
          winProbabilityShift: -1,
        },
        {
          player: "Desmond Bane",
          team: "ORL",
          description: "Desmond Bane makes free throw 1 of 2",
          timeRemaining: "4:08",
          winProbabilityShift: -2,
        },
        {
          player: "Desmond Bane",
          team: "ORL",
          description: "Desmond Bane makes free throw 2 of 2",
          timeRemaining: "4:08",
          winProbabilityShift: 1,
        },
        {
          player: "Ausar Thompson",
          team: "DET",
          description: "Ausar Thompson makes 1-foot dunk (Kevin Huerter assists)",
          timeRemaining: "3:53",
          winProbabilityShift: 1,
        },
      ],
      narrative: "DET beat ORL 119-104. The largest swing was a 18-2 DET run in Q1. Daniss Jenkins led all scorers with 25 points.",
    },
    {
      gameId: "PHI-MIL-20270101",
      teams: {
        home: "MIL",
        away: "PHI",
      },
      finalScore: {
        home: 101,
        away: 113,
      },
      swings: [
        {
          quarter: "Q2",
          timestamp: "10:10",
          description: "PHI scored a 17-2 run. LeBron James makes 4-foot driving floating jump shot (Justin Edwards assists)",
          runScore: "17-2",
          momentum: "away",
          keyPlayer: "Tyrese Maxey",
          impact: "game-changing",
        },
        {
          quarter: "Q2",
          timestamp: "30.2",
          description: "MIL scored a 15-5 run. Tyler Herro makes 25-foot three point jumper (AJ Green assists)",
          runScore: "15-5",
          momentum: "home",
          keyPlayer: "Tyler Herro",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "3:53",
          description: "PHI scored a 15-7 run. Dominick Barlow makes 3-foot two point shot (LeBron James assists)",
          runScore: "15-7",
          momentum: "away",
          keyPlayer: "Joel Embiid",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "7:38",
          description: "PHI scored a 12-5 run. Jaylen Brown makes 25-foot three point step back jumpshot",
          runScore: "12-5",
          momentum: "away",
          keyPlayer: "Jaylen Brown",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "31.0",
          description: "PHI scored a 12-3 run. Dominick Barlow makes free throw 1 of 2",
          runScore: "12-3",
          momentum: "away",
          keyPlayer: "Tyrese Maxey",
          impact: "significant",
        },
      ],
      clutchPlays: [
        {
          player: "Tyrese Maxey",
          team: "PHI",
          description: "Tyrese Maxey makes free throw 1 of 2",
          timeRemaining: "3:31",
          winProbabilityShift: 10,
        },
        {
          player: "Jaylen Brown",
          team: "PHI",
          description: "Jaylen Brown makes 3-foot running dunk (LeBron James assists)",
          timeRemaining: "3:11",
          winProbabilityShift: 8,
        },
        {
          player: "Tyler Herro",
          team: "MIL",
          description: "Tyler Herro makes 25-foot three pointer",
          timeRemaining: "2:54",
          winProbabilityShift: -8,
        },
        {
          player: "Tyrese Maxey",
          team: "PHI",
          description: "Tyrese Maxey makes two point shot",
          timeRemaining: "1:34",
          winProbabilityShift: 6,
        },
      ],
      narrative: "PHI beat MIL 113-101. The largest swing was a 17-2 PHI run in Q2. Tyler Herro led all scorers with 35 points.",
    },
  ],
  unavailable: false,
};
