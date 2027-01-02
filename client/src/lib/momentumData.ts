// Momentum Engine — Real-time narrative momentum shifts
// Last updated: December 31, 2026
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
  topClutchPerformer: { player: string; team: string; clutchRating: number; description: string } | null;
  unavailable?: boolean;
  unavailableReason?: string;
}

export const momentumData: MomentumData = {
  generatedDate: "2027-01-01",
  date: "December 31, 2026",
  gameOfTheNight: "MIA-OKC-20261231",
  topClutchPerformer: {
    player: "Shai Gilgeous-Alexander",
    team: "OKC",
    clutchRating: 96,
    description: "SGA authored a masterclass in clutch governance — 14 of his 40 points came in the fourth quarter, including back-to-back mid-range jumpers that extended a one-possession lead to six with 90 seconds remaining and snuffed out Miami's final rally attempt.",
  },
  games: [
    {
      gameId: "MIA-OKC-20261231",
      teams: {
        home: "OKC",
        away: "MIA",
      },
      finalScore: {
        home: 114,
        away: 109,
      },
      swings: [
        {
          quarter: "Q2",
          timestamp: "6:14",
          description: "Jared McCain ignites a 14-2 OKC run with back-to-back threes, turning a slim Heat lead into a double-digit Thunder advantage before halftime.",
          runScore: "14-2",
          momentum: "home",
          keyPlayer: "Jared McCain",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "4:02",
          description: "Giannis Antetokounmpo takes over — 9 straight Miami points on two drives and a mid-range pull-up — slicing OKC's lead to three and silencing Paycom Center.",
          runScore: "9-0",
          momentum: "away",
          keyPlayer: "Giannis Antetokounmpo",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "2:41",
          description: "SGA answers every Miami answer — consecutive pull-up jumpers on consecutive possessions push the lead back to six and drain the clock with surgical efficiency.",
          runScore: "6-0",
          momentum: "home",
          keyPlayer: "Shai Gilgeous-Alexander",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Shai Gilgeous-Alexander",
          team: "OKC",
          description: "Step-back mid-range over Bam Adebayo with OKC up two, extending the lead to four and forcing Miami to abandon half-court defense.",
          timeRemaining: "3:18",
          winProbabilityShift: 14,
        },
        {
          player: "Giannis Antetokounmpo",
          team: "MIA",
          description: "Euro-step finish through contact to cut OKC's lead to three — Miami surging with two minutes left and Paycom uncharacteristically quiet.",
          timeRemaining: "2:05",
          winProbabilityShift: -9,
        },
        {
          player: "Kenrich Williams",
          team: "OKC",
          description: "Corner three off a skip pass from SGA — Williams's fourth made three of the night — extends OKC lead to six and effectively ends the drama.",
          timeRemaining: "1:31",
          winProbabilityShift: 18,
        },
      ],
      narrative: "This was the night's jewel — two 20-14 teams trading haymakers in a game that felt like a playoff preview from tipoff. Giannis gave everything he had and Miami's perimeter shooting briefly vanished just when they needed it most, opening the door for SGA to slam it shut with icy fourth-quarter execution. Oklahoma City didn't just win; they demonstrated exactly the kind of late-game composure that separates contenders from pretenders.",
    },
    {
      gameId: "LAC-CLE-20261231",
      teams: {
        home: "CLE",
        away: "LAC",
      },
      finalScore: {
        home: 135,
        away: 123,
      },
      swings: [
        {
          quarter: "Q2",
          timestamp: "8:33",
          description: "Donovan Mitchell strings together 11 unanswered points — two pull-up threes and a floater — erasing a five-point Clippers advantage and flipping field position entirely.",
          runScore: "11-0",
          momentum: "home",
          keyPlayer: "Donovan Mitchell",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "3:19",
          description: "James Harden orchestrates a vintage mid-range-and-assist sequence off the bench, pushing the Cavaliers' lead to 15 and exhausting LA's defensive schemes.",
          runScore: "10-2",
          momentum: "home",
          keyPlayer: "James Harden",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "7:45",
          description: "Yanic Konan Niederhauser posts back-to-back interior buckets to spark a Clippers 8-2 run, briefly threatening to make a game of a comfortable Cleveland lead.",
          runScore: "8-2",
          momentum: "away",
          keyPlayer: "Yanic Konan Niederhauser",
          impact: "notable",
        },
      ],
      clutchPlays: [],
      narrative: "Cleveland's depth was the story from the opening tip — every time the Clippers found a pulse, another Cavalier stepped into the breach. Evan Mobley's +23 differential painted the picture precisely: this was a game where Cleveland's frontcourt dominance never allowed Los Angeles to settle into their preferred pace. Mitchell was breathtaking, but the win was built on collective firepower that a 6-27 Clippers team simply couldn't match.",
    },
    {
      gameId: "SAS-CHA-20261231",
      teams: {
        home: "CHA",
        away: "SAS",
      },
      finalScore: {
        home: 93,
        away: 115,
      },
      swings: [
        {
          quarter: "Q1",
          timestamp: "4:11",
          description: "Victor Wembanyama scores seven straight San Antonio points — a three, a jumper, and a thunderous rejection on the other end — establishing total command before the first timeout.",
          runScore: "12-2",
          momentum: "away",
          keyPlayer: "Victor Wembanyama",
          impact: "game-changing",
        },
        {
          quarter: "Q2",
          timestamp: "2:44",
          description: "Stephon Castle threads five assists in a six-minute stretch, turning Charlotte's attempted second-quarter tightening into another Spurs separation point.",
          runScore: "14-4",
          momentum: "away",
          keyPlayer: "Stephon Castle",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "San Antonio came to Spectrum Center carrying the NBA's best record and looked every bit of it — Wembanyama's first-quarter dominance set a tone Charlotte never recovered from. The Spurs' ability to manufacture scoring through Castle's vision while Wembanyama anchored the defensive end makes them genuinely frightening; this was less a basketball game than a graduate-level tutorial in system basketball. At 30-6, San Antonio is not just good — they are operating on a different plane entirely.",
    },
    {
      gameId: "LAL-NOP-20261231",
      teams: {
        home: "NOP",
        away: "LAL",
      },
      finalScore: {
        home: 111,
        away: 116,
      },
      swings: [
        {
          quarter: "Q3",
          timestamp: "5:50",
          description: "Jeremiah Fears scores nine consecutive Pelicans points — two pull-up threes and a driving layup — cutting a Lakers double-digit lead to four and energizing a suddenly restless Smoothie King Center.",
          runScore: "9-2",
          momentum: "home",
          keyPlayer: "Jeremiah Fears",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "4:22",
          description: "Luka Doncic orchestrates a devastating 10-3 Lakers response — five points, two assists — pushing the lead back to nine and methodically deflating New Orleans's comeback momentum.",
          runScore: "10-3",
          momentum: "away",
          keyPlayer: "Luka Doncic",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "1:38",
          description: "Derik Queen converts an and-one putback to pull New Orleans within five — one final surge that comes just too late as Austin Reaves ices the game at the line.",
          runScore: "5-1",
          momentum: "home",
          keyPlayer: "Derik Queen",
          impact: "notable",
        },
      ],
      clutchPlays: [
        {
          player: "Luka Doncic",
          team: "LAL",
          description: "Crossover into step-back three over a closing Fears — Luka's fifth triple of the night, extending the lead to seven with the Pelicans threatening.",
          timeRemaining: "3:44",
          winProbabilityShift: 16,
        },
        {
          player: "Matisse Thybulle",
          team: "LAL",
          description: "Fifth steal of the game on a Pelicans inbounds play, converting the turnover into a fast-break layup that killed New Orleans's final realistic rally.",
          timeRemaining: "2:11",
          winProbabilityShift: 12,
        },
      ],
      narrative: "New Orleans made the Lakers genuinely uncomfortable in the second half, and for four frenzied minutes in the fourth quarter the Smoothie King Center believed. But believing and having Luka Doncic are different things — the moment the Pelicans trimmed it to four, Doncic stepped back into a three that felt less like a basket and more like a philosophical statement. At 26-8, Los Angeles continues to find ways to win games they probably shouldn't.",
    },
    {
      gameId: "MIL-ATL-20261231",
      teams: {
        home: "ATL",
        away: "MIL",
      },
      finalScore: {
        home: 128,
        away: 111,
      },
      swings: [
        {
          quarter: "Q2",
          timestamp: "7:02",
          description: "Nickeil Alexander-Walker hits four consecutive threes in a stunning five-minute stretch, turning a competitive game into a State Farm Arena showcase and drawing comparisons to Klay Thompson's iconic quarter.",
          runScore: "18-4",
          momentum: "home",
          keyPlayer: "Nickeil Alexander-Walker",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "5:14",
          description: "Kel'el Ware scores 11 third-quarter points to briefly breathe life into Milwaukee's night, trimming Atlanta's lead to 10 and forcing the Hawks to reset defensively.",
          runScore: "11-3",
          momentum: "away",
          keyPlayer: "Kel'el Ware",
          impact: "notable",
        },
      ],
      clutchPlays: [],
      narrative: "NAW's second quarter was the most aesthetically complete shooting display on the entire New Year's Eve slate — 6-of-7 from three with off-ball movement that made Milwaukee's defense look like it was playing in wet cement. Dyson Daniels' seven-steal performance added a suffocating defensive dimension that stripped any remaining drama from the third quarter onward. The Bucks at 5-30 are a cautionary tale; Atlanta at 20-13 is quietly building something worth watching.",
    },
    {
      gameId: "ORL-IND-20261231",
      teams: {
        home: "IND",
        away: "ORL",
      },
      finalScore: {
        home: 110,
        away: 135,
      },
      swings: [
        {
          quarter: "Q1",
          timestamp: "3:28",
          description: "Orlando unleashes a 16-4 opening-quarter run built on transition layups and Jalen Suggs drive-and-kick sequences, establishing a lead Indiana never seriously threatened.",
          runScore: "16-4",
          momentum: "away",
          keyPlayer: "Jalen Suggs",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "6:11",
          description: "Anthony Black scores eight straight Orlando points to expand the lead to 25, completing the dismantling of Indiana's defensive rotations and triggering a Pacers timeout.",
          runScore: "8-0",
          momentum: "away",
          keyPlayer: "Anthony Black",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Without Paolo Banchero, Orlando sent a clear message: the depth of this roster is not decorative. Suggs ran the offense like a seasoned point guard, Desmond Bane delivered on his scoring reputation, and Vucevic's +38 differential was the most lopsided individual stamp on any game last night. Indiana's 15-19 record reflects a team still searching for an identity; Orlando is finding theirs in real time.",
    },
    {
      gameId: "DEN-MIN-20261231",
      teams: {
        home: "MIN",
        away: "DEN",
      },
      finalScore: {
        home: 114,
        away: 123,
      },
      swings: [
        {
          quarter: "Q2",
          timestamp: "9:14",
          description: "Jamal Murray drills three consecutive pull-up mid-range jumpers, erasing a Minnesota eight-point lead and quieting a target center crowd that had been fully invested in the home team.",
          runScore: "12-3",
          momentum: "away",
          keyPlayer: "Jamal Murray",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "4:33",
          description: "Rudy Gobert scores six points in 90 seconds on two dunks and a hook shot, dragging Minnesota back within five and rekindling the crowd with authoritative interior play.",
          runScore: "8-2",
          momentum: "home",
          keyPlayer: "Rudy Gobert",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "5:55",
          description: "Cameron Johnson buries back-to-back corner threes off Murray drive-and-kicks, restoring Denver's double-digit advantage and functionally closing out the Timberwolves.",
          runScore: "10-3",
          momentum: "away",
          keyPlayer: "Cameron Johnson",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "Denver's road win at Target Center was built on Murray's ice-cold shot-making and a surrounding cast that punished every Minnesota defensive commitment to containing him. Gobert and LaMelo Ball gave the Timberwolves genuine fight but Denver's perimeter depth — Murray and Johnson combining for 59 points — proved unmanageable for a Minnesota defense that had no clean answers. An important result in a West that shows no mercy for back-to-back losses.",
    },
    {
      gameId: "BRK-SAC-20261231",
      teams: {
        home: "SAC",
        away: "BRK",
      },
      finalScore: {
        home: 105,
        away: 129,
      },
      swings: [
        {
          quarter: "Q1",
          timestamp: "5:20",
          description: "Trey Murphy III connects on four first-quarter threes — all corner looks off Brooklyn ball movement — as the Nets build a 15-point lead before Sacramento finds its footing.",
          runScore: "18-6",
          momentum: "away",
          keyPlayer: "Trey Murphy III",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "7:44",
          description: "Zach LaVine pours in 13 third-quarter points in a personal scoring showcase that temporarily tightens the game to 11 and showcases his individual brilliance on an otherwise bleak Sacramento night.",
          runScore: "13-4",
          momentum: "home",
          keyPlayer: "Zach LaVine",
          impact: "notable",
        },
      ],
      clutchPlays: [],
      narrative: "Murphy's perfect seven-for-seven shooting night was the statistical headline, but Brooklyn's collective +27 leading differentials across four players tell the deeper story of a Nets team that is substantially better than their 13-21 record suggests. Sacramento at 4-28 is in a difficult rebuild, and LaVine's 29-point effort was the one bright light in a building that had little to celebrate. Brooklyn's balanced scoring attack and Day'Ron Sharpe's rim protection may have the Nets trending toward relevance sooner than expected.",
    },
    {
      gameId: "NYK-PHX-20261231",
      teams: {
        home: "PHX",
        away: "NYK",
      },
      finalScore: {
        home: 121,
        away: 102,
      },
      swings: [
        {
          quarter: "Q2",
          timestamp: "5:38",
          description: "Devin Booker scores nine points in three minutes — a floater, a three, and a pull-up off the dribble — to push Phoenix ahead by 14 at halftime and effectively neutralize New York's defensive game plan.",
          runScore: "14-4",
          momentum: "home",
          keyPlayer: "Devin Booker",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "3:05",
          description: "Karl-Anthony Towns posts six consecutive Knicks points in the paint, trimming the deficit to 12 and offering New York a fleeting window before Phoenix's perimeter shooting expanded the lead again.",
          runScore: "6-0",
          momentum: "away",
          keyPlayer: "Karl-Anthony Towns",
          impact: "notable",
        },
      ],
      clutchPlays: [],
      narrative: "Booker's 37-point, nine-assist performance was the kind of complete two-way statement that reminds the league why Phoenix's ceiling is genuinely elite when he is operating at this level. KAT's 20-rebound effort and Brunson's 24 points meant the Knicks were far from passive, but New York's three-point shooting collapsed at exactly the wrong moment in a building that punishes perimeter misfires. At 17-17 the Knicks are treading water; Phoenix at 18-16 looks like a team beginning to find its form.",
    },
  ],
  unavailable: false,
};
