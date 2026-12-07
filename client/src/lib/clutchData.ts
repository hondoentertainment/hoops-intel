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
  generatedDate: "December 7, 2026",
  weekLabel: "Week of December 7–13, 2026",
  players: [
    {
      rank: 1,
      player: "Jalen Brunson",
      team: "NYK",
      clutchRating: 98,
      clutchPts: 9.4,
      clutchFgPct: 54.2,
      clutchFtPct: 95.8,
      gameWinners: 4,
      clutchPlusMinus: 12.3,
      biggestMoment:
        "With 38 seconds left and the Knicks down two against Boston, Brunson crossed over Jrue Holiday at the arc, pulled up from the mid-post on the third bounce, and drained the tie-equalizer before getting fouled — converting the and-one to put New York ahead for good. It was the fourth time in six weeks he had personally turned a clutch deficit into a lead.",
      trend: "up",
    },
    {
      rank: 2,
      player: "Shai Gilgeous-Alexander",
      team: "OKC",
      clutchRating: 97,
      clutchPts: 8.9,
      clutchFgPct: 51.7,
      clutchFtPct: 94.1,
      gameWinners: 3,
      clutchPlusMinus: 10.8,
      biggestMoment:
        "Against the Lakers with 1:14 remaining, SGA patiently walked Luka Doncic into a ball-screen at the elbow, rejected the switch, and hit a floating runner off the glass that gave Oklahoma City a lead they never surrendered — his 13-assist, 23-point effort the same night showed the full scope of his late-game orchestration.",
      trend: "stable",
    },
    {
      rank: 3,
      player: "Nikola Jokic",
      team: "DEN",
      clutchRating: 96,
      clutchPts: 8.2,
      clutchFgPct: 58.9,
      clutchFtPct: 88.3,
      gameWinners: 3,
      clutchPlusMinus: 11.5,
      biggestMoment:
        "Denver was up one with 2:30 left against Phoenix when Jokic caught a lob near the nail, pump-faked Kevin Durant into the air, drew the foul, and converted both free throws — then immediately turned around and swiped a pass in transition to end Phoenix's last real possession. The sequence was vintage Jokic: no wasted movement, maximum damage.",
      trend: "up",
    },
    {
      rank: 4,
      player: "Alperen Sengun",
      team: "HOU",
      clutchRating: 95,
      clutchPts: 7.8,
      clutchFgPct: 55.1,
      clutchFtPct: 86.7,
      gameWinners: 2,
      clutchPlusMinus: 13.1,
      biggestMoment:
        "In the final four minutes of Houston's nationally televised win, Sengun posted up twice in succession, hit an ambidextrous hook over a double-team, then sealed the victory by catching a lob off his own offensive rebound and finishing through contact — the kind of two-possession sequence that underscores why the Rockets are 18-5 and rising.",
      trend: "up",
    },
    {
      rank: 5,
      player: "Luka Doncic",
      team: "LAL",
      clutchRating: 95,
      clutchPts: 8.6,
      clutchFgPct: 49.3,
      clutchFtPct: 79.4,
      gameWinners: 3,
      clutchPlusMinus: 9.7,
      biggestMoment:
        "On the road in Oklahoma City with the Lakers clinging to a one-point lead, Doncic isolated SGA on the wing with 52 seconds left, drove baseline, and hit an improbable right-hand reverse layup off the backboard that all but sealed the game — a shot so spatially complex that the Thunder bench visibly went silent as it banked in.",
      trend: "up",
    },
    {
      rank: 6,
      player: "Franz Wagner",
      team: "ORL",
      clutchRating: 93,
      clutchPts: 7.3,
      clutchFgPct: 52.4,
      clutchFtPct: 91.2,
      gameWinners: 2,
      clutchPlusMinus: 8.9,
      biggestMoment:
        "With Cleveland down one and the game on the line in the final 90 seconds, Wagner used a drag screen to get a step on Darius Garland, attacked the nail, and lobbed a no-look pass over the helpside defender to an open cutter — before burying two straight free throws to ice the road win and confirm his status as Orlando's certified closer.",
      trend: "up",
    },
    {
      rank: 7,
      player: "Anthony Davis",
      team: "WAS",
      clutchRating: 92,
      clutchPts: 7.1,
      clutchFgPct: 53.8,
      clutchFtPct: 72.6,
      gameWinners: 2,
      clutchPlusMinus: 7.4,
      biggestMoment:
        "At Madison Square Garden with three minutes left and Washington protecting a three-point lead, Davis rejected Brunson's drive at the rim with his left hand, caught the outlet, sprinted the floor, and finished a two-handed slam over Julius Randle that essentially ended the game — a full-court defensive-to-offensive sequence that MSG had not seen coming.",
      trend: "up",
    },
    {
      rank: 8,
      player: "Jayson Tatum",
      team: "BOS",
      clutchRating: 91,
      clutchPts: 7.6,
      clutchFgPct: 46.1,
      clutchFtPct: 88.5,
      gameWinners: 2,
      clutchPlusMinus: 6.2,
      biggestMoment:
        "Trailing by one in Milwaukee with 1:08 on the clock, Tatum caught a swing pass on the left wing, faked Brook Lopez into a stumble, and drained a step-back three that gave Boston the lead and effectively emptied the Fiserv Forum of any remaining home optimism — his fourth go-ahead three-pointer in the final 90 seconds across the last three weeks.",
      trend: "stable",
    },
    {
      rank: 9,
      player: "Stephen Curry",
      team: "GSW",
      clutchRating: 90,
      clutchPts: 8.1,
      clutchFgPct: 44.7,
      clutchFtPct: 92.3,
      gameWinners: 3,
      clutchPlusMinus: 5.8,
      biggestMoment:
        "Golden State was down three with 44 seconds left against Minnesota when Curry caught a handoff at the top of the arc, shot-faked Rudy Gobert into a foul, and hit all three free throws — then, on the next possession, hit the go-ahead three off a curl from the logo that he had no business attempting and absolutely no intention of missing.",
      trend: "stable",
    },
    {
      rank: 10,
      player: "Jaylen Brown",
      team: "BOS",
      clutchRating: 89,
      clutchPts: 6.8,
      clutchFgPct: 50.2,
      clutchFtPct: 85.9,
      gameWinners: 1,
      clutchPlusMinus: 7.1,
      biggestMoment:
        "With two minutes left and Boston protecting a slim lead against Philadelphia, Brown attacked Joel Embiid off the bounce, drew the charge call that negated a Sixers bucket, then converted a and-one on the other end — a two-possession swing that turned a one-point game into a five-point cushion and left the Wells Fargo crowd utterly deflated.",
      trend: "up",
    },
    {
      rank: 11,
      player: "Donovan Mitchell",
      team: "CLE",
      clutchRating: 88,
      clutchPts: 7.2,
      clutchFgPct: 47.5,
      clutchFtPct: 90.1,
      gameWinners: 2,
      clutchPlusMinus: 4.9,
      biggestMoment:
        "Against Orlando with the Cavaliers down two and 1:22 remaining, Mitchell curled off a Jarrett Allen screen at the elbow, got a half-step on Franz Wagner, and lifted a pull-up jumper that tied the game — the sequence was so practiced, so executed under duress, that it carried the texture of a free-throw drill rather than a contested playoff-intensity possession.",
      trend: "stable",
    },
    {
      rank: 12,
      player: "Kevin Durant",
      team: "PHX",
      clutchRating: 87,
      clutchPts: 7.9,
      clutchFgPct: 48.3,
      clutchFtPct: 84.6,
      gameWinners: 1,
      clutchPlusMinus: 3.6,
      biggestMoment:
        "Phoenix trailing by one at Denver with under two minutes left, Durant caught a curl at the wing, rose over Aaron Gordon's outstretched contest, and drained a mid-range fadeaway that swung the lead back to the Suns — the shot was technically perfect and impossibly high-release, a reminder that even in a down season Durant's shot-making ceiling has no visible floor.",
      trend: "down",
    },
    {
      rank: 13,
      player: "Devin Booker",
      team: "PHX",
      clutchRating: 86,
      clutchPts: 6.9,
      clutchFgPct: 46.8,
      clutchFtPct: 91.7,
      gameWinners: 2,
      clutchPlusMinus: 4.1,
      biggestMoment:
        "With Phoenix tied against San Antonio and 58 seconds remaining, Booker dribbled off a high ball-screen, waited out the coverage, and fired a step-back two from 19 feet that kissed the front of the rim and dropped — a shot he had hit from the same spot in the same building three years earlier to send a playoff series to overtime, and muscle memory did the rest.",
      trend: "up",
    },
    {
      rank: 14,
      player: "Brandon Ingram",
      team: "LAC",
      clutchRating: 84,
      clutchPts: 6.4,
      clutchFgPct: 48.9,
      clutchFtPct: 83.3,
      gameWinners: 1,
      clutchPlusMinus: 2.8,
      biggestMoment:
        "With the Clippers down one at Target Center and 1:40 left, Ingram isolated Jaden McDaniels on the right block, turned him twice with a jab-step series, and lifted a silky mid-range jumper to put Los Angeles ahead — a shot that nearly delivered a stunning road upset against Minnesota before the Wolves answered on the ensuing possession to eventually escape.",
      trend: "up",
    },
    {
      rank: 15,
      player: "Tyrese Haliburton",
      team: "IND",
      clutchRating: 83,
      clutchPts: 5.7,
      clutchFgPct: 44.2,
      clutchFtPct: 87.4,
      gameWinners: 1,
      clutchPlusMinus: 3.3,
      biggestMoment:
        "Indiana was tied with Miami with 1:55 left when Haliburton drove the lane off a pick-and-roll, saw Myles Turner cutting backdoor, and threaded a no-look bounce pass through three defenders for the go-ahead layup — the kind of spatially precise decision that reminds you his clutch value is as much about assist gravity as personal scoring.",
      trend: "stable",
    },
    {
      rank: 16,
      player: "Damian Lillard",
      team: "MIL",
      clutchRating: 81,
      clutchPts: 7.1,
      clutchFgPct: 41.3,
      clutchFtPct: 93.8,
      gameWinners: 1,
      clutchPlusMinus: 1.4,
      biggestMoment:
        "Milwaukee tied against Boston with 48 seconds remaining, Lillard came off a Giannis pin-down on the left wing, caught it at the logo, and launched a 29-footer that cleared the Boston crowd out of its seats — the shot rattled in-and-out and Boston held on, but the audacity of the selection is precisely why Lillard remains in this conversation even on a week when the results did not follow.",
      trend: "down",
    },
    {
      rank: 17,
      player: "LeBron James",
      team: "LAL",
      clutchRating: 80,
      clutchPts: 5.9,
      clutchFgPct: 50.6,
      clutchFtPct: 68.2,
      gameWinners: 1,
      clutchPlusMinus: 2.1,
      biggestMoment:
        "With Los Angeles protecting a two-point lead at Oklahoma City in the final minute, LeBron caught a switch-mismatch against a smaller defender on the left block, turned, pump-faked, and drew the foul — missing the first free throw before converting the second to hold the lead, a sequence that was vintage LeBron decision-making attached to a free-throw line that refuses to age gracefully.",
      trend: "stable",
    },
    {
      rank: 18,
      player: "Ja Morant",
      team: "MEM",
      clutchRating: 78,
      clutchPts: 6.2,
      clutchFgPct: 43.7,
      clutchFtPct: 76.5,
      gameWinners: 1,
      clutchPlusMinus: -1.2,
      biggestMoment:
        "With Memphis down two against New Orleans with 90 seconds left, Morant exploded off a pick-and-roll, got to the rim in two dribbles, and finished a left-handed runner over Brandon Ingram to tie the game — it was the kind of spontaneous physical expression that makes Morant impossible to game-plan for, even if the minus-1.2 clutch plus-minus suggests the Grizzlies still have some work to do around him in those moments.",
      trend: "up",
    },
    {
      rank: 19,
      player: "Trae Young",
      team: "ATL",
      clutchRating: 75,
      clutchPts: 6.7,
      clutchFgPct: 38.4,
      clutchFtPct: 88.9,
      gameWinners: 0,
      clutchPlusMinus: -3.7,
      biggestMoment:
        "Atlanta was tied with Charlotte with 1:10 left when Young navigated three layers of pressure coverage, rose from just inside the arc, and hit a floating pull-up that put the Hawks ahead — before Charlotte answered with a three on the next possession and Atlanta's defense buckled entirely, turning a potential game-winner into simply the second-to-last bucket in a loss.",
      trend: "down",
    },
    {
      rank: 20,
      player: "Reed Sheppard",
      team: "HOU",
      clutchRating: 72,
      clutchPts: 4.3,
      clutchFgPct: 52.1,
      clutchFtPct: 90.0,
      gameWinners: 0,
      clutchPlusMinus: 6.8,
      biggestMoment:
        "With Houston up three and the opponent pressing full-court in the final 90 seconds, Sheppard caught the inbound, calmly surveyed the floor, and hit a corner three off the skip pass that ended the game before it got interesting — not a walk-off buzzer-beater, but the kind of 52-foot-of-court composure from a 21-year-old that tells you exactly what kind of clutch player he is becoming.",
      trend: "up",
    },
  ],
  clutchKing: {
    player: "Jalen Brunson",
    team: "NYK",
    description:
      "Jalen Brunson has quietly built the most reliable clutch resume in the NBA this December, converting at over 54 percent from the field in the final five minutes of close games while leading all guards with 4 game-winners through the first three weeks of the month. What separates Brunson from the field is not just the shooting efficiency — it is the decisiveness: he has not taken a clutch shot this week that required more than one pump-fake to generate, which means defenses are perpetually a half-step behind his actual intent. At Madison Square Garden, in front of a crowd that has seen Knicks basketball long enough to recognize the difference between a performer and a closer, Brunson has become the latter in the most visible market in the league. The Clutch King crown this week belongs to him unambiguously.",
  },
  worstInClutch: {
    player: "Trae Young",
    team: "ATL",
    description:
      "Trae Young is a genuinely gifted basketball player who has somehow managed to make clutch time feel like an extended theatrical tragedy this week — the kind where you know exactly how it ends but keep watching anyway out of morbid curiosity. His minus-3.7 clutch plus-minus is the worst among rotation players who are actively being asked to close games, which is a remarkable achievement given that he is also scoring 6.7 clutch points per game and shooting nearly 89 percent from the line. The box score keeps telling you he's doing something; the scoreboard keeps politely disagreeing. Atlanta's coaches have the look of people who have read every chapter of the Trae Young clutch improvement manual and are waiting for the section that actually solves the problem.",
  },
  weeklyHighlight:
    "The week of December 7–13 delivered the kind of clutch theater that reminds you why late-game basketball is the sport's purest form of drama. Jalen Brunson's and-one at the Garden on Tuesday — delivered against a Boston defense that had no intention of letting him reach the line — set the tone for a week of late-game heroics that cascaded across every time zone. By Thursday, Shai Gilgeous-Alexander was threading the needle against Los Angeles with 13 assists and the kind of late-game orchestration that made you briefly forget his team was playing without Holmgren and against one of the West's best records. Stephen Curry answered on Friday, pulling off a three-free-throw equalizer and a logo three in Minnesota that defied both physics and professional odds-making, while Nikola Jokic quietly posted his third consecutive week of positive clutch plus-minus with the ease of a man who finds high-pressure possessions genuinely relaxing. The week's most compelling subplot, however, belonged to the emerging closers: Franz Wagner cementing his late-game credentials in Cleveland, Alperen Sengun finishing two consecutive clutch possessions in ways that Houston opponents have no scouting solution for, and Reed Sheppard providing the kind of corner-three composure under pressure that is rarer in 21-year-olds than any box score statistic can measure. Meanwhile, Trae Young continues to generate the most fascinating closing-time statistical paradox in the league — producing and yet not producing, in ways that only Atlanta fans fully understand and the rest of us quietly appreciate for its dramatic consistency.",
};