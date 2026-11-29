// Momentum Engine — Real-time narrative momentum shifts
// Last updated: November 29, 2026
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
  generatedDate: "2026-11-29",
  date: "November 29, 2026",
  gameOfTheNight: "BRK-CHA-20261128",
  topClutchPerformer: {
    player: "Coby White",
    team: "CHA",
    clutchRating: 91,
    description: "White was an unstoppable force in the final five minutes, willing Charlotte back from a four-point deficit with two daggers from deep and a steal that nearly changed the outcome entirely. His 37-point night was a masterclass in shot creation under pressure, and only a Julius Randle bucket with 48 seconds left kept his heroics from being immortalized as a comeback win.",
  },
  games: [
    {
      gameId: "OKC-MIL-20261128",
      teams: { home: "MIL", away: "OKC" },
      finalScore: { home: 119, away: 111 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "3:42",
          description: "Kel'el Ware scored six straight Milwaukee points to erase an early OKC lead, punctuating the run with a thunderous putback slam that silenced the Thunder's early rhythm.",
          runScore: "10-2 MIL run",
          momentum: "home",
          keyPlayer: "Kel'el Ware",
          impact: "significant",
        },
        {
          quarter: "Q2",
          timestamp: "7:15",
          description: "Ryan Rollins connected on three consecutive three-pointers in a two-minute stretch to push Milwaukee's lead to 17, burying any hope of an early OKC recovery.",
          runScore: "14-3 MIL run",
          momentum: "home",
          keyPlayer: "Ryan Rollins",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "5:50",
          description: "Shai Gilgeous-Alexander orchestrated a 9-2 Thunder run to cut the deficit to single digits, briefly sparking concern at Fiserv Forum before Milwaukee's defense clamped back down.",
          runScore: "9-2 OKC run",
          momentum: "away",
          keyPlayer: "Shai Gilgeous-Alexander",
          impact: "notable",
        },
      ],
      clutchPlays: [],
      narrative: "The 3-18 Bucks stunned the basketball world by dismantling a Thunder squad that entered the night with championship aspirations. Kel'el Ware's plus-24 differential was the statistical embodiment of Milwaukee's total dominance — this wasn't a fluky win; it was a systematic dismantling driven by an emergent superstar performance. Ryan Rollins' 7-of-12 showing from deep removed any margin for OKC to work with, and Shai's 31 points amounted to little more than consolation on a night when the Thunder's aura of invincibility took a serious hit.",
    },
    {
      gameId: "PHI-HOU-20261128",
      teams: { home: "HOU", away: "PHI" },
      finalScore: { home: 131, away: 93 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "5:20",
          description: "Amen Thompson ignited a 12-0 Houston opening surge with two fast-break finishes and a mid-range pull-up, putting Philadelphia on immediate notice that this was going to be a long night.",
          runScore: "12-0 HOU run",
          momentum: "home",
          keyPlayer: "Amen Thompson",
          impact: "significant",
        },
        {
          quarter: "Q2",
          timestamp: "4:10",
          description: "Tari Eason entered with Houston up 14 and promptly went on a personal 7-0 spurt — a three, a steal-and-dunk, and a mid-post jumper — to officially turn a game into a rout.",
          runScore: "11-2 HOU run",
          momentum: "home",
          keyPlayer: "Tari Eason",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "Houston's defense was suffocating from the opening tip, and by halftime the Sixers' championship narrative felt hollow against the Rockets' relentless physicality. Tari Eason's plus-31 differential off the bench was the most dominant single-player performance on the entire night's slate, a testament to how deep and dangerous this Houston roster has become at 15-5. Philadelphia, despite boasting a 16-5 record entering the game, couldn't generate a single positive plus-minus from their starters — a red flag that playoff evaluators will certainly file away.",
    },
    {
      gameId: "BRK-CHA-20261128",
      teams: { home: "CHA", away: "BRK" },
      finalScore: { home: 116, away: 118 },
      swings: [
        {
          quarter: "Q3",
          timestamp: "6:30",
          description: "Coby White erupted for 11 consecutive Charlotte points to erase a seven-point Brooklyn lead, hitting back-to-back threes and drawing a foul on a third attempt that brought Spectrum Center to life.",
          runScore: "13-4 CHA run",
          momentum: "home",
          keyPlayer: "Coby White",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "3:15",
          description: "Julius Randle answered a Naz Reid three-pointer with consecutive mid-range buckets to push Brooklyn back ahead by four, reasserting the Nets' composure at the most critical juncture.",
          runScore: "7-2 BRK run",
          momentum: "away",
          keyPlayer: "Julius Randle",
          impact: "significant",
        },
      ],
      clutchPlays: [
        {
          player: "Coby White",
          team: "CHA",
          description: "Drilled a corner three over a closing defender to cut the Brooklyn lead to one with 1:52 remaining, sending the Spectrum Center crowd into a frenzy and forcing a Nets timeout.",
          timeRemaining: "1:52",
          winProbabilityShift: 18,
        },
        {
          player: "Julius Randle",
          team: "BRK",
          description: "Hit a tough pull-up jumper from the elbow with 48 seconds left to push Brooklyn's lead back to three, delivering the decisive blow in a game that never had more than a possession's margin down the stretch.",
          timeRemaining: "0:48",
          winProbabilityShift: 22,
        },
        {
          player: "Day'Ron Sharpe",
          team: "BRK",
          description: "Came up with a critical offensive rebound and two free throws with 18 seconds remaining to seal the game after Charlotte's intentional foul strategy, icing a two-point Brooklyn victory.",
          timeRemaining: "0:18",
          winProbabilityShift: 31,
        },
      ],
      narrative: "This was the kind of game that makes you forget both teams are below .500 — a genuine thriller played at a fevered pace with star-level performances on both sides. Coby White's 37-point evening was arguably the most compelling individual offensive display of the night, yet Brooklyn's ability to weather every Charlotte run and find answers in the clutch speaks to a toughness that their 5-14 record doesn't reflect. The final margin was two points but the drama was worth forty, and Randle's late-game composure proved the difference between a heroic White performance and a legendary one.",
    },
    {
      gameId: "ORL-WAS-20261128",
      teams: { home: "WAS", away: "ORL" },
      finalScore: { home: 91, away: 116 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "8:45",
          description: "Tristan da Silva hit three triples in a four-minute second-quarter stretch to blow the game open, turning a manageable six-point deficit for Washington into an insurmountable 19-point halftime hole.",
          runScore: "16-4 ORL run",
          momentum: "away",
          keyPlayer: "Tristan da Silva",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "5:00",
          description: "Jalen Suggs facilitated a 10-2 third-quarter push with five assists in six minutes, running the Magic's transition offense with the precision of a veteran point guard and destroying any lingering Washington hope.",
          runScore: "10-2 ORL run",
          momentum: "away",
          keyPlayer: "Jalen Suggs",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Orlando entered Capital One Arena and operated with the clinical efficiency of a team that knows exactly what it is — a disciplined, defense-first unit that makes opponents pay for every lapse. Tristan da Silva's 6-of-11 night from deep gave the Magic a dimension that Washington's defense simply had no answer for, and Franz Wagner's 23-point, 6-assist performance ensured the supporting cast had a foundation to build around. For the Wizards, AJ Dybantsa's 16-point showing was a bright spot in an otherwise bleak evening, but Washington's minus differentials across the board told the story before the final whistle.",
    },
    {
      gameId: "IND-CHI-20261128",
      teams: { home: "CHI", away: "IND" },
      finalScore: { home: 108, away: 107 },
      swings: [
        {
          quarter: "Q3",
          timestamp: "4:22",
          description: "Matas Buzelis went on a personal 8-0 tear in the third quarter, converting a mid-post jumper, a driving layup, and a catch-and-shoot three to give Chicago a lead it would never fully relinquish.",
          runScore: "10-3 CHI run",
          momentum: "home",
          keyPlayer: "Matas Buzelis",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "2:40",
          description: "Kelly Oubre Jr. and Aaron Nesmith combined for seven straight Indiana points to tie the game at 105, threatening to steal a victory on the road and extending the tension to its absolute limit.",
          runScore: "7-0 IND run",
          momentum: "away",
          keyPlayer: "Kelly Oubre Jr.",
          impact: "significant",
        },
      ],
      clutchPlays: [
        {
          player: "Buddy Hield",
          team: "CHI",
          description: "Knocked down a go-ahead three from the wing with 1:14 remaining to restore Chicago's lead at 108-105, using a Buzelis screen to get a clean look against an exhausted Indiana defense.",
          timeRemaining: "1:14",
          winProbabilityShift: 27,
        },
        {
          player: "Ivica Zubac",
          team: "IND",
          description: "Hit one of two free throws with 22 seconds left to cut the deficit to one, setting up a desperate final possession for Indiana that ultimately came up empty on a contested Nesmith pull-up.",
          timeRemaining: "0:22",
          winProbabilityShift: -14,
        },
      ],
      narrative: "One possession. That's all that separated these two teams in a grinder of a game that had every hallmark of a November survival test. Buddy Hield's shot-making off screens — 5-of-11 from deep and 8 assists — was the engine Chicago needed to outlast an Indiana team that continues to punch above its weight without Tyrese Haliburton. The Pacers' inability to convert in the final 20 seconds crystallized their 6-14 record into a single devastating moment, while Matas Buzelis confirmed he is a legitimate building block for whatever the Bulls are becoming.",
    },
  ],
};