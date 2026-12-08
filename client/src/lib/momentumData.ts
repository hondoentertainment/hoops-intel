// Momentum Engine — Real-time narrative momentum shifts
// Last updated: December 8, 2026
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
  generatedDate: "2026-12-08",
  date: "December 8, 2026",
  gameOfTheNight: "GSW-NOP-20261207",
  topClutchPerformer: {
    player: "Stephen Curry",
    team: "GSW",
    clutchRating: 97,
    description: "Curry authored a masterclass under pressure, burying two consecutive threes in the final three minutes to repel every New Orleans charge and seal a one-point Warriors road win. His ability to manufacture separation and release in traffic — going 9-of-12 from deep on the night — elevated his clutch ceiling to its season high.",
  },
  games: [
    {
      gameId: "CHA-TOR-20261207",
      teams: { home: "TOR", away: "CHA" },
      finalScore: { home: 117, away: 111 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "5:14",
          description: "Charlotte pieced together a 12-3 run fueled by Coby White's back-to-back threes and a Naz Reid and-one to briefly wrestle the lead from Toronto and force a Raptors timeout.",
          runScore: "12-3",
          momentum: "away",
          keyPlayer: "Coby White",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "3:30",
          description: "Scottie Barnes erupted for 11 straight Toronto points — mixing floaters, free throws, and a pull-up mid-range — igniting a 16-4 Raptors run that blew the game open and left Charlotte's defense visibly scrambling.",
          runScore: "16-4",
          momentum: "home",
          keyPlayer: "Scottie Barnes",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "6:50",
          description: "The Hornets briefly cut the deficit to seven on a Reid tip-in and a White pull-up, but Jamison Battle answered with back-to-back threes off Barnes drive-and-kicks to restore a commanding cushion.",
          runScore: "10-3",
          momentum: "home",
          keyPlayer: "Jamison Battle",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "This was Scottie Barnes's coronation. The Raptors needed every ounce of his 54-point virtuosity to outlast a scrappy Charlotte team that refused to fold — but once Barnes locked into his third-quarter rhythm, the game belonged to Toronto and to history. Barnes's combination of shot-making, free-throw volume, and playmaking gave the Raptors a release valve no Hornets scheme could plug.",
    },
    {
      gameId: "GSW-NOP-20261207",
      teams: { home: "NOP", away: "GSW" },
      finalScore: { home: 119, away: 120 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "7:02",
          description: "Zion Williamson took over in the paint, converting four consecutive possessions at the rim to spark a 14-5 Pelicans run that turned a Golden State lead into a New Orleans advantage and silenced the Warriors bench.",
          runScore: "14-5",
          momentum: "home",
          keyPlayer: "Zion Williamson",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "4:18",
          description: "Curry answered the Pelicans' charge with three consecutive threes — a mid-range pull-up triple, a step-back off a screen, and a catch-and-fire from the logo — detonating a 15-4 Warriors burst that felt like a heavyweight counterpunch.",
          runScore: "15-4",
          momentum: "away",
          keyPlayer: "Stephen Curry",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "2:31",
          description: "New Orleans closed to within one on consecutive Zion buckets and a Jalen Green layup, setting up a frantic final two minutes with the building shaking and neither team able to extend beyond a possession.",
          runScore: "8-3",
          momentum: "home",
          keyPlayer: "Zion Williamson",
          impact: "significant",
        },
      ],
      clutchPlays: [
        {
          player: "Stephen Curry",
          team: "GSW",
          description: "Curry drilled a step-back three over Jalen Green with 1:47 remaining to push the Warriors lead to four — a shot so pure and so timely it functioned as a dagger, shifting the burden squarely back onto New Orleans.",
          timeRemaining: "1:47",
          winProbabilityShift: 22,
        },
        {
          player: "Zion Williamson",
          team: "NOP",
          description: "Zion powered through contact in the paint for a and-one with 38 seconds left to cut the deficit to one, bringing the Smoothie King Center to its feet and forcing a Golden State timeout.",
          timeRemaining: "0:38",
          winProbabilityShift: -18,
        },
        {
          player: "Brandin Podziemski",
          team: "GSW",
          description: "Podziemski knocked down two clutch free throws with 14 seconds remaining to restore a two-point lead and ultimately ice the Warriors' one-point escape after a Pelicans inbound play failed to generate a clean look.",
          timeRemaining: "0:14",
          winProbabilityShift: 19,
        },
      ],
      narrative: "An instant classic. Curry and Williamson traded haymakers for 48 minutes in New Orleans, neither man willing to cede an inch — Curry's 9-of-12 three-point eruption against Williamson's 29-point freight-train assault made this the most purely watchable game of the young season. When the final buzzer sounded at 120-119, it felt simultaneously inevitable and impossible.",
    },
    {
      gameId: "MIA-IND-20261207",
      teams: { home: "IND", away: "MIA" },
      finalScore: { home: 138, away: 110 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "4:55",
          description: "Haliburton's return announced itself immediately — three straight possessions ending in Pacers threes, two of them Haliburton himself, sparking a 17-4 Indiana opening salvo that made Miami's defensive schemes look a week out of date.",
          runScore: "17-4",
          momentum: "home",
          keyPlayer: "Tyrese Haliburton",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "8:40",
          description: "Miami trimmed the halftime deficit to 12 with Bam Adebayo posting consecutive buckets and a Heat 8-2 mini-run, but Indiana responded with a 14-3 burst capped by back-to-back Siakam threes that buried any lingering Heat hope.",
          runScore: "14-3",
          momentum: "home",
          keyPlayer: "Pascal Siakam",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Haliburton's comeback game was a statement wrapped in a blowout — Indiana didn't just win, they dismantled a 14-8 Miami team with a perimeter assault so complete it felt surgical. The Pacers' six-man three-point barrage exposed every defensive seam the Heat tried to present, and Haliburton's spacing and rhythm as the orchestrator made it all click from the opening tip.",
    },
    {
      gameId: "BRK-CHI-20261207",
      teams: { home: "CHI", away: "BRK" },
      finalScore: { home: 91, away: 118 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "9:12",
          description: "Danny Wolf went supernova from deep — back-to-back threes off Brooklyn ball movement detonated a 19-6 Nets second-quarter run that turned a close game into a rout before halftime and silenced the United Center.",
          runScore: "19-6",
          momentum: "away",
          keyPlayer: "Danny Wolf",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "5:30",
          description: "Day'Ron Sharpe anchored the Brooklyn second unit with two consecutive putback opportunities and three assists in a four-minute stretch, extending the lead to 30 and effectively converting the fourth quarter into garbage time.",
          runScore: "12-4",
          momentum: "away",
          keyPlayer: "Day'Ron Sharpe",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Brooklyn turned a bottom-of-the-East matchup into a clinic, exposing Chicago's defensive fragility with relentless three-point volume and second-unit depth that Chicago simply couldn't match. The 27-point margin was as honest as it was brutal — the Bulls, sitting at 8-15, face real questions about their roster construction after being dominated at home by a Nets team with its own significant growing pains.",
    },
  ],
};