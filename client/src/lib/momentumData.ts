// Momentum Engine — Real-time narrative momentum shifts
// Last updated: December 18, 2026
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
  generatedDate: "2026-12-18",
  date: "December 18, 2026",
  gameOfTheNight: "DAL-PHI-20261217",
  topClutchPerformer: {
    player: "Tyrese Maxey",
    team: "PHI",
    clutchRating: 94,
    description: "Maxey was ice in the fourth quarter, drilling back-to-back triples to keep Dallas at arm's length every time Cooper Flagg threatened to flip the script. His 5-of-8 night from deep was a masterclass in shot selection under pressure, and he never let the Sixers' lead dip below three in the final three minutes.",
  },
  games: [
    {
      gameId: "DAL-PHI-20261217",
      teams: { home: "PHI", away: "DAL" },
      finalScore: { home: 111, away: 108 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "5:14",
          description: "Dallas went on a 10-2 run to claw back from an early eight-point deficit, with Santi Aldama converting two mid-range jumpers and Flagg threading back-to-back dimes to Gafford in the paint. Philly's lead evaporated to two and Xfinity Mobile Arena grew quiet.",
          runScore: "10-2 DAL",
          momentum: "away",
          keyPlayer: "Cooper Flagg",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "3:28",
          description: "Embiid answered with seven straight points — a turnaround mid-post, a free-throw pair, and a punishing drop-step — pushing the Sixers back out to a nine-point lead and silencing Dallas's momentum completely.",
          runScore: "9-2 PHI",
          momentum: "home",
          keyPlayer: "Joel Embiid",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "2:05",
          description: "Flagg's historic night reached its crescendo with a coast-to-coast layup and an immediate steal-and-score to cut the deficit to three with two minutes left. The rookie had Dallas believing, and the Wells Fargo crowd felt the rope tighten.",
          runScore: "6-0 DAL",
          momentum: "away",
          keyPlayer: "Cooper Flagg",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "0:48",
          description: "Maxey punctured Dallas's comeback with a stepback triple from the right wing — his fifth of the night — immediately following Flagg's run to push the lead back to six and effectively ice the contest.",
          runScore: "5-0 PHI",
          momentum: "home",
          keyPlayer: "Tyrese Maxey",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Tyrese Maxey",
          team: "PHI",
          description: "Stepback triple from the right wing with 48 seconds remaining to push the lead to six, answering Flagg's 6-0 run and sealing Philadelphia's hold on the game.",
          timeRemaining: "0:48",
          winProbabilityShift: 28,
        },
        {
          player: "Cooper Flagg",
          team: "DAL",
          description: "Steal and transition layup with 2:05 left to cut the deficit to three, capping a personal 6-0 run and briefly giving Dallas genuine belief in a road comeback.",
          timeRemaining: "2:05",
          winProbabilityShift: -19,
        },
        {
          player: "Joel Embiid",
          team: "PHI",
          description: "Drew a critical foul on Gafford in the final minute and converted both free throws to push the cushion to five, forcing Dallas into desperation territory.",
          timeRemaining: "0:31",
          winProbabilityShift: 15,
        },
      ],
      narrative: "This game was a chess match between a transcendent rookie and a seasoned Sixers core that refused to be rattled. Cooper Flagg's 19-13-13 triple-double was the kind of line that gets framed on a wall, but Philadelphia had Maxey — a man who treats pressure like jet fuel. Every time Dallas pulled the rope, Maxey stepped back and hit a three, and that was ultimately the difference between a legendary upset and a historic rookie debut on the losing side.",
    },
    {
      gameId: "ATL-DEN-20261217",
      teams: { home: "DEN", away: "ATL" },
      finalScore: { home: 115, away: 122 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "7:02",
          description: "Denver ripped off a 14-4 run behind Murray and Jokic pick-and-roll execution, turning a slim Atlanta lead into a ten-point Denver advantage. Ball Arena was fully engaged as the Nuggets looked to assert the home-court dominance that has long defined this building.",
          runScore: "14-4 DEN",
          momentum: "home",
          keyPlayer: "Jamal Murray",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "4:45",
          description: "Atlanta retaliated with a ferocious 18-5 run anchored by Nickeil Alexander-Walker drilling three consecutive triples and Dyson Daniels picking two pockets in transition. The Hawks erased Denver's lead and went up seven — the defining swing of the entire game.",
          runScore: "18-5 ATL",
          momentum: "away",
          keyPlayer: "Nickeil Alexander-Walker",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "5:30",
          description: "Murray went into isolation mode, scoring nine points in a three-minute stretch to bring Denver within two and set the stage for a frantic final five minutes. Jokic fed him on consecutive possessions and the Nuggets looked like they had the experience edge they needed.",
          runScore: "11-4 DEN",
          momentum: "home",
          keyPlayer: "Jamal Murray",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "1:20",
          description: "Kingston Flemings, Atlanta's bench spark, hit a go-ahead three from the corner and Daniels converted a steal into a layup on the ensuing possession to push the lead to seven — a backbreaking sequence that Denver could not recover from.",
          runScore: "8-2 ATL",
          momentum: "away",
          keyPlayer: "Dyson Daniels",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Dyson Daniels",
          team: "ATL",
          description: "Back-to-back steals in the fourth quarter — one converted into a fast-break layup, one into a Flemings corner three — generating a combined nine points in under 90 seconds to put Atlanta up seven with 1:20 left.",
          timeRemaining: "1:20",
          winProbabilityShift: 31,
        },
        {
          player: "Kingston Flemings",
          team: "ATL",
          description: "Corner three off a Daniels feed with 1:20 remaining pushed the lead to seven and effectively closed the door on Denver's comeback attempt.",
          timeRemaining: "1:20",
          winProbabilityShift: 22,
        },
        {
          player: "Jamal Murray",
          team: "DEN",
          description: "Nine-point personal run between 5:30 and 2:40 of the fourth quarter pulled Denver within two and gave the home crowd belief, but Atlanta's defense stiffened when it mattered most.",
          timeRemaining: "2:40",
          winProbabilityShift: -24,
        },
      ],
      narrative: "Atlanta came into Ball Arena — one of the NBA's most hostile road environments — and executed a two-way masterpiece that Denver simply had no answer for. The Hawks' willingness to shoot 14 threes exposed a Nuggets perimeter defense that looked a step slow all night, and Dyson Daniels played the role of assassin in the fourth quarter, turning turnovers into daggers. Murray's 33-point effort was magnificent and Jokic nearly willed the Nuggets home, but this Atlanta team is building something that looks increasingly real.",
    },
    {
      gameId: "POR-IND-20261217",
      teams: { home: "IND", away: "POR" },
      finalScore: { home: 100, away: 108 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "6:18",
          description: "Portland opened a ten-point lead behind Toumani Camara's 4-of-5 start from three and Clingan's wall-like rim protection. Indiana's half-court sets ran directly into Portland's switchable defensive scheme and the Blazers were converting the turnovers into threes.",
          runScore: "16-6 POR",
          momentum: "away",
          keyPlayer: "Toumani Camara",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "3:10",
          description: "Aaron Nesmith ignited Indiana with a personal 8-0 run — a pull-up triple, a driving layup, and a catch-and-shoot corner three — cutting Portland's lead to four and injecting urgency into Gainbridge Fieldhouse.",
          runScore: "10-3 IND",
          momentum: "home",
          keyPlayer: "Aaron Nesmith",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "4:00",
          description: "Ja Morant controlled the final stretch with four assists in four minutes, finding cutters and shooters as Portland rebuilt their lead from three to ten. Indiana's inability to generate clean looks against Portland's switching defense was the story of the second half.",
          runScore: "12-5 POR",
          momentum: "away",
          keyPlayer: "Ja Morant",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Portland arrived in Indianapolis with a blueprint and executed it without deviation. Camara's 6-of-10 shooting from deep kept Indiana's defense perpetually stretched, Clingan's five blocks made the paint feel like a closed door, and Morant stitched it all together with thirteen assists that felt more like a conductor leading an orchestra than a point guard running a game. Indiana showed fight in the third but could never quite solve the switchable defense that Portland has quietly built into one of the league's best.",
    },
  ],
};