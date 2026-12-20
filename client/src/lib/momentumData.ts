// Momentum Engine — Real-time narrative momentum shifts
// Last updated: December 20, 2026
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
  generatedDate: "2026-12-20",
  date: "December 20, 2026",
  gameOfTheNight: "POR-CHA-20261219",
  topClutchPerformer: {
    player: "Ja Morant",
    team: "POR",
    clutchRating: 94,
    description: "Morant was relentless in overtime, scoring 9 of Portland's 11 OT points and burying two pull-up mid-range jumpers to ice the game after Charlotte had trimmed the lead to one. His 4-of-7 clip from three kept Charlotte's defense perpetually off-balance, and his composure down the stretch embodied everything Portland has become this season.",
  },
  games: [
    {
      gameId: "CHI-DAL-20261219",
      teams: { home: "DAL", away: "CHI" },
      finalScore: { home: 128, away: 107 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "4:22",
          description: "Cooper Flagg opened the game with back-to-back and-one finishes at the rim and a pull-up triple, igniting a 14-2 Dallas run that immediately signaled Chicago had no answer for his versatility.",
          runScore: "18-6 DAL",
          momentum: "home",
          keyPlayer: "Cooper Flagg",
          impact: "significant",
        },
        {
          quarter: "Q2",
          timestamp: "7:11",
          description: "Tre Jones sparked a Chicago counter with five quick points and a pair of Flagg free-throw misses let the Bulls trim the gap, briefly injecting life into a road crowd that sensed an opening.",
          runScore: "31-27 DAL",
          momentum: "away",
          keyPlayer: "Tre Jones",
          impact: "notable",
        },
        {
          quarter: "Q3",
          timestamp: "5:48",
          description: "Flagg detonated for 17 third-quarter points in an eight-minute stretch — mid-range pull-ups, rim attacks, and a coast-to-coast finish — triggering a 24-9 run that turned a close game into a rout and effectively ended Chicago's night.",
          runScore: "96-72 DAL",
          momentum: "home",
          keyPlayer: "Cooper Flagg",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "This game stopped being a contest the moment Cooper Flagg decided the third quarter belonged to him. Dallas built its lead methodically in the first half, but Flagg's third-quarter explosion — a dazzling sequence of every shot in his arsenal — was the kind of performance that gets replayed on highlight reels for years. Chicago showed brief signs of life in the second quarter, but the gap in individual brilliance between Flagg and anyone Chicago could throw at him was simply unbridgeable on this night.",
    },
    {
      gameId: "POR-CHA-20261219",
      teams: { home: "CHA", away: "POR" },
      finalScore: { home: 108, away: 119 },
      swings: [
        {
          quarter: "Q3",
          timestamp: "3:14",
          description: "Coby White erupted for 11 consecutive Charlotte points — including three consecutive threes — to erase a 12-point Portland lead and give the Hornets their first lead since the opening minutes, sending Spectrum Center into a frenzy.",
          runScore: "74-73 CHA",
          momentum: "home",
          keyPlayer: "Coby White",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "2:31",
          description: "Naz Reid answered White's heroics with a ferocious and-one over two defenders to tie the game at 101, then Jrue Holiday's savvy steal and outlet pass to Morant led to a go-ahead layup that forced Charlotte into a timeout with the crowd still roaring.",
          runScore: "103-101 POR",
          momentum: "away",
          keyPlayer: "Naz Reid",
          impact: "significant",
        },
        {
          quarter: "OT",
          timestamp: "3:05",
          description: "Ja Morant took complete ownership of overtime, scoring Portland's first nine points of the extra session and burying a step-back two with the shot clock expiring to push the lead to seven — a dagger that Charlotte could never recover from.",
          runScore: "115-108 POR",
          momentum: "away",
          keyPlayer: "Ja Morant",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Coby White",
          team: "CHA",
          description: "Drilled a corner three over Toumani Camara's contest to tie the game at 101 with 2:48 remaining in regulation, forcing Portland into a full timeout and swinging the energy entirely to the home crowd.",
          timeRemaining: "2:48 Q4",
          winProbabilityShift: -18,
        },
        {
          player: "Jrue Holiday",
          team: "POR",
          description: "Picked off a lazy Charlotte entry pass and pushed the pace for a Morant layup, reclaiming the lead for Portland at a critical juncture and showcasing the veteran composure that separates Portland from the field.",
          timeRemaining: "1:54 Q4",
          winProbabilityShift: 22,
        },
        {
          player: "Ja Morant",
          team: "POR",
          description: "Buried a contested step-back mid-range jumper with the shot clock at one second to push the overtime lead to seven, effectively delivering the knockout blow after Charlotte had battled back all night.",
          timeRemaining: "2:11 OT",
          winProbabilityShift: 31,
        },
        {
          player: "Naz Reid",
          team: "CHA",
          description: "Powered through contact on a driving hook to close Charlotte within two in overtime, keeping the Hornets alive just long enough to give the crowd one last moment of hope before Morant shut the door.",
          timeRemaining: "3:44 OT",
          winProbabilityShift: -14,
        },
      ],
      narrative: "This was the kind of game that makes the regular season worth watching — a war of runs, individual brilliance, and genuine late-game drama that required overtime to settle. Coby White and Naz Reid gave Charlotte everything they had, and for long stretches it looked like the Hornets might pull off a statement win. But Ja Morant is a different animal in the clutch, and when overtime arrived, he reminded everyone why Portland is a legitimate contender. Jrue Holiday's veteran steadiness was the quiet engine that kept Portland from letting the game slip away.",
    },
    {
      gameId: "LAL-DEN-20261219",
      teams: { home: "DEN", away: "LAL" },
      finalScore: { home: 106, away: 114 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "6:33",
          description: "Jamal Murray went on a personal 10-2 burst to close the first half, pulling Denver level at 54 after the Lakers had built a double-digit advantage, with Murray's floater at the buzzer sending Ball Arena into the half with genuine momentum.",
          runScore: "54-54 TIE",
          momentum: "home",
          keyPlayer: "Jamal Murray",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "4:17",
          description: "Austin Reaves and Quentin Grimes combined for 16 third-quarter points on a relentless diet of off-ball movement and spot-up threes, as Los Angeles reasserted control with an 18-7 run that exposed Denver's inability to guard the perimeter.",
          runScore: "88-74 LAL",
          momentum: "away",
          keyPlayer: "Austin Reaves",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "5:02",
          description: "Nikola Jokic orchestrated a Denver surge with four assists and a mid-range jumper to cut the deficit to six, but Walker Kessler's back-to-back blocks on consecutive possessions snuffed out the rally and kept the Lakers in full control.",
          runScore: "101-95 LAL",
          momentum: "away",
          keyPlayer: "Walker Kessler",
          impact: "notable",
        },
      ],
      clutchPlays: [],
      narrative: "Denver gave the league's best road team everything it could handle, with Jamal Murray keeping the Nuggets competitive through sheer individual will. But Los Angeles's third-quarter efficiency was surgical — Reaves and Grimes dissected Denver's switching defense with off-ball precision, and Walker Kessler quietly erased every interior scoring opportunity the Nuggets attempted. At 22-6, the Lakers are not just winning; they are winning in a way that looks increasingly inevitable.",
    },
    {
      gameId: "ORL-ATL-20261219",
      teams: { home: "ATL", away: "ORL" },
      finalScore: { home: 99, away: 91 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "5:50",
          description: "Orlando went on a 13-4 run powered by Desmond Bane and Jalen Suggs to take a six-point lead, exposing Atlanta's defensive lapses in transition and giving the Magic real hope of stealing a road win without Paolo Banchero.",
          runScore: "49-43 ORL",
          momentum: "away",
          keyPlayer: "Desmond Bane",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "7:22",
          description: "Nickeil Alexander-Walker delivered back-to-back pull-up jumpers and a three to open the fourth quarter, personally outscoring Orlando 8-2 to flip a two-point deficit into a six-point Atlanta lead and silence the Magic's momentum entirely.",
          runScore: "84-78 ATL",
          momentum: "home",
          keyPlayer: "Nickeil Alexander-Walker",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "2:09",
          description: "Dyson Daniels sealed Atlanta's victory with a coast-to-coast steal-and-finish, then immediately deflected a Suggs inbound attempt to drain the final 90 seconds off the clock and preserve the eight-point final margin.",
          runScore: "97-87 ATL",
          momentum: "home",
          keyPlayer: "Dyson Daniels",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Orlando made a creditable case for themselves in the first half, running efficient halfcourt sets and using Bane as a primary creator to compensate for Banchero's absence. But the fourth quarter belonged entirely to Atlanta — Alexander-Walker's shot-making was immediate and unrelenting, and Dyson Daniels delivered the kind of two-way finishing performance that is becoming a signature of Atlanta's identity. The Hawks' hold on a top-four Eastern seed looks increasingly well-earned.",
    },
  ],
};