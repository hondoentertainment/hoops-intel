// Momentum Engine — Real-time narrative momentum shifts
// Last updated: December 26, 2026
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
  generatedDate: "2026-12-26",
  date: "December 26, 2026",
  gameOfTheNight: "SAS-NYK-20261225",
  topClutchPerformer: {
    player: "Victor Wembanyama",
    team: "San Antonio Spurs",
    clutchRating: 97,
    description: "Wembanyama was nothing short of supernatural in the game's final six minutes at Madison Square Garden — hitting a go-ahead mid-range pull-up over Brunson with 1:12 remaining, then sealing the win with a backline block that swatted New York's last realistic scoring chance into the third row. With 41 points and a 2-point road win at the Garden, he authored the clutch masterpiece of the Christmas slate.",
  },
  games: [
    {
      gameId: "SAS-NYK-20261225",
      teams: { home: "New York Knicks", away: "San Antonio Spurs" },
      finalScore: { home: 91, away: 93 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "5:44",
          description: "Jalen Brunson engineered an 11-2 Knicks run to seize halftime control, drilling back-to-back pull-up jumpers and drawing two Spurs fouls to erase an early San Antonio lead and push New York ahead by seven.",
          runScore: "11-2",
          momentum: "home",
          keyPlayer: "Jalen Brunson",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "3:21",
          description: "Wembanyama personally orchestrated a devastating 14-4 Spurs response — two mid-range pull-ups, a thunderous transition dunk off a Dylan Harper steal, and a blocked Brunson floater that ignited the San Antonio bench and swung the lead back to the visitors.",
          runScore: "14-4",
          momentum: "away",
          keyPlayer: "Victor Wembanyama",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "1:12",
          description: "With the game tied at 91, Wembanyama rose over Brunson's outstretched hand and drained a cold-blooded 18-foot pull-up to give the Spurs a 2-point lead they would never relinquish, silencing Madison Square Garden completely.",
          runScore: "2-0",
          momentum: "away",
          keyPlayer: "Victor Wembanyama",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Victor Wembanyama",
          team: "San Antonio Spurs",
          description: "Go-ahead pull-up mid-range jumper over Brunson — 93-91 — with 1:12 remaining. Wembanyama attacked the mismatch deliberately, pump-faked once to get Brunson airborne, and rose without hesitation for the dagger.",
          timeRemaining: "1:12",
          winProbabilityShift: 34,
        },
        {
          player: "Victor Wembanyama",
          team: "San Antonio Spurs",
          description: "Backline rejection of Josh Hart's driving attempt with 0:28 remaining — New York's last credible possession. The block was Wembanyama's seventh altered shot of the night and punctuated one of the great individual Christmas Day performances in modern memory.",
          timeRemaining: "0:28",
          winProbabilityShift: 29,
        },
        {
          player: "Jalen Brunson",
          team: "New York Knicks",
          description: "Brunson converted a tough and-one layup through Wembanyama's outstretched arm to tie the game at 91 with 1:48 remaining, momentarily giving the Garden a pulse and setting up the game's defining final two minutes.",
          timeRemaining: "1:48",
          winProbabilityShift: -18,
        },
      ],
      narrative: "Madison Square Garden delivered the Christmas thriller the holiday demanded — a two-point outcome between the NBA's best team and a gritty Knicks squad that refused to fold. Wembanyama's performance transcended statistics: 41 points, 13 rebounds, and a closing sequence so dominant it felt scripted. Brunson's 32-point effort reminded everyone New York can compete with anyone, but San Antonio's 27-6 record is no accident — it reflects a franchise cornerstone playing at a level the league hasn't seen in years.",
    },
    {
      gameId: "MIA-BOS-20261225",
      teams: { home: "Boston Celtics", away: "Miami Heat" },
      finalScore: { home: 131, away: 85 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "4:10",
          description: "Jayson Tatum drained three consecutive three-pointers during a 16-2 Boston opening surge that immediately signaled this would not be a competitive contest — Miami's defense had no answer for Tatum's off-movement shooting or the Celtics' relentless off-ball activity.",
          runScore: "16-2",
          momentum: "home",
          keyPlayer: "Jayson Tatum",
          impact: "game-changing",
        },
        {
          quarter: "Q2",
          timestamp: "7:33",
          description: "Payton Pritchard erupted off the bench with 11 consecutive Celtics points — three deep threes and a step-back middie — extending the Boston lead to 30 at the half and effectively turning TD Garden into a celebration by intermission.",
          runScore: "13-2",
          momentum: "home",
          keyPlayer: "Payton Pritchard",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Boston didn't just beat Miami on Christmas — it sent a league-wide message, delivering a 46-point obliteration so thorough that the game's most significant subplot became Giannis Antetokounmpo's -35 differential in a losing effort. Tatum's 30-point, nine-assist, four-steal masterclass was complemented by a bench that poured it on without mercy. The Heat leave Boston with serious questions about their defensive identity and their ability to compete against elite competition come January.",
    },
    {
      gameId: "PHI-LAL-20261225",
      teams: { home: "Los Angeles Lakers", away: "Philadelphia 76ers" },
      finalScore: { home: 104, away: 126 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "6:02",
          description: "Philadelphia's bench depth became the story midway through the second quarter as Dean Wade and Dominick Barlow combined for 11 unanswered points on the second unit, exposing the Lakers' rotation-level defenders and opening a gap Los Angeles never seriously threatened to close.",
          runScore: "11-0",
          momentum: "away",
          keyPlayer: "Dean Wade",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "4:18",
          description: "VJ Edgecombe announced himself to a prime-time Christmas audience with a devastating 9-2 personal run — a coast-to-coast flush, a step-back three, and a steal-and-score — that ballooned the Philadelphia lead to 24 and triggered the first wave of early exits in the crypto.com Arena crowd.",
          runScore: "9-2",
          momentum: "away",
          keyPlayer: "VJ Edgecombe",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "The Lakers anticipated a Christmas showcase and instead absorbed the most embarrassing home loss of their season, undone not by one Sixers star but by an avalanche of contributors — six Philadelphia players in double figures, Dean Wade at a surreal +25, Dominick Barlow at +28. LeBron James' triple-double-adjacent line was the kind of performance that wins most games; on Christmas night at home, it wasn't remotely enough. Philadelphia's depth is real, and the Lakers' defensive fragility has now been exposed for two straight contests.",
    },
    {
      gameId: "OKC-MIN-20261225",
      teams: { home: "Minnesota Timberwolves", away: "Oklahoma City Thunder" },
      finalScore: { home: 107, away: 114 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "3:55",
          description: "Jared McCain erupted for three consecutive three-pointers in a 90-second stretch to turn a one-point Thunder deficit into a 9-point advantage, overwhelming Minnesota's perimeter defense and providing the cushion OKC would manage for the rest of the half.",
          runScore: "11-3",
          momentum: "away",
          keyPlayer: "Jared McCain",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "3:30",
          description: "SGA's fourth-quarter takeover was absolute — 14 points in the final six minutes including a step-back three over LaMelo Ball's contest that pushed Oklahoma City's lead to 10 and effectively ended Minnesota's last serious comeback attempt.",
          runScore: "14-6",
          momentum: "away",
          keyPlayer: "Shai Gilgeous-Alexander",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Shai Gilgeous-Alexander",
          team: "Oklahoma City Thunder",
          description: "SGA buried a step-back three-pointer over LaMelo Ball's outstretched hand with 3:14 remaining to push OKC ahead by 10 — the shot that functionally closed the door on a Timberwolves team that had trimmed the deficit to four just ninety seconds earlier.",
          timeRemaining: "3:14",
          winProbabilityShift: 27,
        },
        {
          player: "LaMelo Ball",
          team: "Minnesota Timberwolves",
          description: "Ball connected on a pull-up three to cut the Minnesota deficit to 4 with 4:48 remaining, briefly reigniting Target Center and setting up the game's defining SGA response thirty ticks later.",
          timeRemaining: "4:48",
          winProbabilityShift: -14,
        },
      ],
      narrative: "Without Chet Holmgren, Oklahoma City needed its franchise cornerstone to be superhuman — and Shai Gilgeous-Alexander delivered exactly that, authoring one of the great individual Christmas performances of the decade with 38 points, 7 assists, 3 steals and 3 blocks. Jared McCain's 31-point complementary effort turned the OKC backcourt into an unsolvable equation for a Wolves team that simply had no individual answer for SGA's fourth-quarter closing sequence. The Thunder's road win at Target Center reestablishes their Western Conference credentials in a season that has not always gone to plan.",
    },
    {
      gameId: "DEN-GSW-20261225",
      teams: { home: "Golden State Warriors", away: "Denver Nuggets" },
      finalScore: { home: 108, away: 116 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "5:17",
          description: "Nikola Jokic orchestrated a 13-4 Nuggets run with five consecutive assists — including two pinpoint skip passes to Murray for corner threes — demonstrating the gravitational impossibility of guarding the Joker while simultaneously accounting for Denver's spacing.",
          runScore: "13-4",
          momentum: "away",
          keyPlayer: "Nikola Jokic",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "5:44",
          description: "Jamal Murray delivered five straight points — a mid-range pull-up and a logo three — to repel a Warriors 7-2 run that had trimmed the deficit to four, restoring Denver's comfort zone and neutralizing the brief Curry-fueled Golden State surge.",
          runScore: "5-0",
          momentum: "away",
          keyPlayer: "Jamal Murray",
          impact: "significant",
        },
      ],
      clutchPlays: [
        {
          player: "Jamal Murray",
          team: "Denver Nuggets",
          description: "Murray's logo three-pointer with 5:02 remaining restored Denver's nine-point lead just as Chase Center was beginning to believe in a Warriors comeback — a dagger shot that required ice in the veins given Golden State's defensive intensity on the play.",
          timeRemaining: "5:02",
          winProbabilityShift: 22,
        },
        {
          player: "Stephen Curry",
          team: "Golden State Warriors",
          description: "Curry drilled back-to-back threes in a 90-second window to cut the Denver lead to four and briefly rouse a Chase Center crowd that had largely accepted defeat — the Warriors' last genuine attempt to make Jokic's triple-double irrelevant.",
          timeRemaining: "6:31",
          winProbabilityShift: -16,
        },
      ],
      narrative: "Nikola Jokic closed Christmas night the same way he has closed nearly every chapter of his career — with a triple-double that made basketball look effortless and opponents look helpless. His 22-14-14 line was his 15th triple-double of the season, and the 14 assists were a clinic in gravitational passing: Jokic didn't need to score to destroy a defense, he simply reconfigured it until the gaps became canyons. Golden State's 23-point effort from Curry and Yaxel Lendeborg's impressive 15-and-8 showing were not enough — the Warriors lack the interior presence to slow Jokic's orchestration, and the 116-108 final reflects that reality precisely.",
    },
  ],
};