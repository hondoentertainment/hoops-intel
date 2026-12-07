// Momentum Engine — Real-time narrative momentum shifts
// Last updated: December 7, 2026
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
  generatedDate: "2026-12-07",
  date: "December 7, 2026",
  gameOfTheNight: "LAC-MIN-20261206",
  topClutchPerformer: {
    player: "Jonathan Kuminga",
    team: "MIN",
    clutchRating: 94,
    description:
      "Kuminga's +19 impact in a one-point game was the decisive variable — his interior pressure in the final two minutes denied the Clippers any viable path to a last-second lead change, turning Minnesota's 105-104 survival into a statement about their depth.",
  },
  games: [
    {
      gameId: "PHX-HOU-20261206",
      teams: { home: "HOU", away: "PHX" },
      finalScore: { home: 121, away: 110 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "4:22",
          description:
            "Alperen Sengun opened the game with back-to-back post conversions and a lob finish, forcing an early Phoenix timeout as Houston raced to a 14-6 lead and established the interior dominance that would define the night.",
          runScore: "14-6 HOU",
          momentum: "home",
          keyPlayer: "Alperen Sengun",
          impact: "significant",
        },
        {
          quarter: "Q2",
          timestamp: "7:14",
          description:
            "Dillon Brooks erupted for 11 consecutive Phoenix points — three mid-range jumpers and a pull-up three — slicing Houston's lead to 4 and briefly handing the Suns genuine belief heading into the half.",
          runScore: "52-48 HOU",
          momentum: "away",
          keyPlayer: "Dillon Brooks",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "3:05",
          description:
            "Jabari Smith Jr. hit back-to-back threes and Reed Sheppard added a third from the corner as Houston launched an 18-6 third-quarter run that broke the game open for good, restoring a 16-point cushion the Suns never recovered from.",
          runScore: "91-75 HOU",
          momentum: "home",
          keyPlayer: "Jabari Smith Jr.",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative:
        "Sengun's 35-12-8 masterpiece was never truly threatened after the third-quarter break, but the Suns' combined 63-point effort from Brooks and Booker made the first half genuinely competitive. Houston's answer — balanced, deep, relentless — was the loudest possible statement about where this franchise stands. At 18-5, the Rockets aren't emerging; they've arrived.",
    },
    {
      gameId: "WAS-NYK-20261206",
      teams: { home: "NYK", away: "WAS" },
      finalScore: { home: 112, away: 115 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "5:30",
          description:
            "Anthony Davis imposed his will with a three-possession stretch — a turnaround jumper, an offensive rebound putback, and a mid-post hook — giving Washington a 7-point lead and signaling that the Wizards were not simply here to survive Madison Square Garden.",
          runScore: "49-56 WAS",
          momentum: "away",
          keyPlayer: "Anthony Davis",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "2:18",
          description:
            "New York answered with a 12-4 run fueled by transition buckets and two Knicks threes, reclaiming a 3-point lead entering the fourth and reigniting the home crowd.",
          runScore: "84-81 NYK",
          momentum: "home",
          keyPlayer: "New York Collective",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "1:44",
          description:
            "Davis calmly converted a contested fadeaway over two defenders to put Washington back up 2, then blocked the ensuing Knicks drive attempt — a 4-point swing in under 10 seconds that effectively closed the door.",
          runScore: "112-114 WAS",
          momentum: "away",
          keyPlayer: "Anthony Davis",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Anthony Davis",
          team: "WAS",
          description:
            "Contested fadeaway jumper over two Knicks defenders gives Washington a 2-point lead with under two minutes remaining — the decisive basket in a game that was tied four times in the fourth quarter.",
          timeRemaining: "1:44",
          winProbabilityShift: 31,
        },
        {
          player: "Anthony Davis",
          team: "WAS",
          description:
            "Rejection of a Knicks driving layup attempt immediately after his go-ahead basket, preserving the lead and sending MSG into stunned silence.",
          timeRemaining: "1:36",
          winProbabilityShift: 22,
        },
      ],
      narrative:
        "Madison Square Garden expected a Knicks comfort win and got an Anthony Davis recital instead. The 37-point, 16-rebound performance was the kind that reminds the entire league what Davis looks like at full capacity — a player who can decide a game at both ends with a single possession. Washington's 8-15 record is a footnote when he plays like this; the more relevant number is 115-112 on the road.",
    },
    {
      gameId: "SAC-DEN-20261206",
      teams: { home: "DEN", away: "SAC" },
      finalScore: { home: 115, away: 102 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "3:45",
          description:
            "Jokic orchestrated a 10-0 Denver run with 4 assists and a pull-up three in a two-minute span, establishing the tempo and spacing Sacramento had no structural answer for.",
          runScore: "22-10 DEN",
          momentum: "home",
          keyPlayer: "Nikola Jokic",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "6:00",
          description:
            "Darius Acuff Jr. scored 9 quick points to spark a Sacramento 11-4 response, briefly trimming the deficit to 7 and forcing Denver to refocus before Jokic promptly hit consecutive mid-range jumpers to end the threat.",
          runScore: "77-70 DEN",
          momentum: "away",
          keyPlayer: "Darius Acuff Jr.",
          impact: "notable",
        },
      ],
      clutchPlays: [],
      narrative:
        "Denver never needed its emergency reserves — this was a first-quarter statement that became a methodical chess lesson. Jokic's triple-double was the architecture of a win that was settled before halftime, a reminder that Sacramento's 2-20 record reflects a roster that simply cannot process what Denver's positional continuity demands. The Nuggets didn't blow anyone out; they slowly, inevitably squeezed.",
    },
    {
      gameId: "ORL-CLE-20261206",
      teams: { home: "CLE", away: "ORL" },
      finalScore: { home: 105, away: 118 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "8:10",
          description:
            "Franz Wagner put on a one-man show with 14 second-quarter points — two threes, two drives, and a step-back mid-range — erasing Cleveland's early lead and vaulting Orlando to a 10-point halftime advantage.",
          runScore: "52-62 ORL",
          momentum: "away",
          keyPlayer: "Franz Wagner",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "4:30",
          description:
            "Donovan Mitchell rallied Cleveland with 10 consecutive personal points, cutting the Orlando lead to 5 and momentarily making Rocket Arena believe the Cavs could make it a game.",
          runScore: "79-84 ORL",
          momentum: "home",
          keyPlayer: "Donovan Mitchell",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "9:00",
          description:
            "Orlando responded to Mitchell's run with a 16-6 fourth-quarter opening burst — Desmond Bane hitting two threes, Tristan da Silva adding a corner three — expanding the lead back to 15 and sealing Cleveland's fate.",
          runScore: "91-107 ORL",
          momentum: "away",
          keyPlayer: "Desmond Bane",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative:
        "Wagner's 37-point, 7-rebound, 7-assist performance was the most complete individual effort on a night loaded with star lines, and it was aided by an Orlando supporting cast that refused to let Cleveland's mid-game surge become a storyline. Goga Bitadze's shot-blocking presence made the paint an exclusive zone, and when Mitchell ran out of help, the Magic simply ran away. This win keeps Orlando firmly planted in the Eastern playoff picture.",
    },
    {
      gameId: "LAC-MIN-20261206",
      teams: { home: "MIN", away: "LAC" },
      finalScore: { home: 105, away: 104 },
      swings: [
        {
          quarter: "Q3",
          timestamp: "5:20",
          description:
            "Brandon Ingram took over with 12 third-quarter points, turning a Minnesota 7-point lead into a 2-point LA advantage and shifting all the energy in Target Center toward the visitors' bench.",
          runScore: "74-76 LAC",
          momentum: "away",
          keyPlayer: "Brandon Ingram",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "3:10",
          description:
            "Jonathan Kuminga responded with consecutive mid-range conversions and drew a critical charge on LA's best ball-handler, swinging the lead back to Minnesota by 3 and asserting the plus-19 presence that defined his night.",
          runScore: "101-98 MIN",
          momentum: "home",
          keyPlayer: "Jonathan Kuminga",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Brandon Ingram",
          team: "LAC",
          description:
            "Ingram split the Minnesota defense on a drive-and-floater to cut the Timberwolves lead to 1 with 38 seconds remaining, setting up a frantic final possession.",
          timeRemaining: "0:38",
          winProbabilityShift: 28,
        },
        {
          player: "Terrence Shannon Jr.",
          team: "MIN",
          description:
            "Shannon Jr. stripped the Clippers' inbound receiver on the ensuing possession and was fouled, hitting both free throws to restore a 3-point Minnesota lead and effectively end the game.",
          timeRemaining: "0:22",
          winProbabilityShift: 41,
        },
        {
          player: "Jonathan Kuminga",
          team: "MIN",
          description:
            "Kuminga sealed off LA's final drive attempt with physicality in the paint, forcing a contested, off-balance shot at the buzzer that fell short — the defining defensive moment of the night.",
          timeRemaining: "0:03",
          winProbabilityShift: 35,
        },
      ],
      narrative:
        "One point. That is the entire margin separating a tidy Timberwolves win from a Clippers upset that would have rattled Target Center and scrambled Western Conference narratives. Ingram's 35-point tour de force nearly hijacked the whole evening, but Minnesota's depth — Kuminga, Shannon Jr., Hyland, Lyles — was simply too wide a talent base for a 5-17 LA team to absorb over 48 minutes. Minnesota survives and moves to 18-6. The Clippers can only wonder what might have been.",
    },
    {
      gameId: "LAL-OKC-20261206",
      teams: { home: "OKC", away: "LAL" },
      finalScore: { home: 113, away: 117 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "6:45",
          description:
            "Shai Gilgeous-Alexander orchestrated a 14-4 OKC run with 7 points and 4 assists, turning a 5-point Laker lead into a 5-point Thunder advantage and making Paycom Center feel like a genuine obstacle.",
          runScore: "59-54 OKC",
          momentum: "home",
          keyPlayer: "Shai Gilgeous-Alexander",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "5:00",
          description:
            "Luka Doncic and Austin Reaves combined for 11 of LA's first 13 fourth-quarter points, reclaiming the lead and demonstrating the Lakers' star-level closing ability that separates them from their hosts.",
          runScore: "101-104 LAL",
          momentum: "away",
          keyPlayer: "Luka Doncic",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "1:12",
          description:
            "Ziaire Williams buried a corner three off a Doncic drive-and-kick to extend the Laker lead to 4, a crushing blow that made OKC's late foul-game arithmetic nearly impossible to solve.",
          runScore: "110-114 LAL",
          momentum: "away",
          keyPlayer: "Ziaire Williams",
          impact: "significant",
        },
      ],
      clutchPlays: [
        {
          player: "Luka Doncic",
          team: "LAL",
          description:
            "Doncic hit a step-back three from the top of the key over Gilgeous-Alexander to push LA's lead to 5 with 2:30 remaining — a bucket that demanded an OKC answer they couldn't produce.",
          timeRemaining: "2:30",
          winProbabilityShift: 29,
        },
        {
          player: "Austin Reaves",
          team: "LAL",
          description:
            "Reaves converted both free throws under maximum pressure to close out the game, running his fourth-quarter point total to 10 and cementing his status as LA's most reliable clutch complement to Doncic.",
          timeRemaining: "0:18",
          winProbabilityShift: 18,
        },
      ],
      narrative:
        "Oklahoma City offered everything a home crowd could ask for — Gilgeous-Alexander's 13 assists choreographed relentless offensive invention, and Jared McCain's shooting kept the margin honest all night. But the Lakers' closing execution was simply a tier above. Doncic's step-back three with 2:30 remaining was the shot that broke OKC's spirit, and Reaves was ice at the line in the final seconds. At 18-5, Los Angeles is building a résumé that demands serious championship consideration.",
    },
    {
      gameId: "MIL-UTA-20261206",
      teams: { home: "UTA", away: "MIL" },
      finalScore: { home: 136, away: 109 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "5:00",
          description:
            "Utah's young core detonated out of the gate — Darryn Peterson, Ace Bailey, and Keyonte George combined for 19 first-quarter points as the Jazz ran Milwaukee ragged in transition, building a 16-point lead before the period was half over.",
          runScore: "32-16 UTA",
          momentum: "home",
          keyPlayer: "Darryn Peterson",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "7:00",
          description:
            "Tyler Herro hit three consecutive threes to open the second half, trimming the deficit to 14 and briefly injecting life into a Milwaukee bench that had otherwise been invisible all evening.",
          runScore: "79-93 UTA",
          momentum: "away",
          keyPlayer: "Tyler Herro",
          impact: "notable",
        },
        {
          quarter: "Q3",
          timestamp: "3:30",
          description:
            "Jaxson Hayes answered Herro's run with 8 straight Utah points — two dunks off offensive rebounds and a midpost jumper — expanding the lead back to 22 and extinguishing any realistic comeback scenario for the Bucks.",
          runScore: "101-79 UTA",
          momentum: "home",
          keyPlayer: "Jaxson Hayes",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative:
        "Four players scoring 18 or more points on a team rebuilding with youth is not an accident — it's evidence of something genuinely interesting happening in Salt Lake City. Utah's energy, pace, and collective confidence were overwhelming for a Milwaukee team that is quietly becoming one of the league's most concerning franchises at 5-19. Darryn Peterson's plus-29 is the kind of number that belongs in a playoff context, not a rebuild. The Jazz are not ready to compete for a title, but they are absolutely ready to ruin your night.",
    },
  ],
};