// Momentum Engine — Real-time narrative momentum shifts
// Last updated: December 21, 2026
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
  generatedDate: "2026-12-21",
  date: "December 21, 2026",
  gameOfTheNight: "HOU-TOR-20261220",
  topClutchPerformer: {
    player: "Jayson Tatum",
    team: "BOS",
    clutchRating: 94,
    description: "Tatum delivered back-to-back clutch buckets in the final 2:30 to hold off a ferocious Detroit comeback, finishing with 35 points and refusing to let the Celtics' lead evaporate at TD Garden.",
  },
  games: [
    {
      gameId: "SAC-MIA-20261220",
      teams: { home: "MIA", away: "SAC" },
      finalScore: { home: 119, away: 107 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "4:22",
          description: "Giannis Antetokounmpo opened the game with back-to-back dunks and a block that led to a fastbreak layup, forcing Sacramento into an early timeout with Miami ahead 18-7.",
          runScore: "11-0 MIA run",
          momentum: "home",
          keyPlayer: "Giannis Antetokounmpo",
          impact: "significant",
        },
        {
          quarter: "Q2",
          timestamp: "7:14",
          description: "Darius Acuff Jr. answered with a 9-2 Sacramento burst, hitting a stepback three and threading three consecutive dimes to cut the deficit to single digits and stir life into the Kings.",
          runScore: "9-2 SAC run",
          momentum: "away",
          keyPlayer: "Darius Acuff Jr.",
          impact: "notable",
        },
        {
          quarter: "Q3",
          timestamp: "3:05",
          description: "Bam Adebayo and Giannis combined for 14 straight Miami points to shatter any remaining Sacramento hope, with Bam's turnaround jumper over Sabonis punctuating a dominant third quarter.",
          runScore: "14-2 MIA run",
          momentum: "home",
          keyPlayer: "Bam Adebayo",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "This was a coronation more than a contest. Giannis and Bam operating in tandem inside created a nightmare matchup Sacramento had no blueprint for, and once the third quarter eviscerated whatever momentum Acuff Jr. had conjured, the outcome was never in doubt. Miami's frontcourt dominance — 63 combined points from two centers — served as a blueprint for what this team can be at its ceiling.",
    },
    {
      gameId: "OKC-ATL-20261220",
      teams: { home: "ATL", away: "OKC" },
      finalScore: { home: 110, away: 120 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "5:48",
          description: "Onyeka Okongwu erupted with three consecutive three-pointers to give Atlanta an unlikely 8-point lead, sending State Farm Arena into a frenzy and briefly rattling OKC's composure.",
          runScore: "12-3 ATL run",
          momentum: "home",
          keyPlayer: "Onyeka Okongwu",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "2:31",
          description: "Shai Gilgeous-Alexander responded with 11 third-quarter points including a stepback mid-range that gave OKC the lead for good, while Jared McCain drained back-to-back threes to push the margin to double digits.",
          runScore: "17-6 OKC run",
          momentum: "away",
          keyPlayer: "Shai Gilgeous-Alexander",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "6:10",
          description: "Isaiah Hartenstein sealed Atlanta's fate with consecutive offensive rebounds and put-backs, extending OKC's lead to 15 and draining the remaining clock and crowd energy.",
          runScore: "8-2 OKC run",
          momentum: "away",
          keyPlayer: "Isaiah Hartenstein",
          impact: "notable",
        },
      ],
      clutchPlays: [],
      narrative: "Atlanta's Okongwu gave the Hawks a genuine path to an upset, turning into an unlikely perimeter threat and energizing a crowd that had reason to believe. But SGA's surgical third-quarter takeover was a reminder of the gap between good players and elite ones — once he locked in, the Thunder's depth did the rest and the margin never threatened again.",
    },
    {
      gameId: "SAS-NOP-20261220",
      teams: { home: "NOP", away: "SAS" },
      finalScore: { home: 96, away: 109 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "2:17",
          description: "Victor Wembanyama imposed his will early with 10 first-quarter points and 2 blocks, one of which led to a Stephon Castle transition three that put San Antonio ahead by 12 before the first break.",
          runScore: "14-4 SAS run",
          momentum: "away",
          keyPlayer: "Victor Wembanyama",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "4:50",
          description: "Zion Williamson briefly sparked New Orleans with 7 consecutive points to trim the deficit to 8, drawing the Smoothie King crowd back into the game before Devin Vassell silenced them with a step-back three.",
          runScore: "7-2 NOP run",
          momentum: "home",
          keyPlayer: "Zion Williamson",
          impact: "notable",
        },
      ],
      clutchPlays: [],
      narrative: "The Spurs' machine-like efficiency was on full display in New Orleans, with Wembanyama's two-way dominance setting a tone that the Pelicans' offense — however willing — simply couldn't match. Stephon Castle's orchestration with a +25 differential was the quiet engine beneath the highlights, and San Antonio's league-best 24-6 record increasingly looks less like a surprise and more like destiny.",
    },
    {
      gameId: "DET-BOS-20261220",
      teams: { home: "BOS", away: "DET" },
      finalScore: { home: 118, away: 115 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "8:03",
          description: "Paul George caught fire from deep with three first-half threes in four minutes, pushing Boston to a 17-point lead and appearing to put the game safely out of reach for Detroit.",
          runScore: "13-2 BOS run",
          momentum: "home",
          keyPlayer: "Paul George",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "5:44",
          description: "Daniss Jenkins orchestrated a stunning 19-6 Detroit surge with 11 personal points, cutting Boston's lead to 2 and silencing TD Garden as the Pistons sensed a massive road upset within reach.",
          runScore: "19-6 DET run",
          momentum: "away",
          keyPlayer: "Daniss Jenkins",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "1:52",
          description: "Jayson Tatum answered Detroit's charge with a pull-up jumper and a drive-and-finish through contact, restoring Boston's cushion and steadying a crowd that had grown genuinely nervous.",
          runScore: "7-2 BOS run",
          momentum: "home",
          keyPlayer: "Jayson Tatum",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Jayson Tatum",
          team: "BOS",
          description: "Tatum hit a contested pull-up jumper from the elbow to extend the lead to 4 with 1:52 remaining, then converted a tough and-one layup 20 seconds later to effectively ice the game after Detroit had clawed within 2.",
          timeRemaining: "1:32",
          winProbabilityShift: 28,
        },
        {
          player: "Daniss Jenkins",
          team: "DET",
          description: "Jenkins hit back-to-back floaters in traffic to bring Detroit within 2, triggering a Boston timeout and sending the TD Garden crowd into an anxious silence.",
          timeRemaining: "2:45",
          winProbabilityShift: -19,
        },
        {
          player: "Mitchell Robinson",
          team: "BOS",
          description: "Robinson snared a critical offensive rebound off a Tatum miss and immediately put it back with 48 seconds left, all but sealing Boston's survival against the relentless Pistons.",
          timeRemaining: "0:48",
          winProbabilityShift: 22,
        },
      ],
      narrative: "Boston earned every point of this win, as Detroit's late-game identity — scrappy, physical, and endlessly resilient — nearly ripped the floor out from under the Celtics on their own parquet. Tatum's clutch gene was the difference between a comfortable win and a historic collapse, and the Pistons, now 16-12, served notice that no road trip is a given against them.",
    },
    {
      gameId: "GSW-MIL-20261220",
      teams: { home: "MIL", away: "GSW" },
      finalScore: { home: 101, away: 116 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "6:22",
          description: "Stephen Curry dropped 13 second-quarter points including three triples, turning a close game into a double-digit Golden State lead and leaving Milwaukee's defense searching for answers it didn't have.",
          runScore: "16-5 GSW run",
          momentum: "away",
          keyPlayer: "Stephen Curry",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "3:40",
          description: "Yaxel Lendeborg erupted off the Golden State bench with 14 third-quarter points on pure efficiency, burying Milwaukee's slim hope of a comeback and sending the Fiserv Forum crowd toward the exits.",
          runScore: "12-4 GSW run",
          momentum: "away",
          keyPlayer: "Yaxel Lendeborg",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "The Bucks are in a full-blown crisis at 5-25, and Golden State provided no mercy on the road. Curry's second-quarter clinic was a masterclass in how to suffocate a struggling team's confidence — once the lead swelled past 15, Lendeborg's breakout third quarter rendered the final 12 minutes entirely academic.",
    },
    {
      gameId: "IND-LAC-20261220",
      teams: { home: "LAC", away: "IND" },
      finalScore: { home: 124, away: 132 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "4:11",
          description: "Max Strus caught fire off the Clippers bench with five consecutive made threes in a seven-minute stretch, shocking Indiana and flipping a 9-point Pacers lead into a brief LA advantage.",
          runScore: "18-6 LAC run",
          momentum: "home",
          keyPlayer: "Max Strus",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "5:55",
          description: "Andrew Nembhard reasserted Indiana's control with 9 straight assists in a 16-4 run, threading pocket passes through the Clippers' scrambling defense and restoring a double-digit Pacers lead.",
          runScore: "16-4 IND run",
          momentum: "away",
          keyPlayer: "Andrew Nembhard",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "3:20",
          description: "Indiana's depth wore the Clippers down in the final frame, with Ivica Zubac unable to hold the defensive fort alone as the Pacers continuously found open cutters and the lead grew to 12.",
          runScore: "10-4 IND run",
          momentum: "away",
          keyPlayer: "Andrew Nembhard",
          impact: "notable",
        },
      ],
      clutchPlays: [],
      narrative: "Max Strus was a flamethrower in the second quarter and briefly made this look like a Clippers statement game, but Indiana's systemic depth is a kind of relentlessness that individual heroics can't sustain against. The Clippers at 5-22 are a team built for a future that hasn't arrived yet, and the Pacers — to their credit — remain dangerous regardless of their own inconsistent record.",
    },
    {
      gameId: "PHX-MEM-20261220",
      teams: { home: "MEM", away: "PHX" },
      finalScore: { home: 96, away: 105 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "7:30",
          description: "Cedric Coward electrified Memphis with 15 first-half points on three deep threes, staking the Grizzlies to a 10-point lead and threatening to embarrass a Phoenix team fighting toward .500.",
          runScore: "14-5 MEM run",
          momentum: "home",
          keyPlayer: "Cedric Coward",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "4:18",
          description: "Devin Booker took over with an 11-point personal run across a 5-minute stretch, punctuated by a mid-range pull-up over two defenders that tied the game and visibly deflated the FedExForum crowd.",
          runScore: "13-4 PHX run",
          momentum: "away",
          keyPlayer: "Devin Booker",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "5:00",
          description: "With Memphis' offense stalling and Isaiah Stewart mired in foul trouble, Phoenix turned defense into offense with two Booker steals leading directly to 6 transition points and a lead they would never relinquish.",
          runScore: "10-3 PHX run",
          momentum: "away",
          keyPlayer: "Devin Booker",
          impact: "significant",
        },
      ],
      clutchPlays: [
        {
          player: "Devin Booker",
          team: "PHX",
          description: "Booker read a Memphis passing lane, picked off the entry pass, and finished the transition layup to push Phoenix ahead by 7 with 4:12 left — the defining moment that broke Memphis' spirit.",
          timeRemaining: "4:12",
          winProbabilityShift: 24,
        },
      ],
      narrative: "Cedric Coward's incandescent first half was genuine, but Devin Booker performing at a +21 differential is a force multiplier that few teams can survive. Memphis' offense ran out of answers in the fourth quarter — Isaiah Stewart's -23 differential captured the defensive unraveling — and Booker turned every loose ball into a dagger, dragging Phoenix to exactly .500 with authority.",
    },
    {
      gameId: "UTA-CLE-20261220",
      teams: { home: "CLE", away: "UTA" },
      finalScore: { home: 119, away: 115 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "5:15",
          description: "Ace Bailey exploded for 11 second-quarter points with three bombs from deep, flipping a 7-point Cleveland lead into a 4-point Utah advantage and announcing himself as a genuine problem for the Cavaliers.",
          runScore: "14-4 UTA run",
          momentum: "away",
          keyPlayer: "Ace Bailey",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "3:30",
          description: "Donovan Mitchell answered Bailey's heroics with 12 third-quarter points and James Harden orchestrated Cleveland's half-court offense to perfection, pushing the Cavs back ahead by 8 heading to the final frame.",
          runScore: "17-7 CLE run",
          momentum: "home",
          keyPlayer: "Donovan Mitchell",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "2:08",
          description: "Keyonte George and Jaxson Hayes combined to trim Cleveland's lead to 2 in a frantic four-minute sequence, with Hayes converting back-to-back post moves that had Rocket Arena holding its breath.",
          runScore: "11-5 UTA run",
          momentum: "away",
          keyPlayer: "Keyonte George",
          impact: "significant",
        },
      ],
      clutchPlays: [
        {
          player: "Donovan Mitchell",
          team: "CLE",
          description: "Mitchell drained a step-back three with the shot clock expiring and 2:08 remaining to push Cleveland back up by 5, answering Utah's furious run and leveraging the crowd's anxiety into fuel.",
          timeRemaining: "2:08",
          winProbabilityShift: 26,
        },
        {
          player: "Keyonte George",
          team: "UTA",
          description: "George threaded a no-look bounce pass to Hayes for a layup that cut the Cleveland lead to 2 with 3:15 left, capping an 8-2 Utah run that made Rocket Arena genuinely nervous.",
          timeRemaining: "3:15",
          winProbabilityShift: -18,
        },
        {
          player: "James Harden",
          team: "CLE",
          description: "Harden drew a critical charge on a Jaxson Hayes drive with 1:14 remaining, stopping Utah's momentum dead and allowing Cleveland to run clock on the ensuing possession.",
          timeRemaining: "1:14",
          winProbabilityShift: 21,
        },
      ],
      narrative: "Utah's young core refused to be buried, with Bailey's shooting and George's playmaking manufacturing a fourth-quarter scare that made this feel like far more than a 4-point game on the final buzzer. But Mitchell's step-back three in the clutch — his fifth from deep on the night — was the kind of shot that separates playoff teams from developing ones, and Cleveland survived a genuine anxiety attack to stay above water at 12-17.",
    },
    {
      gameId: "WAS-BRK-20261220",
      teams: { home: "BRK", away: "WAS" },
      finalScore: { home: 105, away: 102 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "6:44",
          description: "Anthony Davis imposed himself with 8 consecutive Washington points inside, giving the Wizards a 7-point lead and daring Brooklyn to find a big-man answer they simply didn't have on the roster.",
          runScore: "10-3 WAS run",
          momentum: "away",
          keyPlayer: "Anthony Davis",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "4:02",
          description: "Trey Murphy III heated up from deep, nailing three consecutive threes in four minutes to swing the momentum entirely, with Mikel Brown Jr. adding to the onslaught as Brooklyn seized a 9-point lead.",
          runScore: "18-5 BRK run",
          momentum: "home",
          keyPlayer: "Trey Murphy III",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "3:30",
          description: "Trae Young ripped off 9 fourth-quarter points to bring Washington within 3 with 3:30 remaining, forcing Brooklyn timeouts and threatening to send the Wizards home with a comeback win.",
          runScore: "12-4 WAS run",
          momentum: "away",
          keyPlayer: "Trae Young",
          impact: "significant",
        },
      ],
      clutchPlays: [
        {
          player: "Trey Murphy III",
          team: "BRK",
          description: "Murphy knocked down an ice-cold corner three with 2:51 left to push Brooklyn back to 6 after Washington had trimmed it to 3, using the same shooting stroke that had broken Washington open in the third.",
          timeRemaining: "2:51",
          winProbabilityShift: 23,
        },
        {
          player: "Julius Randle",
          team: "BRK",
          description: "Randle absorbed a hard foul driving to the basket with 1:28 left and made both free throws to extend the Brooklyn lead to 5, providing the veteran steadiness Brooklyn needed down the stretch.",
          timeRemaining: "1:28",
          winProbabilityShift: 18,
        },
        {
          player: "Trae Young",
          team: "WAS",
          description: "Young hit a contested floater to bring Washington within 3 at the 3:30 mark, triggering a Brooklyn timeout and briefly making Barclays Center an uncomfortable place.",
          timeRemaining: "3:30",
          winProbabilityShift: -15,
        },
      ],
      narrative: "Washington's bench differential killed them in the third quarter, but Trae Young's fourth-quarter brilliance gave the Wizards a legitimate window the box score doesn't quite capture. Brooklyn's Murphy and Randle provided just enough veteran composure in the final three minutes — a 10-18 team discovering what it looks like to close out a close game, one nervous possession at a time.",
    },
    {
      gameId: "HOU-TOR-20261220",
      teams: { home: "TOR", away: "HOU" },
      finalScore: { home: 108, away: 106 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "7:11",
          description: "Alperen Sengun orchestrated a 13-4 Houston run with 7 direct points and three assists, pushing the Rockets to a 10-point advantage and reinforcing their status as a 21-8 road powerhouse.",
          runScore: "13-4 HOU run",
          momentum: "away",
          keyPlayer: "Alperen Sengun",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "5:22",
          description: "Ja'Kobe Walter came off the Toronto bench like a lightning bolt, hitting three threes and sparking a 16-5 Raptors run that erased Houston's lead entirely and gave Scotiabank Arena its loudest moment of the season.",
          runScore: "16-5 TOR run",
          momentum: "home",
          keyPlayer: "Ja'Kobe Walter",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "1:44",
          description: "With Toronto clinging to a 2-point lead, Immanuel Quickley sliced through Houston's defense for a floater and then immediately deflected a Fred VanVleet pass, forcing a turnover that Toronto converted into the dagger free throws.",
          runScore: "5-1 TOR run",
          momentum: "home",
          keyPlayer: "Immanuel Quickley",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Immanuel Quickley",
          team: "TOR",
          description: "Quickley hit a floating runner off the glass with 1:44 left to push Toronto ahead by 4, then deflected a Houston pass 12 seconds later — a two-possession swing that effectively sealed the upset.",
          timeRemaining: "1:44",
          winProbabilityShift: 31,
        },
        {
          player: "Alperen Sengun",
          team: "HOU",
          description: "Sengun converted a post move with contact to cut Toronto's lead to 2 with 2:30 left, giving Houston a puncher's chance before Quickley's sequence took the air out of the comeback.",
          timeRemaining: "2:30",
          winProbabilityShift: -22,
        },
        {
          player: "Ja'Kobe Walter",
          team: "TOR",
          description: "Walter's +19 differential was forged in the third quarter when he drained three consecutive threes to erase a 10-point Houston lead, turning what felt like a certain Rockets win into Toronto's biggest moment of the season.",
          timeRemaining: "5:22",
          winProbabilityShift: 29,
        },
      ],
      narrative: "This was the night's masterpiece — a 21-8 Houston team that had every reason to expect a road win walked into Scotiabank Arena and found a Toronto squad unwilling to audition for a supporting role. Ja'Kobe Walter's third-quarter eruption was the narrative pivot, and Quickley's cold-blooded final minute was the period at the end of the most exciting sentence the Raptors have written all season. Houston's costly road loss in a tight Eastern Conference race will sting well past Christmas.",
    },
  ],
};