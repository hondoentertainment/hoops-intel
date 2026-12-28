// Momentum Engine — Real-time narrative momentum shifts
// Last updated: December 28, 2026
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
  generatedDate: "2026-12-28",
  date: "December 28, 2026",
  gameOfTheNight: "MIN-GSW-20261227",
  topClutchPerformer: {
    player: "Tyrese Maxey",
    team: "PHI",
    clutchRating: 97,
    description: "Maxey drilled back-to-back threes in the final 90 seconds to erase a 4-point Clippers lead, finishing with 7 three-pointers and 39 points in a 2-point road steal that required every last drop of his closing excellence.",
  },
  games: [
    {
      gameId: "IND-DEN-20261227",
      teams: { home: "DEN", away: "IND" },
      finalScore: { home: 125, away: 102 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "4:12",
          description: "Jokic orchestrated a 14-2 Denver run to close the first quarter, threading three consecutive pocket passes that resulted in layups and a Strawther corner three, stunning Indiana before they could establish a defensive identity.",
          runScore: "14-2",
          momentum: "home",
          keyPlayer: "Nikola Jokic",
          impact: "significant",
        },
        {
          quarter: "Q2",
          timestamp: "7:44",
          description: "Jamal Murray went on a personal 11-0 run mid-second quarter, attacking mismatches off the pick-and-roll and draining a pair of threes to briefly drag Indiana back within single digits.",
          runScore: "11-0",
          momentum: "away",
          keyPlayer: "Jamal Murray",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "3:28",
          description: "Denver responded with overwhelming force — a 20-6 third-quarter blitz fueled by Murray's own 14-point eruption and Derrick Jones Jr.'s relentless activity effectively ended the contest and triggered a full Indiana timeout with six minutes to play in the period.",
          runScore: "20-6",
          momentum: "home",
          keyPlayer: "Jamal Murray",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "Denver turned a competitive first half into a coronation the moment their two-headed attack synchronized in the third quarter. Jokic's 12-assist masterpiece set the tempo but it was Murray's 38-point statement — against his former team on national television — that wrote the headline. Indiana had no answer for the dual-creator nightmare, and Derrick Jones Jr.'s +33 differential told the full story of how thoroughly the Nuggets controlled every phase of this one.",
    },
    {
      gameId: "MEM-LAL-20261227",
      teams: { home: "LAL", away: "MEM" },
      finalScore: { home: 110, away: 98 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "2:51",
          description: "Austin Reaves opened the game ice-cold but exploded for 11 consecutive Lakers points late in the first, including back-to-back threes off Grimes ball-screens, to give Los Angeles a lead they would not relinquish.",
          runScore: "11-3",
          momentum: "home",
          keyPlayer: "Austin Reaves",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "5:17",
          description: "Memphis mounted a 13-3 third-quarter surge to cut the deficit to five, generating turnovers off aggressive trapping defense and converting in transition, before Matisse Thybulle's first of five steals snuffed out the rally at its peak.",
          runScore: "13-3",
          momentum: "away",
          keyPlayer: "Cedric Coward",
          impact: "notable",
        },
        {
          quarter: "Q4",
          timestamp: "8:03",
          description: "Reaves and Grimes combined for 16 points across a decisive 19-7 fourth-quarter run that buried Memphis for good, with Kessler's rim protection eliminating every Grizzlies drive attempt and Thybulle turning steals into fastbreak layups at the other end.",
          runScore: "19-7",
          momentum: "home",
          keyPlayer: "Austin Reaves",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "Austin Reaves delivered one of the season's signature individual performances, but the most telling number on the box score belonged to Matisse Thybulle — 5 steals that systematically dismantled whatever offensive rhythm Memphis could construct in the second half. Kessler's immovable presence at the rim denied the Grizzlies any interior relief, forcing them into the exact mid-range, side-step situations Thybulle was designed to destroy. Los Angeles was never truly threatened after the third quarter and the final margin flattered a Memphis side that simply had no answer for this Lakers defensive architecture.",
    },
    {
      gameId: "ATL-SAS-20261227",
      teams: { home: "SAS", away: "ATL" },
      finalScore: { home: 132, away: 96 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "6:33",
          description: "San Antonio launched out of the gate with a 22-8 first-quarter assault, with Dylan Harper attacking the Atlanta defense off the dribble at will and Carter Bryant drilling two early threes off skip passes that exposed the Hawks' scrambling help rotations.",
          runScore: "22-8",
          momentum: "home",
          keyPlayer: "Dylan Harper",
          impact: "game-changing",
        },
        {
          quarter: "Q2",
          timestamp: "9:14",
          description: "Atlanta briefly steadied at the start of the second quarter with a 10-2 mini-run but San Antonio's defensive intensity — anchored by Harper's three steals converting directly into points — extinguished the Hawks' resistance before the halfway point of the period.",
          runScore: "10-2",
          momentum: "away",
          keyPlayer: "Kingston Flemings",
          impact: "notable",
        },
        {
          quarter: "Q3",
          timestamp: "4:00",
          description: "Devin Vassell's third quarter was essentially a one-man tour de force — he personally outscored Atlanta 14-9 across the third period, finishing with the night's best differential at +37 as reserves poured in and the Spurs' depth made the blowout complete.",
          runScore: "18-7",
          momentum: "home",
          keyPlayer: "Devin Vassell",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "San Antonio's 36-point demolition of Atlanta was less a basketball game and more a demonstration of what the league's best team looks like when every system is firing simultaneously. Dylan Harper ran the offense like a seasoned veteran, Stephon Castle brought relentless two-way energy, and Carter Bryant's 21 off the bench exposed the brutal depth differential between a 28-6 juggernaut and a road-weary Hawks squad that simply had nothing to offer. Kingston Flemings' -36 differential was not a reflection of personal failure — it was the natural consequence of being caught in the wrong building on the wrong night.",
    },
    {
      gameId: "MIN-GSW-20261227",
      teams: { home: "GSW", away: "MIN" },
      finalScore: { home: 105, away: 104 },
      swings: [
        {
          quarter: "Q3",
          timestamp: "2:18",
          description: "Minnesota seized control with a 16-4 third-quarter run, with Jaden McDaniels attacking Golden State's switching defense and Rudy Gobert converting two consecutive offensive rebound putbacks to open up an 11-point Wolves lead entering the fourth.",
          runScore: "16-4",
          momentum: "away",
          keyPlayer: "Rudy Gobert",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "3:44",
          description: "Curry and Lendeborg went on an extraordinary combined 18-6 run to erase the deficit entirely, with Curry threading a no-look lob to Lendeborg for a momentum-defining alley-oop that swung the Chase Center crowd into a frenzy and left Minnesota unable to call timeout quickly enough.",
          runScore: "18-6",
          momentum: "home",
          keyPlayer: "Stephen Curry",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Yaxel Lendeborg",
          team: "GSW",
          description: "Lendeborg converted a contested mid-range jumper over Gobert — the game's most improbable shot — to give Golden State their first lead with 1:12 remaining, announcing himself on the national stage in the most dramatic possible fashion.",
          timeRemaining: "1:12",
          winProbabilityShift: 34,
        },
        {
          player: "Stephen Curry",
          team: "GSW",
          description: "Curry iced the final possession by drawing a foul on a dribble-handoff action, converting both free throws with 22 seconds remaining to push the Warriors lead to two and effectively end Minnesota's comeback hopes.",
          timeRemaining: "0:22",
          winProbabilityShift: 28,
        },
        {
          player: "Jaden McDaniels",
          team: "MIN",
          description: "McDaniels drove baseline for a contested layup to cut the deficit to one with 8 seconds left but the Timberwolves could not get a foul call on the ensuing inbound play as the final buzzer ended their last gasp.",
          timeRemaining: "0:08",
          winProbabilityShift: -18,
        },
      ],
      narrative: "This was the kind of game that redefines careers — Minnesota dominated for three quarters, Gobert was immovable at 17 points and 14 rebounds, and the Timberwolves looked like the better team for 36 minutes. Then Curry and Lendeborg happened. The Warriors' combination erased an 11-point fourth-quarter deficit in under four minutes, culminating in Lendeborg's jaw-dropping mid-range make over Gobert — a shot that might be replayed all season — and Curry's clinical free-throw close that reminded everyone why Chase Center remains the most dangerous building in basketball when he's locked in.",
    },
    {
      gameId: "PHI-LAC-20261227",
      teams: { home: "LAC", away: "PHI" },
      finalScore: { home: 117, away: 119 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "5:22",
          description: "Brook Lopez caught fire from three in the second quarter, drilling four consecutive attempts to fuel an 18-6 Clippers run that gave Los Angeles a 10-point lead and momentarily silenced any Philadelphia offensive identity.",
          runScore: "18-6",
          momentum: "home",
          keyPlayer: "Brook Lopez",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "4:51",
          description: "Maxey shifted into another gear entirely, scoring 14 of Philadelphia's 19 fourth-quarter points across a 19-11 run that erased the Clippers' lead and swung the momentum irrevocably, drilling back-to-back threes off Embiid ball-screens to put the 76ers ahead for the first time since the first quarter.",
          runScore: "19-11",
          momentum: "away",
          keyPlayer: "Tyrese Maxey",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Tyrese Maxey",
          team: "PHI",
          description: "With Philadelphia trailing by 4 and 1:48 remaining, Maxey launched a contested step-back three over Keaton Wagler to cut the deficit to one — his sixth three of the game — in a moment of breathtaking individual brilliance that swung the entire building.",
          timeRemaining: "1:48",
          winProbabilityShift: 29,
        },
        {
          player: "Tyrese Maxey",
          team: "PHI",
          description: "Maxey converted his seventh three-pointer with 41 seconds remaining off a Embiid pin-down to give Philadelphia their first lead since the first quarter — the clutch shot of the night on the entire December 27 slate.",
          timeRemaining: "0:41",
          winProbabilityShift: 38,
        },
        {
          player: "Keaton Wagler",
          team: "LAC",
          description: "Wagler drove baseline for a layup to cut Philadelphia's lead to one with 14 seconds left, forcing a tense final inbound play, but VJ Edgecombe secured the ball and drew a foul to seal the road victory.",
          timeRemaining: "0:14",
          winProbabilityShift: -15,
        },
      ],
      narrative: "Tyrese Maxey did not simply shoot the Clippers dead — he surgically dismantled their game plan across the final six minutes in a performance that belonged in a different altitude. Seven three-pointers, 39 points, and the two most important shots of the game when every possession felt terminal. Brook Lopez's 21 points and Wagler's impressive 19 gave the Clippers every reason to believe heading into the fourth quarter, but Maxey in closing mode is a force that no 6-25 team has the defensive infrastructure to contain, and the Intuit Dome fell silent in the most decisive way possible.",
    },
    {
      gameId: "BRK-NYK-20261227",
      teams: { home: "NYK", away: "BRK" },
      finalScore: { home: 115, away: 106 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "6:14",
          description: "Brooklyn used aggressive full-court pressure to spark a 15-5 second-quarter run, temporarily taking a 3-point lead and generating five consecutive turnovers from a New York ballhandling group that looked rattled by the physicality of the rivalry atmosphere.",
          runScore: "15-5",
          momentum: "away",
          keyPlayer: "Jalen Brunson",
          impact: "notable",
        },
        {
          quarter: "Q3",
          timestamp: "4:33",
          description: "Brunson and Bridges took over simultaneously — a combined 24-point third quarter that functioned as a two-man offensive clinic, with Brunson's mid-post isolations and Bridges' off-ball cuts creating a rhythm the Nets could never disrupt and never double effectively.",
          runScore: "21-9",
          momentum: "home",
          keyPlayer: "Jalen Brunson",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "7:02",
          description: "Karl-Anthony Towns imposed his will in the fourth quarter with 9 points and three rebounds in the opening five minutes, extending New York's cushion to double digits and allowing Brunson to manage the game rather than create heroically down the stretch.",
          runScore: "14-7",
          momentum: "home",
          keyPlayer: "Karl-Anthony Towns",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "The Battle of New York was decided not by a single moment but by the third quarter — a 10-minute stretch of basketball where Brunson and Bridges demonstrated exactly why New York's dual-star model has become impossible to game-plan against in a single-game setting. Towns' 24-point, 13-rebound statement in the paint added a third dimension that Brooklyn's frontcourt simply couldn't match, and by the time the Nets reestablished their offensive footing in the fourth quarter, the deficit was already beyond retrieval. Madison Square Garden delivered the atmosphere and the Knicks delivered the result.",
    },
    {
      gameId: "MIL-ORL-20261227",
      teams: { home: "ORL", away: "MIL" },
      finalScore: { home: 113, away: 92 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "3:55",
          description: "Orlando's defensive structure forced six Milwaukee turnovers in the first quarter alone, with Anthony Black's lateral quickness generating a 14-4 run to open the game and establish the defensive tone that the Bucks — at 5-28 — simply had no capacity to disrupt.",
          runScore: "14-4",
          momentum: "home",
          keyPlayer: "Anthony Black",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "5:48",
          description: "Kasparas Jakucionis showed genuine individual brilliance with a personal 9-2 run in the third quarter, attacking the paint and distributing from the mid-post, briefly cutting Milwaukee's deficit to 11 before Orlando's depth wave ended the rally.",
          runScore: "9-2",
          momentum: "away",
          keyPlayer: "Kasparas Jakucionis",
          impact: "notable",
        },
        {
          quarter: "Q4",
          timestamp: "9:12",
          description: "Kevin Porter Jr. and Desmond Bane combined for 15 fourth-quarter points across an 18-7 run that ended any remaining Milwaukee resistance, with Wendell Carter Jr.'s +29 differential a testament to Orlando's complete dominance of the paint and transition game throughout.",
          runScore: "18-7",
          momentum: "home",
          keyPlayer: "Kevin Porter Jr.",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Milwaukee's 5-28 record is not a mirage and Orlando did nothing to let them forget it, dismantling the Bucks from the opening tip with a defensive intensity that exposed every weakness in a roster still searching for its identity. Kevin Porter Jr.'s 27-point command performance was complemented perfectly by Anthony Black's mature two-way showing and Bane's reliable scoring off the bench — a depth chart that the Bucks simply cannot compete with in their current state. Jakucionis's 16 points and 5 steals offered a brief glimpse of Milwaukee's future; the final margin represented their present.",
    },
    {
      gameId: "WAS-CLE-20261227",
      teams: { home: "CLE", away: "WAS" },
      finalScore: { home: 123, away: 104 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "8:31",
          description: "Donovan Mitchell erupted for 16 second-quarter points including five three-pointers, turning a close 3-point Cleveland lead into a commanding 18-point advantage by halftime as Washington's perimeter defense offered no resistance to his pull-up rhythm.",
          runScore: "22-8",
          momentum: "home",
          keyPlayer: "Donovan Mitchell",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "6:17",
          description: "Trae Young orchestrated a 16-6 Washington run in the third quarter — his vision and pace manipulation temporarily cutting the deficit to 10 — but Cleveland's Allen-Harden two-man game reasserted control before Young could build further momentum.",
          runScore: "16-6",
          momentum: "away",
          keyPlayer: "Trae Young",
          impact: "notable",
        },
      ],
      clutchPlays: [],
      narrative: "Donovan Mitchell's 34-point, 5-three second-quarter detonation was the kind of burst that makes opponents feel like there is simply no adjustable solution — Washington tried zone, tried switching, tried physical on-ball pressure, and Mitchell turned every wrinkle into an open look. James Harden's 29-point supporting act in one of his sharpest outings of the month gave Cleveland a clinical, two-pronged offensive attack that a 12-21 Washington side had no hope of containing. Trae Young's 24 points and 13 assists kept the final score respectable, but Anthony Davis's -27 differential told the truer story of an evening Washington would prefer to forget quickly.",
    },
    {
      gameId: "CHA-MIA-20261227",
      teams: { home: "MIA", away: "CHA" },
      finalScore: { home: 123, away: 129 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "7:44",
          description: "Miami built a 13-point second-quarter lead behind a Giannis Antetokounmpo-Bam Adebayo two-man game that bullied Charlotte's frontcourt into foul trouble, with Giannis converting three successive free-throw visits while Adebayo dominated the offensive glass.",
          runScore: "17-6",
          momentum: "home",
          keyPlayer: "Giannis Antetokounmpo",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "4:22",
          description: "Brandon Miller shifted the game's center of gravity entirely in the third quarter, scoring 16 of Charlotte's 36 third-quarter points and pulling the Hornets to within 2 entering the fourth in a performance that silenced the Kaseya Center crowd and exposed Miami's perimeter defense.",
          runScore: "36-24",
          momentum: "away",
          keyPlayer: "Brandon Miller",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "5:33",
          description: "Charlotte's bench depth proved decisive — Hannes Steinbach and Christian Anderson combined for 21 fourth-quarter points as the Hornets outscored Miami 38-27 in the final period, with Anderson's 6 assists generating easy looks that the Heat's tired rotation players simply couldn't recover to contest.",
          runScore: "38-27",
          momentum: "away",
          keyPlayer: "Hannes Steinbach",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Brandon Miller",
          team: "CHA",
          description: "Miller drove baseline and converted a difficult reverse layup over Adebayo to give Charlotte their first lead of the game with 3:14 remaining — a defining moment that validated every minute of his 33-point masterclass.",
          timeRemaining: "3:14",
          winProbabilityShift: 31,
        },
        {
          player: "Giannis Antetokounmpo",
          team: "MIA",
          description: "Giannis barged through two defenders for a thunderous dunk to cut the deficit to two with 1:28 remaining, but Charlotte immediately answered with a Grayson Allen corner three that extinguished Miami's last genuine comeback window.",
          timeRemaining: "1:28",
          winProbabilityShift: -22,
        },
      ],
      narrative: "Charlotte stole something truly special on the road Saturday night — overcoming a 13-point deficit against a Miami team that had every structural advantage and two All-NBA caliber players going at their very best. Giannis's 27 points and Adebayo's 26 would have been enough to win 95 out of 100 games; they ran into the rare 5. Brandon Miller's 33-point masterclass was the ignition but the Hornets' bench depth — Steinbach's +25, Anderson's remarkable +21 — was the engine that consumed Miami's depleted second unit in the fourth quarter and turned a likely Heat win into one of the season's most significant upsets.",
    },
    {
      gameId: "OKC-HOU-20261227",
      teams: { home: "HOU", away: "OKC" },
      finalScore: { home: 102, away: 119 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "9:03",
          description: "Nikola Topic's perfect 5-of-5 three-point shooting erupted in the second quarter, with OKC's ball movement generating open looks from the corners that Topic buried consecutively — a 19-8 Thunder run that turned a close game into a double-digit advantage Houston spent the rest of the night chasing.",
          runScore: "19-8",
          momentum: "away",
          keyPlayer: "Nikola Topic",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "6:11",
          description: "Alperen Sengun refused to let Houston fold, putting up 18 third-quarter points on an extraordinary individual effort that cut the deficit to 7 and briefly electrified Toyota Center — only for OKC's depth to swarm and outscore every Rocket not named Sengun for the final six minutes of the period.",
          runScore: "12-5",
          momentum: "home",
          keyPlayer: "Alperen Sengun",
          impact: "notable",
        },
      ],
      clutchPlays: [],
      narrative: "Alperen Sengun's 36-point, 18-rebound performance was an extraordinary individual statement — the kind of line that wins games most nights — but Oklahoma City's collective depth made it an exercise in beautiful futility. Jared McCain's 29 points, Topic's perfect three-point shooting, and Bennett Stirtz's 19-point-8-assist efficiency constructed a Thunder offense so multidimensional that Houston's supporting cast was perpetually overwhelmed. No other Rocket reached 20 points, and that arithmetic — combined with OKC's relentless rotational depth — made the final margin a fair accounting of the gap between these two programs right now.",
    },
    {
      gameId: "UTA-SAC-20261227",
      teams: { home: "SAC", away: "UTA" },
      finalScore: { home: 117, away: 122 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "5:17",
          description: "Sacramento opened explosively with Darius Acuff Jr. off the bench dropping 18 first-quarter points in a performance that stunned Utah and gave the Kings a 14-point lead before Keyonte George began orchestrating the visitors' response.",
          runScore: "18-7",
          momentum: "home",
          keyPlayer: "Darius Acuff Jr.",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "3:41",
          description: "Keyonte George's 14-assist orchestration reached its peak in the third quarter — his vision finding Markkanen on five consecutive possessions for a 22-9 Utah run that erased Sacramento's lead entirely and gave the Jazz their first advantage since the opening minutes.",
          runScore: "22-9",
          momentum: "away",
          keyPlayer: "Keyonte George",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "5:55",
          description: "Domantas Sabonis was magnificent in the fourth quarter — 10 points, 4 rebounds and 4 assists in a valiant individual effort — but Utah's ball movement and Markkanen's six three-pointers provided just enough cushion for the Jazz to survive Sacramento's late charge.",
          runScore: "14-11",
          momentum: "away",
          keyPlayer: "Lauri Markkanen",
          impact: "significant",
        },
      ],
      clutchPlays: [
        {
          player: "Lauri Markkanen",
          team: "UTA",
          description: "Markkanen buried his sixth three-pointer — a step-back look off a Keyonte George drive-and-kick with 2:33 remaining — to push Utah's lead to 7 and serve as the decisive shot in a 5-point Utah road win.",
          timeRemaining: "2:33",
          winProbabilityShift: 33,
        },
        {
          player: "Darius Acuff Jr.",
          team: "SAC",
          description: "Acuff Jr. drove and finished through contact for a three-point play to cut the deficit to 4 with 48 seconds left, triggering a Sacramento foul-game, but Utah's free-throw conversion closed the door.",
          timeRemaining: "0:48",
          winProbabilityShift: -14,
        },
      ],
      narrative: "Darius Acuff Jr.'s 37-point bench explosion was the kind of performance that Sacramento needed someone — anyone — to replicate from every other position on the floor, and that was precisely the problem. Keyonte George's 14-assist distribution was the most surgical playmaking display on the entire December 27 slate, finding Markkanen repeatedly for the six three-pointers that proved Utah's offensive backbone. Sabonis's 25-12-7 effort was immense but wasted in a loss that continued to define Sacramento's bewildering 4-26 season — a team somehow producing star-level individual performances and nothing resembling cohesion.",
    },
    {
      gameId: "POR-DET-20261227",
      teams: { home: "DET", away: "POR" },
      finalScore: { home: 104, away: 97 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "6:28",
          description: "Kevin Huerter caught fire from three in the second quarter, drilling three consecutive attempts within two minutes to fuel an 18-7 Detroit run that opened up a double-digit lead and neutralized Portland's mid-range-heavy offensive scheme.",
          runScore: "18-7",
          momentum: "home",
          keyPlayer: "Kevin Huerter",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "4:14",
          description: "Toumani Camara's sustained brilliance — 24 points, 11 rebounds and 6-of-14 from three — produced a 15-5 Portland run that cut Detroit's lead to four, but Ausar Thompson's 15-rebound, 9-assist quiet masterpiece maintained just enough structural advantage for the Pistons.",
          runScore: "15-5",
          momentum: "away",
          keyPlayer: "Toumani Camara",
          impact: "notable",
        },
        {
          quarter: "Q4",
          timestamp: "7:11",
          description: "Paul Reed's physical dominance in the fourth quarter — back-to-back offensive rebounds converted into second-chance points and two critical blocks on Portland's most dangerous drives — sealed Detroit's win and limited whatever closing momentum Ja Morant's 12-point, below-par showing had left available.",
          runScore: "13-7",
          momentum: "home",
          keyPlayer: "Paul Reed",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Detroit's win over Portland was workmanlike in the best possible sense — Huerter provided the three-point ignition, Reed was an immovable physical presence on both ends, and Ausar Thompson's near-triple-double in rebounds and assists was the kind of complete performance that rarely makes headlines but always wins games. The story the Pistons will quietly note is Ja Morant's 12-point showing — well below his standard — a testament to Detroit's defensive attention that limited Portland's primary creator to ineffective mid-range attempts throughout. Camara's 24-11 effort deserved a better fate in what was ultimately a game decided by which team imposed their will in the paint.",
    },
  ],
};