// Momentum Engine — Real-time narrative momentum shifts
// Last updated: December 5, 2026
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
  generatedDate: "2026-12-05",
  date: "December 5, 2026",
  gameOfTheNight: "SAS-DAL-20261204",
  topClutchPerformer: {
    player: "Victor Wembanyama",
    team: "SAS",
    clutchRating: 94,
    description: "Wembanyama authored a 40-point masterpiece that held its shape under pressure — scoring 11 of San Antonio's final 18 points, including a back-breaking mid-range pull-up with 1:42 remaining that pushed the Spurs' lead to eight and effectively closed the door on Dallas's last comeback attempt.",
  },
  games: [
    {
      gameId: "SAS-DAL-20261204",
      teams: { home: "DAL", away: "SAS" },
      finalScore: { home: 122, away: 129 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "6:14",
          description: "Cooper Flagg ignited a Dallas 11-2 run with back-to-back drives, pulling the Mavericks from a 7-point deficit to a 4-point lead and forcing a San Antonio timeout. The American Airlines Center crowd erupted as Flagg's 12 consecutive points in the stretch announced his intention to make this a fight.",
          runScore: "11-2",
          momentum: "home",
          keyPlayer: "Cooper Flagg",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "4:51",
          description: "Victor Wembanyama answered with a devastating 13-3 Spurs run, capping it with a step-back three over Flagg's outstretched contest that swung the lead back to San Antonio by 9 and visibly deflated the Dallas bench. Dylan Harper's relentless pick-and-roll pressure created the spacing Wembanyama exploited on three consecutive possessions.",
          runScore: "13-3",
          momentum: "away",
          keyPlayer: "Victor Wembanyama",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "3:28",
          description: "Daniel Gafford's thunderous and-one dunk off a Flagg lob trimmed San Antonio's lead to 5 with just over three minutes left, triggering a frantic sequence that had Dallas within striking distance for the final time. The crowd noise reached its peak as Gafford's 32-point night threatened to rewrite the story entirely.",
          runScore: "7-2",
          momentum: "home",
          keyPlayer: "Daniel Gafford",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "1:42",
          description: "Wembanyama drained a cold-blooded mid-range jumper over a closing Gafford to push the lead back to 8, then De'Aaron Fox iced it with two free throws on the ensuing possession. Stephon Castle's 14-point bench performance had already set the tone in the fourth, and Wembanyama's response shot was the punctuation mark Dallas had no answer for.",
          runScore: "5-0",
          momentum: "away",
          keyPlayer: "Victor Wembanyama",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Victor Wembanyama",
          team: "SAS",
          description: "Step-back mid-range jumper with Gafford closing hard, extending the Spurs' lead to 8 with 1:42 remaining and effectively ending Dallas's final comeback window.",
          timeRemaining: "1:42",
          winProbabilityShift: 22,
        },
        {
          player: "Cooper Flagg",
          team: "DAL",
          description: "Driving floater through contact converted the and-one to cut the deficit to 5 — his most pivotal basket in a 38-point night that ultimately came one Wembanyama answer too short.",
          timeRemaining: "3:28",
          winProbabilityShift: -14,
        },
        {
          player: "De'Aaron Fox",
          team: "SAS",
          description: "Drew the foul on a crafty euro-step drive with Dallas forced to foul and converted both free throws, extending the lead to 10 and ending any realistic Dallas hope with under a minute left.",
          timeRemaining: "0:54",
          winProbabilityShift: 18,
        },
      ],
      narrative: "This was a generational talent showcase wearing a basketball game's clothing — Wembanyama and Flagg trading haymakers in front of a sold-out American Airlines Center that understood it was watching something rare. Dallas had every opportunity, riding Flagg's heroic 38-point effort and Gafford's dominant interior performance, but San Antonio's depth and Wembanyama's ability to deliver in the game's defining moments proved to be the difference. The Spurs' 19-5 record now feels less like a surprise and more like an inevitability, anchored by a 7-foot alien who simply refuses to let his team lose when the lights are brightest.",
    },
    {
      gameId: "PHI-ATL-20261204",
      teams: { home: "ATL", away: "PHI" },
      finalScore: { home: 107, away: 98 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "8:03",
          description: "LeBron James went on a personal 8-0 run to give Philadelphia a 12-point lead, drilling back-to-back threes and drawing a foul on a third attempt that silenced the State Farm Arena crowd and put the 76ers firmly in control. At that moment, everything pointed to a comfortable Philadelphia road win.",
          runScore: "8-0",
          momentum: "away",
          keyPlayer: "LeBron James",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "5:22",
          description: "Dyson Daniels sparked a game-turning 16-4 Atlanta run with two consecutive steals converted into transition layups, cutting Philadelphia's lead to 4 and shifting the entire emotional tenor of the building. Jalen Johnson added a pull-up jumper and a putback dunk during the stretch as the Hawks' energy transformed into something Philadelphia's supporting cast had no answer for.",
          runScore: "16-4",
          momentum: "home",
          keyPlayer: "Dyson Daniels",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "7:11",
          description: "Nickeil Alexander-Walker buried back-to-back threes to open the fourth quarter, pushing Atlanta's lead to 11 and triggering back-to-back Philadelphia timeouts as Embiid tried to reorganize a 76ers offense that had completely lost its rhythm. Maxey's 0-for-6 shooting from deep left Philadelphia without its secondary creator precisely when the game demanded one.",
          runScore: "9-2",
          momentum: "home",
          keyPlayer: "Nickeil Alexander-Walker",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "Philadelphia arrived in Atlanta with an 18-6 record and a star-studded lineup that looked like more than enough to handle the rebuilding Hawks — and for a half, that assumption looked correct. But Dyson Daniels' two-way brilliance in the third quarter cracked open a vulnerability in the 76ers' supporting cast that Atlanta exploited ruthlessly, and by the time Alexander-Walker's fourth-quarter threes landed, the upset was no longer a surprise but an inevitability. The final score flatters Philadelphia: Atlanta won this game in every meaningful metric, outscoring the Sixers by 19 in the second half while Maxey's shooting struggles and a combined minus-21 from the bench exposed the roster's depth concerns at the worst possible moment.",
    },
  ],
};