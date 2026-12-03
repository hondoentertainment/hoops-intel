// Momentum Engine — Real-time narrative momentum shifts
// Last updated: December 3, 2026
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
  generatedDate: "2026-12-03",
  date: "December 3, 2026",
  gameOfTheNight: "MIN-LAC-20261202",
  topClutchPerformer: {
    player: "Bones Hyland",
    team: "Minnesota Timberwolves",
    clutchRating: 96,
    description: "Hyland buried 8-of-11 from three and was the decisive force down the stretch, drilling back-to-back triples in the final three minutes to hold off a desperate Clippers comeback and seal a two-point Minnesota road win.",
  },
  games: [
    {
      gameId: "LAL-NOP-20261202",
      teams: { home: "NOP", away: "LAL" },
      finalScore: { home: 123, away: 129 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "6:14",
          description: "Jeremiah Fears orchestrated an 11-2 New Orleans run to close the half, drawing the Pelicans within three and threatening to steal home-court energy heading into the break.",
          runScore: "11-2",
          momentum: "home",
          keyPlayer: "Jeremiah Fears",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "4:02",
          description: "Luka Doncic detonated for three consecutive three-pointers during a 15-4 Lakers surge that turned a two-point deficit into a nine-point cushion and effectively reset the game's ceiling.",
          runScore: "15-4",
          momentum: "away",
          keyPlayer: "Luka Doncic",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "2:31",
          description: "Zion Williamson bullied his way to four straight points and a Fears pull-up trimmed the gap to four, but Doncic answered with a stepback three that put the game beyond reach.",
          runScore: "7-3",
          momentum: "away",
          keyPlayer: "Luka Doncic",
          impact: "significant",
        },
      ],
      clutchPlays: [
        {
          player: "Luka Doncic",
          team: "LAL",
          description: "Stepback three with 2:18 remaining extended the lead to seven and extinguished New Orleans' final serious rally.",
          timeRemaining: "2:18",
          winProbabilityShift: 22,
        },
        {
          player: "Jeremiah Fears",
          team: "NOP",
          description: "Pull-up mid-range jumper with 3:05 left cut the deficit to four and forced a Lakers timeout.",
          timeRemaining: "3:05",
          winProbabilityShift: -11,
        },
      ],
      narrative: "This was Luka Doncic operating at a frequency most players can't perceive, let alone match. New Orleans made it genuinely uncomfortable in the second half — Fears and Zion repeatedly dragging the Pelicans back into range — but every time the game teetered, Doncic produced something that felt less like a basketball play and more like a declaration. The 17-5 Lakers are built for exactly these kinds of fights.",
    },
    {
      gameId: "DEN-PHI-20261202",
      teams: { home: "PHI", away: "DEN" },
      finalScore: { home: 119, away: 103 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "3:45",
          description: "VJ Edgecombe came off the bench and immediately hit back-to-back threes, sparking a 14-3 Philadelphia run that set the tone for a dominant home performance.",
          runScore: "14-3",
          momentum: "home",
          keyPlayer: "VJ Edgecombe",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "7:20",
          description: "Jamal Murray went supernova with four threes across a five-minute stretch, single-handedly keeping Denver within striking distance and briefly cutting the deficit to eight.",
          runScore: "16-6",
          momentum: "away",
          keyPlayer: "Jamal Murray",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "8:50",
          description: "Tyrese Maxey closed the door with seven straight points as Philadelphia's depth — Edgecombe's second wind included — made Denver's two-man army look impossibly thin.",
          runScore: "12-3",
          momentum: "home",
          keyPlayer: "Tyrese Maxey",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "Murray's 39 points were simultaneously brilliant and heartbreaking — a performance that would win most games and barely left a dent in this one. Philadelphia's two-headed perimeter attack of Maxey and Edgecombe created mismatches Denver's thinned rotation could never solve, and once the Sixers stretched the lead past 15 in the fourth, Jokic's triple-double became a statistical footnote to a thorough beatdown. At 18-5, Philly looks legitimately terrifying.",
    },
    {
      gameId: "BRK-OKC-20261202",
      teams: { home: "OKC", away: "BRK" },
      finalScore: { home: 111, away: 119 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "9:11",
          description: "SGA took over early in the second, scoring nine straight OKC points to build a 10-point Thunder lead and assert home-court dominance.",
          runScore: "12-3",
          momentum: "home",
          keyPlayer: "Shai Gilgeous-Alexander",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "5:33",
          description: "Michael Porter Jr. and Mikel Brown Jr. combined for 19 points on a stunning 19-6 Brooklyn run that erased the deficit and flipped the lead — the defining sequence of the upset.",
          runScore: "19-6",
          momentum: "away",
          keyPlayer: "Michael Porter Jr.",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "4:17",
          description: "OKC's second unit hemorrhaged a 10-2 Brooklyn run in the game's final ten minutes, with the Nets' three-point barrage exposing every defensive gap the Thunder's bench created.",
          runScore: "10-2",
          momentum: "away",
          keyPlayer: "Mikel Brown Jr.",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Michael Porter Jr.",
          team: "BRK",
          description: "Corner three with 4:44 remaining pushed Brooklyn's lead to double digits and effectively ended OKC's realistic comeback window.",
          timeRemaining: "4:44",
          winProbabilityShift: 28,
        },
      ],
      narrative: "Nobody circled this one as an upset candidate, and that's precisely what made Brooklyn's performance so disorienting to watch. Porter was channeling his 2023 Finals self — effortless, enormous, and unguardable — while Mikel Brown Jr.'s plus-23 night off the bench was the kind of supplementary explosion that changes how a franchise thinks about its depth. OKC's second unit issue is now a flashing red warning sign at 11-11.",
    },
    {
      gameId: "TOR-SAS-20261202",
      teams: { home: "SAS", away: "TOR" },
      finalScore: { home: 120, away: 109 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "4:22",
          description: "Wembanyama opened with seven consecutive points including a pull-up three and a face-up block-to-fast-break sequence that immediately signaled San Antonio's intent.",
          runScore: "10-3",
          momentum: "home",
          keyPlayer: "Victor Wembanyama",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "6:05",
          description: "Dylan Harper's relentless mid-range attack produced 14 third-quarter points in an 18-7 Spurs run that stretched a five-point halftime lead to sixteen and ended the competitive portion of the game.",
          runScore: "18-7",
          momentum: "home",
          keyPlayer: "Dylan Harper",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "San Antonio's three-headed attack of Wembanyama, Harper, and Fox presents a defensive problem that hasn't been solved yet — and Toronto, without enough length or speed to cover all three, was exposed in every phase. Wembanyama's rim protection turned the paint into a no-fly zone while Harper carved through the mid-range with mechanical precision. The Spurs at 18-5 are quietly building the most well-rounded résumé in the West.",
    },
    {
      gameId: "ORL-DAL-20261202",
      teams: { home: "DAL", away: "ORL" },
      finalScore: { home: 96, away: 104 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "7:14",
          description: "Tristan da Silva buried four consecutive threes in a mind-bending 16-4 Orlando run that turned a two-point Dallas lead into a double-digit visitor advantage before halftime.",
          runScore: "16-4",
          momentum: "away",
          keyPlayer: "Tristan da Silva",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "5:50",
          description: "P.J. Washington's back-to-back threes ignited a 10-2 Dallas run that cut the deficit to four and momentarily made American Airlines Center believe.",
          runScore: "10-2",
          momentum: "home",
          keyPlayer: "P.J. Washington",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "2:08",
          description: "Cooper Flagg answered Dallas's rally with a crosscourt dime to Franz Wagner for a corner three, then converted a steal into a fast-break layup to restore Orlando's comfort zone.",
          runScore: "7-2",
          momentum: "away",
          keyPlayer: "Cooper Flagg",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Cooper Flagg",
          team: "ORL",
          description: "Steal converted into a fast-break layup with 1:54 remaining, pushing the lead to eight and ending Dallas's legitimate comeback threat.",
          timeRemaining: "1:54",
          winProbabilityShift: 31,
        },
        {
          player: "P.J. Washington",
          team: "DAL",
          description: "Back-to-back threes with 5:50 and 5:10 remaining cut Orlando's lead to four and briefly swung momentum inside American Airlines Center.",
          timeRemaining: "5:10",
          winProbabilityShift: -18,
        },
      ],
      narrative: "Da Silva's perfect 7-of-7 night was the kind of shooting performance that only registers as surreal in retrospect — in the moment, it simply felt like Orlando couldn't miss. Cooper Flagg's stat line was the most complete of the night from any player on a losing team, but it was his clutch steal-and-score with under two minutes left that truly closed the door on Dallas. The Mavericks at 12-9 are running out of margin for losses like this one.",
    },
    {
      gameId: "IND-ATL-20261202",
      teams: { home: "ATL", away: "IND" },
      finalScore: { home: 119, away: 127 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "5:30",
          description: "Indiana's twin point guard attack went into overdrive — Nembhard and Braden Smith combined for 13 assists in the half — fueling a 17-6 Pacers run that overturned an early Atlanta lead.",
          runScore: "17-6",
          momentum: "away",
          keyPlayer: "Andrew Nembhard",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "6:22",
          description: "Jalen Johnson responded with nine straight Atlanta points to cut the deficit to three, briefly threatening to make State Farm Arena the site of a genuine comeback.",
          runScore: "9-2",
          momentum: "home",
          keyPlayer: "Jalen Johnson",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "3:10",
          description: "Pascal Siakam and Nesmith combined for eight unanswered points to restore a double-digit lead and extinguish Atlanta's final threat.",
          runScore: "8-2",
          momentum: "away",
          keyPlayer: "Pascal Siakam",
          impact: "significant",
        },
      ],
      clutchPlays: [
        {
          player: "Jalen Johnson",
          team: "ATL",
          description: "Nine-point personal run cutting the deficit to three with 6:22 left forced an Indiana timeout and briefly shifted the crowd's energy.",
          timeRemaining: "6:22",
          winProbabilityShift: -14,
        },
        {
          player: "Pascal Siakam",
          team: "IND",
          description: "Back-to-back mid-post buckets with 3:10 remaining pushed Indiana's lead back to nine and answered Atlanta's most dangerous sequence of the night.",
          timeRemaining: "3:10",
          winProbabilityShift: 19,
        },
      ],
      narrative: "Indiana's two-point-guard lineup with Nembhard and Smith is becoming one of the league's most disorienting tactical wrinkles — 23 combined assists as a team is not a stat you generate accidentally. Atlanta's perimeter defense simply had no framework for the spacing and ball movement Indiana created, and by the time Johnson launched his comeback bid in the fourth, the Pacers had too many answers. The Hawks' home loss stings more given their 13-8 record and expectations.",
    },
    {
      gameId: "NYK-MIL-20261202",
      teams: { home: "MIL", away: "NYK" },
      finalScore: { home: 114, away: 103 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "8:40",
          description: "Milwaukee's defense locked in on Brunson, forcing three consecutive turnovers during a 14-4 run that turned a slight New York edge into a comfortable Bucks lead.",
          runScore: "14-4",
          momentum: "home",
          keyPlayer: "Kyle Kuzma",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "4:55",
          description: "OG Anunoby's 10-point third quarter kept New York within single digits and gave the Knicks life heading into the final frame, with Hart hitting back-to-back threes to narrow the gap.",
          runScore: "12-5",
          momentum: "away",
          keyPlayer: "OG Anunoby",
          impact: "notable",
        },
        {
          quarter: "Q4",
          timestamp: "7:00",
          description: "Tyler Herro and Ryan Rollins combined for 11 of Milwaukee's first 13 fourth-quarter points, rebuilding the lead to 14 and snuffing out New York's momentum before it could fully ignite.",
          runScore: "13-4",
          momentum: "home",
          keyPlayer: "Tyler Herro",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "Milwaukee ending a prolonged home skid on the back of a genuinely collective performance says something meaningful about where this team is headed. Kuzma and Ware gave the Bucks a credible two-man frontcourt, Herro ran the offense with poise, and Rollins was a revelation off the bench — while Brunson's minus-11 told the whole story of how thoroughly Milwaukee disrupted the Knicks' engine. This was the kind of win that resets a franchise's self-image.",
    },
    {
      gameId: "CHA-BOS-20261202",
      teams: { home: "BOS", away: "CHA" },
      finalScore: { home: 105, away: 99 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "3:12",
          description: "Coby White's relentless three-point attack put Charlotte up five with under four minutes left in the half, creating a genuine sense of unease inside TD Garden.",
          runScore: "12-4",
          momentum: "away",
          keyPlayer: "Coby White",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "4:50",
          description: "Derrick White and Paul George hit back-to-back threes in a 10-2 Boston run that finally created breathing room, the Celtics' home-court experience asserting itself in the decisive moments.",
          runScore: "10-2",
          momentum: "home",
          keyPlayer: "Derrick White",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Derrick White",
          team: "BOS",
          description: "Corner three with 4:50 remaining ignited a decisive Boston run and pushed the lead to seven, turning a one-possession game into a Boston advantage the Hornets couldn't reverse.",
          timeRemaining: "4:50",
          winProbabilityShift: 24,
        },
        {
          player: "Coby White",
          team: "CHA",
          description: "Pull-up three cutting Boston's lead to four with 3:20 left kept Charlotte's dim hopes alive momentarily before the Celtics' depth shut the door.",
          timeRemaining: "3:20",
          winProbabilityShift: -13,
        },
      ],
      narrative: "Charlotte played a 5-15 team's most credible game of the season, with Coby White providing genuine star-level production and Grant Williams hitting enough shots to keep Boston genuinely uncomfortable for three quarters. But the Celtics' fourth-quarter pedigree remains intact — Tatum's orchestration, White's shooting, and George's assertiveness combined to produce the kind of closing run that quality home teams find when they need it. Boston at 14-8 is still figuring out its best lineup combinations.",
    },
    {
      gameId: "SAC-PHX-20261202",
      teams: { home: "PHX", away: "SAC" },
      finalScore: { home: 116, away: 101 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "5:33",
          description: "Devin Booker scored 11 first-quarter points on an efficient mix of pull-up jumpers and free throws as Phoenix built an early double-digit lead that Sacramento's depleted roster never seriously threatened.",
          runScore: "13-4",
          momentum: "home",
          keyPlayer: "Devin Booker",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "9:00",
          description: "Darius Acuff Jr. opened the third with two consecutive threes, temporarily cutting Phoenix's lead to eight and providing the only real Sacramento jolt of the night.",
          runScore: "10-4",
          momentum: "away",
          keyPlayer: "Darius Acuff Jr.",
          impact: "notable",
        },
        {
          quarter: "Q3",
          timestamp: "4:14",
          description: "Collin Gillespie's 11-point third-quarter burst — including three consecutive Suns possessions that ended in Gillespie buckets — restored Phoenix's cushion to 20 and closed the book on Sacramento.",
          runScore: "14-4",
          momentum: "home",
          keyPlayer: "Collin Gillespie",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "Phoenix needed this one badly after Tuesday's stumble, and Booker delivered the kind of authoritative performance that reaffirms his status as one of the West's elite closers even when the game is never truly in doubt. Sacramento's 2-19 record is a full organizational crisis at this point — Sabonis and Acuff produced respectable individual lines, but there's no connective tissue around them. The Suns' bounce-back quality is noted; whether they can sustain it is the season-long question.",
    },
    {
      gameId: "MEM-DET-20261202",
      teams: { home: "DET", away: "MEM" },
      finalScore: { home: 97, away: 89 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "6:45",
          description: "Detroit's physical perimeter defense forced six Memphis turnovers in the second quarter, fueling a 16-6 Pistons run and establishing a defensive identity that would define the game's outcome.",
          runScore: "16-6",
          momentum: "home",
          keyPlayer: "Isaiah Joe",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "5:10",
          description: "Ty Jerome's back-to-back midrange buckets cut the deficit to five and briefly threatened Detroit's composure, but Daniss Jenkins answered immediately with a pull-up two and a drive to the rim.",
          runScore: "6-8",
          momentum: "home",
          keyPlayer: "Daniss Jenkins",
          impact: "significant",
        },
      ],
      clutchPlays: [
        {
          player: "Daniss Jenkins",
          team: "DET",
          description: "Back-to-back buckets following Memphis's mini-run restored Detroit's eight-point lead with 3:40 remaining and neutralized the Grizzlies' final momentum swing.",
          timeRemaining: "3:40",
          winProbabilityShift: 21,
        },
      ],
      narrative: "Detroit's victory was an argument made in defensive stops rather than offensive spectacle — physical perimeter pressure, Paul Reed's activity, and Isaiah Joe's four-steal performance combined to dismantle Memphis's typically reliable offensive system. At 14-7, the Pistons are building an identity that looks sustainable: defense first, depth second, and just enough individual creation to close games. Memphis at 15-8 is still a good team, but Detroit exposed something worth watching.",
    },
    {
      gameId: "MIN-LAC-20261202",
      teams: { home: "LAC", away: "MIN" },
      finalScore: { home: 122, away: 124 },
      swings: [
        {
          quarter: "Q3",
          timestamp: "7:30",
          description: "Derrick Jones Jr. exploded for 14 third-quarter points as LA Clippers seized control with an 18-8 run, pushing a lead that made Intuit Dome believe a home upset was forming.",
          runScore: "18-8",
          momentum: "home",
          keyPlayer: "Derrick Jones Jr.",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "8:00",
          description: "Bones Hyland answered LA's third-quarter surge with three consecutive three-pointers to open the fourth — a 9-0 personal run that erased the deficit and silenced Intuit Dome in a matter of two minutes.",
          runScore: "14-5",
          momentum: "away",
          keyPlayer: "Bones Hyland",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "2:55",
          description: "Keaton Wagler drilled a corner three and Brook Lopez converted a putback to pull LA within two, setting up a frantic final three minutes that neither team fully controlled.",
          runScore: "8-3",
          momentum: "home",
          keyPlayer: "Keaton Wagler",
          impact: "significant",
        },
      ],
      clutchPlays: [
        {
          player: "Bones Hyland",
          team: "MIN",
          description: "Back-to-back threes in the final 2:40 — the second a heavily contested stepback — extended Minnesota's lead to four and proved the decisive sequence of a two-point game.",
          timeRemaining: "1:48",
          winProbabilityShift: 38,
        },
        {
          player: "Brook Lopez",
          team: "LAC",
          description: "Putback slam with 2:41 remaining cut Minnesota's lead to two and briefly made the Clippers' improbable comeback feel tangible.",
          timeRemaining: "2:41",
          winProbabilityShift: -19,
        },
        {
          player: "Keaton Wagler",
          team: "LAC",
          description: "Corner three off a broken Minnesota possession with 2:55 left cut the deficit to three and ignited the Clippers' final push.",
          timeRemaining: "2:55",
          winProbabilityShift: -15,
        },
        {
          player: "Joan Beringer",
          team: "MIN",
          description: "Offensive rebound and putback with 42 seconds remaining restored Minnesota's four-point lead after a missed Hyland three, effectively ending the Clippers' final possession with a chance to tie.",
          timeRemaining: "0:42",
          winProbabilityShift: 29,
        },
      ],
      narrative: "This was the kind of game that makes the NBA worth watching on a Wednesday night in December — Hyland's 8-of-11 three-point eruption against Wagler's 29-point bench explosion, two teams with nothing to lose and everything to prove exchanging punches in a building that felt electric from the third quarter onward. Hyland's back-to-back threes with under two minutes left will be the clip that defines the Wolves' December, and Lopez's final push showed exactly why LA's night-to-night competitiveness remains genuinely dangerous despite a 5-16 record. Minnesota's 17-6 start looks more and more like a statement.",
    },
  ],
};