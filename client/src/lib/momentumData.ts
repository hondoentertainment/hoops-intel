// Momentum Engine — Real-time narrative momentum shifts
// Last updated: December 16, 2026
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
  generatedDate: "2026-12-16",
  date: "December 16, 2026",
  gameOfTheNight: "SAS-CLE-20261215",
  topClutchPerformer: {
    player: "Victor Wembanyama",
    team: "SAS",
    clutchRating: 94,
    description: "Wembanyama authored the decisive chapter of a four-point thriller — his 39-point, 12-rebound masterpiece held up under a relentless Cleveland fourth-quarter push, and when the Cavaliers trimmed the lead to two in the final two minutes, it was Wembanyama's presence at both ends that extinguished every flicker of a comeback.",
  },
  games: [
    {
      gameId: "SAS-CLE-20261215",
      teams: { home: "CLE", away: "SAS" },
      finalScore: { home: 113, away: 117 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "5:14",
          description: "San Antonio erupted on a 14-3 run to close the first half, Wembanyama scoring seven straight points and Jordan McLaughlin stripping two consecutive Harden possessions to ignite transition. The Spurs turned a one-point deficit into a double-digit cushion heading into the locker room.",
          runScore: "14-3",
          momentum: "away",
          keyPlayer: "Victor Wembanyama",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "3:28",
          description: "Donovan Mitchell answered the half-time rally with a personal 9-2 run to open the third quarter — back-to-back pull-up jumpers, a steal converted to a fastbreak layup, and a step-back three that brought Rocket Arena to its feet and cut the San Antonio lead to three. Cleveland's defensive intensity surged alongside him.",
          runScore: "9-2",
          momentum: "home",
          keyPlayer: "Donovan Mitchell",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "2:51",
          description: "With Cleveland closing to within two, Stephon Castle orchestrated a 7-0 Spurs burst in under ninety seconds — a mid-range floater, a Wembanyama tip-in off his own miss, and a Castle pull-up triple that functionally sealed the game and silenced a crowd that had genuinely believed in the comeback.",
          runScore: "7-0",
          momentum: "away",
          keyPlayer: "Stephon Castle",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Victor Wembanyama",
          team: "SAS",
          description: "Tip-in off his own missed hook shot with 2:44 remaining, extending the San Antonio lead to four and ending Cleveland's last realistic window to tie.",
          timeRemaining: "2:44",
          winProbabilityShift: 18,
        },
        {
          player: "Stephon Castle",
          team: "SAS",
          description: "Pull-up triple from the right elbow with 2:09 remaining pushed the lead to seven, turning a one-possession game into a margin Cleveland could not overcome in the time remaining.",
          timeRemaining: "2:09",
          winProbabilityShift: 22,
        },
        {
          player: "James Harden",
          team: "CLE",
          description: "Harden drove baseline for a difficult and-one conversion with 3:18 left, cutting the deficit to two and setting the stage for Cleveland's most dangerous sequence of the night.",
          timeRemaining: "3:18",
          winProbabilityShift: -14,
        },
        {
          player: "Donovan Mitchell",
          team: "CLE",
          description: "Step-back three from the left wing with 4:02 remaining trimmed the lead to four and triggered a full Rocket Arena timeout from the Spurs bench, acknowledging the genuine threat Cleveland had become.",
          timeRemaining: "4:02",
          winProbabilityShift: -11,
        },
      ],
      narrative: "This was the NBA's best team meeting a desperate Cleveland squad that refused to behave like a losing cause. San Antonio's depth — Castle running the offense like a seasoned veteran, McLaughlin manufacturing chaos off the bench, Vassell spacing the floor to perfection — ultimately proved to be the difference the Cavaliers had no answer for. Wembanyama's signature line was breathtaking in isolation, but it was the Spurs' collective refusal to let a game-within-a-game comeback fully materialize that confirmed why they remain the league's most complete team. Cleveland gave everything it had; San Antonio simply had more.",
    },
    {
      gameId: "DEN-POR-20261215",
      teams: { home: "POR", away: "DEN" },
      finalScore: { home: 111, away: 120 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "7:02",
          description: "Julian Strawther ignited a 12-4 Denver run off the bench, connecting on two consecutive three-pointers while Jokic manipulated Portland's defense with skip passes that left Nuggets shooters wide open. What had been an even game quickly became a Denver possession, and Portland never fully recovered its early rhythm.",
          runScore: "12-4",
          momentum: "away",
          keyPlayer: "Julian Strawther",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "4:45",
          description: "Deni Avdija dragged Portland back into contention with a relentless third-quarter stretch — seven points, two assists, and a chase-down block on Murray that electrified Moda Center and cut the Denver lead to five. The Blazers appeared ready to make a game of it, Ja Morant pressing the tempo and finding cracks in Denver's halfcourt defense.",
          runScore: "10-3",
          momentum: "home",
          keyPlayer: "Deni Avdija",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "8:30",
          description: "Jokic and DeRozan executed a methodical 11-2 run to open the fourth quarter, dissecting Portland's defense with two-man action, posting up mismatches, and converting free throws at a perfect rate. The cold shooting of Henderson and Camara from deep left Portland with no counterpunch, and Denver's lead swelled back to double digits for good.",
          runScore: "11-2",
          momentum: "away",
          keyPlayer: "Nikola Jokic",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "Denver never truly panicked even when Portland made it interesting in the third quarter, because Nikola Jokic is a one-man stabilization force — the moment the Blazers crept within five, Jokic simply recalibrated and went to work. Avdija and Morant gave Portland's fans something to believe in, but the Blazers' perimeter shooting let them down at every critical juncture, and against a Nuggets team this deep and disciplined, missed threes become converted transition buckets at the other end. Strawther's bench eruption in the second quarter was the quiet turning point nobody will remember; it was the moment Denver stopped treating this like a road game and started playing like the superior team.",
    },
  ],
};