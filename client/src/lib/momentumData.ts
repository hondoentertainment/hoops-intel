// Momentum Engine — Real-time narrative momentum shifts
// Last updated: November 30, 2026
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
  generatedDate: "2026-11-30",
  date: "November 30, 2026",
  gameOfTheNight: "LAC-GSW-20261129",
  topClutchPerformer: {
    player: "Yaxel Lendeborg",
    team: "GSW",
    clutchRating: 94,
    description: "With Golden State clinging to a two-point lead in the final minute, Lendeborg converted a critical and-one, then locked up the Clippers' final possession to seal a 105-103 edge-of-your-seat win at Chase Center.",
  },
  games: [
    {
      gameId: "BOS-SAS-20261129",
      teams: { home: "SAS", away: "BOS" },
      finalScore: { home: 126, away: 105 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "3:41",
          description: "Wembanyama opened the scoring barrage with back-to-back blocks converted into fast-break layups, igniting a 12-2 Spurs run that set the tone before Boston could find its footing.",
          runScore: "22-10",
          momentum: "home",
          keyPlayer: "Victor Wembanyama",
          impact: "significant",
        },
        {
          quarter: "Q2",
          timestamp: "7:15",
          description: "Boston trimmed the deficit to 8 on a Pritchard three-point play, but Stephon Castle answered with consecutive pull-up jumpers and a no-look dish to Harper to push the lead back to 16 heading into the half.",
          runScore: "62-46",
          momentum: "home",
          keyPlayer: "Stephon Castle",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "4:22",
          description: "Wembanyama authored a jaw-dropping 90-second stretch — a mid-range jumper, a chase-down block, and a one-handed dunk — turning a competitive third quarter into a rout and triggering a 14-4 Spurs run that broke the game open for good.",
          runScore: "98-72",
          momentum: "home",
          keyPlayer: "Victor Wembanyama",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "This was a coronation more than a basketball game. Victor Wembanyama didn't just outplay Boston — he systematically dismantled one of the East's most experienced rosters on both ends of the floor, finishing with 40 points and 7 blocks to announce the Spurs' arrival as a genuine title contender. San Antonio at 17-4 is no longer a surprise story; they are the NBA's standard.",
    },
    {
      gameId: "DEN-TOR-20261129",
      teams: { home: "TOR", away: "DEN" },
      finalScore: { home: 118, away: 105 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "5:08",
          description: "Jokic engineered an early 9-2 Denver run, scoring 7 himself, but Scottie Barnes answered with a ferocious 11-point personal run to close the quarter and flip momentum back to Toronto.",
          runScore: "28-26",
          momentum: "home",
          keyPlayer: "Scottie Barnes",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "2:30",
          description: "Quickley's relentless pick-and-roll pressure generated three straight layup assists, capping a 16-5 Raptors third-quarter run that pushed the lead to 17 and effectively ended Denver's challenge.",
          runScore: "91-74",
          momentum: "home",
          keyPlayer: "Immanuel Quickley",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "6:00",
          description: "Denver trimmed it to 11 on back-to-back Jokic post buckets, raising the possibility of a late charge, but Barnes immediately responded with a driving floater and a step-back three to push the lead back to 16.",
          runScore: "107-91",
          momentum: "home",
          keyPlayer: "Scottie Barnes",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Scottie Barnes was a force of nature, attacking every angle of Denver's defense and refusing to let Jokic drag the Nuggets back into it. Quickley's 14-assist orchestration ensured Toronto never needed to panic, and the Raptors' 118-105 win over a 11-7 Denver team is the clearest evidence yet that this group is vastly better than their record suggests.",
    },
    {
      gameId: "ATL-NYK-20261129",
      teams: { home: "NYK", away: "ATL" },
      finalScore: { home: 108, away: 132 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "4:50",
          description: "Dyson Daniels went 3-of-3 from deep in the opening six minutes, sparking a 19-6 Atlanta run that stunned the Madison Square Garden crowd into silence before New York had time to settle.",
          runScore: "10-29",
          momentum: "away",
          keyPlayer: "Dyson Daniels",
          impact: "game-changing",
        },
        {
          quarter: "Q2",
          timestamp: "3:12",
          description: "Jalen Johnson took over the second quarter with 10 points and 4 assists, pushing Atlanta's lead to 22 and extinguishing any realistic hope of a Knicks comeback before halftime.",
          runScore: "48-71",
          momentum: "away",
          keyPlayer: "Jalen Johnson",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Atlanta walked into Madison Square Garden and ran the Knicks off their own floor, shooting with stunning efficiency and blanketing New York's offensive sets at every turn. Jalen Johnson's 26-12-7 masterpiece alongside Daniels' sharpshooting made this one of the most lopsided Knicks home losses in recent memory, and the Hawks' 13-6 record is starting to demand serious Eastern Conference respect.",
    },
    {
      gameId: "LAL-MEM-20261129",
      teams: { home: "MEM", away: "LAL" },
      finalScore: { home: 95, away: 103 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "5:33",
          description: "Luka Doncic drained three consecutive three-pointers in a 90-second burst, breaking a tied game open and giving Los Angeles an 18-point swing that Memphis had no immediate answer for.",
          runScore: "38-56",
          momentum: "away",
          keyPlayer: "Luka Doncic",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "3:45",
          description: "Memphis used Cedric Coward's physical play and Kessler's presence on the glass to claw back within 7, forcing a Lakers timeout and shifting FedExForum back to life.",
          runScore: "74-81",
          momentum: "home",
          keyPlayer: "Cedric Coward",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "4:10",
          description: "Austin Reaves buried back-to-back mid-rangers to restore the double-digit cushion just as Memphis threatened to make it a one-possession game, with the final margin ultimately settling at 8.",
          runScore: "88-100",
          momentum: "away",
          keyPlayer: "Austin Reaves",
          impact: "significant",
        },
      ],
      clutchPlays: [
        {
          player: "Austin Reaves",
          team: "LAL",
          description: "Back-to-back mid-range jumpers over Memphis's switching defense when the Grizzlies had closed to within 7, restoring a 12-point lead and snuffing out the comeback.",
          timeRemaining: "4:10",
          winProbabilityShift: 22,
        },
      ],
      narrative: "Luka Doncic's six three-pointers were the story early, but it was Austin Reaves who delivered the knockout blow when Memphis made the game genuinely interesting in the fourth. The Lakers at 16-4 showed championship-caliber composure on the road, and their one-two punch of Doncic brilliance and Reaves efficiency makes them the class of the Western Conference alongside San Antonio.",
    },
    {
      gameId: "MIA-CLE-20261129",
      teams: { home: "CLE", away: "MIA" },
      finalScore: { home: 119, away: 124 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "6:20",
          description: "Donovan Mitchell's 11-point second-quarter burst put Cleveland up by 12 and had Rocket Arena buzzing, with James Harden threading pick-and-roll passes to generate easy looks at the rim.",
          runScore: "52-40",
          momentum: "home",
          keyPlayer: "Donovan Mitchell",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "2:55",
          description: "Giannis Antetokounmpo erupted for 13 third-quarter points, turning a 10-point Miami deficit into a 2-point lead with a relentless series of drives, free throws, and one thunderous put-back slam.",
          runScore: "84-86",
          momentum: "away",
          keyPlayer: "Giannis Antetokounmpo",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "1:48",
          description: "Pelle Larsson drew a charge on Mitchell's drive and pushed ahead in transition for a layup, stretching Miami's lead to 5 with under two minutes remaining and effectively sealing the victory.",
          runScore: "116-121",
          momentum: "away",
          keyPlayer: "Pelle Larsson",
          impact: "significant",
        },
      ],
      clutchPlays: [
        {
          player: "Giannis Antetokounmpo",
          team: "MIA",
          description: "Converted a go-ahead and-one at the rim with 3:12 left in the third to give Miami their first lead since the opening minutes, then followed with a defensive stop that led to a Klay Thompson corner three.",
          timeRemaining: "3:12",
          winProbabilityShift: 31,
        },
        {
          player: "Pelle Larsson",
          team: "MIA",
          description: "Drew a charge on Mitchell's drive and converted the other end for a layup, pushing Miami ahead by 5 with 1:48 left and effectively ending Cleveland's hopes of a comeback.",
          timeRemaining: "1:48",
          winProbabilityShift: 28,
        },
        {
          player: "Donovan Mitchell",
          team: "CLE",
          description: "Refused to let Cleveland die, scoring 8 of Cleveland's final 11 points including a contested pull-up three that cut the deficit to 3 with 45 seconds left before Miami closed it out.",
          timeRemaining: "0:45",
          winProbabilityShift: -14,
        },
      ],
      narrative: "Cleveland had every reason to win this game and Donovan Mitchell played like a man determined to make it happen, but Giannis Antetokounmpo's third-quarter takeover was simply too much to overcome. The underrated subplot was Pelle Larsson's plus-22 and his clutch charge drawn on Mitchell in the game's most critical exchange — Miami's supporting cast continues to punch well above their weight.",
    },
    {
      gameId: "PHX-UTA-20261129",
      teams: { home: "UTA", away: "PHX" },
      finalScore: { home: 112, away: 105 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "2:18",
          description: "Keyonte George connected on four first-quarter three-pointers in a dazzling opening statement, giving Utah an early 14-point lead and leaving Phoenix's perimeter defense looking completely unprepared.",
          runScore: "34-20",
          momentum: "home",
          keyPlayer: "Keyonte George",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "5:00",
          description: "Devin Booker scored 11 straight Phoenix points to trim the deficit to 4 and briefly inject life into the Suns' bench, before Darryn Peterson answered with 7 consecutive off-the-bench points to push the cushion back to double digits.",
          runScore: "84-74",
          momentum: "home",
          keyPlayer: "Darryn Peterson",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Keyonte George's 7-of-12 performance from deep was a fireworks show that Phoenix simply never found an answer for, and Utah's young pieces around him — Bailey, Peterson, and a double-digit assist night from Nurkic — showed enough complementary depth to hold on. For a Jazz team at 4-17, the upset over a .500 Suns squad is a rare bright spot and a glimpse of what their rebuild can eventually become.",
    },
    {
      gameId: "ORL-DET-20261129",
      teams: { home: "DET", away: "ORL" },
      finalScore: { home: 101, away: 108 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "4:45",
          description: "Franz Wagner drove the paint relentlessly in the second quarter to build a 13-point Orlando lead, drawing fouls and collapsing Detroit's defense to open corner threes for Desmond Bane.",
          runScore: "38-51",
          momentum: "away",
          keyPlayer: "Franz Wagner",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "5:30",
          description: "Detroit mounted a spirited comeback, with Isaiah Joe's back-to-back threes trimming the deficit to 4 and briefly turning Little Caesars Arena into a hostile environment for Orlando.",
          runScore: "96-100",
          momentum: "home",
          keyPlayer: "Isaiah Joe",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "1:22",
          description: "Jalen Suggs forced a critical turnover and Wagner punished Detroit on the other end with a driving floater, restoring a 7-point lead and ending Detroit's comeback hopes with 90 seconds to play.",
          runScore: "99-106",
          momentum: "away",
          keyPlayer: "Franz Wagner",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Franz Wagner",
          team: "ORL",
          description: "Drove baseline through Detroit's collapsing defense for a floater that pushed Orlando's lead back to 7 with 1:22 remaining, ending Detroit's late rally and sealing the Magic's road win.",
          timeRemaining: "1:22",
          winProbabilityShift: 29,
        },
      ],
      narrative: "Detroit made it genuinely uncomfortable with a fourth-quarter run fueled by Isaiah Joe's sharpshooting, but Franz Wagner has become the kind of player who simply doesn't let games slip away from him. His late floater and the Suggs turnover-force combination was a two-possession gut punch that the Pistons couldn't recover from, and Orlando's 108-101 road win was harder-earned than the final score implies.",
    },
    {
      gameId: "NOP-POR-20261129",
      teams: { home: "POR", away: "NOP" },
      finalScore: { home: 112, away: 109 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "3:30",
          description: "Trey Murphy III went on a personal 10-0 run in the second quarter, connecting on three-pointers from both wings to give New Orleans a surprising 9-point lead and silence a raucous Moda Center crowd.",
          runScore: "44-53",
          momentum: "away",
          keyPlayer: "Trey Murphy III",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "6:00",
          description: "Ja Morant orchestrated a 15-4 Portland run with four assists in a three-minute span, reclaiming the lead for the Blazers and setting up a tense final quarter at Moda Center.",
          runScore: "76-71",
          momentum: "home",
          keyPlayer: "Ja Morant",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "2:05",
          description: "Derik Queen's putback layup tied the game at 107 with two minutes remaining, sending the building into a frenzy and setting up a breathless final possession sequence.",
          runScore: "107-107",
          momentum: "away",
          keyPlayer: "Derik Queen",
          impact: "significant",
        },
      ],
      clutchPlays: [
        {
          player: "Ja Morant",
          team: "POR",
          description: "Split two defenders in the lane and converted a contested layup to restore a 2-point Portland lead with 58 seconds left after Queen had tied it, then hit both free throws after drawing a foul on New Orleans' desperation foul.",
          timeRemaining: "0:58",
          winProbabilityShift: 38,
        },
        {
          player: "Derik Queen",
          team: "NOP",
          description: "Alertly tipped in a missed Pelicans three to tie the game at 107 with 2:05 remaining, giving New Orleans their first tie since midway through the third quarter.",
          timeRemaining: "2:05",
          winProbabilityShift: -19,
        },
        {
          player: "Jrue Holiday",
          team: "POR",
          description: "Came up with a critical steal on New Orleans' inbound play with 12 seconds left, allowing Portland to run out the clock and preserve the 112-109 win.",
          timeRemaining: "0:12",
          winProbabilityShift: 35,
        },
      ],
      narrative: "This was the kind of game that reminded everyone why the NBA in late November already feels like playoff basketball. Ja Morant was ice-cold under pressure — his split-defender layup with under a minute left was the defining play — but it was Jrue Holiday's stolen inbound with 12 seconds remaining that truly buried New Orleans and preserved Portland's hard-fought 3-point win.",
    },
    {
      gameId: "LAC-GSW-20261129",
      teams: { home: "GSW", away: "LAC" },
      finalScore: { home: 105, away: 103 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "5:10",
          description: "Brandin Podziemski drained three consecutive three-pointers to give Golden State a 10-point second-quarter lead, with Chase Center reaching peak volume as the Warriors looked in total control.",
          runScore: "54-44",
          momentum: "home",
          keyPlayer: "Brandin Podziemski",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "3:40",
          description: "Max Strus drained two straight threes to bring the Clippers within 2 and suddenly flip the entire tenor of the game, turning what had been a comfortable Warriors lead into a genuine one-possession thriller.",
          runScore: "98-100",
          momentum: "away",
          keyPlayer: "Max Strus",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "0:28",
          description: "Yaxel Lendeborg converted an and-one through contact to push Golden State's lead to 4, then De'Anthony Melton deflected the Clippers' inbound to effectively end the game on the final possession.",
          runScore: "105-101",
          momentum: "home",
          keyPlayer: "Yaxel Lendeborg",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Yaxel Lendeborg",
          team: "GSW",
          description: "Drew a foul on a daring drive into traffic with 28 seconds left, converted all three free throws to push the lead to 4, and then set a critical screen that led to Melton's deflection on the ensuing Clippers possession.",
          timeRemaining: "0:28",
          winProbabilityShift: 51,
        },
        {
          player: "Max Strus",
          team: "LAC",
          description: "Back-to-back threes from the right wing with 3:40 remaining erased a 6-point Golden State lead and made Chase Center genuinely nervous for the first time all night.",
          timeRemaining: "3:40",
          winProbabilityShift: -27,
        },
        {
          player: "De'Anthony Melton",
          team: "GSW",
          description: "Deflected the Clippers' inbound pass with 8 seconds remaining, forcing a scramble that Los Angeles couldn't recover from, allowing Golden State to run out the clock on a 105-103 win.",
          timeRemaining: "0:08",
          winProbabilityShift: 42,
        },
      ],
      narrative: "Nobody expected Yaxel Lendeborg to be the hero at Chase Center on a Saturday night, but the NBA has a beautiful way of manufacturing unexpected legends. His and-one through contact with 28 seconds left was the decisive stroke in a two-point thriller that had the crowd on its feet for the entire fourth quarter, and Max Strus' back-to-back threes made sure the Warriors earned every bit of their 105-103 survival.",
    },
    {
      gameId: "MIN-SAC-20261129",
      teams: { home: "SAC", away: "MIN" },
      finalScore: { home: 98, away: 116 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "4:00",
          description: "Minnesota's defensive intensity suffocated Sacramento's offense in the opening period, forcing 6 turnovers and converting them into 14 fast-break points to build an early 18-point advantage.",
          runScore: "12-30",
          momentum: "away",
          keyPlayer: "Darius Acuff Jr.",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "5:20",
          description: "Ayo Dosunmu caught fire for Sacramento with 12 third-quarter points, including three threes, to trim the deficit to 10 and briefly inject drama into what had been a one-sided affair at Golden 1 Center.",
          runScore: "78-88",
          momentum: "home",
          keyPlayer: "Ayo Dosunmu",
          impact: "notable",
        },
        {
          quarter: "Q4",
          timestamp: "7:00",
          description: "Rudy Gobert dominated the glass and Jonathan Kuminga rattled off 8 quick points to stretch the lead back to 20 and confirm that Sacramento's flicker of hope in the third was nothing more than a cosmetic adjustment.",
          runScore: "84-104",
          momentum: "away",
          keyPlayer: "Rudy Gobert",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Darius Acuff Jr.'s plus-29 differential captured the entire story in a single number — Minnesota was simply playing at a different level than Sacramento from the opening tip. Ayo Dosunmu's 34-point effort gave the home crowd something to cheer in the third quarter, but Gobert's interior dominance and the Timberwolves' suffocating team defense made sure the game never came close to slipping from their grip.",
    },
  ],
};