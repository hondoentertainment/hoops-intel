// Momentum Engine — Real-time narrative momentum shifts
// Last updated: December 19, 2026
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
  generatedDate: "2026-12-19",
  date: "December 19, 2026",
  gameOfTheNight: "NYK-WAS-20261218",
  topClutchPerformer: {
    player: "Jalen Suggs",
    team: "ORL",
    clutchRating: 97,
    description: "Suggs scored 14 of his career-high 45 in the fourth quarter, hitting back-to-back mid-range jumpers and a step-back three to hold off a furious Brooklyn rally. Without Banchero, he was the Magic's entire offense when it mattered most.",
  },
  games: [
    {
      gameId: "ORL-BRK-20261218",
      teams: { home: "BRK", away: "ORL" },
      finalScore: { home: 97, away: 101 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "5:14",
          description: "Suggs erupted for 11 straight Orlando points to flip a 7-point Brooklyn lead into a 2-point Magic advantage, shaking Barclays Center into silence.",
          runScore: "11-0",
          momentum: "away",
          keyPlayer: "Jalen Suggs",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "3:28",
          description: "Julius Randle answered with a personal 8-2 run — back-to-back mid-post buckets and a pull-up jumper — to give Brooklyn a 5-point edge heading into the fourth.",
          runScore: "8-2",
          momentum: "home",
          keyPlayer: "Julius Randle",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "2:05",
          description: "Suggs hit consecutive step-back threes to erase Brooklyn's lead and put Orlando up 4 with two minutes left, completing one of the most dominant individual fourth-quarter stretches of the season.",
          runScore: "9-2",
          momentum: "away",
          keyPlayer: "Jalen Suggs",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Jalen Suggs",
          team: "ORL",
          description: "Back-to-back step-back threes in the final two minutes to push Orlando from down 2 to up 4, turning a potential Brooklyn comeback into a Magic victory.",
          timeRemaining: "2:05",
          winProbabilityShift: 38,
        },
        {
          player: "Anthony Black",
          team: "ORL",
          description: "Back-to-back steals in the final 90 seconds to disrupt Brooklyn's late-game possessions and ice the victory for Orlando.",
          timeRemaining: "1:28",
          winProbabilityShift: 22,
        },
        {
          player: "Julius Randle",
          team: "BRK",
          description: "Drove baseline for a tough and-one to cut the deficit to 2 with 48 seconds left, keeping Brooklyn's slim hopes alive.",
          timeRemaining: "0:48",
          winProbabilityShift: -14,
        },
      ],
      narrative: "This was Jalen Suggs's coming-out party on the biggest individual stage of his career. Without Paolo Banchero, he carried Orlando through every crisis moment — a 7-point deficit in the second, a 5-point hole entering the fourth — with sheer scoring will. Anthony Black's four steals were the perfect complement, turning would-be Brooklyn rallies into Orlando fast breaks and securing a road win that keeps the Magic firmly in the Eastern play-in race.",
    },
    {
      gameId: "LAL-MIN-20261218",
      teams: { home: "MIN", away: "LAL" },
      finalScore: { home: 116, away: 131 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "4:02",
          description: "Austin Reaves hit three consecutive threes as the Wolves doubled Doncic, staking LA to a 15-4 run and a commanding early lead that Minnesota never recovered from.",
          runScore: "15-4",
          momentum: "away",
          keyPlayer: "Austin Reaves",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "6:11",
          description: "LaMelo Ball orchestrated a 12-3 Minnesota burst to trim the deficit to 8, momentarily threatening to bring Target Center back to life.",
          runScore: "12-3",
          momentum: "home",
          keyPlayer: "LaMelo Ball",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "1:44",
          description: "Doncic immediately responded with a 10-2 Laker run — two pull-up threes and a dime to Reaves — to push the lead back to 18 and effectively end Minnesota's hopes.",
          runScore: "10-2",
          momentum: "away",
          keyPlayer: "Luka Doncic",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "The Doncic-Reaves two-headed monster gave Minnesota's defense an impossible equation to solve. Every time the Wolves overloaded on Luka, Reaves buried another three; every time they accounted for Reaves, Doncic carved them apart. LaMelo's third-quarter push gave Target Center a pulse, but Doncic's immediate 10-2 response was a clinical reminder that this Lakers team has another gear. Los Angeles at 21-6 is a legitimate championship conversation.",
    },
    {
      gameId: "UTA-BOS-20261218",
      teams: { home: "BOS", away: "UTA" },
      finalScore: { home: 144, away: 129 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "3:30",
          description: "Tatum hit three straight threes in a 72-second span, sparking a 16-4 Boston run that immediately established the tone at TD Garden.",
          runScore: "16-4",
          momentum: "home",
          keyPlayer: "Jayson Tatum",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "7:00",
          description: "Brice Sensabaugh and Cam Thomas combined for 10 straight Utah points to close within 9, briefly threatening a Jazz upset before Boston's machine whirred back to life.",
          runScore: "10-2",
          momentum: "away",
          keyPlayer: "Brice Sensabaugh",
          impact: "notable",
        },
        {
          quarter: "Q4",
          timestamp: "8:00",
          description: "Paul George erupted for 11 fourth-quarter points in the opening four minutes, blowing the game open to a +25 margin and finishing at a remarkable +34 for the night.",
          runScore: "14-4",
          momentum: "home",
          keyPlayer: "Paul George",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "Utah's third-quarter push was the one moment this game flickered with drama, but Boston extinguished it with the casual efficiency of a team that has been here before. Tatum's 7-of-11 from deep was surreal, and Paul George's +34 finishing line encapsulates how thoroughly the Celtics dominated every rotation and every matchup. At 20-8, Boston is rounding into the form that makes them a legitimate Finals contender once again.",
    },
    {
      gameId: "LAC-MIA-20261218",
      teams: { home: "MIA", away: "LAC" },
      finalScore: { home: 117, away: 106 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "6:00",
          description: "Giannis and Bam combined for 10 consecutive Miami points to open the second quarter, turning a 2-point game into a commanding double-digit lead.",
          runScore: "10-2",
          momentum: "home",
          keyPlayer: "Giannis Antetokounmpo",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "4:15",
          description: "Darius Garland directed a 9-2 Clippers run to cut Miami's lead to 6, injecting brief life into an LA team desperate for a signature moment.",
          runScore: "9-2",
          momentum: "away",
          keyPlayer: "Darius Garland",
          impact: "notable",
        },
        {
          quarter: "Q4",
          timestamp: "5:30",
          description: "Pelle Larsson delivered back-to-back buckets off the bench and Giannis followed with a thunderous putback dunk to push the lead back to 14, sealing Miami's comfortable victory.",
          runScore: "8-2",
          momentum: "home",
          keyPlayer: "Pelle Larsson",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Miami's frontcourt of Giannis and Bam was simply too much frontcourt for the league's worst team to handle. Garland's third-quarter burst gave LA a moment of relevance, but the 5-21 Clippers have no answer when the Heat get rolling through their frontcourt. The Heat at 18-9 are quietly one of the East's most dangerous teams, and Giannis's seamless fit in Miami continues to look like one of the offseason's shrewdest acquisitions.",
    },
    {
      gameId: "HOU-MEM-20261218",
      teams: { home: "MEM", away: "HOU" },
      finalScore: { home: 104, away: 131 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "8:00",
          description: "Houston opened the second quarter with a 20-6 explosion — Sengun orchestrating, Smart burying threes — to turn a competitive game into a rout before halftime.",
          runScore: "20-6",
          momentum: "away",
          keyPlayer: "Alperen Sengun",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "5:00",
          description: "Tari Eason's relentless energy — 3 blocks, 2 offensive rebounds, and a putback — sparked a 12-4 Houston third-quarter run that buried Memphis for good.",
          runScore: "12-4",
          momentum: "away",
          keyPlayer: "Tari Eason",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Memphis never stood a chance once Houston's second-quarter machine kicked into gear. Sengun's ability to both score and distribute — 25 points, 7 assists — combined with Marcus Smart's 4-of-7 from deep gave the Rockets an unsolvable offensive puzzle. Fred VanVleet's 5 steals underscored Houston's suffocating two-way dominance. At 21-7, the Rockets are the West's most complete team and they proved it in emphatic fashion on the road.",
    },
    {
      gameId: "CLE-DET-20261218",
      teams: { home: "DET", away: "CLE" },
      finalScore: { home: 118, away: 109 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "4:30",
          description: "Ausar Thompson dominated the glass with 4 straight offensive rebounds during a 11-3 Detroit run, shifting momentum decisively toward the Pistons.",
          runScore: "11-3",
          momentum: "home",
          keyPlayer: "Ausar Thompson",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "6:00",
          description: "Donovan Mitchell erupted for 9 consecutive Cavalier points to trim Detroit's lead to 4, threatening to spark a Cleveland comeback at Little Caesars.",
          runScore: "9-2",
          momentum: "away",
          keyPlayer: "Donovan Mitchell",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "2:40",
          description: "Kevin Huerter came off the bench to hit back-to-back threes on consecutive possessions, extending Detroit's lead to 11 and stopping Cleveland's momentum cold.",
          runScore: "8-2",
          momentum: "home",
          keyPlayer: "Kevin Huerter",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Kevin Huerter",
          team: "DET",
          description: "Back-to-back threes in the clutch to extend a 4-point Detroit lead to 10 and extinguish Cleveland's fourth-quarter rally.",
          timeRemaining: "2:40",
          winProbabilityShift: 29,
        },
      ],
      narrative: "Detroit's win was a team effort built on toughness — Ausar Thompson's relentless rebounding set the physical tone, John Collins's double-double provided steady interior production, and Huerter's clutch shooting off the bench delivered the knockout blow. Mitchell's 26-point effort kept Cleveland alive longer than the scoreline suggests, but the Pistons' depth proved the difference. Detroit at 16-11 is quietly one of the East's most underrated playoff contenders.",
    },
    {
      gameId: "PHX-MIL-20261218",
      teams: { home: "MIL", away: "PHX" },
      finalScore: { home: 113, away: 119 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "5:00",
          description: "Devin Booker buried four threes in a five-minute stretch of the second quarter, turning a 2-point Milwaukee lead into an 11-point Phoenix advantage.",
          runScore: "14-3",
          momentum: "away",
          keyPlayer: "Devin Booker",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "3:00",
          description: "Kel'el Ware dominated the paint with 8 straight points and Ryan Rollins hit two straight pull-up jumpers, dragging Milwaukee back to within 3.",
          runScore: "13-4",
          momentum: "home",
          keyPlayer: "Kel'el Ware",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "3:15",
          description: "Booker hit his sixth three of the game to push Phoenix back up by 8, breaking Milwaukee's spirit in the final act of a hard-fought road win.",
          runScore: "7-2",
          momentum: "away",
          keyPlayer: "Devin Booker",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Devin Booker",
          team: "PHX",
          description: "Step-back three with 3:15 remaining to extend Phoenix's lead to 8 after Milwaukee had trimmed within 3, effectively sealing the road win.",
          timeRemaining: "3:15",
          winProbabilityShift: 26,
        },
      ],
      narrative: "Milwaukee's young core showed enough fight in the third quarter to make this interesting, with Kel'el Ware's emerging interior presence giving the Bucks a brief window. But Booker's 6-of-9 from three was simply a clinical performance from one of the league's premier shot-makers — every time Milwaukee closed the gap, he had an answer. The Bucks at 5-24 are mired in a historic franchise low, and there is still no clear path to stability.",
    },
    {
      gameId: "OKC-CHA-20261218",
      teams: { home: "CHA", away: "OKC" },
      finalScore: { home: 121, away: 109 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "4:00",
          description: "Jared McCain buried three straight threes as Charlotte opened with a stunning 16-4 run, sending Spectrum Center into a frenzy against the Thunder.",
          runScore: "16-4",
          momentum: "home",
          keyPlayer: "Jared McCain",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "5:30",
          description: "SGA drove relentlessly to the rim to spark a 10-3 OKC run, cutting Charlotte's lead to 6 and threatening to flip the script on the upset-minded Hornets.",
          runScore: "10-3",
          momentum: "away",
          keyPlayer: "Shai Gilgeous-Alexander",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "7:00",
          description: "Ryan Kalkbrenner controlled the paint with two emphatic finishes and Christian Anderson hit a corner three during a 12-3 Charlotte burst that buried OKC's comeback attempt for good.",
          runScore: "12-3",
          momentum: "home",
          keyPlayer: "Ryan Kalkbrenner",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "Charlotte executed one of the most complete upset performances of the season, taking it to a Thunder team that came in at 14-13 and desperately needing a statement win. Kalkbrenner's +25 and 13 rebounds gave the Hornets the interior backbone to withstand SGA's third-quarter charge, and Tidjane Salaun's 3 steals disrupted OKC's offensive rhythm all night. SGA's 2-of-9 from three was the wound the Thunder couldn't escape — without spacing, their half-court offense stagnated at the worst moment.",
    },
    {
      gameId: "NYK-WAS-20261218",
      teams: { home: "WAS", away: "NYK" },
      finalScore: { home: 108, away: 105 },
      swings: [
        {
          quarter: "Q3",
          timestamp: "4:00",
          description: "New York went on a 14-4 run behind Brunson and KAT to seize a 9-point lead, seemingly taking control of the Capital One Arena showdown.",
          runScore: "14-4",
          momentum: "away",
          keyPlayer: "Jalen Brunson",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "5:30",
          description: "AJ Dybantsa, Kyshawn George, and Alex Sarr each hit clutch baskets in a remarkable 11-2 Washington run, erasing New York's lead as three rookies willed the Wizards back to even.",
          runScore: "11-2",
          momentum: "home",
          keyPlayer: "Kyshawn George",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "1:12",
          description: "Kyshawn George blocked KAT's potential go-ahead bucket and Trae Young hit two free throws on the other end to give Washington the lead they never relinquished.",
          runScore: "4-0",
          momentum: "home",
          keyPlayer: "Kyshawn George",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Kyshawn George",
          team: "WAS",
          description: "Rejected KAT's go-ahead attempt at the rim with 1:12 remaining to preserve Washington's 1-point lead, then converted at the other end to extend the margin to 3.",
          timeRemaining: "1:12",
          winProbabilityShift: 41,
        },
        {
          player: "AJ Dybantsa",
          team: "WAS",
          description: "Hit a tough pull-up mid-range jumper to tie the game at 104 during the pivotal fourth-quarter comeback run.",
          timeRemaining: "3:00",
          winProbabilityShift: 18,
        },
        {
          player: "Jalen Brunson",
          team: "NYK",
          description: "Pulled up for a three to cut the deficit to 1 with 22 seconds left, forcing Washington into a tense closing sequence.",
          timeRemaining: "0:22",
          winProbabilityShift: -15,
        },
        {
          player: "Alex Sarr",
          team: "WAS",
          description: "Converted both free throws with 18 seconds remaining to push Washington's lead back to 3 and seal the stunning upset.",
          timeRemaining: "0:18",
          winProbabilityShift: 24,
        },
      ],
      narrative: "This was the night Washington's rebuild revealed its soul. Down 9 in the fourth quarter to a Knicks team fighting for playoff positioning, three rookies — Dybantsa, Kyshawn George, and Sarr — each delivered exactly when it mattered most. Kyshawn George's block on KAT was the defining moment, a split-second of brilliance that distilled everything the Wizards are building toward. Brunson's 28 were masterful but insufficient; the Wizards' young core just refused to let New York walk out of Capital One Arena with a win.",
    },
    {
      gameId: "GSW-TOR-20261218",
      teams: { home: "TOR", away: "GSW" },
      finalScore: { home: 115, away: 112 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "6:00",
          description: "Collin Murray-Boyles recorded 3 steals and 2 blocks in a four-minute stretch, triggering a 13-3 Toronto run that opened up a double-digit lead.",
          runScore: "13-3",
          momentum: "home",
          keyPlayer: "Collin Murray-Boyles",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "5:00",
          description: "Gary Payton II electrified the Golden State bench with three consecutive steals-turned-transition buckets, sparking a 12-2 Warriors run to close within 2.",
          runScore: "12-2",
          momentum: "away",
          keyPlayer: "Gary Payton II",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "1:30",
          description: "Immanuel Quickley hit an ice-cold pull-up three to push Toronto back to a 5-point lead and silence the Warriors' momentum, delivering the decisive blow of a thriller at Scotiabank Arena.",
          runScore: "5-0",
          momentum: "home",
          keyPlayer: "Immanuel Quickley",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Immanuel Quickley",
          team: "TOR",
          description: "Pull-up three over a closeout with 1:30 remaining to push Toronto's lead to 5 after Golden State had closed within 2 during a frantic final five minutes.",
          timeRemaining: "1:30",
          winProbabilityShift: 33,
        },
        {
          player: "Gary Payton II",
          team: "GSW",
          description: "Back-to-back steals converted into transition layups to spark Golden State's fourth-quarter rally from 12 down to within 2.",
          timeRemaining: "4:30",
          winProbabilityShift: -21,
        },
        {
          player: "Collin Murray-Boyles",
          team: "TOR",
          description: "Blocked a potential game-tying Warriors layup with 45 seconds left to preserve Toronto's lead and effectively seal the victory.",
          timeRemaining: "0:45",
          winProbabilityShift: 19,
        },
      ],
      narrative: "Golden State made Toronto earn every last point, with Gary Payton II's fourth-quarter tornado nearly completing one of the night's most dramatic comebacks. But Quickley had the poise of a seasoned closer — his pull-up three with 90 seconds left was the shot of a player who has fully arrived as a franchise cornerstone. Murray-Boyles's two-way stat line of 5 steals and 3 blocks deserves to be framed; it was the kind of performance that shows why Toronto's rebuild is ahead of schedule.",
    },
    {
      gameId: "SAC-NOP-20261218",
      teams: { home: "NOP", away: "SAC" },
      finalScore: { home: 112, away: 123 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "7:00",
          description: "Sabonis corralled 6 offensive rebounds in the second quarter alone while Darius Acuff Jr. directed a 15-4 Sacramento run to flip a 4-point deficit into an 11-point lead.",
          runScore: "15-4",
          momentum: "away",
          keyPlayer: "Domantas Sabonis",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "4:00",
          description: "Michael Porter Jr. scored 10 of New Orleans' next 12 to trim Sacramento's lead to 5, giving the Smoothie King Center crowd a reason to believe.",
          runScore: "12-4",
          momentum: "home",
          keyPlayer: "Michael Porter Jr.",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "6:30",
          description: "Precious Achiuwa came off the bench to deliver a monstrous sequence — 7 points, 4 rebounds — during a 13-5 Kings surge that broke New Orleans' resistance for good.",
          runScore: "13-5",
          momentum: "away",
          keyPlayer: "Precious Achiuwa",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "The 4-22 Sacramento Kings delivered the most surprising performance of the night, dismantling the Pelicans with a depth and cohesion that their record absolutely does not reflect. Sabonis's 19-rebound monster game was the engine — he simply would not let New Orleans own a single possession on the glass. Darius Acuff Jr.'s 20-point, 11-assist orchestration suggested the Kings' young talent is developing fast, and this performance, however unlikely the source, deserves genuine recognition.",
    },
    {
      gameId: "CHI-SAS-20261218",
      teams: { home: "SAS", away: "CHI" },
      finalScore: { home: 107, away: 111 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "3:00",
          description: "Wembanyama blocked 3 shots and scored 8 consecutive points during a 12-3 Spurs run to open a 10-point San Antonio lead and silence the Chicago road contingent.",
          runScore: "12-3",
          momentum: "home",
          keyPlayer: "Victor Wembanyama",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "5:00",
          description: "Josh Giddey distributed three straight assists during a 14-4 Chicago surge to erase San Antonio's lead and stun Frost Bank Center into an eerie quiet.",
          runScore: "14-4",
          momentum: "away",
          keyPlayer: "Josh Giddey",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "1:50",
          description: "Norman Powell hit a go-ahead pull-up jumper to give Chicago its first lead since the opening minutes, capping the stunning road victory and snapping San Antonio's six-game win streak.",
          runScore: "5-2",
          momentum: "away",
          keyPlayer: "Norman Powell",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Norman Powell",
          team: "CHI",
          description: "Go-ahead pull-up mid-range jumper with 1:50 remaining to put Chicago up 2 and complete the shocking fourth-quarter comeback at Frost Bank Center.",
          timeRemaining: "1:50",
          winProbabilityShift: 37,
        },
        {
          player: "Victor Wembanyama",
          team: "SAS",
          description: "Back-to-back fadeaway jumpers to cut Chicago's lead to 2 with 55 seconds left, keeping San Antonio's desperate hopes alive in the final minute.",
          timeRemaining: "0:55",
          winProbabilityShift: -18,
        },
        {
          player: "Josh Giddey",
          team: "CHI",
          description: "Triple-double facilitation in the clutch — his fourth-quarter assists on three straight possessions initiated the game-turning 14-4 run that broke San Antonio's spirit.",
          timeRemaining: "5:00",
          winProbabilityShift: 29,
        },
      ],
      narrative: "Victor Wembanyama's 28-13-5 was a masterpiece and it still wasn't enough — that is the story of this stunning result. Giddey's triple-double was the fulcrum of everything Chicago did in the fourth, his vision in traffic threading passes that San Antonio's defense simply had no answer for. Norman Powell's go-ahead jumper was ice-cold and devastating, snapping the West's best winning streak at six games and issuing a league-wide reminder that San Antonio, for all their brilliance at 23-6, can still be beaten by a disciplined road team.",
    },
  ],
};