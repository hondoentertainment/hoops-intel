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
  topClutchPerformer: { player: string; team: string; clutchRating: number; description: string };
}

export const momentumData: MomentumData = {
  generatedDate: "2026-12-31",
  date: "December 31, 2026",
  gameOfTheNight: "HOU-GSW-20261230",
  topClutchPerformer: {
    player: "Brandin Podziemski",
    team: "GSW",
    clutchRating: 97,
    description: "Podziemski buried three consecutive three-pointers across the fourth quarter to erase a 7-point deficit, then hit the go-ahead triple with 38 seconds left to lift Golden State over Houston 106-105 — the most pressure-packed shooting performance on the December 30 slate.",
  },
  games: [
    {
      gameId: "PHI-PHX-20261230",
      teams: { home: "PHX", away: "PHI" },
      finalScore: { home: 123, away: 117 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "6:14",
          description: "Philadelphia rattled off a 14-4 run fueled by Maxey pick-and-roll attacks, seizing a 9-point lead and threatening to run Phoenix off their own floor.",
          runScore: "14-4 PHI",
          momentum: "away",
          keyPlayer: "Tyrese Maxey",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "4:02",
          description: "Booker answered with back-to-back threes and Miles Bridges followed with two more in a searing 18-6 Phoenix counter-run that flipped a 7-point deficit into a 5-point lead.",
          runScore: "18-6 PHX",
          momentum: "home",
          keyPlayer: "Devin Booker",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "2:31",
          description: "Jaylen Brown's mid-range pull-up and Maxey floater trimmed the margin to three, but Luke Kennard's cold-blooded corner three and Booker free throws iced the Suns' lead for good.",
          runScore: "7-2 PHX",
          momentum: "home",
          keyPlayer: "Luke Kennard",
          impact: "significant",
        },
      ],
      clutchPlays: [
        {
          player: "Devin Booker",
          team: "PHX",
          description: "Step-back three from the top of the arc over Maxey's contest to push the lead to six with 2:48 remaining — the shot that ended Philadelphia's last serious charge.",
          timeRemaining: "2:48",
          winProbabilityShift: 22,
        },
        {
          player: "Tyrese Maxey",
          team: "PHI",
          description: "Maxey split the defense for a crafty euro-step layup to cut it to three, forcing a Phoenix timeout and briefly reanimating the Sixers' hopes.",
          timeRemaining: "1:19",
          winProbabilityShift: -11,
        },
      ],
      narrative: "This game lived and died on the three-point line — Phoenix launched a relentless barrage that overwhelmed Philadelphia's perimeter defense in waves. Booker and Bridges were an unstoppable dual threat that the Sixers simply had no schematic answer for. Even Maxey's heroics in the final minutes couldn't overcome a Suns team that shot the lights out from deep all night. Phoenix earns a critical home win that speaks to their legitimate Western Conference credibility.",
    },
    {
      gameId: "BOS-CHI-20261230",
      teams: { home: "CHI", away: "BOS" },
      finalScore: { home: 100, away: 115 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "3:45",
          description: "Chicago played the Celtics even through the first quarter, but Boston closed the half with a 16-5 burst triggered by Pritchard threes and Tatum playmaking, taking an 11-point lead into the break.",
          runScore: "16-5 BOS",
          momentum: "away",
          keyPlayer: "Payton Pritchard",
          impact: "game-changing",
        },
        {
          quarter: "Q3",
          timestamp: "7:22",
          description: "Norman Powell ignited Chicago with consecutive pull-up jumpers and a Buzelis and-one, briefly trimming Boston's lead to five and stirring the United Center crowd.",
          runScore: "9-2 CHI",
          momentum: "home",
          keyPlayer: "Norman Powell",
          impact: "notable",
        },
        {
          quarter: "Q3",
          timestamp: "1:58",
          description: "Paul George responded with two threes in 90 seconds and Boston's defense locked down, closing the third with a 14-4 run to push the lead to 18 and effectively end the contest.",
          runScore: "14-4 BOS",
          momentum: "away",
          keyPlayer: "Paul George",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "Boston never surrendered control after their halftime surge — the Celtics' offensive depth was simply suffocating for a Bulls team without the personnel to match up. Pritchard's relentless three-point shooting set the tone and Tatum's orchestration kept the offense humming even in its quieter moments. Chicago's brief third-quarter flicker was quickly extinguished by George's immediate counter-punch. This was a business-trip road win for the league's best team.",
    },
    {
      gameId: "NOP-DET-20261230",
      teams: { home: "DET", away: "NOP" },
      finalScore: { home: 115, away: 97 },
      swings: [
        {
          quarter: "Q1",
          timestamp: "5:33",
          description: "Detroit's defense suffocated New Orleans from the opening tip — Isaiah Joe's two steals in the first six minutes triggered transition buckets and established a tone the Pelicans never recovered from.",
          runScore: "12-3 DET",
          momentum: "home",
          keyPlayer: "Isaiah Joe",
          impact: "significant",
        },
        {
          quarter: "Q3",
          timestamp: "4:11",
          description: "Daniss Jenkins orchestrated a clinical 17-5 third-quarter run that turned a manageable 12-point game into an insurmountable 24-point chasm, punctuated by back-to-back Ausar Thompson assists-to-dunks.",
          runScore: "17-5 DET",
          momentum: "home",
          keyPlayer: "Daniss Jenkins",
          impact: "game-changing",
        },
      ],
      clutchPlays: [],
      narrative: "Detroit didn't just win this game — they delivered a complete 48-minute statement that underscores why they've become one of the East's most dangerous teams at 20-13. Isaiah Joe's four-steal, 20-point performance announced a two-way impact that belies his role-player label, while Ausar Thompson's Swiss-army versatility made New Orleans look overwhelmed at every level. The Pelicans' -27 leading differential tells the story more brutally than the final score. This Pistons core is ascending in real time.",
    },
    {
      gameId: "WAS-TOR-20261230",
      teams: { home: "TOR", away: "WAS" },
      finalScore: { home: 113, away: 100 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "8:01",
          description: "RJ Barrett took over early in the second, scoring 11 consecutive Toronto points across a 90-second stretch to erase a 5-point Washington lead and swing the game's emotional center of gravity.",
          runScore: "13-4 TOR",
          momentum: "home",
          keyPlayer: "RJ Barrett",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "6:44",
          description: "Alex Sarr's back-to-back shot-clock-beating buckets cut the lead to 7, but Jamal Shead's immediate response — a mid-range pull-up and a coast-to-coast layup — extended Toronto's cushion back to double digits.",
          runScore: "8-3 TOR",
          momentum: "home",
          keyPlayer: "Jamal Shead",
          impact: "significant",
        },
      ],
      clutchPlays: [],
      narrative: "Barrett was electric and efficient, attacking mismatches with authority and bailing out Toronto whenever Washington dared to creep close. Shead's growing maturity as a point guard was on full display — he never let the Wizards build a head of steam before snuffing out their runs. Poeltl's quiet dominance in the paint removed New Orleans' ability to attack downhill, turning this into a methodical Raptors statement win at Scotiabank Arena. Toronto looks like a genuine playoff contender when their three-headed attack is clicking.",
    },
    {
      gameId: "HOU-GSW-20261230",
      teams: { home: "GSW", away: "HOU" },
      finalScore: { home: 106, away: 105 },
      swings: [
        {
          quarter: "Q3",
          timestamp: "3:17",
          description: "Houston's Jabari Smith Jr. went on a personal 9-2 run, draining two threes and drawing a foul to push the Rockets ahead by 7 — their largest lead of the second half — and Chase Center fell eerily quiet.",
          runScore: "9-2 HOU",
          momentum: "away",
          keyPlayer: "Jabari Smith Jr.",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "5:44",
          description: "Podziemski erupted with three consecutive threes across a four-minute stretch, stunning Houston and flipping a 6-point deficit into a 3-point Golden State lead as Chase Center roared back to life.",
          runScore: "14-4 GSW",
          momentum: "home",
          keyPlayer: "Brandin Podziemski",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "1:02",
          description: "Sengun converted a difficult hook shot over Lendeborg to tie the game at 103, bringing the building to a hush and setting the stage for a frantic final minute.",
          runScore: "4-0 HOU",
          momentum: "away",
          keyPlayer: "Alperen Sengun",
          impact: "significant",
        },
      ],
      clutchPlays: [
        {
          player: "Brandin Podziemski",
          team: "GSW",
          description: "Catch-and-fire three from the left wing over Sheppard's close-out with 38 seconds remaining — the go-ahead bucket in a one-possession thriller that sent Chase Center into delirium.",
          timeRemaining: "0:38",
          winProbabilityShift: 41,
        },
        {
          player: "Alperen Sengun",
          team: "HOU",
          description: "Sengun posted up on the final possession, spun into the lane and got the shot off but it rattled in and out — the cruelest possible ending for a near triple-double performance.",
          timeRemaining: "0:04",
          winProbabilityShift: -38,
        },
        {
          player: "Reed Sheppard",
          team: "HOU",
          description: "Sheppard's steal and push-ahead layup with 1:28 left briefly retied the game at 103, injecting life back into the Rockets' bench and threatening to steal the win on the road.",
          timeRemaining: "1:28",
          winProbabilityShift: -19,
        },
      ],
      narrative: "This was New Year's Eve Eve basketball at its most theatrical — a game that swung in every direction before Podziemski delivered the dagger with 38 seconds left in the most gripping finish of the December 30 slate. Sengun's near triple-double was a masterclass in interior creation yet it still wasn't enough against Golden State's clutch shooting. The Warriors reaching .500 at 17-17 on the back of this win carries genuine narrative weight — Podziemski's emergence as a clutch performer may be the story of their season. Chase Center has rarely been louder.",
    },
    {
      gameId: "NYK-UTA-20261230",
      teams: { home: "UTA", away: "NYK" },
      finalScore: { home: 111, away: 115 },
      swings: [
        {
          quarter: "Q2",
          timestamp: "4:28",
          description: "Svi Mykhailiuk caught fire with four threes in the second quarter, dragging Utah to within 2 and threatening to turn Delta Center into a buzzing upset venue against the Knicks.",
          runScore: "14-6 UTA",
          momentum: "home",
          keyPlayer: "Svi Mykhailiuk",
          impact: "significant",
        },
        {
          quarter: "Q4",
          timestamp: "3:55",
          description: "OG Anunoby responded to Utah's fourth-quarter push with a three and two successive defensive stops, anchoring a 10-4 New York run that rebuilt the lead to 8 when the game looked like it might slip away.",
          runScore: "10-4 NYK",
          momentum: "away",
          keyPlayer: "OG Anunoby",
          impact: "game-changing",
        },
        {
          quarter: "Q4",
          timestamp: "1:14",
          description: "Keyonte George's driving floater and Markkanen's mid-post jumper trimmed it to four, forcing New York to execute down the stretch and briefly placing real doubt in what had appeared to be a comfortable win.",
          runScore: "6-2 UTA",
          momentum: "home",
          keyPlayer: "Keyonte George",
          impact: "notable",
        },
      ],
      clutchPlays: [
        {
          player: "Jalen Brunson",
          team: "NYK",
          description: "Brunson navigated two defenders on an isolation, drew the foul and hit both free throws with 52 seconds left to push the lead back to six and effectively close the door on Utah's upset bid.",
          timeRemaining: "0:52",
          winProbabilityShift: 18,
        },
        {
          player: "Svi Mykhailiuk",
          team: "UTA",
          description: "Mykhailiuk's seventh three of the night with 1:44 remaining cut the deficit to four and had Delta Center believing — but New York's answering possession drained the clock and ended the dream.",
          timeRemaining: "1:44",
          winProbabilityShift: -14,
        },
      ],
      narrative: "Nobody told Utah this was supposed to be an easy night for New York — Mykhailiuk's shooting exhibition and George's orchestration turned Delta Center into a genuine problem for a Knicks team that looked rattled at points. Towns and Anunoby ultimately steadied the ship, their veteran composure proving the decisive difference between the two rosters. Brunson's clutch free throws were prosaic but necessary, the kind of execution that separates playoff teams from pretenders. The Jazz lose, but their young core gave the Knicks everything they could handle.",
    },
  ],
};