// Momentum Engine — Real-time narrative momentum shifts
// Last updated: December 11, 2026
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
  generatedDate: "2026-12-11",
  date: "December 11, 2026",
  gameOfTheNight: "UTAH-LAL-20261211",
  topClutchPerformer: {
    player: "Keyonte George",
    team: "Utah Jazz",
    clutchRating: 97,
    description: "Keyonte George willed the Jazz to an impossible road win over the 18-6 Lakers, delivering the go-ahead bucket with 14 seconds left and icing the game at the free-throw line to complete one of the night's biggest upsets.",
  },
  games: [
    {
      gameId: "NY-CHA-20261211",
      teams: { home: "Charlotte Hornets", away: "New York Knicks" },
      finalScore: { home: 103, away: 114 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "4:22",
          description: "Knicks rattle off an 11-2 run to seize early control, forcing a Charlotte timeout as the defense suffocates the Hornets' guards.",
          runScore: "11-2",
          momentum: "away",
          keyPlayer: "Jalen Brunson",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "6:10",
          description: "Hornets claw back with a 12-3 spurt, cutting the deficit to five and energizing the Spectrum Center crowd.",
          runScore: "12-3",
          momentum: "home",
          keyPlayer: "LaMelo Ball",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "7:45",
          description: "New York responds with a decisive 15-4 run to put the game out of reach, Brunson orchestrating every possession down the stretch.",
          runScore: "15-4",
          momentum: "away",
          keyPlayer: "Jalen Brunson",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "The Knicks looked shaky in the third but their veteran composure proved the difference in Charlotte. Jalen Brunson's fourth-quarter command erased any doubt, turning a tense mid-game battle into a comfortable 11-point road victory. The Hornets' young core showed fight but ultimately couldn't sustain momentum for a full 48 minutes.",
    },
    {
      gameId: "CHI-ORL-20261211",
      teams: { home: "Orlando Magic", away: "Chicago Bulls" },
      finalScore: { home: 101, away: 106 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "3:30",
          description: "Bulls go on a 13-4 run to end the half, taking a lead they would not relinquish despite Orlando's best efforts.",
          runScore: "13-4",
          momentum: "away",
          keyPlayer: "Zach LaVine",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "5:15",
          description: "Magic rally with seven straight points to pull within two, the Kia Center suddenly alive with upset energy.",
          runScore: "7-0",
          momentum: "home",
          keyPlayer: "Paolo Banchero",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "1:50",
          description: "LaVine buries a pull-up jumper to push the lead back to five, effectively sealing Chicago's road win.",
          runScore: "5-2",
          momentum: "away",
          keyPlayer: "Zach LaVine",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Zach LaVine",
          team: "Chicago Bulls",
          description: "Clutch pull-up mid-range jumper over Banchero's contest to extend the lead to five with under two minutes remaining.",
          timeRemaining: "1:50",
          winProbabilityShift: 22,
        },
        {
          player: "Paolo Banchero",
          team: "Orlando Magic",
          description: "Powerful left-hand drive to cut the deficit to three, keeping Orlando within striking distance.",
          timeRemaining: "2:35",
          winProbabilityShift: -14,
        },
      ],
      narrative: "Orlando made a game of it in the fourth, but Chicago's LaVine had too many answers when the moment demanded it. The Bulls' ability to respond to every Magic surge showed a team with real late-game poise, while Orlando will rue the defensive breakdowns that allowed Chicago to build its halftime cushion. A five-point final margin flatters neither side — this was grittier than the scoreline suggests.",
    },
    {
      gameId: "IND-WSH-20261211",
      teams: { home: "Washington Wizards", away: "Indiana Pacers" },
      finalScore: { home: 106, away: 105 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "2:10",
          description: "Pacers go on a 10-2 run to take a seven-point halftime lead, their pace-and-space attack slicing through Washington's defense.",
          runScore: "10-2",
          momentum: "away",
          keyPlayer: "Tyrese Haliburton",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "3:40",
          description: "Wizards reel off nine straight points to erase the deficit and take their first lead since the first quarter.",
          runScore: "9-0",
          momentum: "home",
          keyPlayer: "Alexandre Sarr",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "0:08",
          description: "Washington holds on by a single point after Indiana's final possession breaks down, sparking a home celebration.",
          runScore: "2-1",
          momentum: "home",
          keyPlayer: "Jordan Poole",
          impact: "significant",
        },
      ],
      clutchPlays: [
        {
          player: "Alexandre Sarr",
          team: "Washington Wizards",
          description: "Emphatic put-back dunk off an offensive rebound to give Washington a one-point lead with 22 seconds left.",
          timeRemaining: "0:22",
          winProbabilityShift: 38,
        },
        {
          player: "Tyrese Haliburton",
          team: "Indiana Pacers",
          description: "Haliburton drives the lane on the final possession but the floater lips out, sealing Washington's one-point win.",
          timeRemaining: "0:04",
          winProbabilityShift: -41,
        },
        {
          player: "Jordan Poole",
          team: "Washington Wizards",
          description: "Poole converts both free throws with 15 seconds left to give the Wizards the lead they needed.",
          timeRemaining: "0:15",
          winProbabilityShift: 29,
        },
      ],
      narrative: "Capital One Arena witnessed a genuine thriller as the bottom-tier Wizards squeezed out an improbable one-point win over equally struggling Indiana. Alexandre Sarr's late put-back dunk was the decisive play in a game that went down to the final buzzer. Haliburton's last-gasp floater haunted the Pacers, who leave Washington with a loss that will sting for days.",
    },
    {
      gameId: "DET-PHI-20261211",
      teams: { home: "Philadelphia 76ers", away: "Detroit Pistons" },
      finalScore: { home: 93, away: 110 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "5:00",
          description: "Detroit opens with a 14-4 blitz, exposing Philadelphia's defensive gaps with crisp ball movement and Cade Cunningham's early brilliance.",
          runScore: "14-4",
          momentum: "away",
          keyPlayer: "Cade Cunningham",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "4:20",
          description: "Pistons extend the lead to 20 on a 12-3 run to open the second half, effectively ending any Philadelphia comeback hopes.",
          runScore: "12-3",
          momentum: "away",
          keyPlayer: "Jalen Duren",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "The Pistons issued a statement at Xfinity Mobile Arena, dismantling the 76ers in a game that wasn't nearly as close as the 17-point margin suggests. Detroit's first-quarter ambush set the tone and Philadelphia never recovered, their offense sputtering to just 93 points against a Pistons defense that smothered every drive. At 15-8, Detroit is quietly building something that the Eastern Conference needs to respect.",
    },
    {
      gameId: "NO-BKN-20261211",
      teams: { home: "Brooklyn Nets", away: "New Orleans Pelicans" },
      finalScore: { home: 121, away: 116 },
      swings: [
        {
          quarter: "Q3",
          timestamp: "2:55",
          description: "Pelicans storm back from nine down with an 11-2 run to take their first lead of the second half, the road contingent growing louder.",
          runScore: "11-2",
          momentum: "away",
          keyPlayer: "Zion Williamson",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "2:10",
          description: "Nets respond with a 10-3 burst to reclaim control entering the final two minutes of regulation.",
          runScore: "10-3",
          momentum: "home",
          keyPlayer: "Cam Thomas",
          impact: "significant",
        },
        {
          quarter: "OT",
          timestamp: "1:30",
          description: "Brooklyn goes on a 7-2 overtime run to finally put New Orleans away after a tense regulation period ended tied.",
          runScore: "7-2",
          momentum: "home",
          keyPlayer: "Cam Thomas",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Cam Thomas",
          team: "Brooklyn Nets",
          description: "Thomas drills a step-back three to tie the game at the buzzer and force overtime, sending Barclays Center into pandemonium.",
          timeRemaining: "0:00",
          winProbabilityShift: 45,
        },
        {
          player: "Zion Williamson",
          team: "New Orleans Pelicans",
          description: "Zion powers through two defenders for a thunderous dunk to cut the OT deficit to three with 90 seconds left.",
          timeRemaining: "1:30",
          winProbabilityShift: -18,
        },
      ],
      narrative: "Brooklyn's Cam Thomas authored the highlight of the night with a buzzer-beating three to force overtime, capping a comeback for the ages at Barclays Center. The Pelicans had seemingly stolen control in the third quarter only to watch Thomas drag the Nets to extra time before dominating OT. New Orleans exits Brooklyn heartbroken — Zion's heroics in overtime weren't enough to close out a team that simply refused to die.",
    },
    {
      gameId: "CLE-MIA-20261211",
      teams: { home: "Miami Heat", away: "Cleveland Cavaliers" },
      finalScore: { home: 139, away: 89 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "3:00",
          description: "Miami uncorks a 20-6 opening quarter, the Heat's defense suffocating Cleveland before Kaseya Center even warms up.",
          runScore: "20-6",
          momentum: "home",
          keyPlayer: "Jimmy Butler",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "5:30",
          description: "Heat continue the onslaught with a 16-4 third-quarter run, turning a blowout into an embarrassment for the visiting Cavaliers.",
          runScore: "16-4",
          momentum: "home",
          keyPlayer: "Bam Adebayo",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Miami didn't just win — they made a statement, posting a stunning 50-point victory over Cleveland that will echo across the league's power rankings. The Heat's defense was suffocating from the opening tip, holding the Cavaliers to just 89 points while the offense hummed to 139. At 15-8, Miami is signaling it's not just contending — it's dominating, and Cleveland's 10-14 record reflects a team still searching for its identity.",
    },
    {
      gameId: "TOR-MIL-20261211",
      teams: { home: "Milwaukee Bucks", away: "Toronto Raptors" },
      finalScore: { home: 119, away: 130 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "5:45",
          description: "Raptors go on a 14-3 run to build a 15-point advantage, exposing Milwaukee's porous perimeter defense.",
          runScore: "14-3",
          momentum: "away",
          keyPlayer: "Scottie Barnes",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "3:00",
          description: "Bucks cut the lead to six on a 10-2 surge, hinting at a potential comeback inside a jittery Fiserv Forum.",
          runScore: "10-2",
          momentum: "home",
          keyPlayer: "Damian Lillard",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "6:00",
          description: "Toronto reasserts control with eight straight points, putting the game away and dashing Milwaukee's slim comeback hopes.",
          runScore: "8-0",
          momentum: "away",
          keyPlayer: "Scottie Barnes",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Toronto's Scottie Barnes imposed his will on Milwaukee in another troubling loss for the struggling 5-20 Bucks. The Raptors' second-quarter blitz proved too much to overcome, and despite Lillard's flicker of hope in the third, Toronto's fourth-quarter response was swift and decisive. Milwaukee's rebuild narrative grows louder with every defeat — this team is in freefall.",
    },
    {
      gameId: "POR-DAL-20261211",
      teams: { home: "Dallas Mavericks", away: "Portland Trail Blazers" },
      finalScore: { home: 129, away: 95 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "2:30",
          description: "Dallas goes on a blistering 18-4 run to end the first quarter, Luka Dončić picking apart Portland's switching defense with precision.",
          runScore: "18-4",
          momentum: "home",
          keyPlayer: "Luka Dončić",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "7:00",
          description: "Mavericks extend the lead past 30 on a 12-2 third-quarter run, turning American Airlines Center into a showcase performance.",
          runScore: "12-2",
          momentum: "home",
          keyPlayer: "Kyrie Irving",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Portland arrived at American Airlines Center with a surprising 15-9 record but left thoroughly humbled by a Dallas team that looked like a true contender. Luka's first-quarter destruction set an early tone that the Blazers never recovered from, with the deficit swelling past 30 at points in the second half. Dallas needed this kind of dominant performance to remind the Western Conference they're still very much a threat at 13-10.",
    },
    {
      gameId: "OKC-PHX-20261211",
      teams: { home: "Phoenix Suns", away: "Oklahoma City Thunder" },
      finalScore: { home: 104, away: 123 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "4:15",
          description: "Thunder reel off a 16-5 run bridging the first and second quarters, Shai Gilgeous-Alexander taking over with a string of impossible buckets.",
          runScore: "16-5",
          momentum: "away",
          keyPlayer: "Shai Gilgeous-Alexander",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "8:00",
          description: "OKC builds the lead to 24 with a 9-2 run to open the fourth, leaving Phoenix's home crowd silently frustrated.",
          runScore: "9-2",
          momentum: "away",
          keyPlayer: "Jalen Williams",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Oklahoma City arrived in Phoenix and immediately reminded the Suns why they belong in the Western Conference's upper tier. SGA's second-quarter takeover was vintage — methodical, unstoppable, and suffocating — and OKC's depth kept the boot on Phoenix's neck all night. The Thunder improve to 12-12 but this performance suggested a team primed for a mid-season surge.",
    },
    {
      gameId: "DEN-GS-20261211",
      teams: { home: "Golden State Warriors", away: "Denver Nuggets" },
      finalScore: { home: 142, away: 117 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "3:45",
          description: "Warriors open the Chase Center gates with a 19-6 run, Steph Curry drilling back-to-back threes to ignite the sellout crowd.",
          runScore: "19-6",
          momentum: "home",
          keyPlayer: "Stephen Curry",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "5:00",
          description: "Golden State pushes the lead to 28 on a 14-4 run, Draymond Green's orchestration making Denver look completely disorganized.",
          runScore: "14-4",
          momentum: "home",
          keyPlayer: "Draymond Green",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Stephen Curry and the Warriors put on a masterclass at Chase Center, dropping 142 on the Nuggets in a performance that felt like a postseason preview. Golden State's first-quarter barrage was relentless, with Curry's shooting stretching Denver's defense to the breaking point before Draymond dismantled it entirely. At 13-10, the Warriors are quietly rounding into the kind of form that has historically made them dangerous come spring.",
    },
    {
      gameId: "UTAH-LAL-20261211",
      teams: { home: "Los Angeles Lakers", away: "Utah Jazz" },
      finalScore: { home: 119, away: 120 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "1:30",
          description: "Lakers go on a 13-3 halftime-closing run to take a commanding double-digit lead into the break, the home crowd anticipating an easy night.",
          runScore: "13-3",
          momentum: "home",
          keyPlayer: "LeBron James",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "5:20",
          description: "Utah mounts an extraordinary 15-4 fourth-quarter run to erase LA's lead, Keyonte George providing the engine for the stunning comeback.",
          runScore: "15-4",
          momentum: "away",
          keyPlayer: "Keyonte George",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "0:14",
          description: "George hits the go-ahead bucket with 14 seconds left, stunning Crypto.com Arena into a stunned silence.",
          runScore: "2-0",
          momentum: "away",
          keyPlayer: "Keyonte George",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Keyonte George",
          team: "Utah Jazz",
          description: "George drives baseline and lays it in off glass to give Utah a one-point lead with 14 seconds remaining, capping the comeback.",
          timeRemaining: "0:14",
          winProbabilityShift: 54,
        },
        {
          player: "LeBron James",
          team: "Los Angeles Lakers",
          description: "LeBron's contested three-pointer to tie the game rattles in and out with six seconds left, leaving the Lakers stunned.",
          timeRemaining: "0:06",
          winProbabilityShift: -47,
        },
        {
          player: "Keyonte George",
          team: "Utah Jazz",
          description: "George drains both free throws after being fouled on the inbound pass, sealing the improbable road upset.",
          timeRemaining: "0:03",
          winProbabilityShift: 61,
        },
      ],
      narrative: "In the most stunning result of the night, the 7-18 Utah Jazz marched into Crypto.com Arena and toppled the 18-6 Los Angeles Lakers on the strength of Keyonte George's transcendent fourth quarter. The Lakers looked destined for a comfortable win at halftime, but George refused to let Utah go quietly — his go-ahead layup with 14 seconds left and clutch free throws with three seconds remaining completed one of the season's greatest upsets. LeBron's potential tying three rattled out as the buzzer sounded, and the Jazz celebrated like they'd won a playoff series.",
    },
    {
      gameId: "MIN-SAC-20261211",
      teams: { home: "Sacramento Kings", away: "Minnesota Timberwolves" },
      finalScore: { home: 109, away: 106 },
      swings: [
        {
          quarter: "Q3",
          timestamp: "4:00",
          description: "Kings go on a 12-4 run to seize control, their home crowd at Golden 1 Center smelling a massive upset over the 18-7 Timberwolves.",
          runScore: "12-4",
          momentum: "home",
          keyPlayer: "De'Aaron Fox",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "3:00",
          description: "Minnesota cuts the deficit to two on a 7-0 run, Anthony Edwards willing the Wolves back into contention.",
          runScore: "7-0",
          momentum: "away",
          keyPlayer: "Anthony Edwards",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "0:30",
          description: "Fox converts a critical and-one to push the lead back to three, holding off Minnesota's desperate late charge.",
          runScore: "3-1",
          momentum: "home",
          keyPlayer: "De'Aaron Fox",
          impact: "significant",
        },
      ],
      clutchPlays: [
        {
          player: "De'Aaron Fox",
          team: "Sacramento Kings",
          description: "Fox draws contact on a drive to the basket, completing the and-one to push Sacramento's lead to three with 30 seconds left.",
          timeRemaining: "0:30",
          winProbabilityShift: 33,
        },
        {
          player: "Anthony Edwards",
          team: "Minnesota Timberwolves",
          description: "Edwards launches a contested three to tie the game but it bounces off the back of the rim as Sacramento survives.",
          timeRemaining: "0:08",
          winProbabilityShift: -28,
        },
      ],
      narrative: "Sacramento's dismal 3-20 record belied a gutsy performance that sent the 18-7 Timberwolves home empty-handed from Golden 1 Center. De'Aaron Fox was the central figure, delivering clutch baskets when Minnesota threatened to steal control in the fourth quarter. Anthony Edwards' last-gasp three bounced unkindly, and the Kings celebrated an enormous upset that hints at the talent buried beneath their brutal record.",
    },
    {
      gameId: "HOU-LAC-20261211",
      teams: { home: "LA Clippers", away: "Houston Rockets" },
      finalScore: { home: 113, away: 127 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "5:30",
          description: "Houston opens Intuit Dome with a 15-4 run, their relentless transition attack catching the Clippers completely flat-footed.",
          runScore: "15-4",
          momentum: "away",
          keyPlayer: "Alperen Şengün",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "6:00",
          description: "Rockets push the lead to 20 on a 10-2 third-quarter burst, Şengün dominating the paint against LA's overmatched frontcourt.",
          runScore: "10-2",
          momentum: "away",
          keyPlayer: "Alperen Şengün",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "The 19-5 Rockets rolled into the gleaming Intuit Dome and treated it like any other building on a demolition tour, handing the 5-18 Clippers their latest defeat. Alperen Şengün was an absolute force, exploiting LA's interior defense from the opening tip and leaving the Clippers with no answers all evening. Houston's record is not a fluke — this is a legitimate powerhouse, and the Western Conference is on notice.",
    },
  ],
};