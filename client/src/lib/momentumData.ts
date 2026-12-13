// Momentum Engine — Real-time narrative momentum shifts
// Last updated: December 13, 2026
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
  generatedDate: "2026-12-13",
  date: "December 13, 2026",
  gameOfTheNight: "NYK-MIA-20261212",
  topClutchPerformer: {
    player: "Giannis Antetokounmpo",
    team: "MIA",
    clutchRating: 94,
    description: "Giannis was an immovable force in the final three minutes, posting back-to-back and-one opportunities that sealed Miami's 104-98 win over the Knicks. With the Knicks cutting it to four, his two-handed putback dunk effectively ended the conversation — 23 points, 16 rebounds, and 7 assists against a team that had no answer for his relentless activity.",
  },
  games: [
    {
      gameId: "GSW-CLE-20261212",
      teams: { home: "CLE", away: "GSW" },
      finalScore: { home: 106, away: 116 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "6:14",
          description: "Donovan Mitchell erupted for 14 consecutive Cavaliers points to erase an early Golden State lead, forcing a Warriors timeout as Cleveland surged ahead by 7.",
          runScore: "14-2",
          momentum: "home",
          keyPlayer: "Donovan Mitchell",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "4:31",
          description: "Golden State's three-headed attack ignited simultaneously — Curry, Podziemski, and Lendeborg combined for 19 points in a 4-minute stretch that obliterated Cleveland's halftime cushion and flipped a 6-point deficit into a 9-point Warriors lead.",
          runScore: "19-4",
          momentum: "away",
          keyPlayer: "Yaxel Lendeborg",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "3:02",
          description: "Mitchell hit back-to-back threes to cut the deficit to 5, briefly reigniting the Rocket Arena crowd, but Lendeborg answered with a step-back mid-range jumper to push Golden State back to a comfortable margin.",
          runScore: "6-9",
          momentum: "away",
          keyPlayer: "Yaxel Lendeborg",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "The third quarter was where this game was won and lost. Cleveland's defensive breakdowns against Golden State's three-man perimeter attack proved impossible to paper over — once Lendeborg, Podziemski, and Curry all found their rhythm simultaneously, the Cavaliers were simply outgunned. Mitchell's 38-point masterpiece gave Cleveland every opportunity, but one player cannot guard three stars at once.",
    },
    {
      gameId: "DEN-UTA-20261212",
      teams: { home: "UTA", away: "DEN" },
      finalScore: { home: 123, away: 137 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "3:45",
          description: "Brice Sensabaugh came off the Utah bench and immediately went nuclear, draining three consecutive threes to give the Jazz an unexpected 8-point lead and briefly rattle Denver's defensive composure.",
          runScore: "12-3",
          momentum: "home",
          keyPlayer: "Brice Sensabaugh",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "7:22",
          description: "Jokic orchestrated a methodical 18-6 Denver run, finding Cameron Johnson and Christian Braun in rhythm while personally ending three Utah possessions with timely weakside help defense. The Nuggets went from down 4 to up 8 in under six minutes.",
          runScore: "18-6",
          momentum: "away",
          keyPlayer: "Nikola Jokic",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "8:10",
          description: "Murray's fifth three of the night — a logo-distance stepback over two defenders — pushed the lead to 15 and effectively ended any realistic Utah comeback conversation.",
          runScore: "10-3",
          momentum: "away",
          keyPlayer: "Jamal Murray",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Sensabaugh's first-quarter explosion was a genuine warning shot — 35 points on 6-of-10 from three is a performance that deserves a standing ovation even in defeat. But Jokic's third-quarter takeover was a reminder that Denver's machine doesn't panic, it just recalibrates. The +34 differential next to Jokic's name is less a stat and more a verdict.",
    },
    {
      gameId: "NYK-MIA-20261212",
      teams: { home: "MIA", away: "NYK" },
      finalScore: { home: 104, away: 98 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "5:17",
          description: "OG Anunoby hit three consecutive threes to give New York a 10-point lead, silencing the Kaseya Center and triggering a Miami timeout as the Knicks' perimeter attack found its groove.",
          runScore: "11-3",
          momentum: "away",
          keyPlayer: "OG Anunoby",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "2:44",
          description: "Giannis went to work in the post, scoring 9 straight Miami points to erase the Knicks lead entirely and shift the building's energy in one relentless sequence. Davion Mitchell's transition layup off a Giannis steal capped a 14-3 Miami run.",
          runScore: "14-3",
          momentum: "home",
          keyPlayer: "Giannis Antetokounmpo",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "2:51",
          description: "With New York cutting it to 4, Ryan Conwell hit a contested corner three off a Davion Mitchell drive-and-kick to push Miami back to a 7-point cushion — a bench contribution that proved to be the dagger.",
          runScore: "5-11",
          momentum: "home",
          keyPlayer: "Ryan Conwell",
          impact: "significant",
        },
      ],
      clutchPlays: [
        {
          player: "Giannis Antetokounmpo",
          team: "MIA",
          description: "Giannis absorbed contact from KAT in the paint, converted the and-one layup, and completed the three-point play to extend Miami's lead to 6 with 2:10 remaining — the moment that broke New York's will.",
          timeRemaining: "2:10",
          winProbabilityShift: 22,
        },
        {
          player: "Ryan Conwell",
          team: "MIA",
          description: "Corner three off the Davion Mitchell drive-and-kick, pushing the lead to 7 with under three minutes left and effectively ending New York's comeback bid.",
          timeRemaining: "2:51",
          winProbabilityShift: 18,
        },
        {
          player: "Jalen Brunson",
          team: "NYK",
          description: "Brunson threaded a pull-up floater through traffic to cut the deficit to 4 with 3:40 left, keeping New York's fading hope alive before Conwell's response silenced the rally.",
          timeRemaining: "3:40",
          winProbabilityShift: -11,
        },
      ],
      narrative: "This was the game of the night and it wasn't particularly close in terms of drama. Giannis was simply everywhere — rebounding misses, initiating fast breaks, absorbing contact in the paint — while the Knicks threw everything they had at a 23-16-7 performance and came up empty. Brunson and Anunoby gave New York their best, but Miami's bench depth in the fourth quarter proved to be the decisive edge.",
    },
    {
      gameId: "MIL-MEM-20261212",
      teams: { home: "MEM", away: "MIL" },
      finalScore: { home: 136, away: 103 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "4:02",
          description: "Cedric Coward opened the game with three straight threes and a putback dunk, setting a tone so emphatic that Milwaukee never recovered. Memphis led by 14 after one quarter.",
          runScore: "18-4",
          momentum: "home",
          keyPlayer: "Cedric Coward",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "6:30",
          description: "Javon Small's second-unit barrage — 11 points and 4 assists in a five-minute stretch — extended what was a manageable Bucks deficit into a 30-point canyon. Milwaukee's bench had no answer for Small's pace.",
          runScore: "22-7",
          momentum: "home",
          keyPlayer: "Javon Small",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "There was no drama here, only an autopsy. Milwaukee's 5-21 record is not a fluke — no Bucks player finished with a positive differential in a game that was effectively over before halftime. Cedric Coward's 25-11-7 and six threes was a statement performance, and Javon Small's bench eruption rubbed salt into every wound. At 5-21, the Bucks' season is not a slow decline; it's a free fall.",
    },
    {
      gameId: "MIN-PHX-20261212",
      teams: { home: "PHX", away: "MIN" },
      finalScore: { home: 119, away: 131 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "7:14",
          description: "Phoenix's trio of Brooks, Bridges, and Booker combined for 18 consecutive Suns points to open a 9-point lead, briefly looking like this would be a home stand for Phoenix's struggling offense.",
          runScore: "18-6",
          momentum: "home",
          keyPlayer: "Dillon Brooks",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "5:03",
          description: "Bones Hyland caught fire from distance — four threes in six minutes — while Kuminga exploited Phoenix's switching scheme off pick-and-roll actions. Minnesota turned a 7-point deficit into a 10-point lead in one relentless stretch.",
          runScore: "7-24",
          momentum: "away",
          keyPlayer: "Bones Hyland",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "5:55",
          description: "Ayo Dosunmu's 8-point fourth-quarter surge pushed Minnesota's lead to 16, forcing Phoenix into panic-mode isolation attempts that only fed the Wolves' transition game.",
          runScore: "5-14",
          momentum: "away",
          keyPlayer: "Ayo Dosunmu",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Minnesota's 19-7 record reflects exactly what happened in Phoenix — a complete roster capable of winning multiple ways. Hyland's seven threes were the headliner, but Dosunmu's 23-point efficiency, Kuminga's interior presence, and Gobert's 3-block anchor defense made this a team performance that Phoenix's three-man offense simply couldn't match. The Wolves are quietly the most complete team in the West.",
    },
    {
      gameId: "ATL-POR-20261212",
      teams: { home: "POR", away: "ATL" },
      finalScore: { home: 114, away: 121 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "3:28",
          description: "Deni Avdija orchestrated a 13-3 Portland run to close the first half, with Ja Morant adding a buzzer-beating floater that sent the Moda Center crowd into a frenzy and gave the Blazers a 5-point halftime lead.",
          runScore: "13-3",
          momentum: "home",
          keyPlayer: "Deni Avdija",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "4:55",
          description: "Kingston Flemings completely took over as a playmaker — six assists in a five-minute stretch, finding Okongwu on lobs and Alexander-Walker in transition — turning a 5-point Portland halftime lead into a 6-point Atlanta advantage.",
          runScore: "5-16",
          momentum: "away",
          keyPlayer: "Kingston Flemings",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "6:10",
          description: "Jock Landale's back-to-back threes off Flemings assists extended the Atlanta lead to 11, giving the Hawks enough cushion to absorb Portland's desperate late-game fouling strategy.",
          runScore: "4-10",
          momentum: "away",
          keyPlayer: "Jock Landale",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Kingston Flemings put up one of the more stunning playmaking lines of the season — 17 assists without the benefit of a high-usage scoring performance forces every defender to make a choice, and Atlanta's shooters made Portland pay for every wrong decision. Avdija's 25-point, 11-assist counter was remarkable in its own right, but depth beat brilliance on this night.",
    },
    {
      gameId: "ORL-PHI-20261212",
      teams: { home: "PHI", away: "ORL" },
      finalScore: { home: 100, away: 118 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "2:15",
          description: "Jalen Suggs hit three first-quarter threes as Orlando executed their defensive gameplan to perfection, forcing Philadelphia into uncomfortable mid-range pull-ups while the Magic attacked in transition.",
          runScore: "14-5",
          momentum: "away",
          keyPlayer: "Jalen Suggs",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "3:41",
          description: "Tristan da Silva hit three consecutive threes in a two-minute stretch to push Orlando's lead to 22, breaking Philadelphia's spirit and silencing a home crowd that had expected a comfortable Sixers night.",
          runScore: "13-2",
          momentum: "away",
          keyPlayer: "Tristan da Silva",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "Philadelphia's -26 Maxey differential tells the whole story — Orlando's disciplined defensive execution neutralized the Sixers' offensive infrastructure at every level. Embiid's 14-point outing on a night when the team needed 25 from him was a reflection of how thoroughly the Magic scouted this game. The 76ers drop to 18-9 and will have serious questions to answer about their home-court reliability.",
    },
    {
      gameId: "CHA-WAS-20261212",
      teams: { home: "WAS", away: "CHA" },
      finalScore: { home: 90, away: 96 },
      swings: [
        {
          quarter: "Q3",
          timestamp: "5:22",
          description: "Brandon Miller hit two straight mid-range jumpers and a corner three to give Charlotte their first lead since the first quarter, capping a 12-4 Hornets run that shifted the building's energy.",
          runScore: "12-4",
          momentum: "away",
          keyPlayer: "Brandon Miller",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "1:44",
          description: "Washington's fourth-quarter push got within 3 on an Anthony Davis hook shot, but Coby White answered immediately with a pull-up jumper that pushed the lead back to 5 — the dagger that ended Washington's comeback hopes.",
          runScore: "4-7",
          momentum: "away",
          keyPlayer: "Coby White",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Coby White",
          team: "CHA",
          description: "Pull-up jumper off the dribble with 1:35 remaining, pushing the lead back to 5 after Washington had crept to within 3. The shot came with White isolated one-on-one and represented the game's decisive possession.",
          timeRemaining: "1:35",
          winProbabilityShift: 19,
        },
        {
          player: "Anthony Davis",
          team: "WAS",
          description: "Hook shot over Naz Reid to cut the deficit to 3 with 1:55 remaining — Washington's last legitimate chance to tie the game before White's response sealed it.",
          timeRemaining: "1:55",
          winProbabilityShift: -13,
        },
      ],
      narrative: "With two teams combining for 186 points in what should have been a low-stakes bottom-of-the-standings battle, this game found genuine drama in the final two minutes. Anthony Davis was quietly excellent — 12 points, 11 rebounds, 3 blocks, 3 steals — but Washington's offense went ice-cold at the worst possible moment, and Coby White's clutch pull-up jumper ensured that Charlotte's bench-fueled victory survived Washington's last gasp.",
    },
  ],
};