// Momentum Engine — Real-time narrative momentum shifts
// Last updated: December 1, 2026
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
  generatedDate: "2026-12-01",
  date: "December 1, 2026",
  gameOfTheNight: "LAL-HOU-20261130",
  topClutchPerformer: {
    player: "Alperen Sengun",
    team: "HOU",
    clutchRating: 91,
    description: "Sengun orchestrated Houston's late push with 8 assists and timely scoring as the Rockets held off the Lakers 110-105 in the night's marquee matchup. His ability to manipulate the paint while drawing doubles and finding cutters proved uncrackable when the game was on the line.",
  },
  games: [
    {
      gameId: "DEN-DET-20261130",
      teams: { home: "DET", away: "DEN" },
      finalScore: { home: 112, away: 99 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "4:22",
          description: "John Collins drains back-to-back threes on consecutive possessions to ignite Detroit early, forcing a Denver timeout with the Pistons up 22-11.",
          runScore: "11-0 DET run",
          momentum: "home",
          keyPlayer: "John Collins",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "6:51",
          description: "Nikola Jokic strings together a personal 8-0 run with two mid-range jumpers and a driving and-one to trim the deficit to single digits, briefly injecting life into Denver's bench.",
          runScore: "8-2 DEN run",
          momentum: "away",
          keyPlayer: "Nikola Jokic",
          impact: "notable",
        },
        {
          quarter: "Q3",
          timestamp: "1:14",
          description: "Collins answers Jokic's surge with his fifth three-pointer of the night, pushing the lead back to 15 and effectively ending Denver's last realistic window to win.",
          runScore: "13-3 DET run",
          momentum: "home",
          keyPlayer: "John Collins",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "Detroit didn't win this game in the fourth quarter — it was won in the perimeter laboratory that John Collins turned Little Caesars Arena into. Collins torched Denver's drop coverage six times from deep while Isaiah Joe's triple-double quietly dismantled every defensive rotation the Nuggets attempted. Tyus Jones' minus-23 differential was the autopsy report on a Denver unit that never found an answer to Detroit's spacing.",
    },
    {
      gameId: "SAS-MIL-20261130",
      teams: { home: "MIL", away: "SAS" },
      finalScore: { home: 132, away: 125 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "7:03",
          description: "San Antonio rattles off a 14-4 run on the back of Julian Champagnie's three consecutive baskets and a Stephon Castle transition slam, seizing a 10-point lead and threatening to make this a statement road win.",
          runScore: "14-4 SAS run",
          momentum: "away",
          keyPlayer: "Stephon Castle",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "3:40",
          description: "Milwaukee erupts with a 17-5 run as Ryan Rollins hits three-straight threes and Kel'el Ware takes over the paint, turning a 7-point deficit into a 10-point Bucks lead.",
          runScore: "17-5 MIL run",
          momentum: "home",
          keyPlayer: "Ryan Rollins",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "5:18",
          description: "Devin Vassell erupts for 6 points in 90 seconds and dishes two assists to pull San Antonio within 5, forcing Milwaukee to tighten rotations and burn their final timeout.",
          runScore: "10-3 SAS run",
          momentum: "away",
          keyPlayer: "Devin Vassell",
          impact: "significant",
        },
      ],
      clutchPlays: [
        {
          player: "Ryan Rollins",
          team: "MIL",
          description: "Rollins drills a step-back three from the left wing over a closing Castle to push Milwaukee's lead back to 8 with 3:12 remaining, puncturing San Antonio's comeback momentum.",
          timeRemaining: "3:12",
          winProbabilityShift: 22,
        },
        {
          player: "Stephon Castle",
          team: "SAS",
          description: "Castle converts an and-one layup through contact to trim the deficit to 5 with 2:04 left, but the Bucks held their composure and San Antonio could not get closer.",
          timeRemaining: "2:04",
          winProbabilityShift: -14,
        },
      ],
      narrative: "Nobody in the building expected Milwaukee to hand San Antonio its first real scare of the season, but the 4-18 Bucks played with a desperation that the 17-5 Spurs simply weren't prepared for. Stephon Castle was everything advertised — 27 points, 11 boards, 8 assists, and 2 blocks — and yet Milwaukee's wave of shooters simply couldn't be contained. This is the signature win a floundering Bucks franchise needed to remember it has a pulse.",
    },
    {
      gameId: "NOP-SAC-20261130",
      teams: { home: "SAC", away: "NOP" },
      finalScore: { home: 105, away: 113 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "9:12",
          description: "Zion Williamson takes over the second quarter with 10 consecutive New Orleans points on two power drives and a mid-range jumper, pushing the Pelicans from tied at 28 to a 10-point advantage.",
          runScore: "12-2 NOP run",
          momentum: "away",
          keyPlayer: "Zion Williamson",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "4:55",
          description: "Darius Acuff Jr. responds with a stunning personal 10-2 blitz for Sacramento, slashing to the rim and hitting two pull-up jumpers to bring the Kings within 4 and rattle the Pelicans.",
          runScore: "10-2 SAC run",
          momentum: "home",
          keyPlayer: "Darius Acuff Jr.",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "7:30",
          description: "DeAndre Jordan anchors a New Orleans run as Zion and Jeremiah Fears pick apart Sacramento's tired defense, extending the Pelicans' lead to double digits and slamming the door.",
          runScore: "14-4 NOP run",
          momentum: "away",
          keyPlayer: "Zion Williamson",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "Zion Williamson looked like the unstoppable force the league once feared, turning Golden 1 Center into his personal highlight reel with 34 points and 12 rebounds. Darius Acuff Jr.'s 32-point night gave Sacramento a window in the third, but the Kings at 2-18 simply cannot manufacture enough stops when a healthy Zion is operating in full flow. DeAndre Jordan's plus-18 differential off the bench was the quiet enforcer stat that defined New Orleans' closing authority.",
    },
    {
      gameId: "WAS-CHA-20261130",
      teams: { home: "CHA", away: "WAS" },
      finalScore: { home: 115, away: 103 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "2:30",
          description: "Coby White connects on four first-quarter threes to give Charlotte a 12-point lead before the opening period even ends, forcing Washington to abandon its defensive game plan entirely.",
          runScore: "16-4 CHA run",
          momentum: "home",
          keyPlayer: "Coby White",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "5:20",
          description: "Trae Young engineers a Washington counter-run with back-to-back threes and a floater, cutting Charlotte's lead to 6 and briefly making Spectrum Center nervous.",
          runScore: "12-4 WAS run",
          momentum: "away",
          keyPlayer: "Trae Young",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "8:44",
          description: "Brandon Miller and Christian Anderson combine for 9 quick points to push the Charlotte lead back to 15, with Anderson's plus-18 differential defining the bench unit's ruthless efficiency.",
          runScore: "13-3 CHA run",
          momentum: "home",
          keyPlayer: "Brandon Miller",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Coby White's seven-triple eruption turned Spectrum Center into a shooting gallery that Washington had no answer for, and by the time Trae Young found his rhythm in the third quarter the deficit was already structural. Charlotte's bench depth, exemplified by Christian Anderson's invisible-but-devastating plus-18 shift, underscored that this Hornets team has real connective tissue beyond its stars. Bilal Coulibaly's minus-22 differential was the final verdict on a Washington road night that unraveled inside the game's first four minutes.",
    },
    {
      gameId: "BOS-DAL-20261130",
      teams: { home: "DAL", away: "BOS" },
      finalScore: { home: 101, away: 125 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "10:00",
          description: "Boston opens the second quarter on a 15-2 blitz fueled by Payton Pritchard hitting three consecutive threes and Jayson Tatum threading passes into every Dallas rotation gap.",
          runScore: "15-2 BOS run",
          momentum: "away",
          keyPlayer: "Payton Pritchard",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "6:10",
          description: "Cooper Flagg ignites a brief Dallas run with a driving dunk and two mid-range jumpers to trim the deficit to 14, but Boston's defense tightened immediately and snuffed out any further momentum.",
          runScore: "8-2 DAL run",
          momentum: "home",
          keyPlayer: "Cooper Flagg",
          impact: "notable",
        },
        {
          quarter: "Q3",
          timestamp: "1:55",
          description: "Tatum delivers a clinic in the game's final minutes of relevance — back-to-back assists off the dribble handoff followed by a step-back two — pushing the Boston lead to 28 and triggering Dallas bench rotations.",
          runScore: "18-4 BOS run",
          momentum: "away",
          keyPlayer: "Jayson Tatum",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "Boston arrived in Dallas with something to prove after a San Antonio setback, and what followed was one of the most complete road performances of the season. Tatum's plus-27 differential as the engine of a team-first offensive masterpiece rendered Cooper Flagg's 17-point, 4-steal effort a footnote — Flagg's minus-31 was the starkest number on any box score last night. The Celtics buried Dallas under a hailstorm of threes and ball movement that felt less like a basketball game and more like a tactical demolition.",
    },
    {
      gameId: "LAL-HOU-20261130",
      teams: { home: "HOU", away: "LAL" },
      finalScore: { home: 110, away: 105 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "5:33",
          description: "Los Angeles strings together a 13-2 run to seize a 7-point halftime lead, with Sandro Mamukelashvili providing an unexpected spark by hitting three-of-three from deep in a two-minute burst.",
          runScore: "13-2 LAL run",
          momentum: "away",
          keyPlayer: "Sandro Mamukelashvili",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "4:18",
          description: "Alperen Sengun orchestrates a 14-5 Houston answer, posting up and finding cutters relentlessly while Amen Thompson converts two and-ones in transition to flip the lead back to Houston by 2.",
          runScore: "14-5 HOU run",
          momentum: "home",
          keyPlayer: "Alperen Sengun",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "2:51",
          description: "Jabari Smith Jr. seals the Toyota Center with a turnaround jumper and Sengun's free throws as the Rockets survive a last-minute Los Angeles push to take the season series lead.",
          runScore: "8-3 HOU run",
          momentum: "home",
          keyPlayer: "Alperen Sengun",
          impact: "significant",
        },
      ],
      clutchPlays: [
        {
          player: "Alperen Sengun",
          team: "HOU",
          description: "Sengun draws a double-team in the paint and whips a no-look pass to a cutting Amen Thompson for a layup with 3:44 remaining, pushing Houston's lead to 6 and forcing Los Angeles into foul mode.",
          timeRemaining: "3:44",
          winProbabilityShift: 19,
        },
        {
          player: "Sandro Mamukelashvili",
          team: "LAL",
          description: "Mamukelashvili pulls up for a corner three to trim the deficit to 3 with 1:28 left, briefly reigniting Los Angeles hope before Houston's free-throw execution closed it out.",
          timeRemaining: "1:28",
          winProbabilityShift: -11,
        },
      ],
      narrative: "In a clash between two 16-5 giants, the difference was Alperen Sengun's ability to weaponize the double-team and turn Los Angeles' aggression against itself. Houston's third-quarter surge — 14-5 built entirely on Sengun's IQ and Thompson's motor — erased a halftime deficit and established the margin the Rockets would protect to the final buzzer. At 16-5, Houston now holds the tiebreaker over Los Angeles and legitimate claim to the West's most imposing team.",
    },
    {
      gameId: "OKC-BRK-20261130",
      teams: { home: "BRK", away: "OKC" },
      finalScore: { home: 101, away: 109 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "7:14",
          description: "Shai Gilgeous-Alexander engineers a 12-3 Oklahoma City run with two mid-range pull-ups and a drive-and-dish to Alex Caruso, pushing the Thunder from down 4 to up 5 at Barclays Center.",
          runScore: "12-3 OKC run",
          momentum: "away",
          keyPlayer: "Shai Gilgeous-Alexander",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "5:00",
          description: "Michael Porter Jr. catches fire from three to fuel a Brooklyn counter-surge, hitting three consecutive long balls to trim OKC's lead to 2 and energize the Barclays crowd.",
          runScore: "11-3 BRK run",
          momentum: "home",
          keyPlayer: "Michael Porter Jr.",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "5:30",
          description: "SGA responds to Brooklyn's push with 7 straight personal points including a step-back three and a free-throw pair, restoring the Thunder's cushion to 9 with Jared McCain adding a dagger mid-range jumper.",
          runScore: "13-4 OKC run",
          momentum: "away",
          keyPlayer: "Shai Gilgeous-Alexander",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Shai Gilgeous-Alexander",
          team: "OKC",
          description: "SGA isolates Julius Randle on the left elbow, pump-fakes him into the air, and draws two free throws with 4:48 remaining to push the Thunder lead to 10 and effectively ice the game.",
          timeRemaining: "4:48",
          winProbabilityShift: 18,
        },
        {
          player: "Michael Porter Jr.",
          team: "BRK",
          description: "Porter rises over Alex Caruso for a contested three to trim the deficit to 7 with 2:11 left, but Oklahoma City answered immediately with a Caruso steal to end Brooklyn's last comeback bid.",
          timeRemaining: "2:11",
          winProbabilityShift: -9,
        },
      ],
      narrative: "Brooklyn gave the Thunder genuine resistance through three quarters as Michael Porter Jr. reminded everyone what a fully locked-in performance from him looks like, but Shai Gilgeous-Alexander's fourth-quarter authority was simply on a different tier. SGA's 31-point, 6-assist night came with the kind of defensive gravitational pull that warped Brooklyn's spacing on every possession and left Julius Randle and Porter Jr. stranded without clean looks when it mattered most. Alex Caruso's 3-steal, plus-13 night quietly encapsulated everything that makes Oklahoma City a genuine championship conversation team.",
    },
  ],
};