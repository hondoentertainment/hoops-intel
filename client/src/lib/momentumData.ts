// Momentum Engine — Real-time narrative momentum shifts
// Last updated: November 28, 2026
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
  generatedDate: "2026-11-28",
  date: "November 28, 2026",
  gameOfTheNight: "ATL-BOS-20261127",
  topClutchPerformer: {
    player: "Jalen Johnson",
    team: "ATL",
    clutchRating: 94,
    description: "Johnson authored the decisive sequence of a one-point thriller at TD Garden — back-to-back buckets in the final two minutes to erase a Boston lead, capped by a rim-rattling putback with 38 seconds left that proved to be the margin of victory. His 24-12-3 line doesn't capture what his composure did for Atlanta's belief down the stretch.",
  },
  games: [
    {
      gameId: "DAL-PHX-20261127",
      teams: { home: "PHX", away: "DAL" },
      finalScore: { home: 109, away: 113 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "5:14",
          description: "Phoenix opened a 12-2 run fueled by three Devin Booker triples, turning a tied game into a double-digit lead and silencing the Dallas bench.",
          runScore: "12-2",
          momentum: "home",
          keyPlayer: "Devin Booker",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "3:47",
          description: "Cooper Flagg answered Phoenix's burst with a personal 10-2 run — two drives, a step-back mid-range, two steals converted into fast-break layups — to draw Dallas level and swing the building's energy completely.",
          runScore: "10-2",
          momentum: "away",
          keyPlayer: "Cooper Flagg",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "2:21",
          description: "Dallas closed the game on an 8-3 run after Phoenix's bench surrendered two straight turnovers, with Flagg punctuating the win with a coast-to-coast slam that put the Mavs up four for good.",
          runScore: "8-3",
          momentum: "away",
          keyPlayer: "Cooper Flagg",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Cooper Flagg",
          team: "DAL",
          description: "Stripped the Suns' ball-handler in the open court and converted the and-one layup to push Dallas's lead to five with 1:43 remaining, effectively ending Phoenix's last credible possession sequence.",
          timeRemaining: "1:43",
          winProbabilityShift: 28,
        },
        {
          player: "Devin Booker",
          team: "PHX",
          description: "Drilled a contested pull-up three to cut the deficit to two with 58 seconds left, forcing Dallas into a timeout and briefly reigniting Footprint Center.",
          timeRemaining: "0:58",
          winProbabilityShift: -14,
        },
      ],
      narrative: "This game belonged to two players taking turns punching each other's jaw. Booker was electric in the first half, Flagg was unstoppable in the second, and when the fourth quarter became a chess match, the rookie had every answer Phoenix needed. Dallas didn't just win — they demonstrated that Flagg knows how to close, which is a different and more terrifying skill set than simply lighting up a box score.",
    },
    {
      gameId: "LAL-SAS-20261127",
      teams: { home: "SAS", away: "LAL" },
      finalScore: { home: 99, away: 96 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "7:02",
          description: "San Antonio unleashed a 14-4 run anchored by Wembanyama's back-to-back threes and a Castle floater, opening a ten-point cushion that seemed insurmountable at the half.",
          runScore: "14-4",
          momentum: "home",
          keyPlayer: "Victor Wembanyama",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "5:33",
          description: "Luka Doncic engineered a furious Lakers charge — nine straight points in three minutes, including a pull-up three to cut the deficit to one — turning Frost Bank Center briefly silent.",
          runScore: "9-2",
          momentum: "away",
          keyPlayer: "Luka Doncic",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "1:15",
          description: "Wembanyama sealed the game with a blocked Doncic floater attempt and a coast-to-coast layup on the other end, restoring a four-point lead and draining the last of LA's urgency.",
          runScore: "4-0",
          momentum: "home",
          keyPlayer: "Victor Wembanyama",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Victor Wembanyama",
          team: "SAS",
          description: "Rejected Doncic's floater attempt in the lane with 1:15 remaining, then pushed the pace and converted the layup at the other end to restore a four-point cushion in the most consequential 12-second sequence of the game.",
          timeRemaining: "1:15",
          winProbabilityShift: 31,
        },
        {
          player: "Stephon Castle",
          team: "SAS",
          description: "Hit two clutch free throws with 22 seconds left to push the lead to three and extinguish Los Angeles's final timeout strategy.",
          timeRemaining: "0:22",
          winProbabilityShift: 18,
        },
      ],
      narrative: "The NBA's two most compelling young franchises played a heavyweight round that lived up to every expectation. Luka's fourth-quarter revival was a reminder that the Lakers are never dead while he's on the floor, but Wembanyama's block-and-score sequence was the kind of play that separates generational defenders from merely great ones. San Antonio at 16-4 isn't a fluke — it's a statement.",
    },
    {
      gameId: "DEN-UTA-20261127",
      teams: { home: "UTA", away: "DEN" },
      finalScore: { home: 107, away: 120 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "3:22",
          description: "Utah opened with a 9-2 run powered by Keyonte George's three straight buckets, briefly suggesting the Jazz might make it competitive at the Delta Center.",
          runScore: "9-2",
          momentum: "home",
          keyPlayer: "Keyonte George",
          impact: "notable",
        },
        {
          quarter: "Q3",
          timestamp: "6:48",
          description: "Denver responded to Utah's early surge with a decisive 18-5 third-quarter run, with Murray scoring 11 consecutive Nuggets points and Jokic dissecting the Jazz defense for three consecutive assists to break the game open permanently.",
          runScore: "18-5",
          momentum: "away",
          keyPlayer: "Jamal Murray",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "Utah's optimism lasted about eight minutes. Once Jokic put his hands on the game in the third quarter and Murray found his rhythm, this became a clinic in how Denver suffocates opponents with patient, precise half-court execution. Jokic's 15 assists represent a philosophy, not just a stat — he is the only player in the league whose passing alone constitutes a defensive emergency.",
    },
    {
      gameId: "BRK-TOR-20261127",
      teams: { home: "TOR", away: "BRK" },
      finalScore: { home: 124, away: 100 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "4:10",
          description: "Toronto opened on a 16-4 blitz with Quickley operating as a half-court surgeon and Barnes finishing two alley-oops, establishing the tone before Brooklyn could settle defensively.",
          runScore: "16-4",
          momentum: "home",
          keyPlayer: "Immanuel Quickley",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "5:55",
          description: "Brooklyn trimmed the lead to 11 with a 14-4 run as Julius Randle bullied his way to the rim for six consecutive points, temporarily raising the temperature in Scotiabank Arena.",
          runScore: "14-4",
          momentum: "away",
          keyPlayer: "Julius Randle",
          impact: "notable",
        },
        {
          quarter: "Q3",
          timestamp: "2:30",
          description: "Toronto immediately answered Brooklyn's run with a Quickley-to-Barnes lob and a Murray-Boyles corner three, restoring the 20-point buffer and effectively closing the game.",
          runScore: "10-2",
          momentum: "home",
          keyPlayer: "Scottie Barnes",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Quickley's triple-double was the scaffolding, but Barnes' 34-point statement was the building — Toronto looked like a team that has finally found its identity. The Raptors were surgical, unselfish, and physically dominant in ways that have been absent since their championship contention window closed. Brooklyn's attempt at a third-quarter rally was politely extinguished and largely forgotten.",
    },
    {
      gameId: "ATL-BOS-20261127",
      teams: { home: "BOS", away: "ATL" },
      finalScore: { home: 86, away: 87 },
      swings: [
        {
          quarter: "Q3",
          timestamp: "4:45",
          description: "Boston ripped off a 12-3 run with Tatum scoring eight straight, opening what felt like a commanding lead given the defensive intensity of the game and the stagnant offensive environment for Atlanta.",
          runScore: "12-3",
          momentum: "home",
          keyPlayer: "Jayson Tatum",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "3:12",
          description: "Jalen Johnson single-handedly rewired Atlanta's offense with seven points in 90 seconds — a mid-range jumper, a drive-and-finish, and a putback off his own miss — erasing Boston's lead and shifting possession advantage to the Hawks.",
          runScore: "7-2",
          momentum: "away",
          keyPlayer: "Jalen Johnson",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Jalen Johnson",
          team: "ATL",
          description: "Tipped in his own missed hook shot with 38 seconds remaining to put Atlanta ahead 87-85, the decisive score of an extraordinary one-possession game at TD Garden.",
          timeRemaining: "0:38",
          winProbabilityShift: 42,
        },
        {
          player: "Jayson Tatum",
          team: "BOS",
          description: "Drove baseline and drew contact but couldn't convert the and-one with 11 seconds left, leaving Boston's deficit at one and forcing a last-second heave that fell short.",
          timeRemaining: "0:11",
          winProbabilityShift: -22,
        },
        {
          player: "Dyson Daniels",
          team: "ATL",
          description: "Stripped Tatum in the final minute to prevent a potential game-tying drive, one of four steals on the night in a relentless defensive performance that Atlanta needed badly.",
          timeRemaining: "0:51",
          winProbabilityShift: 19,
        },
      ],
      narrative: "The lowest-scoring game of the night produced the most suffocating drama. Boston had the building, the momentum, and what felt like the blueprint for a defensive grind-out win — and then Jalen Johnson took the blueprint away. The Hawks' 12-6 record is no longer a surprise; it is an argument, and they made it at one of the hardest venues in the East.",
    },
    {
      gameId: "PHI-IND-20261127",
      teams: { home: "IND", away: "PHI" },
      finalScore: { home: 87, away: 111 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "8:14",
          description: "Philadelphia went on a 20-6 second-quarter run after Indiana's ball movement stalled completely without Haliburton, with LeBron orchestrating three straight transition opportunities and Embiid punishing mismatches in the post.",
          runScore: "20-6",
          momentum: "away",
          keyPlayer: "LeBron James",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "4:00",
          description: "Simons came off the bench and drained three consecutive threes to push the Philadelphia lead past 20, formally ending Indiana's competitive arc for the evening.",
          runScore: "9-2",
          momentum: "away",
          keyPlayer: "Anfernee Simons",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "The Haliburton-shaped hole in Indiana's lineup was the entire game. Philadelphia recognized the structural weakness immediately, ran their half-court offense through Embiid against depleted frontcourt defenders, and let LeBron play caddy while still accruing 21 points and 6 assists in under 30 minutes. At 16-4, the Sixers are making a compelling case that this is their year.",
    },
    {
      gameId: "MIA-NYK-20261127",
      teams: { home: "NYK", away: "MIA" },
      finalScore: { home: 105, away: 108 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "6:30",
          description: "New York surged to a ten-point lead on the back of a Brunson-engineered 13-4 run, with MSG operating at full delirium as Brunson hit back-to-back pull-up jumpers and drew a charge on Adebayo.",
          runScore: "13-4",
          momentum: "home",
          keyPlayer: "Jalen Brunson",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "4:50",
          description: "Giannis Antetokounmpo physically imposed himself on five straight Miami possessions — two post-up scores, an offensive rebound putback, and two free throws — erasing the Knicks' lead and quieting MSG with a one-possession game.",
          runScore: "10-3",
          momentum: "away",
          keyPlayer: "Giannis Antetokounmpo",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Bam Adebayo",
          team: "MIA",
          description: "Hit a leaning floater over Towns to put Miami up two with 1:04 remaining, then stonewalled Towns' post attempt on the other end to preserve the advantage on consecutive possessions.",
          timeRemaining: "1:04",
          winProbabilityShift: 26,
        },
        {
          player: "Jalen Brunson",
          team: "NYK",
          description: "Drove the lane and hit a tough runner to cut the deficit to one with 29 seconds left, forcing Miami into a timeout and setting up a frantic final sequence.",
          timeRemaining: "0:29",
          winProbabilityShift: -16,
        },
        {
          player: "Giannis Antetokounmpo",
          team: "MIA",
          description: "Split two free throws to push Miami's lead to two with 14 seconds remaining — the second free throw the colder, more important one — before New York's desperation heave fell short.",
          timeRemaining: "0:14",
          winProbabilityShift: 21,
        },
      ],
      narrative: "Madison Square Garden threw everything it had at Miami and Miami absorbed all of it. Giannis is the most physically overwhelming player in the league when he decides to shoulder-charge his way through a fourth quarter, and no Knicks defender was equipped to answer it. Brunson was New York's heart, but Adebayo was Miami's spine — and in this game, spine won.",
    },
    {
      gameId: "MEM-MIN-20261127",
      teams: { home: "MIN", away: "MEM" },
      finalScore: { home: 109, away: 114 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "2:55",
          description: "Minnesota held a nine-point lead after one quarter with Dosunmu dictating pace and Kuminga converting two difficult mid-range attempts, suggesting a comfortable home win.",
          runScore: "11-3",
          momentum: "home",
          keyPlayer: "Ayo Dosunmu",
          impact: "notable",
        },
        {
          quarter: "Q3",
          timestamp: "5:20",
          description: "Cedric Coward hijacked Memphis's third quarter with 12 points in a four-minute stretch — two pull-up threes and a coast-to-coast layup after a steal — turning a seven-point deficit into a three-point lead and swinging the game's center of gravity entirely.",
          runScore: "17-5",
          momentum: "away",
          keyPlayer: "Cedric Coward",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "3:30",
          description: "Cam Spencer hit back-to-back threes off the Memphis bench to push the advantage to eight, providing the breathing room Memphis needed to weather Minnesota's final push.",
          runScore: "8-2",
          momentum: "away",
          keyPlayer: "Cam Spencer",
          impact: "significant",
        },
      ],
      clutchPlays: [
        {
          player: "Cedric Coward",
          team: "MEM",
          description: "Knocked down a go-ahead pull-up three with 2:48 remaining after blowing past his defender off the dribble, putting Memphis up five and forcing a Minnesota timeout.",
          timeRemaining: "2:48",
          winProbabilityShift: 24,
        },
      ],
      narrative: "Minnesota was the better team for approximately one quarter. Coward's third-quarter takeover was the kind of performance that resets a game's entire gravitational pull — the Timberwolves had no answer for his burst and shot-making, and by the time they adjusted, Memphis had the cushion they needed. The Grizzlies are now 15-5, one game back of San Antonio, and they are very much coming for that spot.",
    },
    {
      gameId: "GSW-POR-20261127",
      teams: { home: "POR", away: "GSW" },
      finalScore: { home: 116, away: 94 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "4:15",
          description: "Portland's interior overwhelmed Golden State from the opening tip — Clingan controlled the paint, Avdija facilitated seamlessly, and the Trail Blazers built a 15-point lead before the first timeout.",
          runScore: "15-4",
          momentum: "home",
          keyPlayer: "Deni Avdija",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "7:00",
          description: "Camara's back-to-back corner threes off Avdija feeds pushed Portland's lead to 25 in the third quarter, formally ending any pretense of a Golden State comeback attempt.",
          runScore: "10-2",
          momentum: "home",
          keyPlayer: "Toumani Camara",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Portland is building something real and they are doing it without ego. Avdija's 26-7-7 without a three-pointer is the blueprint — make the right play, attack the rim, and trust your teammates. Clingan's physical dominance of Golden State's undersized frontline set the tone defensively, and the Warriors, still searching for a coherent identity, left Moda Center looking like a team without answers.",
    },
    {
      gameId: "NOP-LAC-20261127",
      teams: { home: "LAC", away: "NOP" },
      finalScore: { home: 104, away: 105 },
      swings: [
        {
          quarter: "Q3",
          timestamp: "3:40",
          description: "New Orleans built a 12-point lead on the strength of Zion's relentless downhill drives and Trey Murphy III's two three-pointers in 90 seconds, pushing Los Angeles to the brink at the Intuit Dome.",
          runScore: "12-3",
          momentum: "away",
          keyPlayer: "Zion Williamson",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "4:10",
          description: "Darius Garland went on a one-man mission to rescue the Clippers — nine points in three minutes, threading passes through impossible windows and converting two consecutive mid-range pull-ups to cut New Orleans's lead to two.",
          runScore: "11-2",
          momentum: "home",
          keyPlayer: "Darius Garland",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Trey Murphy III",
          team: "NOP",
          description: "Stripped Garland at half-court with 55 seconds remaining and pushed ahead for a layup to restore a three-point lead, one of six steals on the night in an extraordinary defensive performance.",
          timeRemaining: "0:55",
          winProbabilityShift: 33,
        },
        {
          player: "Darius Garland",
          team: "LAC",
          description: "Hit a floater to cut the deficit to one with 18 seconds remaining, forcing New Orleans to inbound the ball under pressure and setting up a frantic final possession.",
          timeRemaining: "0:18",
          winProbabilityShift: -19,
        },
        {
          player: "Zion Williamson",
          team: "NOP",
          description: "Caught the inbound, absorbed contact, and hit both free throws with 9 seconds left to put New Orleans up three and effectively close out the Clippers.",
          timeRemaining: "0:09",
          winProbabilityShift: 29,
        },
      ],
      narrative: "For a Pelicans team scratching at 6-14, this felt like a proof of concept rather than a meaningful win — but Zion down the stretch was the full argument for why New Orleans remains dangerous when healthy. Murphy's steal-and-score with under a minute left was the play of the game, the kind of intuitive defensive read that transforms a nervous lead into a cold one. Los Angeles falls to 4-14 and their rebuild is not yet coherent.",
    },
    {
      gameId: "MIL-DET-20261127",
      teams: { home: "DET", away: "MIL" },
      finalScore: { home: 113, away: 98 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "5:00",
          description: "Isaiah Joe came off the bench and immediately hit three consecutive three-pointers — a 9-2 Detroit run in under two minutes — establishing Little Caesars Arena's energy level and Milwaukee's defensive indifference in a single burst.",
          runScore: "9-2",
          momentum: "home",
          keyPlayer: "Isaiah Joe",
          impact: "game-changing",
        },
        {
          quarter: "Q2",
          timestamp: "3:15",
          description: "Paul Reed dominated Milwaukee's interior on both ends of a 12-4 Detroit run, posting plus-28 on the night in a reserve role as the Bucks surrendered every second-chance opportunity the Pistons created.",
          runScore: "12-4",
          momentum: "home",
          keyPlayer: "Paul Reed",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Milwaukee's season has stopped being about basketball and started being about accountability. The Bucks at 2-18 are historically misaligned between payroll and performance, and Detroit — now 12-6 and moving with purpose — exposed every defensive crack in a performance that felt almost clinical. Isaiah Joe's five threes off the bench were the most emphatic punctuation of a franchise-defining early-season stretch for the Pistons.",
    },
  ],
};