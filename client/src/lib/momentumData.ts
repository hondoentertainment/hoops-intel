// Momentum Engine — Real-time narrative momentum shifts
// Last updated: December 6, 2026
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
  generatedDate: "2026-12-06",
  date: "December 6, 2026",
  gameOfTheNight: "BOS-DET-20261205",
  topClutchPerformer: {
    player: "Derrick White",
    team: "BOS",
    clutchRating: 88,
    description: "White's plus-19 two-way dominance — 8 assists directing Boston's offense and 2 steals suffocating Detroit's ball movement — was the quiet engine behind the Celtics' wire-to-wire control. When Detroit attempted any third-quarter surge, White was the pressure valve that released it every time.",
  },
  games: [
    {
      gameId: "BOS-DET-20261205",
      teams: { home: "DET", away: "BOS" },
      finalScore: { home: 103, away: 117 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "4:22",
          description: "Jayson Tatum drilled back-to-back threes on consecutive possessions to push Boston out to a 22-11 lead, forcing Detroit's first timeout of the night and setting the tone for the Celtics' perimeter barrage.",
          runScore: "11-2 BOS run",
          momentum: "away",
          keyPlayer: "Jayson Tatum",
          impact: "significant",
        },
        {
          quarter: "Q2",
          timestamp: "7:14",
          description: "Ausar Thompson orchestrated a Detroit counter-punch — his drive-and-kick passing set up four straight Detroit buckets, trimming Boston's lead to five and briefly electrifying Little Caesars Arena.",
          runScore: "10-2 DET run",
          momentum: "home",
          keyPlayer: "Ausar Thompson",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "5:48",
          description: "Jordan Walsh's perfect 3-of-3 shooting from deep detonated in a single third-quarter stretch — three consecutive corner threes in under four minutes — as Boston ripped open a 21-point lead and effectively ended the competitive phase of the game.",
          runScore: "17-4 BOS run",
          momentum: "away",
          keyPlayer: "Jordan Walsh",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "This game had a deceptive mid-second-quarter pulse when Ausar Thompson nearly halved the deficit through sheer force of will, but the Celtics answered with a third-quarter barrage that turned a basketball game into a clinic. Boston's depth was the story — when Thompson was making Detroit believers, Derrick White and Jordan Walsh were simply waiting their turn to end the conversation. The Pistons' guard pair of Jenkins and Joe lit up the box score, but those points came in the game's trash time, padding stats against a Celtics defense that had already switched off.",
    },
    {
      gameId: "MEM-POR-20261205",
      teams: { home: "POR", away: "MEM" },
      finalScore: { home: 88, away: 102 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "3:10",
          description: "Cam Spencer caught fire immediately off the Memphis bench, burying three first-quarter threes in a seven-minute span to give the Grizzlies an early double-digit cushion that Portland never fully recovered from.",
          runScore: "14-5 MEM run",
          momentum: "away",
          keyPlayer: "Cam Spencer",
          impact: "significant",
        },
        {
          quarter: "Q2",
          timestamp: "6:33",
          description: "Ja Morant and Deni Avdija combined for 17 second-quarter points as Portland clawed back within six, with Morant's pull-up mid-range jumpers repeatedly breaking Memphis's defensive sets and giving the home crowd a reason to stay invested.",
          runScore: "13-4 POR run",
          momentum: "home",
          keyPlayer: "Ja Morant",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "9:01",
          description: "Isaiah Stewart's back-to-back shot-blocks on Blazers drives — both converted into Cam Spencer transition buckets — opened a 14-point fourth-quarter lead and sealed Portland's fate, exposing their inability to generate a credible third offensive option.",
          runScore: "12-3 MEM run",
          momentum: "away",
          keyPlayer: "Isaiah Stewart",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "Portland showed enough second-quarter life to suggest this could be a genuine battle, but Memphis's structural advantage was always lurking — the Grizzlies simply had too many credible threats for a Blazers defense that couldn't decide where to load. Cam Spencer's 24 points off the bench was the kind of performance that wins road games in December, the sort of unexpected explosion that leaves opposing coaches shaking their heads at halftime film. Without a third consistent scoring option to complement Morant and Avdija, Portland's ceiling in close games remains frustratingly low.",
    },
  ],
};