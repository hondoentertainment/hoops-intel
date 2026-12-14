// Momentum Engine — Real-time narrative momentum shifts
// Last updated: December 14, 2026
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
  generatedDate: "2026-12-14",
  date: "December 14, 2026",
  gameOfTheNight: "LAC-SAS-20261213",
  topClutchPerformer: {
    player: "Victor Wembanyama",
    team: "SAS",
    clutchRating: 97,
    description: "Wembanyama authored a 46-point, 15-rebound, 8-assist masterpiece across regulation and overtime, anchoring San Antonio's comeback from a late deficit with back-to-back blocks and a go-ahead and-one in OT. His ability to impose will on both ends in the game's highest-leverage moments was the clearest separation between these two teams.",
  },
  games: [
    {
      gameId: "LAC-SAS-20261213",
      teams: { home: "SAS", away: "LAC" },
      finalScore: { home: 111, away: 106 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "5:14",
          description: "Wembanyama rips three straight possessions — a mid-post hook, a transition dunk, and a pull-up three — to flip a 7-point Clippers lead into a 2-point Spurs advantage in under two minutes.",
          runScore: "10-0 SAS run",
          momentum: "home",
          keyPlayer: "Victor Wembanyama",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "2:31",
          description: "Darius Garland drills back-to-back mid-range jumpers over Castle to tie the game at 100 and force a Spurs timeout — Frost Bank Center suddenly silent as LA reclaimed control of the final minutes.",
          runScore: "7-2 LAC run",
          momentum: "away",
          keyPlayer: "Darius Garland",
          impact: "game-changing",
        },
        {
          quarter: "OT",
          timestamp: "2:08",
          description: "Ja'Kobi Gillespie strips Garland at half-court, pushes in transition, and buries a corner three on the same possession — a 5-point swing in nine seconds that broke the Clippers' spirit and sealed the win.",
          runScore: "8-2 SAS run in OT",
          momentum: "home",
          keyPlayer: "Ja'Kobi Gillespie",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Victor Wembanyama",
          team: "SAS",
          description: "Drew contact driving baseline in OT, converted the and-one layup, and pumped his fist to ignite the crowd — giving San Antonio their first lead of overtime at 105-103.",
          timeRemaining: "3:22 OT",
          winProbabilityShift: 18,
        },
        {
          player: "Darius Garland",
          team: "LAC",
          description: "Isolated Castle on the right elbow with the game tied in regulation, rose over the closeout, and drained a pure mid-range jumper to give LA a 2-point lead with 1:14 left.",
          timeRemaining: "1:14 Q4",
          winProbabilityShift: -14,
        },
        {
          player: "Ja'Kobi Gillespie",
          team: "SAS",
          description: "Fifth steal of the night came at the most critical moment — a strip of Garland in the open court that became an instant corner three to push the lead to 5 and effectively close the door.",
          timeRemaining: "2:08 OT",
          winProbabilityShift: 29,
        },
      ],
      narrative: "This was the kind of game that legend-making is built on. Wembanyama refused to let San Antonio lose, willing the Spurs through regulation when the Clippers had every reason to believe they'd pulled off the upset — Garland's creation and Derrick Jones Jr.'s shooting gave LA real life down the stretch. But Ja'Kobi Gillespie's overtime explosion off the bench was the final twist nobody scripted, and the 21-5 Spurs march on looking every bit like a dynasty in formation.",
    },
    {
      gameId: "DET-IND-20261213",
      teams: { home: "IND", away: "DET" },
      finalScore: { home: 122, away: 108 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "3:45",
          description: "Aaron Nesmith drills three consecutive catch-and-shoot threes off Nembhard feeds to open a 12-2 Indiana run — the Pacers' spacing was surgical from the opening tip and Detroit never recovered early rhythm.",
          runScore: "12-2 IND run",
          momentum: "home",
          keyPlayer: "Aaron Nesmith",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "7:22",
          description: "Zubac scored 9 of Indiana's 11 straight points bridging the third-quarter break, turning a manageable 9-point deficit for Detroit into an insurmountable 20-point canyon.",
          runScore: "11-2 IND run",
          momentum: "home",
          keyPlayer: "Ivica Zubac",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "Indiana didn't just beat Detroit — they systematically dismantled them from tip-off, with Nesmith's shooting precision and Zubac's interior dominance leaving the Pistons without a coherent answer on either end. Daniss Jenkins' 23-point effort was a flicker in a room with no power, as the Pacers' 14-point win felt clinical rather than hard-fought. Detroit's 15-9 record entering the night masked real vulnerabilities against elite spacing, and Indiana exploited every single one.",
    },
    {
      gameId: "NOP-SAC-20261213",
      teams: { home: "SAC", away: "NOP" },
      finalScore: { home: 110, away: 122 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "4:10",
          description: "Darius Acuff Jr. catches fire with four threes in six minutes to personally erase a 14-point Pelicans advantage and tie the game at 57 — Golden 1 Center erupting around a performance that briefly made the unthinkable look possible.",
          runScore: "18-4 SAC run",
          momentum: "home",
          keyPlayer: "Darius Acuff Jr.",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "5:33",
          description: "Derik Queen's back-to-back put-back dunks and a Zion Williamson and-one — 9 combined points in 90 seconds — blew the game back open by 15 and signaled that Sacramento's remarkable run was exhausted.",
          runScore: "13-3 NOP run",
          momentum: "away",
          keyPlayer: "Derik Queen",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "The story of this game is Darius Acuff Jr. putting on a 36-point, 7-of-10-from-three spectacle that momentarily rewrote the narrative — a 3-21 Kings team shouldn't be tied at halftime against anyone, yet there it was. But New Orleans' depth proved decisive when it mattered, with Queen's second-unit energy and Zion's force of nature moments in the third quarter snuffing out Sacramento's miracle bid. Acuff's night is a highlight reel that deserves more than a footnote on a losing box score.",
    },
    {
      gameId: "BOS-BRK-20261213",
      teams: { home: "BRK", away: "BOS" },
      finalScore: { home: 105, away: 115 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "6:01",
          description: "Tatum orchestrates a 10-2 Boston run with 6 points and 3 assists — his vision in pick-and-roll and pull-up creation off the dribble gave Brooklyn's defense no clean answers and set the tone for the remainder of the half.",
          runScore: "10-2 BOS run",
          momentum: "away",
          keyPlayer: "Jayson Tatum",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "8:15",
          description: "Brooklyn trimmed the deficit to 6 on consecutive Randle post baskets, but Sam Hauser and Derrick White answered with back-to-back threes to push the lead back to 12 and permanently close the door.",
          runScore: "6-0 BOS run",
          momentum: "away",
          keyPlayer: "Sam Hauser",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Tatum's 36-point, 11-assist line reads like a point guard's stat sheet and a scorer's simultaneously — Boston's orchestrator was simply too multidimensional for a Brooklyn team that lacked the defensive personnel to contain him. Hauser's perfect efficiency and White's 22-point night gave the Celtics three reliable scoring avenues that Randle and Brown Jr. couldn't match on the other end. At 17-8, Boston is rounding into the kind of balanced, deep form that makes them dangerous in any environment.",
    },
    {
      gameId: "HOU-CHI-20261213",
      teams: { home: "CHI", away: "HOU" },
      finalScore: { home: 115, away: 107 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "3:28",
          description: "Chicago unleashes a 15-4 run keyed by Okoro's perfect three-point shooting and Buzelis' back-to-back midrange jumpers — erasing a Houston lead and flipping the United Center into genuine belief that an upset was brewing.",
          runScore: "15-4 CHI run",
          momentum: "home",
          keyPlayer: "Isaac Okoro",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "5:44",
          description: "Houston surged within 4 on Amen Thompson's three consecutive finishes at the rim, but Jordan Hawkins answered immediately with two steals converted into fastbreak layups — a 6-0 Chicago response that definitively ended Houston's comeback bid.",
          runScore: "6-0 CHI run",
          momentum: "home",
          keyPlayer: "Jordan Hawkins",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Jordan Hawkins",
          team: "CHI",
          description: "Back-to-back steals in the fourth quarter — both converted into uncontested fastbreak layups — to push Chicago's lead from 4 to 8 and extinguish Houston's most threatening rally of the second half.",
          timeRemaining: "5:44 Q4",
          winProbabilityShift: 22,
        },
        {
          player: "Amen Thompson",
          team: "HOU",
          description: "Three consecutive rim finishes in a 90-second stretch sliced a double-digit deficit to 4 and had Houston believing a comeback was alive before Hawkins' back-to-back steals answered immediately.",
          timeRemaining: "6:30 Q4",
          winProbabilityShift: -16,
        },
      ],
      narrative: "Nobody told Chicago they were supposed to lose this one. The Bulls dismantled the league's second-best team through collective defensive intensity — five-steal nights from both Hawkins and VanVleet reflecting a team that hunted turnovers as a tactical identity rather than an accident. Durant and Amen Thompson combined for 57 points and still walked out of the United Center with an L, which tells you everything about how complete Chicago's effort was. Houston drops its first game in four but remains elite — and this upset looks more like a trap game than a warning sign.",
    },
    {
      gameId: "TOR-OKC-20261213",
      teams: { home: "OKC", away: "TOR" },
      finalScore: { home: 116, away: 110 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "7:03",
          description: "SGA puts together 11 consecutive Oklahoma City points across a 4-minute stretch — mixing isolation pull-ups with free-throw line floaters — to turn a 3-point Toronto lead into a 10-point OKC cushion.",
          runScore: "13-2 OKC run",
          momentum: "home",
          keyPlayer: "Shai Gilgeous-Alexander",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "4:19",
          description: "Scottie Barnes and Ja'Kobe Walter combine for 10 straight Raptors points to cut the deficit to 3 — Paycom Center suddenly tense as Toronto threatened to complete a road upset against a Thunder team missing Holmgren.",
          runScore: "10-2 TOR run",
          momentum: "away",
          keyPlayer: "Scottie Barnes",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "1:52",
          description: "Aday Mara seals the win with an authoritative put-back dunk off a McCain miss and immediately contests Barnes' answering drive into a shot-clock violation — a 15-second sequence that functioned as two plays in one.",
          runScore: "4-0 OKC run",
          momentum: "home",
          keyPlayer: "Aday Mara",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Aday Mara",
          team: "OKC",
          description: "Put-back dunk to extend the lead to 5 with under two minutes remaining, followed immediately by a contested block on Barnes' drive — the defining two-possession sequence that locked the game away.",
          timeRemaining: "1:52 Q4",
          winProbabilityShift: 24,
        },
        {
          player: "Scottie Barnes",
          team: "TOR",
          description: "Back-to-back transition finishes to cut the Oklahoma City lead to 3 and set up a genuine fourth-quarter scare at Paycom Center — the Raptors were one stop away from real chaos.",
          timeRemaining: "4:19 Q4",
          winProbabilityShift: -17,
        },
      ],
      narrative: "Toronto made this far more uncomfortable than the final score suggests, riding Barnes' 24-point, 14-rebound engine and Walter's perimeter shooting to put genuine fear into a Thunder team that's still finding its footing without Chet Holmgren. But Aday Mara's fourth-quarter presence was the difference — the young center's back-to-back defensive plays when the game hung at 3 points showcased a poise that belies his inexperience. OKC grinds to 13-12 and their ceiling looks a lot higher when Mara continues to trend in this direction.",
    },
  ],
};