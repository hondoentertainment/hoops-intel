// Momentum Engine — Real-time narrative momentum shifts
// Last updated: December 15, 2026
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
  generatedDate: "2026-12-15",
  date: "December 15, 2026",
  gameOfTheNight: "GSW-MEM-20261214",
  topClutchPerformer: {
    player: "Cedric Coward",
    team: "MEM",
    clutchRating: 97,
    description: "Coward authored the defining clutch sequence of the night, scoring 11 of Memphis's final 14 points to repel every Stephen Curry counter-punch and seal a historic 44-point performance against the best shooter alive.",
  },
  games: [
    {
      gameId: "GSW-MEM-20261214",
      teams: { home: "MEM", away: "GSW" },
      finalScore: { home: 135, away: 129 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "5:14",
          description: "Stephen Curry erupted for three consecutive threes to swing a 7-point Memphis lead into a 4-point Golden State advantage, silencing FedExForum and forcing Memphis into an early timeout.",
          runScore: "13-2 GSW run",
          momentum: "away",
          keyPlayer: "Stephen Curry",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "3:28",
          description: "Cedric Coward answered Curry's second-half burst with back-to-back pull-up jumpers and a mid-range floater, sparking an 11-3 Memphis run that restored a 9-point home cushion entering the fourth.",
          runScore: "11-3 MEM run",
          momentum: "home",
          keyPlayer: "Cedric Coward",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "2:51",
          description: "Curry's step-back three cut the deficit to 4 and had Golden State within striking distance, but Coward immediately responded with a coast-to-coast layup and a pull-up three on consecutive possessions to push Memphis back to a 9-point lead and extinguish the comeback.",
          runScore: "8-3 MEM run",
          momentum: "home",
          keyPlayer: "Cedric Coward",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Cedric Coward",
          team: "MEM",
          description: "Back-to-back field goals — a driving layup then a stepback three — answered Curry's late three and effectively ended Golden State's final meaningful rally, pushing the lead to 9 with under two minutes remaining.",
          timeRemaining: "2:51",
          winProbabilityShift: 28,
        },
        {
          player: "Stephen Curry",
          team: "GSW",
          description: "Curl off a double screen and instantaneous release on a step-back three cut the deficit to 4 and had the Warriors within a single possession, sending the Toyota Center into chaos before Coward's response.",
          timeRemaining: "3:09",
          winProbabilityShift: -18,
        },
        {
          player: "Cam Spencer",
          team: "MEM",
          description: "Spencer picked Curry's pocket in the backcourt and pushed ahead for an uncontested layup, converting a would-be GSW possession into an instant 4-point swing in the final minute.",
          timeRemaining: "0:58",
          winProbabilityShift: 15,
        },
      ],
      narrative: "This was a collision of generational scorers — Curry's 40 points would have toppled any other opponent on any other night, but Cedric Coward simply refused to let the moment belong to anyone else. The final five minutes was a chess match played at lightning speed, Curry probing every defensive gap only to find Coward already waiting on the other end. Memphis's 18-9 record now carries the weight of a legitimate contender, and Coward's name belongs in every Breakout Player conversation in basketball.",
    },
    {
      gameId: "MIL-DAL-20261214",
      teams: { home: "DAL", away: "MIL" },
      finalScore: { home: 119, away: 104 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "4:02",
          description: "Cooper Flagg orchestrated a flawless 14-4 Dallas opening burst — distributing to Gafford twice in the paint and hitting a mid-range pull-up himself — establishing a tone Milwaukee's undersized lineup could never match.",
          runScore: "14-4 DAL run",
          momentum: "home",
          keyPlayer: "Cooper Flagg",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "7:11",
          description: "Ryan Rollins rattled off 9 straight Milwaukee points to trim a 15-point Dallas lead to 6, briefly giving the Bucks life and prompting a Mavericks timeout to settle Flagg's unit.",
          runScore: "9-2 MIL run",
          momentum: "away",
          keyPlayer: "Ryan Rollins",
          impact: "notable",
        },
        {
          quarter: "Q3",
          timestamp: "2:44",
          description: "Flagg responded to Milwaukee's rally with a devastating 11-assist stretch across nine minutes — threading a lob to Gafford, finding Risacher in the corner twice, and scoring himself — rebuilding the lead to 17 before the fourth.",
          runScore: "15-4 DAL run",
          momentum: "home",
          keyPlayer: "Cooper Flagg",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "Cooper Flagg didn't just win this game — he conducted it. His 11 assists, the highest single-game total by any rookie this season, reflected a basketball intelligence that rendered Milwaukee's defensive schemes obsolete inside twenty minutes. Gafford feasted, Risacher found rhythm, and the Mavericks looked like a team being guided by someone who has played ten NBA seasons in a 19-year-old's body.",
    },
    {
      gameId: "PHI-ORL-20261214",
      teams: { home: "ORL", away: "PHI" },
      finalScore: { home: 133, away: 101 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "6:33",
          description: "Orlando opened with a 16-4 blitz, Black burying two early threes and Bitadze controlling the glass completely, overwhelming a Philadelphia team that had no answer for the Magic's pace and spacing.",
          runScore: "16-4 ORL run",
          momentum: "home",
          keyPlayer: "Anthony Black",
          impact: "game-changing",
        },
        {
          quarter: "Q2",
          timestamp: "9:01",
          description: "Joel Embiid asserted himself at the start of the second quarter with 7 consecutive points, briefly steadying Philadelphia and cutting the deficit to single digits before Orlando's defense stiffened.",
          runScore: "7-2 PHI run",
          momentum: "away",
          keyPlayer: "Joel Embiid",
          impact: "notable",
        },
        {
          quarter: "Q3",
          timestamp: "4:19",
          description: "Jalen Suggs and Black traded highlight plays across a blistering 18-6 third-quarter run that turned a manageable 18-point halftime deficit into a 30-point rout, effectively ending any hope of a Philadelphia comeback.",
          runScore: "18-6 ORL run",
          momentum: "home",
          keyPlayer: "Jalen Suggs",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "Philadelphia flew into Orlando with a winning record and left in ruins, dismantled by a Magic team that is quietly assembling one of the East's most dangerous units without its star forward. The differential numbers told the story with cruel precision — Bitadze at +29, Suggs at +25, Embiid at -22 — a franchise-level gap in team cohesion playing out in real time. Orlando's three-game winning streak without Banchero is not a storyline anymore; it is a warning.",
    },
    {
      gameId: "WAS-BOS-20261214",
      teams: { home: "BOS", away: "WAS" },
      finalScore: { home: 134, away: 103 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "5:48",
          description: "Baylor Scheierman connected on three consecutive three-pointers to open a 19-6 Boston run, with the Celtics' shooting depth rendering Washington's switching scheme completely inoperable from the opening tip.",
          runScore: "19-6 BOS run",
          momentum: "home",
          keyPlayer: "Baylor Scheierman",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "8:14",
          description: "Luka Garza came off the bench and immediately scored 8 points in four minutes, capping a 14-4 third-quarter burst that turned a comfortable lead into a rout and emptied Washington's bench by the midway point.",
          runScore: "14-4 BOS run",
          momentum: "home",
          keyPlayer: "Luka Garza",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Boston didn't need a clutch performance because Boston never needed to be clutch — this was a systematic dismantling by a team with too many shooters, too much depth, and zero mercy for a Washington squad still searching for structural identity. Scheierman's 25-14-5 line announced a player ready to be a cornerstone, and Garza off the bench provided an exclamation point that underscored just how many reliable contributors the Celtics can deploy. At 18-8, Boston is precisely what everyone expected them to be.",
    },
    {
      gameId: "MIA-CHI-20261214",
      teams: { home: "CHI", away: "MIA" },
      finalScore: { home: 120, away: 125 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "6:22",
          description: "Norman Powell erupted for 12 second-quarter points to give Chicago a 7-point halftime lead, with his pull-up threes over Giannis seemingly unsolvable and the United Center buzzing with upset energy.",
          runScore: "12-4 CHI run",
          momentum: "home",
          keyPlayer: "Norman Powell",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "7:03",
          description: "Giannis and Davion Mitchell combined to orchestrate a 15-5 Miami run that erased Chicago's fourth-quarter lead, Mitchell's 14 assists ensuring ball movement never stalled as the Heat ground Chicago's defensive rotations into dust.",
          runScore: "15-5 MIA run",
          momentum: "away",
          keyPlayer: "Davion Mitchell",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "1:44",
          description: "Bam Adebayo converted a mid-post turnaround and drew a foul for a three-point play to push Miami's lead to 7 when Chicago had trimmed it to 4, delivering the decisive blow against Powell's one-man assault.",
          runScore: "5-1 MIA run",
          momentum: "away",
          keyPlayer: "Bam Adebayo",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Bam Adebayo",
          team: "MIA",
          description: "Post-entry turnaround jumper drawn into contact converted as a three-point play, extending the Miami lead to 7 with under two minutes remaining and deflating Chicago's last legitimate comeback window.",
          timeRemaining: "1:44",
          winProbabilityShift: 24,
        },
        {
          player: "Norman Powell",
          team: "CHI",
          description: "Step-back three over Giannis's contest cut the Miami lead to 4 with 2:11 remaining, keeping Chicago alive and setting up a frantic final two minutes at the United Center.",
          timeRemaining: "2:11",
          winProbabilityShift: -14,
        },
        {
          player: "Davion Mitchell",
          team: "MIA",
          description: "No-look lob to Giannis in transition off a Chicago turnover extended the Miami lead to 6 with 3:30 remaining, a momentum play as much as a basketball play that punctuated the Heat's fourth-quarter command.",
          timeRemaining: "3:30",
          winProbabilityShift: 18,
        },
      ],
      narrative: "Norman Powell gave Chicago everything — 34 points, shot-making over the league's best defender, sheer will in front of a crowd desperate for it — and it still wasn't enough because Miami's ball movement is a structural weapon that isolates and exhausts any defense. Davion Mitchell's 14 assists were a masterclass in pace control, feeding a Giannis who didn't need to be great, just present, while Adebayo absorbed every Chicago run and converted the decisive possession. The Heat at 17-8 are winning ugly, efficiently, and without apology.",
    },
    {
      gameId: "NYK-HOU-20261214",
      teams: { home: "HOU", away: "NYK" },
      finalScore: { home: 107, away: 113 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "4:17",
          description: "Mikal Bridges connected on three straight threes across a 13-4 New York run to wrest the momentum from Houston, whose perimeter defense had no answer for Bridges' catch-and-shoot efficiency off movement screens.",
          runScore: "13-4 NYK run",
          momentum: "away",
          keyPlayer: "Mikal Bridges",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "5:55",
          description: "Amen Thompson took over inside with 8 consecutive points — two dunks and a mid-range — to tie the game at 85 and swing Toyota Center's energy back toward Houston, with Durant facilitating rather than scoring.",
          runScore: "10-3 HOU run",
          momentum: "home",
          keyPlayer: "Amen Thompson",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "3:12",
          description: "Bridges hit his sixth three of the night — a corner catch off a Brunson drive-and-kick with Houston scrambling — to give New York a 6-point lead they never relinquished, punctuating an efficiency masterpiece.",
          runScore: "9-3 NYK run",
          momentum: "away",
          keyPlayer: "Mikal Bridges",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Mikal Bridges",
          team: "NYK",
          description: "Corner three off a Brunson drive-and-kick, sixth make of the night from deep, extended New York's lead to 6 with 3:12 remaining and effectively answered Houston's last serious push for the lead.",
          timeRemaining: "3:12",
          winProbabilityShift: 22,
        },
        {
          player: "Kevin Durant",
          team: "HOU",
          description: "Isolation mid-range over Anunoby with 2:40 left trimmed the deficit to 4 and represented Houston's best late-game response, but the Rockets couldn't generate a stop on the ensuing possession.",
          timeRemaining: "2:40",
          winProbabilityShift: -11,
        },
      ],
      narrative: "Houston's loss was a perimeter shooting autopsy — when you can't match a 6-of-10 three-point performance from a single player and your own attempts from deep go cold, the math becomes irrecoverable. Bridges was not spectacular in the LeBron sense, he was spectacularly efficient, moving without the ball, catching in rhythm, and punishing every rotation mistake Houston made. The Rockets fall to 19-7 and must reconcile their defensive identity against elite perimeter scorers before the schedule tightens.",
    },
    {
      gameId: "ATL-PHX-20261214",
      teams: { home: "PHX", away: "ATL" },
      finalScore: { home: 124, away: 106 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "7:02",
          description: "Devin Booker scored 11 first-quarter points and Collin Gillespie hit two early threes to establish a 17-6 Phoenix opening, forcing Atlanta into a reactive posture they never escaped.",
          runScore: "17-6 PHX run",
          momentum: "home",
          keyPlayer: "Devin Booker",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "6:11",
          description: "Gillespie continued his eruption with three more threes in the third quarter while Maluach blocked two consecutive Atlanta drives, completing a decisive 16-5 run that made the final score feel generous toward the Hawks.",
          runScore: "16-5 PHX run",
          momentum: "home",
          keyPlayer: "Collin Gillespie",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "Phoenix finally looked like the team they were projected to be, with Booker commanding the offense and an unexpected contribution from Gillespie — 25 points on 7-of-11 from three off the bench — providing the kind of depth the Suns have lacked all December. Atlanta's 15-10 record reflects a team that beats lesser competition without issue but wilts when a cohesive opponent shows up with a functioning system. The Suns at 11-14 needed this validation, and the margin of victory suggests they found something worth building on.",
    },
    {
      gameId: "MIN-UTA-20261214",
      teams: { home: "UTA", away: "MIN" },
      finalScore: { home: 115, away: 119 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "8:33",
          description: "LaMelo Ball hit four threes in a six-minute stretch to open a 14-point Minnesota lead, with his off-the-dribble creation from the logo level rendering Utah's coverage schemes embarrassingly inadequate.",
          runScore: "14-4 MIN run",
          momentum: "away",
          keyPlayer: "LaMelo Ball",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "4:44",
          description: "Keyonte George and Ace Bailey combined for 14 unanswered Utah points to trim the deficit to 2, electrifying Delta Center and forcing Minnesota to burn both remaining timeouts inside four minutes.",
          runScore: "14-3 UTA run",
          momentum: "home",
          keyPlayer: "Keyonte George",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "2:08",
          description: "Jaden McDaniels delivered back-to-back defensive stops and finished a putback off his own miss to restore a 5-point Minnesota lead, stabilizing a road game that had nearly slipped away on the Jazz's fourth-quarter surge.",
          runScore: "7-3 MIN run",
          momentum: "away",
          keyPlayer: "Jaden McDaniels",
          impact: "significant",
        },
      ],
      clutchPlays: [
        {
          player: "LaMelo Ball",
          team: "MIN",
          description: "Hesitation three off the dribble from the logo over a closeout extended Minnesota's lead to 7 with 2:55 remaining just as Utah had trimmed it to 2, a backbreaker of a shot that re-established command.",
          timeRemaining: "2:55",
          winProbabilityShift: 21,
        },
        {
          player: "Keyonte George",
          team: "UTA",
          description: "Floater in traffic over McDaniels cut the Minnesota lead to 2 with 3:14 remaining, completing a remarkable Utah fourth-quarter rally and setting up the game's most tense sequence.",
          timeRemaining: "3:14",
          winProbabilityShift: -16,
        },
        {
          player: "Jaden McDaniels",
          team: "MIN",
          description: "Offensive rebound and putback with 2:08 left restored a 5-point lead and provided the defensive backbone Minnesota needed to survive Utah's most dangerous run of the night.",
          timeRemaining: "2:08",
          winProbabilityShift: 17,
        },
      ],
      narrative: "Utah refused to let the league's second-best team sleepwalk through Salt Lake City, pushing Minnesota to the absolute limit and demonstrating that the Jazz's young core — George, Bailey, Hayes — can manufacture chaos against anyone on a given night. LaMelo's 7-of-12 from three was the difference-making output Minnesota needed, but it was McDaniels' gritty fourth-quarter physicality that actually sealed the win. The Timberwolves escape at 20-7, and Utah earns nothing in the standings but everything in the narrative.",
    },
    {
      gameId: "NOP-LAL-20261214",
      teams: { home: "LAL", away: "NOP" },
      finalScore: { home: 111, away: 103 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "5:19",
          description: "Zion Williamson bullied his way to 8 consecutive points against Kessler, pulling New Orleans even at halftime and shifting crypto.com Arena's confidence into unease as Los Angeles couldn't stop his relentless interior attacks.",
          runScore: "10-3 NOP run",
          momentum: "away",
          keyPlayer: "Zion Williamson",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "3:44",
          description: "Austin Reaves ran back-to-back pick-and-roll actions to perfection — a floater over the hedge and a lob to Kessler — opening a 9-2 Lakers run that broke the game open after New Orleans had stayed within 4 entering the final frame.",
          runScore: "9-2 LAL run",
          momentum: "home",
          keyPlayer: "Austin Reaves",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Austin Reaves",
          team: "LAL",
          description: "Pick-and-roll floater over the New Orleans hedge extended the Lakers lead to 8 with 3:44 remaining, the culmination of a relentless fourth-quarter pace manipulation that the Pelicans' defense simply couldn't solve.",
          timeRemaining: "3:44",
          winProbabilityShift: 23,
        },
        {
          player: "Walker Kessler",
          team: "LAL",
          description: "Back-to-back shot blocks on Zion Williamson mid-paint drives within 90 seconds effectively neutralized New Orleans' last viable offensive weapon and flipped momentum irreversibly toward Los Angeles.",
          timeRemaining: "4:11",
          winProbabilityShift: 19,
        },
      ],
      narrative: "Austin Reaves is quietly building one of the league's most underappreciated point guard resumes, and his 10-assist performance against New Orleans was a clinic in late-game process — slowing the pace, running his actions repeatedly until the defense broke, then delivering the precise pass or floater the moment demanded. Walker Kessler's 6-block night provided the defensive architecture that made Reaves' orchestration sustainable. The Lakers at 19-6 keep winning games they're expected to win, and that disciplined consistency is the hallmark of a serious title contender.",
    },
    {
      gameId: "TOR-CHA-20261214",
      teams: { home: "CHA", away: "TOR" },
      finalScore: { home: 110, away: 99 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "7:44",
          description: "Brandon Miller connected on two midrange jumpers and a three in a 90-second stretch to open a 13-point Charlotte lead, exploiting Toronto's perimeter coverage breakdowns with the methodical efficiency that makes him so difficult to gameplan against.",
          runScore: "11-3 CHA run",
          momentum: "home",
          keyPlayer: "Brandon Miller",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "5:02",
          description: "Scottie Barnes scored 9 fourth-quarter points to trim the deficit to 5 and briefly give Toronto a pulse, but Charlotte's bench — led by Christian Anderson's three-point shooting — answered every Raptors push with a timely make.",
          runScore: "9-3 TOR run",
          momentum: "away",
          keyPlayer: "Scottie Barnes",
          impact: "notable",
        },
        {
          quarter: "Q4",
          timestamp: "2:17",
          description: "Coby White drove past Quickley and drew a foul, converting both free throws to push Charlotte's lead back to 9 with under two and a half minutes remaining, closing the door on Toronto's comeback attempt and securing the win.",
          runScore: "5-1 CHA run",
          momentum: "home",
          keyPlayer: "Coby White",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Charlotte needed this — a clean, convincing home win over a team with a pulse, executed with contributions up and down the roster rather than leaning on a single hero. Miller's mid-range mastery and Anderson's bench precision created a balanced offensive profile that Toronto's perimeter defense, gutted by Quickley and Walter's combined 0-for-11 from three, could never compensate for. At 7-17, the Hornets won't set the world on fire with this result, but they snapped a losing skid and re-established home court as a legitimate challenge.",
    },
    {
      gameId: "BRK-DET-20261214",
      teams: { home: "DET", away: "BRK" },
      finalScore: { home: 106, away: 108 },
      swings: [
        {
          quarter: "Q3",
          timestamp: "6:28",
          description: "Mikel Brown Jr. orchestrated a 12-3 Brooklyn run with 6 assists across eight minutes, transforming a 10-point Detroit lead into a 1-point deficit and shifting Little Caesars Arena from confident to anxious.",
          runScore: "12-3 BRK run",
          momentum: "away",
          keyPlayer: "Mikel Brown Jr.",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "4:33",
          description: "Daniss Jenkins hit back-to-back threes to restore a 7-point Detroit lead and momentarily recapture the energy Brown Jr. had drained from the building, bringing Detroit's home crowd back into the game.",
          runScore: "10-4 DET run",
          momentum: "home",
          keyPlayer: "Daniss Jenkins",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "0:41",
          description: "Julius Randle posted up Isaiah Joe, drew the contact, and converted two free throws to give Brooklyn a 1-point lead with 41 seconds remaining — the decisive possession in the night's biggest upset.",
          runScore: "4-2 BRK run",
          momentum: "away",
          keyPlayer: "Julius Randle",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Julius Randle",
          team: "BRK",
          description: "Post-up against Isaiah Joe, absorbing contact and converting both free throws with 41 seconds left to give Brooklyn a 1-point lead that became the winning margin, the defining moment in a stunning road upset.",
          timeRemaining: "0:41",
          winProbabilityShift: 34,
        },
        {
          player: "Mikel Brown Jr.",
          team: "BRK",
          description: "Crossover pull-up jumper to tie the game with 1:28 remaining capped a brilliant fourth-quarter performance and set the stage for Randle's decisive free throws in the game's final minute.",
          timeRemaining: "1:28",
          winProbabilityShift: 22,
        },
        {
          player: "Daniss Jenkins",
          team: "DET",
          description: "Back-to-back corner threes in the fourth quarter briefly restored a 7-point Detroit lead and represented the Pistons' best chance to control the game's closing minutes before Brooklyn's final surge.",
          timeRemaining: "4:33",
          winProbabilityShift: -19,
        },
      ],
      narrative: "Nobody predicted Brooklyn would walk into Little Caesars Arena and hand a 15-10 Detroit team a loss that felt like a gut punch, but Mikel Brown Jr. and Julius Randle scripted the night's most compelling drama without anyone watching. Brown Jr.'s second-half playmaking obliterated a 10-point deficit and his fourth-quarter composure set the table perfectly for Randle's cold-blooded closing free throws. Detroit at 15-10 will not spiral from one result, but losing to a 9-16 Brooklyn squad at home in a game you led by double digits should demand a thorough film session.",
    },
  ],
};