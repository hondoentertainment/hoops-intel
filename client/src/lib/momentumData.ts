// Momentum Engine — Real-time narrative momentum shifts
// Last updated: December 30, 2026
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
  generatedDate: "2026-12-30",
  date: "December 30, 2026",
  gameOfTheNight: "CHI-ATL-20261229",
  topClutchPerformer: {
    player: "Nickeil Alexander-Walker",
    team: "ATL",
    clutchRating: 94,
    description: "Six threes, 28 points, and an ice-cold composure that refused to let Atlanta blink in the final two minutes. NAW owned every possession that mattered in a one-point survival act.",
  },
  games: [
    {
      gameId: "CHI-ATL-20261229",
      teams: { home: "ATL", away: "CHI" },
      finalScore: { home: 112, away: 111 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "5:14",
          description: "Josh Giddey threaded three consecutive dimes to ignite a 10-2 Chicago run, flipping a seven-point Atlanta lead into a one-possession game and signaling the Bulls had every intention of staying.",
          runScore: "10-2 CHI run",
          momentum: "away",
          keyPlayer: "Josh Giddey",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "3:28",
          description: "Nickeil Alexander-Walker drilled back-to-back threes off Hawks ball movement to push Atlanta back up by nine, temporarily silencing a Giddey-fueled Chicago surge and reasserting home control.",
          runScore: "12-4 ATL run",
          momentum: "home",
          keyPlayer: "Nickeil Alexander-Walker",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "1:47",
          description: "Norman Powell converted a contested mid-range jumper and drew a foul on the ensuing possession to trim Atlanta's lead to one — the game's tightest margin since halftime — with chaos brewing at State Farm Arena.",
          runScore: "7-2 CHI run",
          momentum: "away",
          keyPlayer: "Norman Powell",
          impact: "significant",
        },
      ],
      clutchPlays: [
        {
          player: "Nickeil Alexander-Walker",
          team: "ATL",
          description: "Sixth three-pointer of the night — a step-back from the left wing with 48 seconds remaining — extended Atlanta's lead to three and proved to be the game-winning basket.",
          timeRemaining: "0:48",
          winProbabilityShift: 31,
        },
        {
          player: "Josh Giddey",
          team: "CHI",
          description: "Giddey drove baseline and converted a layup with 18 seconds left, cutting the deficit to one and forcing Atlanta to execute out of a timeout under maximum pressure.",
          timeRemaining: "0:18",
          winProbabilityShift: -18,
        },
        {
          player: "Dyson Daniels",
          team: "ATL",
          description: "Daniels picked off a lazy Chicago entry pass on the ensuing inbound, sealing the game and capping a five-steal, 15-rebound masterpiece with the most valuable defensive play of the fourth quarter.",
          timeRemaining: "0:09",
          winProbabilityShift: 44,
        },
      ],
      narrative: "Atlanta-Chicago was everything a December thriller should be — lead changes, a triple-double from Giddey that wasn't enough, and Nickeil Alexander-Walker repeatedly answering every Bulls punch with another deep ball. Dyson Daniels' closing steal was the perfect punctuation on a game that felt destined to go to overtime. The Hawks (19-13) survived on individual brilliance; the Bulls (13-19) will wonder what might have been if Powell had one more possession.",
    },
    {
      gameId: "MIA-DAL-20261229",
      teams: { home: "DAL", away: "MIA" },
      finalScore: { home: 115, away: 99 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "2:55",
          description: "Cooper Flagg recorded back-to-back blocks and immediately pushed the pace, feeding Santi Aldama for a corner three that capped a 12-3 Dallas opening burst and set the tone for the entire evening.",
          runScore: "12-3 DAL run",
          momentum: "home",
          keyPlayer: "Cooper Flagg",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "7:02",
          description: "Myron Gardner caught fire from deep — three straight makes from three in under two minutes — briefly cutting Dallas's halftime lead to six and offering Miami a flickering path back into the game.",
          runScore: "11-4 MIA run",
          momentum: "away",
          keyPlayer: "Myron Gardner",
          impact: "notable",
        },
        {
          quarter: "Q3",
          timestamp: "1:19",
          description: "Flagg answered Gardner's run with a triple-double-sealing assist on the break, then swatted a Giannis drive at the other end — a two-possession, two-way statement that ended any realistic Miami hope.",
          runScore: "14-3 DAL run",
          momentum: "home",
          keyPlayer: "Cooper Flagg",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "Cooper Flagg's triple-double was less a performance and more a coronation — the kind of complete, two-way masterpiece that makes opposing coaches look helpless at the whiteboard. Miami's Giannis experiment produced a minus-28 night that will generate uncomfortable questions, while Dallas's depth made this feel one-sided from the second quarter on. The Mavericks (20-11) look like a genuine contender; the Heat (20-13) have identity problems they cannot paper over.",
    },
    {
      gameId: "MIL-OKC-20261229",
      teams: { home: "OKC", away: "MIL" },
      finalScore: { home: 116, away: 104 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "8:33",
          description: "Shai Gilgeous-Alexander scored nine straight Oklahoma City points in a personal 9-2 run, converting two pull-up threes and a silky floater to push the Thunder's lead from two to thirteen and drain Milwaukee's early energy.",
          runScore: "14-5 OKC run",
          momentum: "home",
          keyPlayer: "Shai Gilgeous-Alexander",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "4:11",
          description: "Brayden Burries erupted for seven quick points — including a step-back three and two steals converted into fast-break layups — trimming OKC's lead to eight and briefly putting Paycom Center on edge.",
          runScore: "10-3 MIL run",
          momentum: "away",
          keyPlayer: "Brayden Burries",
          impact: "notable",
        },
      ],
      clutchPlays: [],
      narrative: "Shai Gilgeous-Alexander was architecturally perfect — 40 points on a flawless three-point night, with the kind of efficiency that makes the game look like a scrimmage. Brayden Burries gave Milwaukee fans a reason to stay in their seats for a third quarter, but Alex Caruso's defensive intensity and Jared McCain's bench scoring made sure the door never truly opened. OKC (19-14) is too deep and too disciplined; Milwaukee (5-29) is in full rebuild whether the front office admits it or not.",
    },
    {
      gameId: "HOU-LAL-20261229",
      teams: { home: "LAL", away: "HOU" },
      finalScore: { home: 131, away: 113 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "4:22",
          description: "Luka Doncic detonated with four first-quarter threes — including two in a 14-second span — turning a tied game into a double-digit Lakers advantage before Houston could call a timeout.",
          runScore: "17-6 LAL run",
          momentum: "home",
          keyPlayer: "Luka Doncic",
          impact: "game-changing",
        },
        {
          quarter: "Q2",
          timestamp: "6:48",
          description: "Alperen Sengun scored nine consecutive Rockets points and drew two Laker bigs into foul trouble, pulling Houston within seven and forcing a Los Angeles timeout with the home crowd suddenly quieter.",
          runScore: "13-4 HOU run",
          momentum: "away",
          keyPlayer: "Alperen Sengun",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "5:30",
          description: "Quentin Grimes drained his fifth and sixth consecutive three-pointers to shatter Houston's comeback momentum — a seven-for-seven night from deep that made Los Angeles's lead insurmountable at 21 entering the fourth.",
          runScore: "18-6 LAL run",
          momentum: "home",
          keyPlayer: "Quentin Grimes",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "Luka Doncic running the Los Angeles Lakers offense remains one of basketball's most uncomfortable mismatches for opposing defenses — 40 points, 10 assists, and six threes in a game Houston briefly threatened before Quentin Grimes went historically efficient from deep. Reed Sheppard's nine-of-nine from three gave the Rockets a bright young storyline, but Sengun needed more help than he received. The Lakers (25-8) own the West's best record and look increasingly like the team nobody wants in April.",
    },
    {
      gameId: "PHI-SAC-20261229",
      teams: { home: "SAC", away: "PHI" },
      finalScore: { home: 85, away: 128 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "3:10",
          description: "LeBron James orchestrated an 18-4 opening quarter evisceration — dishing six first-quarter assists and converting a steal into a highlight dunk — before Sacramento could establish any offensive rhythm whatsoever.",
          runScore: "18-4 PHI run",
          momentum: "away",
          keyPlayer: "LeBron James",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "9:45",
          description: "VJ Edgecombe scored 10 straight Philadelphia points off Sacramento turnovers, pushing the margin past 40 and triggering a mass substitution by both coaches as the blowout reached historic proportions.",
          runScore: "14-2 PHI run",
          momentum: "away",
          keyPlayer: "VJ Edgecombe",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Philadelphia delivered the most complete demolition of the NBA season, turning Sacramento's home court into a 43-point embarrassment that will linger in the Kings' locker room for weeks. LeBron's triple-double was almost casual — the kind of performance where the stats undersell the total domination — while VJ Edgecombe's plus-37 differential tells the story of a 76ers roster operating at a different level than the Kings (4-27) can comprehend right now. De'Andre Hunter's minus-51 may be the defining individual number of December in the NBA.",
    },
    {
      gameId: "BRK-POR-20261229",
      teams: { home: "POR", away: "BRK" },
      finalScore: { home: 132, away: 118 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "7:14",
          description: "Deni Avdija posted back-to-back and-one finishes through contact while Jrue Holiday hit two straight threes off the bench, turning a close game into a 15-point Portland advantage that Brooklyn never seriously threatened.",
          runScore: "17-5 POR run",
          momentum: "home",
          keyPlayer: "Deni Avdija",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "5:55",
          description: "Julius Randle scored 11 third-quarter points on an aggressive isolation diet, pulling Brooklyn within 12 and briefly making the Trail Blazers' bench uncomfortable before Donovan Clingan reclaimed the paint.",
          runScore: "13-6 BRK run",
          momentum: "away",
          keyPlayer: "Julius Randle",
          impact: "notable",
        },
      ],
      clutchPlays: [],
      narrative: "Portland's offensive ecosystem was humming at Moda Center — Avdija's 34-point, near-triple-double anchored a machine that also featured Damian Lillard's floor spacing and Holiday's relentless off-bench energy. Randle kept Nets fans hopeful through three quarters but Donovan Clingan's 16-rebound dominance in the paint removed Brooklyn's second-chance opportunities entirely. The Trail Blazers (18-15) are building something genuinely interesting in the Pacific Northwest.",
    },
    {
      gameId: "SAS-MEM-20261229",
      teams: { home: "MEM", away: "SAS" },
      finalScore: { home: 104, away: 123 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "6:30",
          description: "Stephon Castle found his rhythm with three consecutive mid-range makes and two Wembanyama blocks ignited fast breaks, triggering a 20-6 San Antonio second-quarter run that buried Memphis before halftime.",
          runScore: "20-6 SAS run",
          momentum: "away",
          keyPlayer: "Stephon Castle",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "4:45",
          description: "Victor Wembanyama added blocks six and seven of his night within 90 seconds — one on Cedric Coward at the rim, one a full chase-down on a Grizzlies fast break — sending a message that San Antonio's defensive ceiling has no visible limit.",
          runScore: "12-4 SAS run",
          momentum: "away",
          keyPlayer: "Victor Wembanyama",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Victor Wembanyama's seven-block performance was a defensive symphony — not reactive shot-blocking but active, anticipatory rim protection that dictated Memphis's entire offensive decision tree. Castle's second-quarter awakening provided the offensive catalyst, and Carter Bryant's 18 bench points underscored just how deep San Antonio (29-6) has become. The Spurs aren't just the NBA's best record — they're making a compelling case as the league's most complete team.",
    },
    {
      gameId: "ORL-CHA-20261229",
      teams: { home: "CHA", away: "ORL" },
      finalScore: { home: 102, away: 79 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "5:08",
          description: "Naz Reid blocked three shots in the first nine minutes while Christian Anderson drilled two straight threes off the bench, delivering a 16-4 Charlotte opening salvo that exposed Orlando's perimeter defense immediately.",
          runScore: "16-4 CHA run",
          momentum: "home",
          keyPlayer: "Naz Reid",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "7:33",
          description: "Kevin Porter Jr. scored 10 straight Magic points to trim Charlotte's lead to 14, providing Orlando's only sustained offensive sequence and momentarily suggesting a comeback was structurally possible.",
          runScore: "10-3 ORL run",
          momentum: "away",
          keyPlayer: "Kevin Porter Jr.",
          impact: "notable",
        },
      ],
      clutchPlays: [],
      narrative: "Charlotte's Naz Reid was a two-way nightmare — protecting the rim at one end and spacing the floor with four threes at the other, a combination Orlando's front office did not anticipate and could not solve. Desmond Bane's oh-for-six from three and Jalen Suggs' minus-27 were the most alarming data points from an Orlando (17-15) squad that entered this game with genuine playoff aspirations. The Hornets (14-18) collected a statement win that Reid made look almost routine.",
    },
    {
      gameId: "LAC-IND-20261229",
      teams: { home: "IND", away: "LAC" },
      finalScore: { home: 120, away: 118 },
      swings: [
        {
          quarter: "Q3",
          timestamp: "3:12",
          description: "Aaron Gordon posted seven third-quarter points and Keaton Wagler hit his third and fourth threes of the game to give the Clippers a stunning four-point lead — shocking a Gainbridge Fieldhouse crowd that expected a comfortable Indiana night.",
          runScore: "14-6 LAC run",
          momentum: "away",
          keyPlayer: "Keaton Wagler",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "5:44",
          description: "Pascal Siakam responded with eight straight Indiana points — a pull-up two, a driving finish, and a mid-post turnaround — reclaiming the lead for the Pacers and steadying a home crowd that had grown restless.",
          runScore: "11-3 IND run",
          momentum: "home",
          keyPlayer: "Pascal Siakam",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Pascal Siakam",
          team: "IND",
          description: "Siakam split two free throws with 1:12 remaining to push Indiana's lead to three — the first miss almost catastrophic, the second nerve-steadying — in the highest-leverage individual moment of a game Indiana had no business making complicated.",
          timeRemaining: "1:12",
          winProbabilityShift: 22,
        },
        {
          player: "Aaron Gordon",
          team: "LAC",
          description: "Gordon posted up Aaron Nesmith for a baby hook with 28 seconds left, cutting Indiana's lead to two and sending Gainbridge Fieldhouse into tense silence with a full possession remaining.",
          timeRemaining: "0:28",
          winProbabilityShift: -19,
        },
        {
          player: "Kelly Oubre Jr.",
          team: "IND",
          description: "Oubre Jr. corralled a critical offensive rebound after a missed Indiana free throw and drew a foul — his composure under pressure icing the game before LA could get a final look.",
          timeRemaining: "0:11",
          winProbabilityShift: 38,
        },
      ],
      narrative: "Indiana expected a maintenance win against the NBA's worst team and instead got a forty-minute fight that exposed every Pacer complacency before Siakam's veteran IQ ultimately prevailed. Keaton Wagler's four-for-four shooting from deep was a legitimately spectacular individual performance on the sport's biggest stage of his young career, and Aaron Gordon's late post move made Indiana sweat through a final possession. The Clippers (6-26) will not win many games this season, but they made the Pacers (15-18) earn every single point of this two-point escape.",
    },
  ],
};