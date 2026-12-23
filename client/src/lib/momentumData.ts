// Momentum Engine — Real-time narrative momentum shifts
// Last updated: December 23, 2026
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
  generatedDate: "2026-12-23",
  date: "December 23, 2026",
  gameOfTheNight: "DET-OKC-20261222",
  topClutchPerformer: {
    player: "Immanuel Quickley",
    team: "TOR",
    clutchRating: 84,
    description: "Quickley poured in 40 points and kept Toronto alive single-handedly in the fourth quarter, refusing to let the Raptors fold despite Washington's relentless youth depth. His back-breaking scoring bursts repeatedly closed deficits, making him the night's most relentless individual force in a losing effort.",
  },
  games: [
    {
      gameId: "TOR-WAS-20261222",
      teams: { home: "WAS", away: "TOR" },
      finalScore: { home: 109, away: 102 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "6:14",
          description: "AJ Dybantsa rattled off 8 straight points — a mid-range pull-up, a coast-to-coast finish, and two free throws — to swing a 4-point Toronto lead into a 4-point Washington advantage. The Capital One Arena crowd found its voice and the Wizards' young core suddenly looked like the more composed unit.",
          runScore: "8-0",
          momentum: "home",
          keyPlayer: "AJ Dybantsa",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "4:02",
          description: "Immanuel Quickley went into full takeover mode, scoring 11 consecutive Toronto points across a three-minute stretch — three pull-up jumpers and a pair of and-ones — to drag the Raptors back within two. For a brief moment it looked like his will alone might be enough.",
          runScore: "11-2",
          momentum: "away",
          keyPlayer: "Immanuel Quickley",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "3:28",
          description: "Kyshawn George buried back-to-back threes off Trae Young dimes to push Washington's lead back to nine, decisively snapping Toronto's momentum and sealing the narrative. The Wizards' depth answered every Quickley burst with a different weapon, exposing just how thin the Raptors' supporting cast truly was.",
          runScore: "9-2",
          momentum: "home",
          keyPlayer: "Kyshawn George",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Immanuel Quickley",
          team: "TOR",
          description: "Quickley hit a stepback three with the shot clock expiring to cut the Washington lead to 5 with 2:14 remaining, forcing a Wizards timeout and briefly threatening a comeback.",
          timeRemaining: "2:14",
          winProbabilityShift: -9,
        },
        {
          player: "Anthony Davis",
          team: "WAS",
          description: "Davis erased a potential Quickley layup with a thunderous rejection and immediately pushed ahead in transition, drawing a foul and converting both free throws to restore a 7-point cushion.",
          timeRemaining: "1:41",
          winProbabilityShift: 14,
        },
      ],
      narrative: "This game told the story of one brilliant player versus a franchise. Immanuel Quickley was extraordinary — 40 points, relentless, magnetic — but every time he dragged Toronto back into contention, Washington answered with a different name. Dybantsa, George, Davis, Young: the Wizards' youth depth had an answer for everything. The Raptors' inability to find a second consistent scorer beyond Collin Murray-Boyles turned a competitive game into a seven-point lesson about roster construction.",
    },
    {
      gameId: "DET-OKC-20261222",
      teams: { home: "OKC", away: "DET" },
      finalScore: { home: 117, away: 127 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "2:55",
          description: "Shai Gilgeous-Alexander scored or assisted on 10 of Oklahoma City's final 12 first-quarter points to give the Thunder a 31-24 lead heading into the second, staking OKC to home-court control and silencing Detroit's early perimeter rhythm.",
          runScore: "10-3",
          momentum: "home",
          keyPlayer: "Shai Gilgeous-Alexander",
          impact: "notable",
        },
        {
          quarter: "Q2",
          timestamp: "5:18",
          description: "Duncan Robinson and Daniss Jenkins went on a combined 15-4 Detroit run that turned a 7-point deficit into a 4-point lead before halftime. Robinson drained three consecutive catch-and-shoot threes as OKC's weakened defense — missing Chet Holmgren — could not close out fast enough. It was the pivot point of the entire game.",
          runScore: "15-4",
          momentum: "away",
          keyPlayer: "Duncan Robinson",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "7:11",
          description: "Ausar Thompson orchestrated a methodical 12-4 Detroit surge to open the fourth quarter, pushing the Pistons' lead to 14 and effectively ending Oklahoma City's hopes. His 13 assists were a testament to Detroit's ball movement — every OKC closeout was punished with a skip pass to an open shooter.",
          runScore: "12-4",
          momentum: "away",
          keyPlayer: "Ausar Thompson",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "Detroit came to Paycom Center with a blueprint and executed it to perfection. The Pistons' perimeter depth — Robinson, Jenkins, and a facilitating Thompson finding them in rhythm — was simply too much for an OKC defense already missing its shot-blocking anchor in Chet Holmgren. Shai Gilgeous-Alexander was relentless as always, but 31 points on a night when your opponent scores 127 tells you everything about the gap in supporting casts. The Pistons at 17-12 are quietly building into one of the East's most dangerous teams.",
    },
    {
      gameId: "DAL-GSW-20261222",
      teams: { home: "GS", away: "DAL" },
      finalScore: { home: 118, away: 128 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "8:33",
          description: "Brandin Podziemski erupted for 14 second-quarter points — capped by three consecutive threes — to give Golden State a 10-point advantage and momentarily silence any Dallas rhythm. The Chase Center crowd sensed an upset was forming as Podziemski made shot-making look effortless.",
          runScore: "14-4",
          momentum: "home",
          keyPlayer: "Brandin Podziemski",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "5:47",
          description: "Cooper Flagg systematically dismantled Golden State's lead with a 13-point personal run across a four-minute stretch — two pull-up threes, a driving floater, and two free throws — that swung the game from a 9-point GSW advantage to a 4-point Dallas lead. It was a one-man course correction of historic poise for a rookie.",
          runScore: "13-2",
          momentum: "away",
          keyPlayer: "Cooper Flagg",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "5:02",
          description: "Max Christie put the game away with back-to-back threes off Flagg drive-and-kicks, pushing the Dallas lead to 14 and exhausting any realistic Golden State comeback path. The Warriors' supporting cast had no answer for Dallas's depth once Podziemski cooled.",
          runScore: "10-3",
          momentum: "away",
          keyPlayer: "Max Christie",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Brandin Podziemski gave Golden State's faithful a first half to dream on — 29 points and 11 assists, 7-of-9 from three, an absolutely transcendent performance — but Dallas's depth was merciless. Cooper Flagg's third-quarter takeover was the defining sequence of the night: methodical, brilliant, and utterly unflappable for a rookie on the road. The Mavericks at 17-11 have found something rare in Flagg, a player who doesn't just carry offensive load but shifts the psychological weight of a game the moment he decides to.",
    },
  ],
};