// Momentum Engine — Real-time narrative momentum shifts
// Last updated: December 27, 2026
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
  generatedDate: "2026-12-27",
  date: "December 27, 2026",
  gameOfTheNight: "NOP-BRK-20261226",
  topClutchPerformer: {
    player: "Julius Randle",
    team: "BRK",
    clutchRating: 94,
    description: "Randle refused to let Brooklyn blink in the fourth quarter, scoring 11 of his 33 points in the final six minutes to hold off a desperate Pelicans push. His back-to-back mid-range jumpers with under two minutes left were the difference between a stunning upset and a hard-fought home win.",
  },
  games: [
    {
      gameId: "PHX-DAL-20261226",
      teams: { home: "DAL", away: "PHX" },
      finalScore: { home: 117, away: 109 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "5:14",
          description: "Devin Booker erupted for 11 consecutive Phoenix points, including back-to-back threes, to erase a 9-point Dallas lead and briefly flip momentum to the Suns.",
          runScore: "11-0",
          momentum: "away",
          keyPlayer: "Devin Booker",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "3:28",
          description: "Cooper Flagg answered with a devastating stretch — a pull-up triple, a coast-to-coast layup, and two pinpoint dimes — igniting a 14-4 Dallas run that rebuilt the cushion and effectively broke Phoenix's spirit.",
          runScore: "14-4",
          momentum: "home",
          keyPlayer: "Cooper Flagg",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "7:00",
          description: "Santi Aldama drilled back-to-back threes off Flagg passes to push the lead to 16, putting the game beyond reach and turning the final frame into a coronation for Dallas's rookie phenom.",
          runScore: "10-2",
          momentum: "home",
          keyPlayer: "Santi Aldama",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "This game had the makings of a classic duel — Booker was brilliant, and Phoenix looked dangerous for a quarter and a half. But Cooper Flagg operates on a different frequency, and the moment he decided to impose his will in the third quarter, the outcome was never in doubt. Dallas's 19-11 record has a name, and it's Flagg.",
    },
    {
      gameId: "MEM-LAC-20261226",
      teams: { home: "LAC", away: "MEM" },
      finalScore: { home: 100, away: 122 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "4:00",
          description: "Memphis opened with a ferocious 18-5 run to close the first quarter, with Cam Spencer conducting the offense like a maestro and the Clippers' defense collapsing at every rotation.",
          runScore: "18-5",
          momentum: "away",
          keyPlayer: "Cam Spencer",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "6:30",
          description: "Taylor Hendricks and Scotty Pippen Jr. combined for 15 third-quarter points as Memphis pushed their lead past 20, with Kris Murray's relentless activity on both ends making any Clipper comeback mathematically implausible.",
          runScore: "15-6",
          momentum: "away",
          keyPlayer: "Taylor Hendricks",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "The Clippers never had an answer, and the box score's cruelest number isn't the 22-point final margin — it's Taylor Hendricks finishing at -17 despite leading his own team in scoring. Memphis arrived at Intuit Dome with a blueprint and a will, and LA's 6-24 record reflects exactly what this franchise is right now.",
    },
    {
      gameId: "POR-WAS-20261226",
      teams: { home: "WAS", away: "POR" },
      finalScore: { home: 123, away: 113 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "8:10",
          description: "Ja Morant went into full takeover mode, scoring 14 second-quarter points and pulling Portland within 2, temporarily silencing a buzzing Capital One Arena crowd riding Washington's youthful energy.",
          runScore: "14-5",
          momentum: "away",
          keyPlayer: "Ja Morant",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "4:45",
          description: "Alex Sarr delivered a stunning two-way sequence — blocking a Morant floater, pushing the break, and burying a corner three — that sparked a 13-4 Washington burst and shifted the game's center of gravity decisively back to the Wizards.",
          runScore: "13-4",
          momentum: "home",
          keyPlayer: "Alex Sarr",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "Three Washington rookies and young stars combining for 73 points on a night Ja Morant gave Portland everything he had — this was the kind of result that marks a program's turning point. Alex Sarr's two-way dominance was the story, but Will Riley's 24-point explosion off the bench made sure Portland had no corner to retreat to.",
    },
    {
      gameId: "NOP-BRK-20261226",
      teams: { home: "BRK", away: "NOP" },
      finalScore: { home: 113, away: 110 },
      swings: [
        {
          quarter: "Q3",
          timestamp: "2:15",
          description: "Zion Williamson overwhelmed Brooklyn's frontcourt with 12 third-quarter points, including a thunderous alley-oop and two free-throw line jumpers, pulling New Orleans level at 86-86 heading into the fourth.",
          runScore: "12-4",
          momentum: "away",
          keyPlayer: "Zion Williamson",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "6:30",
          description: "Julius Randle and Trey Murphy III traded haymakers with Williamson in a breathless fourth quarter, with Randle's back-to-back mid-range jumpers giving Brooklyn a 5-point lead they would never fully relinquish.",
          runScore: "9-4",
          momentum: "home",
          keyPlayer: "Julius Randle",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "1:48",
          description: "Zion hit a turnaround jumper to cut it to 3, sending the Barclays Center crowd into a nervous hush — but Mikel Brown Jr.'s calm free throws sealed Brooklyn's survival.",
          runScore: "4-6",
          momentum: "home",
          keyPlayer: "Mikel Brown Jr.",
          impact: "significant",
        },
      ],
      clutchPlays: [
        {
          player: "Julius Randle",
          team: "BRK",
          description: "Randle posted up Williamson on back-to-back possessions with 3:10 remaining, converting both mid-range jumpers to push Brooklyn's lead from 1 to 5 and give the Nets the breathing room they desperately needed.",
          timeRemaining: "3:10",
          winProbabilityShift: 28,
        },
        {
          player: "Zion Williamson",
          team: "NOP",
          description: "Williamson exploded baseline for a powerful and-one layup to cut the deficit to 2 with 1:55 left, briefly reigniting the Pelicans' hopes and silencing Barclays Center.",
          timeRemaining: "1:55",
          winProbabilityShift: -18,
        },
        {
          player: "Trey Murphy III",
          team: "BRK",
          description: "Murphy drilled a corner three with the shot clock dying at 2:48 to push Brooklyn's lead to 6, a dagger that proved crucial as New Orleans chipped away in the final two minutes.",
          timeRemaining: "2:48",
          winProbabilityShift: 22,
        },
      ],
      narrative: "This was the purest kind of NBA drama — two flawed teams, one elite performer on each side, and a final three minutes that demanded everything. Randle's clutch gene proved to be the differentiator, but it was Mikel Brown Jr.'s unflappable late-game composure that made the Brooklyn locker room breathe again. The Pelicans fall to 8-25 with nothing more to show for Zion's heroics.",
    },
    {
      gameId: "DET-CHI-20261226",
      teams: { home: "CHI", away: "DET" },
      finalScore: { home: 106, away: 115 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "5:50",
          description: "Daniss Jenkins orchestrated a devastating 14-3 Detroit run with four assists in four minutes, finding Isaiah Joe twice on the perimeter for threes that left Chicago's defense scrambling and demoralized.",
          runScore: "14-3",
          momentum: "away",
          keyPlayer: "Daniss Jenkins",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "3:00",
          description: "Norman Powell gave Chicago's United Center crowd something to cheer about with 10 straight Bulls points, cutting Detroit's lead to 5 and forcing the Pistons into a timeout they desperately needed.",
          runScore: "10-3",
          momentum: "home",
          keyPlayer: "Norman Powell",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "5:20",
          description: "Isaiah Joe buried his sixth and seventh threes of the night in a 70-second stretch, punctuating Detroit's perimeter execution with the kind of shot-making that rendered Chicago's defensive adjustments completely irrelevant.",
          runScore: "8-2",
          momentum: "away",
          keyPlayer: "Isaiah Joe",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "Isaiah Joe's seven triples were the headline, but Daniss Jenkins deserves to be discussed in the same breath — 13 assists and not a single wasted decision. Detroit's ball movement was a clinic in how to dismantle a defense from the inside out, and Chicago simply had no schematic answer for it.",
    },
    {
      gameId: "TOR-ORL-20261226",
      teams: { home: "ORL", away: "TOR" },
      finalScore: { home: 94, away: 84 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "3:40",
          description: "Anthony Black imposed his will on both ends with a steal-and-score sequence followed by an emphatic rejection on the other end, triggering an 11-2 Orlando run that set the tone for the entire second half.",
          runScore: "11-2",
          momentum: "home",
          keyPlayer: "Anthony Black",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "4:15",
          description: "Toronto attempted a final push, cutting the lead to 7 on two Desmond Bane free throws, but Wendell Carter Jr. responded with consecutive offensive rebounds and put-backs that shut the door on any Raptors' rally.",
          runScore: "5-10",
          momentum: "home",
          keyPlayer: "Wendell Carter Jr.",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "In a game built on defensive identity rather than offensive fireworks, Orlando's depth and connectivity proved insurmountable. Anthony Black was everywhere — his stat line reads like a coach's dream cheat sheet — and Toronto's perimeter woes (Ja'Kobe Walter going 1-of-8 from three) made this a winnable game that never truly felt winnable.",
    },
    {
      gameId: "IND-UTA-20261226",
      teams: { home: "UTA", away: "IND" },
      finalScore: { home: 114, away: 118 },
      swings: [
        {
          quarter: "Q3",
          timestamp: "7:00",
          description: "Utah stormed back from a 10-point deficit with a fiery 16-5 third-quarter run fueled by Lauri Markkanen's three-point shooting and Keyonte George's creative pick-and-roll wizardry, briefly giving the home crowd genuine belief.",
          runScore: "16-5",
          momentum: "home",
          keyPlayer: "Lauri Markkanen",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "5:30",
          description: "Pascal Siakam and Aaron Nesmith combined to stabilize Indiana with eight straight Pacers points after Utah tied it, reasserting the visitors' composure and rebuilding a margin Utah couldn't close.",
          runScore: "8-2",
          momentum: "away",
          keyPlayer: "Pascal Siakam",
          impact: "game-changing",
        },
      ],
      clutchPlays: [
        {
          player: "Aaron Nesmith",
          team: "IND",
          description: "Nesmith buried a go-ahead corner three with 4:48 remaining after Indiana had been tied for two possessions, his fourth make of the night on five attempts providing the Pacers with the cushion they needed.",
          timeRemaining: "4:48",
          winProbabilityShift: 21,
        },
        {
          player: "Keyonte George",
          team: "UTA",
          description: "George threaded a no-look bounce pass to a cutting Markkanen for a layup to cut it to 2 with 1:30 left, forcing Indiana out of their comfort zone in the final possessions.",
          timeRemaining: "1:30",
          winProbabilityShift: -14,
        },
      ],
      narrative: "Utah showed enough to remind the league they won't be a pushover in the Delta Center, but Indiana's execution down the stretch was the separator. Siakam's orchestration in the clutch and Ivica Zubac's imposing presence on the boards gave the Pacers the foundation they needed — the Jazz simply ran out of real estate.",
    },
    {
      gameId: "CHA-ATL-20261226",
      teams: { home: "ATL", away: "CHA" },
      finalScore: { home: 107, away: 111 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "6:00",
          description: "Onyeka Okongwu erupted for a career-defining stretch — 11 points on 5-of-6 shooting in five minutes — giving Atlanta a double-digit lead and silencing any early doubt about the Hawks handling business at home.",
          runScore: "11-3",
          momentum: "home",
          keyPlayer: "Onyeka Okongwu",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "4:30",
          description: "Naz Reid and Dennis Schroder combined for 15 third-quarter points in a methodical Charlotte takeover, erasing Atlanta's lead entirely and shifting the crowd from confident to concerned.",
          runScore: "15-5",
          momentum: "away",
          keyPlayer: "Naz Reid",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "2:50",
          description: "Sion James drilled back-to-back threes off Charlotte's perimeter rotation to stretch the lead to 7 — a dagger combination from an unlikely source that Atlanta's defense had no scouting answer for.",
          runScore: "8-3",
          momentum: "away",
          keyPlayer: "Sion James",
          impact: "significant",
        },
      ],
      clutchPlays: [
        {
          player: "Naz Reid",
          team: "CHA",
          description: "Reid converted a contested turnaround jumper over Okongwu with 3:15 remaining to give Charlotte their first lead of the fourth quarter, shifting the psychological weight of the game entirely to the Hornets.",
          timeRemaining: "3:15",
          winProbabilityShift: 24,
        },
        {
          player: "Dyson Daniels",
          team: "ATL",
          description: "Daniels drove and drew a foul, hitting both free throws to cut it to 3 with 1:10 left and briefly reigniting Atlanta's chances before Charlotte's free throw execution closed it out.",
          timeRemaining: "1:10",
          winProbabilityShift: -11,
        },
      ],
      narrative: "Atlanta came in as a legitimate home favorite at 18-12 and had every reason to handle Charlotte — until Naz Reid decided otherwise. His 31-point, 10-rebound masterclass was the most complete individual performance on a loaded Christmas slate, and Sion James's back-breaking threes in the fourth quarter are the kind of bench contributions that turn a team from pretender to genuine threat.",
    },
  ],
};