// Momentum Engine — Real-time narrative momentum shifts
// Last updated: December 24, 2026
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
  generatedDate: "2026-12-24",
  date: "December 24, 2026",
  gameOfTheNight: "POR-BOS-20261223",
  topClutchPerformer: {
    player: "Deni Avdija",
    team: "POR",
    clutchRating: 94,
    description: "Avdija carried Portland to overtime with 27 points, 12 rebounds, and 9 assists, delivering back-to-back buckets in the final two minutes of regulation to force OT against the East's top seed. His near-triple-double in a road near-upset against Boston is the defining individual clutch narrative of the night.",
  },
  games: [
    {
      gameId: "DEN-LAL-20261223",
      teams: { home: "LAL", away: "DEN" },
      finalScore: { home: 110, away: 132 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "4:22",
          description: "Jamal Murray drilled back-to-back threes to cap a 14-2 Denver run, erasing an early Lakers lead and signaling that Denver's perimeter was locked in from the opening tip.",
          runScore: "14-2 DEN",
          momentum: "away",
          keyPlayer: "Jamal Murray",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "7:05",
          description: "Murray went on a personal 9-0 run bridging the second and third quarters, including three consecutive three-pointers, to push the Denver lead to 22 and effectively end the contest as a competitive game.",
          runScore: "17-4 DEN",
          momentum: "away",
          keyPlayer: "Jamal Murray",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "10:00",
          description: "Julian Strawther and Kris Dunn kept the reserves rolling with a 12-3 run to open the fourth, closing the door on any Lakers garbage-time rally and setting a franchise road-win margin for the season.",
          runScore: "12-3 DEN",
          momentum: "away",
          keyPlayer: "Julian Strawther",
          impact: "notable",
        },
      ],
      clutchPlays: [],
      narrative: "Denver came into Crypto.com Arena and put on a three-point clinic that the Lakers — even with Luka Doncic doing his best — had absolutely no answer for. Murray's 8-of-12 from deep was not a hot streak; it was a methodical dismantling, with Jokic threading the needle for open looks at will. This is the worst home loss of the Lakers' season and a statement win for a Denver team that just reminded the West it has a second gear.",
    },
    {
      gameId: "DAL-SAC-20261223",
      teams: { home: "SAC", away: "DAL" },
      finalScore: { home: 111, away: 117 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "5:30",
          description: "Cooper Flagg orchestrated a 13-4 Dallas run with five assists and a pull-up jumper, turning a slim Kings lead into a double-digit Dallas advantage heading into halftime.",
          runScore: "13-4 DAL",
          momentum: "away",
          keyPlayer: "Cooper Flagg",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "3:14",
          description: "Darius Acuff Jr. answered with a ferocious 10-2 Sacramento surge — hitting back-to-back threes — to cut the Dallas lead to four and breathe life back into the Golden 1 Center crowd.",
          runScore: "10-2 SAC",
          momentum: "home",
          keyPlayer: "Darius Acuff Jr.",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "2:48",
          description: "Flagg converted a step-back mid-range jumper and immediately forced a Zach LaVine turnover on the ensuing possession, giving Dallas a 7-point cushion with under three minutes to play and sealing the outcome.",
          runScore: "7-2 DAL",
          momentum: "away",
          keyPlayer: "Cooper Flagg",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Cooper Flagg",
          team: "DAL",
          description: "Step-back mid-range jumper to extend the lead to 7, followed by a pressure-forced turnover on the defensive end, effectively ending Sacramento's comeback bid.",
          timeRemaining: "2:48",
          winProbabilityShift: 28,
        },
        {
          player: "Darius Acuff Jr.",
          team: "SAC",
          description: "Back-to-back pull-up threes in transition cut the Dallas lead to 4 and momentarily swung the crowd and the momentum back to Sacramento.",
          timeRemaining: "5:10",
          winProbabilityShift: -14,
        },
      ],
      narrative: "Cooper Flagg's 15-assist masterpiece wasn't just about creation — it was about composure under pressure in a building that desperately needed a win. Every time Sacramento threatened, Flagg made the right read to defuse it, and when the Kings finally got within striking distance in the fourth, he personally slammed the door. This is the kind of complete rookie performance that changes how scouts and executives evaluate what 'ready' looks like.",
    },
    {
      gameId: "CHI-MIA-20261223",
      teams: { home: "MIA", away: "CHI" },
      finalScore: { home: 110, away: 143 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "2:00",
          description: "Buddy Hield hit four three-pointers in the first quarter alone as Chicago opened on a 22-8 run, setting a tone that Miami's defense was completely unprepared to handle.",
          runScore: "22-8 CHI",
          momentum: "away",
          keyPlayer: "Buddy Hield",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "5:45",
          description: "Zach Collins and Tre Jones combined for 11 straight points off Chicago's bench to push the lead to 30, turning the game into a full-scale blowout and sending Miami starters to the bench early.",
          runScore: "11-0 CHI",
          momentum: "away",
          keyPlayer: "Zach Collins",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Chicago's 33-point annihilation of Miami at Kaseya Center was the most lopsided result of the entire December 23 slate, and it wasn't even particularly competitive after the opening six minutes. Hield was surgical from deep, Tre Jones quarterbacked the offense with zero wasted possessions, and Zach Collins' +32 off the bench encapsulated how thoroughly Chicago's depth overwhelmed every Miami rotation. Even Giannis Antetokounmpo's 28 points felt cosmetic in the final margin.",
    },
    {
      gameId: "DET-ATL-20261223",
      teams: { home: "ATL", away: "DET" },
      finalScore: { home: 129, away: 102 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "8:12",
          description: "Luguentz Dort scored 11 points in a 90-second stretch during a blistering 18-5 Atlanta second-quarter run that turned a close game into a rout, with Dyson Daniels triggering transition opportunities via two consecutive steals.",
          runScore: "18-5 ATL",
          momentum: "home",
          keyPlayer: "Luguentz Dort",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "6:30",
          description: "Nickeil Alexander-Walker's three straight mid-range buckets extended Atlanta's lead to 25, confirming the game was over and that Detroit's back-to-back legs had completely given out.",
          runScore: "10-3 ATL",
          momentum: "home",
          keyPlayer: "Nickeil Alexander-Walker",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Atlanta's 27-point win over Detroit was built on two things: Luguentz Dort's relentless aggression and Dyson Daniels' quietly devastating two-way impact that produced a slate-best +36 differential on just 2 points. The Pistons were visibly gassed on the second night of a back-to-back, and Atlanta exploited every defensive lapse with the efficiency of a team that knows exactly what it is. This was a business-like performance from an 18-11 Hawks squad that is quietly making a case to be taken seriously in the East.",
    },
    {
      gameId: "CHA-ORL-20261223",
      teams: { home: "ORL", away: "CHA" },
      finalScore: { home: 114, away: 129 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "5:20",
          description: "Brandon Miller hit three consecutive three-pointers in the opening six minutes as Charlotte went on a 16-4 run to stun the Kia Center crowd and immediately put Orlando on the defensive.",
          runScore: "16-4 CHA",
          momentum: "away",
          keyPlayer: "Brandon Miller",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "4:00",
          description: "Desmond Bane and Jalen Suggs engineered a 14-5 Orlando run to trim Charlotte's lead to single digits, briefly threatening to turn the upset on its head before Naz Reid answered with six straight points.",
          runScore: "14-5 ORL",
          momentum: "home",
          keyPlayer: "Desmond Bane",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "8:00",
          description: "Naz Reid and Grant Williams combined for 10 straight Charlotte points to open the fourth, re-establishing the double-digit lead and extinguishing Orlando's last window to steal back home court.",
          runScore: "10-2 CHA",
          momentum: "away",
          keyPlayer: "Naz Reid",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Brandon Miller walked into the Kia Center and treated it like a home gym, connecting on 4-of-7 from three en route to 35 points in a performance that felt every bit as dominant as the final margin suggests. Naz Reid was equally immovable at 23 points on 6-of-9 from deep, and Charlotte's perimeter barrage gave the Magic zero answers all night. For an 11-18 Hornets team, this road win carries genuine weight — Miller looks like a player who is figuring out how to take over games.",
    },
    {
      gameId: "HOU-PHI-20261223",
      teams: { home: "PHI", away: "HOU" },
      finalScore: { home: 97, away: 124 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "6:45",
          description: "Alperen Sengun posted back-to-back and-one finishes during a 15-4 Houston second-quarter run that blew open a game that had been competitive through the first twelve minutes.",
          runScore: "15-4 HOU",
          momentum: "away",
          keyPlayer: "Alperen Sengun",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "5:10",
          description: "Marcus Smart drained three consecutive threes during a 14-2 Houston run that officially put the game out of reach, with Philadelphia's defense completely unable to contain Houston's secondary creators.",
          runScore: "14-2 HOU",
          momentum: "away",
          keyPlayer: "Marcus Smart",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Houston's 22-8 record now looks anything but fluky after a 27-point dismantling of a Philadelphia team that entered the night at 19-11. Sengun's command of the paint — 27 points, 11 rebounds, 7 assists — combined with Kevin Durant's efficient 26 gave the Rockets a one-two punch that the Sixers had no structural answer for. Philadelphia gets a hard lesson in the difference between a good team and a complete one.",
    },
    {
      gameId: "TOR-MEM-20261223",
      teams: { home: "MEM", away: "TOR" },
      finalScore: { home: 141, away: 104 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "3:30",
          description: "Cedric Coward hit three threes in the opening quarter as Memphis erupted for 41 first-quarter points, the highest-scoring frame of the entire night's slate and a declaration that the Grizzlies were not in a festive mood.",
          runScore: "20-7 MEM",
          momentum: "home",
          keyPlayer: "Cedric Coward",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "7:00",
          description: "Scotty Pippen Jr. reeled off four steals across back-to-back possessions to trigger a 16-2 Memphis run in the third, transforming any residual competitive tension into a full showcase performance.",
          runScore: "16-2 MEM",
          momentum: "home",
          keyPlayer: "Scotty Pippen Jr.",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Memphis's 141 points were a December Christmas-week gift to themselves — a showcase of depth, pace, and perimeter execution that the Raptors simply could not survive for 48 minutes. Cam Spencer's 11-assist, 3-steal orchestration alongside Cedric Coward's 5-of-8 from three and Jerami Grant's perfect 5-of-5 from deep painted a picture of a 21-11 Grizzlies team firing on all cylinders at exactly the right time of year.",
    },
    {
      gameId: "POR-BOS-20261223",
      teams: { home: "BOS", away: "POR" },
      finalScore: { home: 107, away: 104 },
      swings: [
        {
          quarter: "Q3",
          timestamp: "4:15",
          description: "Deni Avdija scored 8 consecutive Portland points to erase a 12-point Boston lead, cutting the deficit to 4 with Toumani Camara immediately following with a corner three to make it a one-possession game.",
          runScore: "14-4 POR",
          momentum: "away",
          keyPlayer: "Deni Avdija",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "1:52",
          description: "Avdija converted a layup through contact to tie the game at 99 with under two minutes in regulation, sending TD Garden into a tense silence and forcing Boston's first genuine crisis moment of the evening.",
          runScore: "5-0 POR",
          momentum: "away",
          keyPlayer: "Deni Avdija",
          impact: "game-changing",
        },
        {
          quarter: "OT",
          timestamp: "2:30",
          description: "Derrick White hit back-to-back pull-up jumpers in overtime to push Boston ahead by 5, with Jayson Tatum adding a free-throw pair to finally create enough separation that Portland's heroic effort fell just short.",
          runScore: "8-2 BOS",
          momentum: "home",
          keyPlayer: "Derrick White",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Deni Avdija",
          team: "POR",
          description: "Layup through contact to tie the game at 99, completing a personal 8-point regulation closing run that sent the game to overtime against the East's No. 1 seed.",
          timeRemaining: "1:52",
          winProbabilityShift: -22,
        },
        {
          player: "Toumani Camara",
          team: "POR",
          description: "Corner three off an Avdija skip pass to cut Boston's lead to 2 in the final minute of regulation, keeping Portland's upset bid alive.",
          timeRemaining: "0:58",
          winProbabilityShift: -16,
        },
        {
          player: "Derrick White",
          team: "BOS",
          description: "Back-to-back pull-up mid-range jumpers in overtime to push the lead to 5, delivering the decisive scoring run Boston needed after being taken to the wire.",
          timeRemaining: "2:30 OT",
          winProbabilityShift: 31,
        },
        {
          player: "Jayson Tatum",
          team: "BOS",
          description: "Drew a foul on a drive to the basket and converted both free throws to extend the lead to 7, effectively ending Portland's overtime comeback attempt.",
          timeRemaining: "1:10 OT",
          winProbabilityShift: 18,
        },
      ],
      narrative: "This was the game of the night and it wasn't particularly close in terms of drama — Deni Avdija authored one of the most remarkable individual performances of the season in a losing effort, nearly willing Portland to an earth-shaking upset of the East's top seed in Boston. His near-triple-double demanded every ounce of Boston's overtime composure, and the fact that it took Derrick White's clutch mid-range pull-ups in OT to finally close the door tells you everything about how good Avdija was. The Celtics escape with their 22-8 record intact, but Portland left TD Garden having proved something.",
    },
    {
      gameId: "SAS-BRK-20261223",
      teams: { home: "BRK", away: "SAS" },
      finalScore: { home: 90, away: 94 },
      swings: [
        {
          quarter: "Q3",
          timestamp: "5:00",
          description: "Victor Wembanyama blocked two consecutive Brooklyn shots and converted on the other end to spark a 10-2 San Antonio run that gave the Spurs their first meaningful lead of the second half.",
          runScore: "10-2 SAS",
          momentum: "away",
          keyPlayer: "Victor Wembanyama",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "3:20",
          description: "Julius Randle scored 7 straight Brooklyn points to tie the game at 88, sending Barclays Center into a frenzy and setting up a tense final three minutes between the league's best team and a hungry Nets squad.",
          runScore: "9-2 BRK",
          momentum: "home",
          keyPlayer: "Julius Randle",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Victor Wembanyama",
          team: "SAS",
          description: "Back-to-back defensive stops — a block and a forced turnover — in the final 2:30 to protect a 2-point San Antonio lead and deny Brooklyn any path to the tying basket.",
          timeRemaining: "2:28",
          winProbabilityShift: 29,
        },
        {
          player: "Julius Randle",
          team: "BRK",
          description: "Personal 7-point run to tie the game at 88 with 3:20 remaining, single-handedly dragging Brooklyn back into contention against the league's best record.",
          timeRemaining: "3:20",
          winProbabilityShift: -18,
        },
        {
          player: "Dylan Harper",
          team: "SAS",
          description: "Back-door cut finish off a Stephon Castle feed to restore a 4-point Spurs lead in the final minute, answering Randle's heroics with a composed young player's moment.",
          timeRemaining: "1:05",
          winProbabilityShift: 22,
        },
      ],
      narrative: "San Antonio's 26-6 record now carries the weight of a team that knows how to win ugly, and this 94-90 grind at Barclays was about as ugly as it gets. Wembanyama's 25 and 16 were dominant but the game's real story was the final three minutes — Randle dragging Brooklyn level, then Wemby and Harper answering with the poise of a team that has learned to trust each other in the fire. The Spurs are genuinely special and this win, as grinding as it was, only adds to the evidence.",
    },
    {
      gameId: "MIN-MIL-20261223",
      teams: { home: "MIL", away: "MIN" },
      finalScore: { home: 96, away: 104 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "7:30",
          description: "Rudy Gobert dominated the paint with two dunks and two defensive rebounds during a 12-3 Minnesota run that overcame a sluggish first quarter and gave the Timberwolves their first lead of the game.",
          runScore: "12-3 MIN",
          momentum: "away",
          keyPlayer: "Rudy Gobert",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "5:45",
          description: "Kel'el Ware went on a personal 6-0 Milwaukee run with two thunderous put-backs and a mid-range jumper to cut the Minnesota lead to 4, briefly making the Fiserv Forum believe in a comeback.",
          runScore: "6-0 MIL",
          momentum: "home",
          keyPlayer: "Kel'el Ware",
          impact: "significant",
        },
      ],
      clutchPlays: [
        {
          player: "Jonathan Kuminga",
          team: "MIN",
          description: "Back-to-back transition finishes to push the Minnesota lead back to 8 after Milwaukee had trimmed it to 4, restoring the Timberwolves' cushion with 4 minutes left.",
          timeRemaining: "4:12",
          winProbabilityShift: 24,
        },
      ],
      narrative: "Minnesota's 104-96 win over Milwaukee was more competitive than the final margin suggests — Kel'el Ware's extraordinary 19-rebound, 19-point double-double in defeat is the kind of statistical anomaly that you remember for years, even as his team lost. Gobert's 23 and 18 countered Ware's production in the most fascinating big-man duel of the night, and it was Jonathan Kuminga's decisive transition bursts in the fourth quarter that ultimately gave Minnesota the breathing room they needed. The 21-10 Timberwolves roll on; Milwaukee's 5-27 record remains alarming.",
    },
    {
      gameId: "UTA-NYK-20261223",
      teams: { home: "NYK", away: "UTA" },
      finalScore: { home: 114, away: 127 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "4:00",
          description: "Keyonte George produced five assists in a four-minute span to orchestrate a 19-6 Utah run that turned a 2-point Knicks edge into a 13-point Jazz lead, stunning a Madison Square Garden crowd that had no answer for Utah's ball movement.",
          runScore: "19-6 UTA",
          momentum: "away",
          keyPlayer: "Keyonte George",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "6:00",
          description: "Mikal Bridges hit three consecutive threes to cut Utah's lead to 7 and trigger a 12-4 Knicks run, temporarily making MSG believe before Lauri Markkanen answered with back-to-back threes to end the threat.",
          runScore: "12-4 NYK",
          momentum: "home",
          keyPlayer: "Mikal Bridges",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Keyonte George's 17-assist performance at Madison Square Garden is the kind of statistical statement that travels well beyond the score, as the 8-23 Jazz orchestrated one of the night's biggest upsets with a ball-movement clinic that New York's defense simply couldn't decode. Lauri Markkanen was ice-cold from deep on 7-of-12 and Ace Bailey's 22-point contribution gave Utah three genuine offensive weapons — a luxury the Knicks had no scouting preparation for heading into Christmas Eve. Utah walks out of MSG with a trophy result for their rebuild.",
    },
    {
      gameId: "OKC-NOP-20261223",
      teams: { home: "NOP", away: "OKC" },
      finalScore: { home: 98, away: 108 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "9:00",
          description: "Aday Mara scored 8 points and added 2 blocks during a 14-4 Oklahoma City run that gave the Thunder their first double-digit lead and established a margin that New Orleans would never fully erase.",
          runScore: "14-4 OKC",
          momentum: "away",
          keyPlayer: "Aday Mara",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "5:00",
          description: "Jeremiah Fears scored 9 straight New Orleans points to cut the Oklahoma City lead to 6 with five minutes to play, forcing OKC to grind out every remaining possession.",
          runScore: "9-2 NOP",
          momentum: "home",
          keyPlayer: "Jeremiah Fears",
          impact: "significant",
        },
      ],
      clutchPlays: [
        {
          player: "Shai Gilgeous-Alexander",
          team: "OKC",
          description: "Isolation bucket over Jeremiah Fears plus a drawn foul to convert a 3-point play, pushing the lead back to 9 and deflating New Orleans's fourth-quarter momentum swing.",
          timeRemaining: "3:35",
          winProbabilityShift: 26,
        },
      ],
      narrative: "Aday Mara's 25-point, 7-rebound, 7-assist, 3-block line reads more like a blueprint for the future than a one-game box score, and Oklahoma City's 108-98 win over New Orleans further proves why the Thunder's 16-14 record significantly undersells their ceiling. SGA's late clutch 3-point play was the dagger that ended New Orleans's legitimate fourth-quarter comeback bid, and Jeremiah Fears' 24-point effort in defeat shows the Pelicans have players worth watching even in a lost season.",
    },
    {
      gameId: "CLE-WAS-20261223",
      teams: { home: "WAS", away: "CLE" },
      finalScore: { home: 112, away: 125 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "5:20",
          description: "James Harden distributed six assists during a 17-5 Cleveland run that broke open a game tied at halftime, with Donovan Mitchell converting three of those possessions into buckets.",
          runScore: "17-5 CLE",
          momentum: "away",
          keyPlayer: "James Harden",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "8:30",
          description: "Kyshawn George scored 8 consecutive Washington points to trim Cleveland's lead to 9, but Jarrett Allen immediately answered with a put-back slam and a free throw to end the threat and stabilize the Cavaliers.",
          runScore: "8-3 WAS",
          momentum: "home",
          keyPlayer: "Kyshawn George",
          impact: "notable",
        },
      ],
      clutchPlays: [],
      narrative: "James Harden's 26-point, 11-assist command performance in Washington was a reminder that when the veteran point guard is reading the game at this level, Cleveland is a genuinely difficult team to game-plan against. Mitchell's 4 steals reflected a defensive intensity that matched the offensive execution, and while Kyshawn George's 26-point effort gave Washington something to hang its hat on, the Cavaliers' depth ultimately wore the Wizards down. Cleveland quietly improves to 14-17 and suddenly looks like a team trending upward at the right time.",
    },
    {
      gameId: "IND-PHX-20261223",
      teams: { home: "PHX", away: "IND" },
      finalScore: { home: 82, away: 111 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "3:00",
          description: "Obi Toppin hit three consecutive threes during a 15-3 Indiana run that immediately revealed Phoenix would have no answer for Indiana's perimeter depth, with the Suns missing seven of their first eight field goal attempts.",
          runScore: "15-3 IND",
          momentum: "away",
          keyPlayer: "Obi Toppin",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "6:00",
          description: "Aaron Nesmith's perfect 3-of-3 performance from deep was capped by a third-quarter corner three that pushed the Indiana lead to 26, officially turning the game into a statistical exercise for both benches.",
          runScore: "10-2 IND",
          momentum: "away",
          keyPlayer: "Aaron Nesmith",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Phoenix's 82 points represent one of the lowest offensive outputs of the NBA season, and while Indiana's defense deserves credit, the Suns' inability to generate any rhythm beyond Devin Booker's 26 isolated points exposed just how thin their supporting cast currently is. Toppin and Nesmith combined for 49 points on a staggering percentage from three, and Pascal Siakam's efficient 20-and-8 gave Indiana three capable contributors where Phoenix could barely muster one and a half. The Suns have serious questions to answer heading into the Christmas stretch.",
    },
    {
      gameId: "GSW-LAC-20261223",
      teams: { home: "LAC", away: "GSW" },
      finalScore: { home: 114, away: 109 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "7:00",
          description: "Stephen Curry and Brandin Podziemski hit back-to-back threes as Golden State went on a 14-5 run to seize a 7-point lead, with the Warriors' two-man perimeter show momentarily overwhelming the Clippers' defensive structure.",
          runScore: "14-5 GSW",
          momentum: "away",
          keyPlayer: "Stephen Curry",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "5:30",
          description: "Aaron Gordon hit three consecutive mid-range jumpers to ignite a 13-4 Clippers run that erased the Golden State lead entirely and put LA up 4, turning the Intuit Dome into a genuinely electric environment.",
          runScore: "13-4 LAC",
          momentum: "home",
          keyPlayer: "Aaron Gordon",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Aaron Gordon",
          team: "LAC",
          description: "Three consecutive mid-range pull-ups to spark the decisive Clippers run, completing a 13-4 surge that gave LA the lead for the first time in the fourth quarter.",
          timeRemaining: "5:30",
          winProbabilityShift: 27,
        },
        {
          player: "Max Strus",
          team: "LAC",
          description: "Offensive rebound and put-back basket to push the Clippers lead to 6 with 90 seconds remaining, all but securing LA's win and silencing any Golden State comeback talk.",
          timeRemaining: "1:32",
          winProbabilityShift: 21,
        },
        {
          player: "Stephen Curry",
          team: "GSW",
          description: "Back-to-back threes in the final minute to trim the deficit to 3, keeping Golden State's theoretical hopes alive but ultimately running out of time and possessions.",
          timeRemaining: "0:55",
          winProbabilityShift: -15,
        },
      ],
      narrative: "Stephen Curry's 32 points and 10 rebounds was one of the great individual losing efforts of the season, and his late back-to-back threes made this game briefly terrifying for a 6-23 Clippers team that desperately needed this result. But Aaron Gordon was the story at the Intuit Dome — his three consecutive mid-range pull-ups in the fourth quarter broke the game open and demonstrated a shot-creation capability that the Clippers will continue to lean on as they try to crawl back toward respectability. Golden State's thin supporting cast beyond Curry and Podziemski remains the franchise's most urgent offseason conversation.",
    },
  ],
};