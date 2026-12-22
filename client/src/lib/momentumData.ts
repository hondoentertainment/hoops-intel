// Momentum Engine — Real-time narrative momentum shifts
// Last updated: December 22, 2026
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
  generatedDate: "2026-12-22",
  date: "December 22, 2026",
  gameOfTheNight: "IND-LAL-20261221",
  topClutchPerformer: {
    player: "Luka Doncic",
    team: "LAL",
    clutchRating: 97,
    description: "Luka authored one of the season's defining clutch sequences — 11 of his 39 points came in the final 3 minutes, including the go-ahead layup with 18 seconds left that proved to be the margin in a one-possession thriller over Indiana.",
  },
  games: [
    {
      gameId: "IND-LAL-20261221",
      teams: { home: "LAL", away: "IND" },
      finalScore: { home: 109, away: 108 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "5:14",
          description: "Indiana ripped off a 14-3 run to erase a seven-point Laker lead, with Aaron Nesmith drilling back-to-back threes to flip the advantage to the Pacers.",
          runScore: "14-3",
          momentum: "away",
          keyPlayer: "Aaron Nesmith",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "3:28",
          description: "Walker Kessler took over in the paint, scoring eight straight LA points on tip-ins and drop-step finishes to push the Lakers back ahead by nine.",
          runScore: "10-2",
          momentum: "home",
          keyPlayer: "Walker Kessler",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "2:05",
          description: "Pascal Siakam answered with five unanswered — a mid-range jumper and a three-point play — cutting the deficit to one and setting up a frantic finish at Crypto.com Arena.",
          runScore: "5-0",
          momentum: "away",
          keyPlayer: "Pascal Siakam",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Luka Doncic",
          team: "LAL",
          description: "Luka attacked the paint off a pick-and-roll and converted a lefty floater over Siakam's outstretched hand to give LA the lead for good, 109-107, with 18 seconds remaining.",
          timeRemaining: "0:18",
          winProbabilityShift: 42,
        },
        {
          player: "Aaron Nesmith",
          team: "IND",
          description: "Nesmith caught and fired a corner three with 6 seconds left that rimmed in and out, leaving Indiana one possession short of a road upset.",
          timeRemaining: "0:06",
          winProbabilityShift: -38,
        },
        {
          player: "Austin Reaves",
          team: "LAL",
          description: "Reaves calmly knocked down both free throws with 44 seconds left to push the lead to three and force Indiana to need a three-pointer to tie.",
          timeRemaining: "0:44",
          winProbabilityShift: 21,
        },
      ],
      narrative: "This was an instant classic that had everything — a dominant Kessler interior presence, Nesmith heating up beyond the arc, and Luka Doncic saving his best for the final two minutes. The Pacers had every chance to steal one on the road but fell a single possession short as LA's 23-6 record reflects just how good they are in these moments. The floater Luka made over Siakam with 18 seconds left was equal parts audacious and inevitable.",
    },
    {
      gameId: "PHX-MIN-20261221",
      teams: { home: "MIN", away: "PHX" },
      finalScore: { home: 113, away: 119 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "7:02",
          description: "LaMelo Ball caught fire from deep, connecting on three consecutive threes to open a 12-point Minnesota lead and silence the Phoenix bench.",
          runScore: "13-2",
          momentum: "home",
          keyPlayer: "LaMelo Ball",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "4:19",
          description: "Devin Booker responded with a stunning 17-point quarter of his own, erasing the deficit entirely and swinging momentum to Phoenix heading into the fourth.",
          runScore: "19-6",
          momentum: "away",
          keyPlayer: "Devin Booker",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "3:45",
          description: "Miles Bridges hit back-to-back threes off Booker kick-outs to push the Phoenix lead to ten and effectively end Minnesota's chances of a home comeback.",
          runScore: "10-3",
          momentum: "away",
          keyPlayer: "Miles Bridges",
          impact: "significant",
        },
      ],
      clutchPlays: [
        {
          player: "Devin Booker",
          team: "PHX",
          description: "Booker split a double-team, pulled up from the elbow, and drained a mid-range jumper to restore a five-point lead with 2:12 left and drain the clock on Minnesota's comeback attempt.",
          timeRemaining: "2:12",
          winProbabilityShift: 29,
        },
        {
          player: "LaMelo Ball",
          team: "MIN",
          description: "LaMelo buried a step-back three to cut the deficit to four with 1:30 left and briefly reignited Target Center, but it was Phoenix's last moment of real danger.",
          timeRemaining: "1:30",
          winProbabilityShift: -18,
        },
      ],
      narrative: "This was a duel of generational scorers, with LaMelo's first-half brilliance giving Minnesota the platform for a potential statement win — only for Booker to methodically dismantle it with one of the great individual third quarters of the season. Phoenix's ability to absorb a double-digit hole and come out the other side reflects a maturity that wasn't always present from this group. Minnesota's third home loss of the season and all three have felt avoidable.",
    },
    {
      gameId: "MIL-SAS-20261221",
      teams: { home: "SAS", away: "MIL" },
      finalScore: { home: 118, away: 103 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "3:11",
          description: "Dylan Harper and Stephon Castle combined for 18 first-quarter points on five consecutive possessions, forcing Milwaukee into an early timeout as San Antonio jumped out 28-14.",
          runScore: "18-4",
          momentum: "home",
          keyPlayer: "Dylan Harper",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "6:44",
          description: "Carter Bryant added four steals and a three-pointer in a two-minute span that turned a 12-point San Antonio lead into a 22-point blowout and extinguished any Milwaukee hope.",
          runScore: "14-2",
          momentum: "home",
          keyPlayer: "Carter Bryant",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "San Antonio's backcourt trio of Harper, Castle, and Bryant was simply suffocating — Milwaukee had no answer for the Spurs' combination of shot creation and defensive activity, particularly Bryant's five-steal night that produced transition buckets at every turn. At 25-6, San Antonio continues to look like the best team in the West on most nights. Milwaukee's 5-26 record is a stark reminder of how much this franchise still has to build.",
    },
    {
      gameId: "CHI-MIA-20261221",
      teams: { home: "MIA", away: "CHI" },
      finalScore: { home: 128, away: 122 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "4:33",
          description: "Norman Powell erupted for 14 second-quarter points on three threes and a pull-up jumper, single-handedly dragging Chicago back from a ten-point hole to within two.",
          runScore: "17-6",
          momentum: "away",
          keyPlayer: "Norman Powell",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "5:20",
          description: "Miami's frontcourt of Giannis and Adebayo took over in the fourth, combining for 14 of Miami's first 18 fourth-quarter points to push the lead back to double digits.",
          runScore: "14-4",
          momentum: "home",
          keyPlayer: "Giannis Antetokounmpo",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Norman Powell",
          team: "CHI",
          description: "Powell hit a contested pull-up three with the shot clock expiring to cut Miami's lead to four with 2:50 left, capping a career-best 40-point night with his most difficult make.",
          timeRemaining: "2:50",
          winProbabilityShift: -22,
        },
        {
          player: "Bam Adebayo",
          team: "MIA",
          description: "Adebayo sealed the win with an and-one finish over Nic Claxton in the paint, extending Miami's lead to seven with 1:48 remaining and drawing a roar from Kaseya Center.",
          timeRemaining: "1:48",
          winProbabilityShift: 31,
        },
      ],
      narrative: "Norman Powell gave everything he had in a historic 40-point individual effort, but Miami's frontcourt depth was simply a size too large for Chicago to overcome. Giannis and Adebayo playing together remains one of the Eastern Conference's most imposing combinations, and their fourth-quarter dominance was the difference. The Bulls will wonder what could have been with a little more help around Powell on a night he deserved to be on the winning side.",
    },
    {
      gameId: "DEN-LAC-20261221",
      teams: { home: "LAC", away: "DEN" },
      finalScore: { home: 88, away: 126 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "4:00",
          description: "Jokic orchestrated an 18-5 Denver opening run with four assists in the first six minutes, exposing LA's defensive rotations and setting the tone for a dominant night.",
          runScore: "18-5",
          momentum: "away",
          keyPlayer: "Nikola Jokic",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "8:00",
          description: "Denver opened the second half on a 16-4 run to push the lead past 30, with Rui Hachimura burying two threes in transition to officially end any competitive drama.",
          runScore: "16-4",
          momentum: "away",
          keyPlayer: "Rui Hachimura",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "There was nothing competitive about this one after the opening minutes — Denver's offensive system, with Jokic pulling strings at the elbows, was too precise and too varied for a 5-23 Clippers team that had no answers defensively. Jamal Murray's +33 differential tells the story of how lopsided this contest was, even on a relatively quiet scoring night for the point guard. The Clippers' rebuild remains a long and painful process.",
    },
    {
      gameId: "SAC-ORL-20261221",
      teams: { home: "ORL", away: "SAC" },
      finalScore: { home: 136, away: 103 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "6:15",
          description: "Desmond Bane connected on four threes in a six-minute stretch to turn a close game into a 19-point Orlando lead, shooting with pinpoint accuracy from the corners and above the break.",
          runScore: "22-7",
          momentum: "home",
          keyPlayer: "Desmond Bane",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "5:00",
          description: "Jalen Suggs added a playmaking clinic — four assists and eight points in five minutes — as Orlando's lead ballooned beyond 30 and the sellout crowd at Kia Center settled in to enjoy the show.",
          runScore: "16-5",
          momentum: "home",
          keyPlayer: "Jalen Suggs",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Bane's 7-of-9 night from three was the kind of shooting performance that makes opposing coaches look helpless — Orlando without Banchero remains a genuinely dangerous team, particularly when Bane heats up like this. The Magic's +33 blowout on a night without their star forward is a compelling statement about this roster's depth. Sacramento at 4-24 is now firmly in the conversation for the worst team in basketball.",
    },
    {
      gameId: "MEM-NOP-20261221",
      teams: { home: "NOP", away: "MEM" },
      finalScore: { home: 90, away: 102 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "5:48",
          description: "Cedric Coward took over as a connector — two steals converted into fast-break points and a three-pointer gave Memphis a 14-point lead they would never fully relinquish.",
          runScore: "12-3",
          momentum: "away",
          keyPlayer: "Cedric Coward",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "4:10",
          description: "Jeremiah Fears tried to drag New Orleans back with four steals in the fourth quarter, fueling a 10-2 run that cut the deficit to six before Memphis steadied with Cam Spencer free throws.",
          runScore: "10-2",
          momentum: "home",
          keyPlayer: "Jeremiah Fears",
          impact: "notable",
        },
      ],
      clutchPlays: [],
      narrative: "Memphis was the more complete team from start to finish, with Coward's all-around effort — 18-9-6-2 — the perfect encapsulation of Grizzlies basketball at its collaborative best. Jeremiah Fears showed genuine fight for a struggling Pelicans team, leading the entire slate with six steals in a valiant but ultimately futile effort. At 20-11, Memphis is quietly building the kind of resume that earns playoff seeding in April.",
    },
    {
      gameId: "NYK-CLE-20261221",
      teams: { home: "CLE", away: "NYK" },
      finalScore: { home: 107, away: 100 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "3:22",
          description: "Sam Merrill connected on three consecutive threes to open a 14-point Cleveland lead, draining attempts from the wing, corner, and top of the arc in a two-minute span that ignited Rocket Arena.",
          runScore: "14-4",
          momentum: "home",
          keyPlayer: "Sam Merrill",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "6:00",
          description: "Karl-Anthony Towns used his size advantage relentlessly, scoring nine straight New York points on post-ups and mid-range jumpers to cut the Cleveland lead to four and tighten the game.",
          runScore: "9-2",
          momentum: "away",
          keyPlayer: "Karl-Anthony Towns",
          impact: "significant",
        },
      ],
      clutchPlays: [
        {
          player: "Evan Mobley",
          team: "CLE",
          description: "Mobley caught a lob from Harden and finished emphatically over Towns, restoring a seven-point lead with 2:30 left and answering KAT's fourth-quarter surge with one Cleveland's own.",
          timeRemaining: "2:30",
          winProbabilityShift: 27,
        },
        {
          player: "Sam Merrill",
          team: "CLE",
          description: "Merrill buried his eighth three-pointer of the night with 1:15 left off a Harden drive-and-kick to put the game away, finishing an almost immaculate shooting performance.",
          timeRemaining: "1:15",
          winProbabilityShift: 35,
        },
      ],
      narrative: "Sam Merrill's 8-of-13 night from three was the kind of unexpected individual performance that defines a sleeper team's season — Cleveland may not make the headlines, but they are quietly developing the kind of shooters-and-stars infrastructure that wins in the postseason. KAT's 22-19 effort was an absolute monster but not enough to overcome Merrill's marksmanship. The Knicks fall to 15-14 and now sit precariously on the playoff bubble.",
    },
    {
      gameId: "POR-BRK-20261221",
      teams: { home: "BRK", away: "POR" },
      finalScore: { home: 112, away: 95 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "7:30",
          description: "Tyler Bilodeau heated up beyond the arc, hitting three consecutive threes to give Brooklyn a 15-point lead and take the air out of Portland's road game plan.",
          runScore: "13-3",
          momentum: "home",
          keyPlayer: "Tyler Bilodeau",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "4:55",
          description: "Egor Demin's two-block sequence sparked a 10-2 Brooklyn transition run that pushed the lead to 20 and confirmed this game was well out of reach for the Blazers.",
          runScore: "10-2",
          momentum: "home",
          keyPlayer: "Egor Demin",
          impact: "notable",
        },
      ],
      clutchPlays: [],
      narrative: "Brooklyn's young core showed real cohesion on both ends, with Demin and Bilodeau combining for 38 points and providing the kind of two-way energy that suggests this rebuild is ahead of schedule. Portland's Jrue Holiday worked tirelessly with 14 points, 6 assists, and 5 steals but couldn't generate enough offense around him on a quiet road night. The Nets climb to 11-18 and have won three of their last four.",
    },
    {
      gameId: "PHI-CHA-20261221",
      teams: { home: "CHA", away: "PHI" },
      finalScore: { home: 107, away: 96 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "4:45",
          description: "Grayson Allen drained three first-quarter threes to give Charlotte an early 14-point advantage, sending the Spectrum Center crowd into a frenzy and putting Philadelphia immediately on the back foot.",
          runScore: "17-5",
          momentum: "home",
          keyPlayer: "Grayson Allen",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "5:10",
          description: "LeBron James and Jaylen Brown combined for 15 third-quarter points to cut the Charlotte lead to just four and give Philadelphia genuine hope of completing a road comeback.",
          runScore: "17-7",
          momentum: "away",
          keyPlayer: "LeBron James",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "7:00",
          description: "Naz Reid dominated the glass with six fourth-quarter rebounds and two put-back buckets, while Coby White added two fourth-quarter jumpers to push Charlotte's lead back to double digits.",
          runScore: "14-6",
          momentum: "home",
          keyPlayer: "Naz Reid",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Charlotte's perimeter-shooting barrage was too much for Philadelphia to manage, with Allen going 5-of-8 from deep and the Hornets making 15 threes as a team to deliver a convincing upset. Naz Reid's 17-16 double-double off the bench was the kind of unexpected interior dominance that made Charlotte two-dimensional and very difficult to guard. The 76ers at 19-10 will want to forget this one quickly.",
    },
  ],
};