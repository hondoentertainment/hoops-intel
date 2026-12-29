// Momentum Engine — Real-time narrative momentum shifts
// Last updated: December 29, 2026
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
  generatedDate: "2026-12-29",
  date: "December 29, 2026",
  gameOfTheNight: "GSW-PHX-20261228",
  topClutchPerformer: {
    player: "Devin Booker",
    team: "PHX",
    clutchRating: 94,
    description: "Booker was ice-cold under pressure all night, drilling back-to-back threes in the fourth quarter to push Phoenix's lead back to six after Golden State surged within one. His 32-point performance never wavered when the Warriors made their final push — two go-ahead free throws with 38 seconds left sealed an enormous home win for a Suns team fighting to stay at .500.",
  },
  games: [
    {
      gameId: "MIN-DEN-20261228",
      teams: { home: "DEN", away: "MIN" },
      finalScore: { home: 101, away: 113 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "6:14",
          description: "Minnesota uncorked a 14-2 run to close the half, fueled by Gobert sealing off the paint and forcing three straight shot-clock violations from Denver's half-court sets. Jokic's isolation scoring kept the Nuggets technically alive, but every possession felt like a siege.",
          runScore: "14-2 MIN run",
          momentum: "away",
          keyPlayer: "Rudy Gobert",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "4:30",
          description: "Jokic hit back-to-back pull-up jumpers and a corner three to personally rip Denver within five, briefly igniting Ball Arena and silencing the Wolves' bench. It was the Nuggets' last real foothold in the game — Cameron Johnson's subsequent 0-of-3 stretch from deep extinguished the rally before it could fully form.",
          runScore: "10-2 DEN run",
          momentum: "home",
          keyPlayer: "Nikola Jokic",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "8:55",
          description: "Jaden McDaniels buried a step-back three and Gobert immediately converted a lob off a Denver turnover on the ensuing possession, pushing the lead back to 12 and functionally ending the contest. Minnesota's frontcourt dominance was suffocating — Denver had no answer once Gobert settled into a rhythm and the Wolves' rotation defense eliminated every driving lane.",
          runScore: "9-2 MIN run",
          momentum: "away",
          keyPlayer: "Jaden McDaniels",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "This was a statement road win built on physicality and depth, not fireworks. Gobert's 20-rebound performance didn't just win a game — it exposed Denver's frontcourt vulnerability in a way that will have playoff implications. Jokic's 32 points were a marvel of individual brilliance, but brilliance in isolation isn't enough against a Wolves team that simply outnumbered the Nuggets everywhere on the floor.",
    },
    {
      gameId: "CLE-BOS-20261228",
      teams: { home: "BOS", away: "CLE" },
      finalScore: { home: 134, away: 120 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "3:22",
          description: "Payton Pritchard came off the bench inside the first four minutes and immediately drained two consecutive catch-and-shoot threes, setting the tone for what would become an all-time bench performance at TD Garden. Cleveland's perimeter defense never recovered its footing from that opening salvo.",
          runScore: "10-3 BOS run",
          momentum: "home",
          keyPlayer: "Payton Pritchard",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "5:48",
          description: "Donovan Mitchell and James Harden combined for 11 straight Cleveland points to pull the Cavaliers within eight, the game's closest margin since the first quarter. Paul George responded with a steal-and-finish and a pull-up jumper on consecutive possessions to stabilize Boston and push the lead back to double digits.",
          runScore: "11-3 CLE run",
          momentum: "away",
          keyPlayer: "Donovan Mitchell",
          impact: "notable",
        },
        {
          quarter: "Q4",
          timestamp: "9:10",
          description: "Pritchard hit his sixth and seventh threes of the night in a 90-second stretch to blow the game open at plus-18, turning a tense affair into a rout. The Boston crowd reached a full roar and Cleveland's defensive rotations visibly collapsed — the Cavaliers had simply run out of answers for a bench scorer operating at a career-defining level.",
          runScore: "13-4 BOS run",
          momentum: "home",
          keyPlayer: "Payton Pritchard",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "Boston's bench depth is simply unfair. On a night where Tatum was good but not great, Pritchard delivered a 7-of-12 three-point eruption that made the Celtics' offensive ceiling look limitless. Cleveland's 120 points would have been enough to beat almost anyone else — it just happened to run into a Boston team that treated a 14-point win as a comfortable evening.",
    },
    {
      gameId: "GSW-PHX-20261228",
      teams: { home: "PHX", away: "GSW" },
      finalScore: { home: 110, away: 107 },
      swings: [
        {
          quarter: "Q3",
          timestamp: "2:15",
          description: "Brandon Williams exploded for 11 points in a three-minute stretch to give Golden State its first lead of the second half, single-handedly erasing a seven-point Phoenix advantage with pull-up mid-rangers and an and-one layup through Murray's contest. The Suns' bench looked shell-shocked — Williams was operating at a level no one on Phoenix could contain.",
          runScore: "13-4 GSW run",
          momentum: "away",
          keyPlayer: "Brandon Williams",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "5:33",
          description: "Devin Booker answered with back-to-back threes off Murray's drive-and-kick actions, reclaiming a six-point Phoenix lead and forcing Golden State to burn both remaining timeouts. The Suns had been rattled — Booker's response was a reminder that he has played this role countless times before.",
          runScore: "8-2 PHX run",
          momentum: "home",
          keyPlayer: "Devin Booker",
          impact: "significant",
        },
      ],
      clutchPlays: [
        {
          player: "Brandon Williams",
          team: "GSW",
          description: "Williams drove baseline, drew the foul on Ryan Dunn, and hit both free throws to cut the Phoenix lead to one with 1:52 remaining, sending the Mortgage Matchup Center into a tense near-silence.",
          timeRemaining: "1:52",
          winProbabilityShift: -18,
        },
        {
          player: "Devin Booker",
          team: "PHX",
          description: "Booker stepped to the line with 38 seconds left and Phoenix up one, calmly converting both free throws for a three-point lead that proved to be the decisive margin. No hesitation, no theatrics — just clinical execution when the game was on the line.",
          timeRemaining: "0:38",
          winProbabilityShift: 31,
        },
        {
          player: "Dejounte Murray",
          team: "PHX",
          description: "Murray poked the ball free from Georges Niang on Golden State's desperation drive with 12 seconds left, securing possession and sealing Phoenix's survival in a game they nearly let slip away.",
          timeRemaining: "0:12",
          winProbabilityShift: 22,
        },
      ],
      narrative: "This was the kind of February-intensity game that gets played in late December and shapes playoff seeding in ways nobody fully appreciates until March. Brandon Williams was a one-man wrecking crew off the bench — his +24 differential in a three-point loss is the most compelling single-game stat of the night. Booker's clutch free throws were the difference, but Golden State will rightfully feel like the better team left Phoenix without a win.",
    },
    {
      gameId: "NOP-TOR-20261228",
      teams: { home: "TOR", away: "NOP" },
      finalScore: { home: 108, away: 95 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "7:40",
          description: "Toronto went on a 16-5 run bridging the first and second quarters, anchored by Collin Murray-Boyles outworking Zion Williamson on consecutive offensive rebounds and Jakob Poeltl converting two back-to-back drop-step finishes. New Orleans had no answer for Toronto's size advantage and the Raptors' lead balloon from four to fifteen in under four minutes.",
          runScore: "16-5 TOR run",
          momentum: "home",
          keyPlayer: "Collin Murray-Boyles",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "4:00",
          description: "Saddiq Bey heated up with a pair of threes and Herbert Jones forced two straight Raptors turnovers to trim the lead to nine, New Orleans' closest margin of the second half. Toronto's response was immediate — Immanuel Quickley ran a flawless two-man game with RJ Barrett for six quick points and the window slammed shut on the Pelicans.",
          runScore: "10-4 NOP run",
          momentum: "away",
          keyPlayer: "Saddiq Bey",
          impact: "notable",
        },
      ],
      clutchPlays: [],
      narrative: "New Orleans' season is becoming increasingly difficult to watch. A -35 differential for Zion Williamson against a mid-tier Eastern Conference team at Scotiabank Arena is the kind of number that generates front-office conversations. Toronto, meanwhile, is quietly building something worth paying attention to — Murray-Boyles' +37 in 28 minutes is not a fluke, and the Raptors' combination of size, depth, and defensive versatility is making them a genuinely uncomfortable first-round matchup.",
    },
  ],
};