// Auto-generated Clutch Factor Rankings data
// Weekly rankings of the NBA's most clutch performers

export interface ClutchPlayer {
  rank: number;
  player: string;
  team: string;
  clutchRating: number;
  clutchPts: number;
  clutchFgPct: number;
  clutchFtPct: number;
  gameWinners: number;
  clutchPlusMinus: number;
  biggestMoment: string;
  trend: "up" | "down" | "stable";
}

export interface ClutchData {
  generatedDate: string;
  weekLabel: string;
  players: ClutchPlayer[];
  clutchKing: { player: string; team: string; description: string };
  worstInClutch: { player: string; team: string; description: string };
  weeklyHighlight: string;
}

export const clutchData: ClutchData = {
  generatedDate: "December 21, 2026",
  weekLabel: "Week of December 21–27, 2026",
  players: [
    {
      rank: 1,
      player: "Shai Gilgeous-Alexander",
      team: "OKC",
      clutchRating: 99,
      clutchPts: 9.4,
      clutchFgPct: 58.3,
      clutchFtPct: 95.2,
      gameWinners: 4,
      clutchPlusMinus: +14.2,
      biggestMoment:
        "With 18 seconds left and OKC down one in Atlanta, SGA pump-faked Dejounte Murray into the air, absorbed contact on the drive, and sank both free throws — then sealed it with a steal on the ensuing inbound. The building went silent in the most complete one-man closing sequence of the week.",
      trend: "up",
    },
    {
      rank: 2,
      player: "Devin Booker",
      team: "PHX",
      clutchRating: 97,
      clutchPts: 8.8,
      clutchFgPct: 54.1,
      clutchFtPct: 91.7,
      gameWinners: 3,
      clutchPlusMinus: +11.6,
      biggestMoment:
        "Trailing by one at Memphis with 34 seconds remaining, Booker caught a Beal kick-out on the right wing, shot-faked Desmond Bane off his feet, and buried a pull-up mid-range jumper to put Phoenix ahead for good. It was the fourth time this season he has personally authored the decisive bucket in a road win.",
      trend: "up",
    },
    {
      rank: 3,
      player: "Donovan Mitchell",
      team: "CLE",
      clutchRating: 96,
      clutchPts: 8.1,
      clutchFgPct: 51.9,
      clutchFtPct: 88.4,
      gameWinners: 3,
      clutchPlusMinus: +9.8,
      biggestMoment:
        "Tied at 109 against Utah with 1:12 left, Mitchell curled off a Mobley screen, caught the ball in traffic at the elbow, and drained a step-back three over Keyonte George that functionally ended the game. His five made threes in clutch minutes this week rank first in the entire league.",
      trend: "up",
    },
    {
      rank: 4,
      player: "Jayson Tatum",
      team: "BOS",
      clutchRating: 95,
      clutchPts: 7.9,
      clutchFgPct: 50.6,
      clutchFtPct: 86.5,
      gameWinners: 2,
      clutchPlusMinus: +8.7,
      biggestMoment:
        "With Detroit cutting Boston's lead to one on a Cade Cunningham three-pointer, Tatum answered on the very next possession — isolating on the left block, spinning baseline past Ausar Thompson, and laying it in with his left hand to restore a three-point cushion that held through the final whistle.",
      trend: "stable",
    },
    {
      rank: 5,
      player: "Stephen Curry",
      team: "GSW",
      clutchRating: 95,
      clutchPts: 7.6,
      clutchFgPct: 52.4,
      clutchFtPct: 90.1,
      gameWinners: 2,
      clutchPlusMinus: +7.9,
      biggestMoment:
        "Golden State was clinging to a two-point lead in Milwaukee when Curry received a Draymond Green handoff at the top of the key, dribbled once left, and launched a 31-footer over Damian Lillard's outstretched hand that turned a nail-biter into a six-point game with 90 seconds left. The shot was so audacious even the opposing bench stopped to watch it fall.",
      trend: "up",
    },
    {
      rank: 6,
      player: "Giannis Antetokounmpo",
      team: "MIA",
      clutchRating: 94,
      clutchPts: 8.3,
      clutchFgPct: 61.5,
      clutchFtPct: 72.3,
      gameWinners: 2,
      clutchPlusMinus: +10.4,
      biggestMoment:
        "Against Sacramento, Giannis caught a lob in the paint with 2:30 remaining and three Kings converging — he absorbed all three, got fouled, and converted the and-one to push Miami's lead to seven. The sequence embodied his clutch identity: brute-force efficiency when finesse players disappear.",
      trend: "up",
    },
    {
      rank: 7,
      player: "Jaylen Brown",
      team: "BOS",
      clutchRating: 91,
      clutchPts: 6.8,
      clutchFgPct: 48.7,
      clutchFtPct: 83.2,
      gameWinners: 2,
      clutchPlusMinus: +6.4,
      biggestMoment:
        "Boston's secondary closer made his case for co-billing when he stripped Jalen Duren on a would-be game-tying layup attempt with 11 seconds left, then calmly iced it at the line with two free throws. It was his third defensive clutch play of the week — the kind that never shows up in highlights but always shows up in wins.",
      trend: "up",
    },
    {
      rank: 8,
      player: "Luka Dončić",
      team: "DAL",
      clutchRating: 90,
      clutchPts: 8.5,
      clutchFgPct: 44.2,
      clutchFtPct: 79.8,
      gameWinners: 1,
      clutchPlusMinus: +4.1,
      biggestMoment:
        "Down three in Denver with 40 seconds left, Dončić dribbled through a double-team near the logo, stepped back to the arc, and splashed a go-ahead three that sent American Airlines Center — watching on the road feed — into chaos. The shot was entirely improbable and entirely Luka.",
      trend: "stable",
    },
    {
      rank: 9,
      player: "Victor Wembanyama",
      team: "SAS",
      clutchRating: 89,
      clutchPts: 6.2,
      clutchFgPct: 53.8,
      clutchFtPct: 81.4,
      gameWinners: 1,
      clutchPlusMinus: +7.6,
      biggestMoment:
        "With San Antonio protecting a one-point lead in the final minute on the road, Wembanyama met a Nikola Jokić post-up with a perfectly timed swat that sent the ball bouncing into the open court — Devin Vassell recovered, and the Spurs' lead held. It was the defensive clutch play of the week, full stop.",
      trend: "up",
    },
    {
      rank: 10,
      player: "Kevin Durant",
      team: "PHX",
      clutchRating: 88,
      clutchPts: 7.1,
      clutchFgPct: 55.0,
      clutchFtPct: 84.6,
      gameWinners: 1,
      clutchPlusMinus: +5.3,
      biggestMoment:
        "Durant's mid-week contribution to Phoenix's clutch résumé came Wednesday in Portland — a falling-out-of-bounds turnaround fadeaway over two defenders with 58 seconds left that gave the Suns a lead they never relinquished. The shot was physically impossible and statistically inconvenient for every defender who guarded it.",
      trend: "stable",
    },
    {
      rank: 11,
      player: "Ja Morant",
      team: "MEM",
      clutchRating: 86,
      clutchPts: 6.9,
      clutchFgPct: 46.1,
      clutchFtPct: 77.9,
      gameWinners: 1,
      clutchPlusMinus: +3.7,
      biggestMoment:
        "Morant detonated in the fourth quarter of Memphis's Christmas Eve home game, absorbing a hard foul on a full-speed floater attempt and converting the three-point play to tie the score at 104 — his acceleration in traffic in the final two minutes is simply a different gear than anyone else in the building.",
      trend: "up",
    },
    {
      rank: 12,
      player: "LeBron James",
      team: "LAL",
      clutchRating: 85,
      clutchPts: 6.4,
      clutchFgPct: 48.3,
      clutchFtPct: 75.5,
      gameWinners: 1,
      clutchPlusMinus: +4.9,
      biggestMoment:
        "LeBron's most decisive moment this week came in the final 90 seconds against Minnesota — he drove baseline, drew three Timberwolves into the paint, then whipped a no-look kick-out to Austin Reaves in the corner for a go-ahead three that felt choreographed. At year 24, he is still making the right play when the wrong play is so much easier.",
      trend: "stable",
    },
    {
      rank: 13,
      player: "Tyrese Haliburton",
      team: "IND",
      clutchRating: 83,
      clutchPts: 5.8,
      clutchFgPct: 47.6,
      clutchFtPct: 88.9,
      gameWinners: 1,
      clutchPlusMinus: +3.2,
      biggestMoment:
        "Haliburton authored Indiana's most electrically shared clutch moment of the week — finding Bennedict Mathurin backdoor for the go-ahead layup with 22 seconds left in a one-point game against Orlando, then hunting down a loose ball on the defensive end to complete a two-possession swing that felt more like a scripted play than an improvised win.",
      trend: "up",
    },
    {
      rank: 14,
      player: "Alperen Sengun",
      team: "HOU",
      clutchRating: 81,
      clutchPts: 5.9,
      clutchFgPct: 52.9,
      clutchFtPct: 68.4,
      gameWinners: 0,
      clutchPlusMinus: +1.8,
      biggestMoment:
        "In a Thursday tilt against New Orleans, Sengun caught a pocket pass at the nail in the final minute, sold a drive right, and looped a left-handed runner off the glass to give Houston a three-point lead. It was the most sophisticated finish from a big man all week — equal parts craft, patience, and audacity.",
      trend: "stable",
    },
    {
      rank: 15,
      player: "Darius Garland",
      team: "CLE",
      clutchRating: 79,
      clutchPts: 5.4,
      clutchFgPct: 44.8,
      clutchFtPct: 92.3,
      gameWinners: 0,
      clutchPlusMinus: +2.6,
      biggestMoment:
        "Garland's clutch value this week lived at the free-throw line — he was fouled intentionally five times in final-minute scenarios and converted 9-of-10, keeping Cleveland alive in games where their offense otherwise stalled. When the Cavaliers need a bucket-on-demand from the stripe, Garland is as automatic as anyone in the Eastern Conference.",
      trend: "up",
    },
    {
      rank: 16,
      player: "Desmond Bane",
      team: "MEM",
      clutchRating: 77,
      clutchPts: 5.1,
      clutchFgPct: 46.7,
      clutchFtPct: 85.0,
      gameWinners: 0,
      clutchPlusMinus: +1.4,
      biggestMoment:
        "Bane's defining moment this week came late against Indiana — back-to-back corner threes in a 90-second span that turned a four-point deficit into a two-point Memphis lead and silenced a raucous Gainbridge Fieldhouse crowd. His gravity as a spot-up threat in final-minute sets forces defensive decisions that open the entire Memphis offense.",
      trend: "stable",
    },
    {
      rank: 17,
      player: "Scottie Barnes",
      team: "TOR",
      clutchRating: 75,
      clutchPts: 4.9,
      clutchFgPct: 49.1,
      clutchFtPct: 71.2,
      gameWinners: 1,
      clutchPlusMinus: +0.9,
      biggestMoment:
        "Barnes delivered Toronto's feel-good moment of the week — a one-handed put-back off his own miss with 4.3 seconds left to lift the Raptors over Houston in a game nobody expected them to win. His fearlessness attacking the glass in the final seconds, without any set play, is the kind of instinct you cannot coach.",
      trend: "up",
    },
    {
      rank: 18,
      player: "Anthony Edwards",
      team: "MIN",
      clutchRating: 73,
      clutchPts: 6.1,
      clutchFgPct: 38.5,
      clutchFtPct: 80.6,
      gameWinners: 0,
      clutchPlusMinus: -2.3,
      biggestMoment:
        "Edwards had the volume but the results came apart at the seams this week — he attempted six field goals in clutch situations across three games and converted just two, though his Step-back three to tie Golden State at 108 with 1:44 left showed his upside remains ferocious even when the percentages argue otherwise.",
      trend: "down",
    },
    {
      rank: 19,
      player: "Jalen Brunson",
      team: "NYK",
      clutchRating: 72,
      clutchPts: 5.7,
      clutchFgPct: 40.3,
      clutchFtPct: 87.5,
      gameWinners: 0,
      clutchPlusMinus: -1.7,
      biggestMoment:
        "Brunson's most memorable clutch sequence this week ended the wrong way — he crossed half-court with five seconds left in a tied game against Chicago, pulled up from 28 feet with a hand in his face, and rattled it out as the buzzer sounded. The shot selection will be debated; the courage to take it will not.",
      trend: "down",
    },
    {
      rank: 20,
      player: "Nikola Jokić",
      team: "DEN",
      clutchRating: 70,
      clutchPts: 5.2,
      clutchFgPct: 43.8,
      clutchFtPct: 65.4,
      gameWinners: 0,
      clutchPlusMinus: -3.8,
      biggestMoment:
        "Even Jokić's clutch stumble this week had a certain majesty — he orchestrated a beautiful 12-pass possession in Denver's final minute against Dallas that ended with an open corner three for Peyton Watson, who bricked it, but the genius of the construction was visible to anyone watching closely enough to appreciate doomed art.",
      trend: "down",
    },
  ],
  clutchKing: {
    player: "Shai Gilgeous-Alexander",
    team: "OKC",
    description:
      "SGA owns this week's clutch crown with a performance portfolio that blends assassin efficiency with point guard composure — 9.4 clutch points per game on 58.3% shooting, four game-winners, and a league-best +14.2 clutch plus-minus that tells you OKC simply does not lose when the game is on the line and the ball is in his hands. His closing sequence in Atlanta — the drive, the foul drawn, both free throws, and the steal — was the week's single most complete individual clutch act, executed against a hostile crowd without a trace of hesitation. What separates SGA from the rest of this list is not just that he scores in clutch moments but that he controls them: his pace slows, his decision-making sharpens, and his free-throw shooting approaches perfection when the stakes are highest. At 28 years old, he is operating at the apex of his clutch powers, and the rest of the league is running out of defensive answers.",
  },
  worstInClutch: {
    player: "Nikola Jokić",
    team: "DEN",
    description:
      "Putting Nikola Jokić here feels a little like writing up Mozart for a bad Tuesday rehearsal, but the numbers are the numbers: a -3.8 clutch plus-minus, zero game-winners, and a 65.4% free-throw rate in final-minute situations that would make his regular-season self file a formal complaint. The Joker has been generous with the basketball at precisely the wrong moments this week — two late turnovers and a pair of missed makeable mid-range looks have Denver fans stress-eating their holiday cookies earlier than scheduled. To be fair, he is still creating gorgeous basketball in those moments; it just has not been converting into points, wins, or anything resembling closure. Consider this a brief intermission in an otherwise hall-of-fame clutch career rather than a trend — Nikola will be back to solving defenses like algebra homework any game now.",
  },
  weeklyHighlight:
    "The week of December 21–27 delivered a Christmas-to-New-Year's stretch that reminded the league — if it needed reminding — that clutch basketball is the sport's most unforgiving theater. The defining act came Monday in Atlanta, where SGA essentially staged a one-man heist in the fourth quarter, turning what should have been a toss-up road game into a clinic on composure under pressure. Wednesday belonged to Devin Booker, who authored a closing sequence in Memphis so cold-blooded that Grizzlies fans briefly forgot they were watching a home game — his pull-up jumper with 34 seconds left was the kind of shot that gets texted between strangers. The Christmas Day slate brought its own drama: Tatum and Detroit's Cade Cunningham traded blows through 46 minutes before Jaylen Brown's defensive strip sealed the Celtics' win, and in Denver, Dončić's logo three briefly threatened to derail the holiday entirely before Wembanyama's block in San Antonio reminded everyone that the Spurs have their own superstar rewriting the rulebook for the position. The week's quietest but most significant clutch story, however, was Donovan Mitchell — five threes in clutch minutes is not an accident, and Cleveland's ability to survive tight games despite a losing record speaks directly to what their star guard becomes when the margins narrow. By Friday, the picture was clear: the league's clutch hierarchy is sharpening into something the postseason will have no choice but to reckon with.",
};