// Momentum Engine — Real-time narrative momentum shifts
// Last updated: December 17, 2026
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
  generatedDate: "2026-12-17",
  date: "December 17, 2026",
  gameOfTheNight: "NYK-NOP-20261216",
  topClutchPerformer: {
    player: "Jalen Brunson",
    team: "NYK",
    clutchRating: 97,
    description: "Brunson willed the Knicks to a one-possession road win, hitting the go-ahead bucket with under a minute left and finishing with 25 points and 12 assists. When New York needed a basket most, the ball was always in his hands for good reason.",
  },
  games: [
    {
      gameId: "LAL-MIN-20261216",
      teams: { home: "MIN", away: "LAL" },
      finalScore: { home: 118, away: 121 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "6:14",
          description: "Luka Doncic rattled off 9 consecutive Lakers points, breaking open a tied game and silencing a raucous Target Center crowd. His pull-up three to cap the run gave Los Angeles a lead they would not fully relinquish.",
          runScore: "13-2 LAL",
          momentum: "away",
          keyPlayer: "Luka Doncic",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "4:22",
          description: "LaMelo Ball orchestrated a stunning Minnesota counter-run, threading five straight assists and scoring twice himself to trim the deficit to two. The Wolves briefly looked like they had found the answer to the Lakers' dual-threat offense.",
          runScore: "14-4 MIN",
          momentum: "home",
          keyPlayer: "LaMelo Ball",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "3:08",
          description: "Austin Reaves buried back-to-back threes as Minnesota scrambled defensive assignments, stretching the Lakers' lead back to eight and effectively ending the Wolves' comeback hopes. The two-headed offensive monster of Doncic and Reaves proved impossible to neutralize simultaneously.",
          runScore: "10-2 LAL",
          momentum: "away",
          keyPlayer: "Austin Reaves",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "A heavyweight collision between two 20-win teams delivered exactly what the marquee matchup promised. Luka Doncic and Austin Reaves functioned as a perfect offensive ecosystem — one drawing the defense, the other punishing it — and no Wolves adjustment could account for both simultaneously. LaMelo Ball was brilliant in defeat, but Minnesota's defense simply ran out of answers when it mattered most.",
    },
    {
      gameId: "SAS-TOR-20261216",
      teams: { home: "TOR", away: "SAS" },
      finalScore: { home: 93, away: 106 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "8:51",
          description: "Wembanyama swatted three consecutive Raptors drives in a two-minute stretch, turning Toronto's halfcourt offense into a full psychological crisis. The Spurs converted two of those blocks into fastbreak points, turning a four-point game into an eleven-point advantage.",
          runScore: "12-3 SAS",
          momentum: "away",
          keyPlayer: "Victor Wembanyama",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "5:33",
          description: "Stephon Castle took over San Antonio's halfcourt sets, dissecting Toronto's switching defense with a series of floaters and drive-and-kick reads. His 9-point quarter kept the Raptors from mounting any credible second-half charge.",
          runScore: "9-2 SAS",
          momentum: "away",
          keyPlayer: "Stephon Castle",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Wembanyama's 8-block night was less a stat line and more a hostile takeover of Toronto's offensive identity. The Raptors arrived with a plan and left without one, their paint attempts dissolving into Wembanyama's impossibly long wingspan quarter after quarter. Castle and Harper provided the floor-spreading secondary wave that made sure even perimeter escapes led nowhere — San Antonio's 23-5 record is no accident.",
    },
    {
      gameId: "DAL-BRK-20261216",
      teams: { home: "BRK", away: "DAL" },
      finalScore: { home: 118, away: 124 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "3:17",
          description: "Cooper Flagg opened the game with a dazzling 7-assist quarter, finding cutters and shooters in a rhythm that left Brooklyn's defense rotating helplessly. Dallas jumped out to an early double-digit lead before Brooklyn had time to adjust.",
          runScore: "11-2 DAL",
          momentum: "away",
          keyPlayer: "Cooper Flagg",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "7:44",
          description: "Julius Randle and Mikel Brown Jr. combined for 16 third-quarter points to pull the Nets within four, electrifying Barclays Center and threatening a genuine upset. Brown's back-to-back threes off Randle post-ups were the loudest the building had been all night.",
          runScore: "16-6 BRK",
          momentum: "home",
          keyPlayer: "Mikel Brown Jr.",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "5:02",
          description: "Flagg responded to Brooklyn's rally with a personal 8-0 run — a steal-and-dunk, an isolation mid-range, and a beautiful drive-and-kick to Risacher — to restore Dallas's double-digit cushion and silence the crowd for good.",
          runScore: "10-2 DAL",
          momentum: "away",
          keyPlayer: "Cooper Flagg",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "Cooper Flagg keeps writing the same rookie masterclass in different fonts. Brooklyn had the tools to make a game of it — Randle's physicality, Brown's shooting burst — but Flagg's ability to respond to every Nets run with an immediate counterpunch is the trait of a franchise cornerstone, not a first-year player. The Mavericks move to 15-10, carried largely on the shoulders of a teenager.",
    },
    {
      gameId: "CLE-ORL-20261216",
      teams: { home: "ORL", away: "CLE" },
      finalScore: { home: 112, away: 130 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "4:30",
          description: "James Harden set the tone immediately, hitting a pair of threes in the opening minutes and distributing the ball into Orlando's defensive gaps with surgical precision. Cleveland led by 12 after one quarter and the blowout narrative was established before halftime.",
          runScore: "14-4 CLE",
          momentum: "away",
          keyPlayer: "James Harden",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "9:10",
          description: "Sam Merrill's bench eruption — four three-pointers in an eight-minute window — extinguished any flicker of an Orlando comeback and pushed Cleveland's lead to 24. His plus-28 differential told the whole story of how thoroughly the Cavs' second unit dominated.",
          runScore: "18-6 CLE",
          momentum: "away",
          keyPlayer: "Sam Merrill",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "Cleveland arrived in Orlando and left no doubt, spreading the scoring load across starters and bench alike in a game that felt decided by the second quarter. Desmond Bane's 7-of-11 effort from deep was an admirable individual night, but the Cavaliers' team structure — organized, relentless, selfless — was simply a tier above anything the Magic could match. For Orlando, this one stings less as a loss and more as a blueprint gap.",
    },
    {
      gameId: "GSW-IND-20261216",
      teams: { home: "IND", away: "GSW" },
      finalScore: { home: 129, away: 106 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "5:44",
          description: "Kelly Oubre Jr. drained three consecutive threes inside three minutes, turning what looked like a tight early game into a rout before Golden State could establish any defensive identity. Indiana's bench erupted as Gainbridge Fieldhouse found its full voice.",
          runScore: "13-2 IND",
          momentum: "home",
          keyPlayer: "Kelly Oubre Jr.",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "8:22",
          description: "T.J. McConnell's 11-assist bench cameo in a dominant fourth quarter was pure ball-movement artistry, turning Golden State's already-broken spirit into a full surrender. His ability to read the defense and deliver at every level made Indiana's lead insurmountable.",
          runScore: "12-4 IND",
          momentum: "home",
          keyPlayer: "T.J. McConnell",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Oubre's 8-of-12 shooting from three was the kind of performance that resets a team's offensive ceiling for weeks. Indiana handled Golden State from wire to wire, controlling energy, pace, and depth — Haliburton barely needed to press, McConnell sealed it in garbage time, and the Pacers bench collectively outclassed a Warriors team that never found the three-point consistency that defines their identity.",
    },
    {
      gameId: "PHX-DET-20261216",
      teams: { home: "DET", away: "PHX" },
      finalScore: { home: 108, away: 120 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "7:12",
          description: "Devin Booker took over the second quarter with 16 points on a mix of step-backs, free throws, and an impossible pull-up over two defenders, pushing Phoenix's lead from two to fourteen before Detroit could call a timeout.",
          runScore: "18-6 PHX",
          momentum: "away",
          keyPlayer: "Devin Booker",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "4:55",
          description: "Detroit's Duncan Robinson and John Collins combined for 11 quick third-quarter points to cut Phoenix's lead to six, briefly reigniting Little Caesars Arena and forcing a Suns timeout.",
          runScore: "13-4 DET",
          momentum: "home",
          keyPlayer: "Duncan Robinson",
          impact: "notable",
        },
        {
          quarter: "Q4",
          timestamp: "6:30",
          description: "Dillon Brooks punctuated Phoenix's response with two straight mid-range jumpers and a driving layup, confirming that whenever Detroit climbed within range, the Suns had another gear available.",
          runScore: "10-3 PHX",
          momentum: "away",
          keyPlayer: "Dillon Brooks",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Booker's 40-point road performance was vintage — unpredictable shot selection, elite free-throw drawing, and a pure will to impose his rhythm on a hostile building. Detroit showed enough to suggest they can compete most nights, but no defensive scheme conceived in a film session was going to stop Booker in this particular mood. The Suns stabilize at 12-14 and remind the West they remain dangerous.",
    },
    {
      gameId: "UTA-CHI-20261216",
      teams: { home: "CHI", away: "UTA" },
      finalScore: { home: 131, away: 96 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "6:00",
          description: "Tre Jones orchestrated a 15-2 Bulls opening run, finding Buzelis in the post and Hield on the wing with equal ease as Utah's defense scrambled to find answers. Chicago's ball movement was so crisp that Jazz defenders were consistently a half-step behind.",
          runScore: "15-2 CHI",
          momentum: "home",
          keyPlayer: "Tre Jones",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "7:30",
          description: "Isaac Okoro added four steals across the third quarter, turning Utah's halfcourt sets into Chicago fastbreaks and extending a manageable deficit into an insurmountable one. The Jazz starters finished the night at minus-35, a number that reflects total structural collapse.",
          runScore: "16-5 CHI",
          momentum: "home",
          keyPlayer: "Isaac Okoro",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Chicago's 35-point rout of Utah was less about the Bulls ascending and more about a team that has quietly figured out how to play together. Tre Jones ran the offense like a seasoned veteran, Hield provided the perimeter spacing, and Buzelis was physical enough to punish Utah inside. For the Jazz, this was another entry in a long rebuilding journal — Keyonte George's 17 points a lonely bright spot in an otherwise bleak evening.",
    },
    {
      gameId: "MIL-HOU-20261216",
      teams: { home: "HOU", away: "MIL" },
      finalScore: { home: 122, away: 111 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "5:20",
          description: "Kevin Durant and Alperen Sengun combined for 11 second-quarter points as Houston established interior and perimeter dominance simultaneously, pushing a close game into a double-digit Houston lead at halftime.",
          runScore: "14-5 HOU",
          momentum: "home",
          keyPlayer: "Kevin Durant",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "7:00",
          description: "Brayden Burries sparked a brief Milwaukee charge with consecutive drives and a pull-up jumper, cutting Houston's lead to eight and forcing Toyota Center into an uncomfortable silence. The Bucks' young guard reminded the building the game wasn't officially over.",
          runScore: "10-3 MIL",
          momentum: "away",
          keyPlayer: "Brayden Burries",
          impact: "notable",
        },
        {
          quarter: "Q4",
          timestamp: "3:45",
          description: "Reed Sheppard's back-to-back threes off Houston bench rotations immediately answered Milwaukee's charge and pushed the lead back to fourteen, closing the door on any realistic Bucks comeback.",
          runScore: "10-2 HOU",
          momentum: "home",
          keyPlayer: "Reed Sheppard",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Houston at 20-7 is quietly building a Western Conference identity defined by depth and defensive intelligence. Durant's 21 points were efficient rather than explosive, Sengun was his usual creative self inside, and Sheppard's bench scoring proved to be the dagger when Milwaukee dared to dream. The Bucks' rebuilding year remains difficult — 5-23 tells a story of a franchise in full reset mode.",
    },
    {
      gameId: "MIA-MEM-20261216",
      teams: { home: "MEM", away: "MIA" },
      finalScore: { home: 113, away: 106 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "4:15",
          description: "Cedric Coward powered through Bam Adebayo twice in the paint en route to a dominant first half, establishing Memphis's physical advantage and helping the Grizzlies build a ten-point halftime cushion.",
          runScore: "12-4 MEM",
          momentum: "home",
          keyPlayer: "Cedric Coward",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "5:30",
          description: "Adebayo went into takeover mode, scoring 11 consecutive Miami points and dragging the Heat within four — a one-man assault on FedExForum's composure that included a ferocious and-one over Stewart.",
          runScore: "13-4 MIA",
          momentum: "away",
          keyPlayer: "Bam Adebayo",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "1:52",
          description: "Javon Small hit a contested floater off a Cam Spencer drive-and-kick to push Memphis back up by seven with under two minutes left, definitively ending Miami's comeback attempt and sealing the Grizzlies' win.",
          runScore: "6-2 MEM",
          momentum: "home",
          keyPlayer: "Javon Small",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Javon Small",
          team: "MEM",
          description: "Clutch floater off the Cam Spencer action pushed Memphis's lead to seven with under two minutes remaining, effectively ending Miami's fourth-quarter comeback bid.",
          timeRemaining: "1:52",
          winProbabilityShift: 22,
        },
        {
          player: "Bam Adebayo",
          team: "MIA",
          description: "Single-handedly drove a 13-4 Miami run in the fourth quarter, cutting a ten-point deficit to four and briefly making FedExForum a nervous building.",
          timeRemaining: "5:30",
          winProbabilityShift: -18,
        },
      ],
      narrative: "Adebayo's 30-point, 5-rebound effort in defeat was the kind of performance that makes you recalibrate a team's ceiling — Miami nearly pulled off the road upset on Coward's home court despite Giannis Antetokounmpo logging a 12-point, 20-rebound night that defied conventional production logic. Memphis held on because Small and Spencer had the poise to respond when the Heat got dangerous. The Grizzlies at 19-9 are a genuine contender.",
    },
    {
      gameId: "NYK-NOP-20261216",
      teams: { home: "NOP", away: "NYK" },
      finalScore: { home: 113, away: 114 },
      swings: [
        {
          quarter: "Q3",
          timestamp: "6:00",
          description: "Zion Williamson took command of the third quarter with 12 points on pure force, bullying New York's frontcourt and giving New Orleans a lead that looked increasingly sustainable. Smoothie King Center was at full decibel level as the Pelicans pushed their advantage to nine.",
          runScore: "14-5 NOP",
          momentum: "home",
          keyPlayer: "Zion Williamson",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "4:10",
          description: "Josh Hart went unconscious from three — hitting three consecutive corner looks as the Knicks turned a seven-point deficit into a one-possession game — transforming the entire complexion of the contest in under two minutes.",
          runScore: "11-3 NYK",
          momentum: "away",
          keyPlayer: "Josh Hart",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "0:48",
          description: "Jalen Brunson drove baseline, absorbed contact, and laid the ball softly off the glass for the go-ahead bucket — 114-113 — giving New York a lead they never surrendered in the final minute. It was the defining play of the night's most dramatic game.",
          runScore: "4-0 NYK",
          momentum: "away",
          keyPlayer: "Jalen Brunson",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Jalen Brunson",
          team: "NYK",
          description: "Drove baseline through two defenders and finished the go-ahead layup with 48 seconds remaining to give New York their first lead since early in the fourth quarter.",
          timeRemaining: "0:48",
          winProbabilityShift: 41,
        },
        {
          player: "Josh Hart",
          team: "NYK",
          description: "Drilled three straight corner threes in a two-minute fourth-quarter window, erasing a seven-point Pelicans lead and completely shifting the game's momentum.",
          timeRemaining: "4:10",
          winProbabilityShift: 29,
        },
        {
          player: "Zion Williamson",
          team: "NOP",
          description: "Scored 12 third-quarter points on pure physicality to push New Orleans' lead to nine and appear to put the game out of reach.",
          timeRemaining: "6:00",
          winProbabilityShift: -24,
        },
        {
          player: "Jalen Green",
          team: "NOP",
          description: "Responded to Brunson's go-ahead layup with a driving attempt that rimmed out, leaving New Orleans unable to answer in the game's final possession.",
          timeRemaining: "0:12",
          winProbabilityShift: -15,
        },
      ],
      narrative: "This was the night's masterpiece — a one-possession thriller in a building desperately craving a win, resolved by the quietest and most inevitable of finishes: Brunson in space, one-on-one, finding the glass. New Orleans had every reason to win this game and nearly did, with Zion's third-quarter takeover and Jalen Green's secondary scoring pushing the Pelicans to a nine-point lead. But Hart caught fire from three and Brunson seized the moment, as he always does. The Knicks move to 15-12. New Orleans falls to 8-20.",
    },
    {
      gameId: "SAC-OKC-20261216",
      teams: { home: "OKC", away: "SAC" },
      finalScore: { home: 113, away: 102 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "7:45",
          description: "Shai Gilgeous-Alexander asserted control in the second quarter with a methodical 11-point stretch — step-backs, free-throw line pull-ups, and one thunderous drive — building Oklahoma City's lead from five to sixteen.",
          runScore: "16-5 OKC",
          momentum: "home",
          keyPlayer: "Shai Gilgeous-Alexander",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "5:10",
          description: "Aday Mara's block-and-outlet-pass combination triggered a 9-2 OKC run that ended any realistic Sacramento comeback, with Mara adding a three-pointer on the ensuing possession to punctuate his all-around dominance.",
          runScore: "9-2 OKC",
          momentum: "home",
          keyPlayer: "Aday Mara",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "Oklahoma City has become one of the West's quieter success stories — built on defensive intelligence, roster depth, and a player in Gilgeous-Alexander who can manufacture offense in any environment. Mara's 5-block night was a Wembanyama-lite display of vertical deterrence, and Sacramento's 3-22 record reflects a roster too thin and too young to compete with teams operating at OKC's current level of organizational coherence.",
    },
    {
      gameId: "WAS-BOS-20261216",
      teams: { home: "BOS", away: "WAS" },
      finalScore: { home: 119, away: 114 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "3:30",
          description: "Anthony Davis went into a brief but terrifying offensive stretch — scoring 11 consecutive Wizards points with a combination of post moves and face-up jumpers — to cut Boston's first-half lead to two and genuinely rattle TD Garden.",
          runScore: "13-4 WAS",
          momentum: "away",
          keyPlayer: "Anthony Davis",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "5:55",
          description: "Jayson Tatum answered Washington's threat with a personal 10-point run including three consecutive mid-range jumpers and a catch-and-shoot three that brought the Garden back to full volume and restored Boston's comfort zone.",
          runScore: "14-5 BOS",
          momentum: "home",
          keyPlayer: "Jayson Tatum",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "3:15",
          description: "Trae Young's 12-assist night nearly paid its biggest dividend late, as he threaded three consecutive precision passes for Washington layups to cut the lead to three with three minutes left — Boston's TD Garden advantage barely sufficient.",
          runScore: "8-3 WAS",
          momentum: "away",
          keyPlayer: "Trae Young",
          impact: "significant",
        },
      ],
      clutchPlays: [
        {
          player: "Jayson Tatum",
          team: "BOS",
          description: "Hit two of three free throws in the final minute to push Boston's lead to five and exhaust Washington's remaining clock, closing out a 36-point performance with ice in his veins.",
          timeRemaining: "0:55",
          winProbabilityShift: 19,
        },
        {
          player: "Anthony Davis",
          team: "WAS",
          description: "Drew three late fouls and hit four consecutive free throws to keep Washington within striking distance in the game's final three minutes.",
          timeRemaining: "2:40",
          winProbabilityShift: -16,
        },
      ],
      narrative: "Nobody told Washington this game was supposed to be a formality. Davis's 31-point, 19-rebound performance was an absolute freight train, and Trae Young's playmaking gave the Wizards a legitimate upset vehicle that made TD Garden genuinely anxious. Tatum's 36-point, 7-rebound, 6-assist answer was the performance of someone who has learned to absorb pressure and convert it — Boston survives at 19-8, but the Wizards served notice they're no longer automatic road losses.",
    },
    {
      gameId: "LAC-CHA-20261216",
      teams: { home: "CHA", away: "LAC" },
      finalScore: { home: 109, away: 86 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "5:00",
          description: "Brandon Miller imposed his will immediately — scoring inside, distributing to cutters, and grabbing two offensive rebounds — as Charlotte built a first-quarter lead that the Clippers never seriously challenged.",
          runScore: "12-3 CHA",
          momentum: "home",
          keyPlayer: "Brandon Miller",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "7:00",
          description: "Coby White's relentless perimeter attack — three-of-four from deep in the third quarter — erased any flicker of a Clippers rally and pushed Charlotte's lead to 23. The Clippers' listless energy from the opening tip never improved.",
          runScore: "14-4 CHA",
          momentum: "home",
          keyPlayer: "Coby White",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "The LA Clippers arrived at Spectrum Center and left 23 points lighter, their 5-20 record compounded by a performance that raised fundamental questions about roster identity and competitive spirit. Brandon Miller's near-triple-double was a coming-of-age moment for a Charlotte team beginning to find its shape, and the Hornets' front-court depth — Miller and two centers in double figures — gave them an interior advantage that LA had no answer for all night.",
    },
  ],
};