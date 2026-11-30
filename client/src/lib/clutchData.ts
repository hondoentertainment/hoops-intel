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
  generatedDate: "November 30, 2026",
  weekLabel: "Week of November 30–6, 2026",
  players: [
    {
      rank: 1,
      player: "Luka Doncic",
      team: "LAL",
      clutchRating: 98,
      clutchPts: 9.4,
      clutchFgPct: 54.2,
      clutchFtPct: 91.3,
      gameWinners: 4,
      clutchPlusMinus: 18.6,
      biggestMoment:
        "With the Lakers trailing Memphis by two and 38 seconds left at FedExForum, Doncic pulled up from seven feet behind the arc, drilled a step-back three over Jaren Jackson Jr., and then — after Memphis called timeout — calmly sank two free throws to seal it. The building went silent in a way that only happens when everyone in the arena knows they just watched something inevitable.",
      trend: "up",
    },
    {
      rank: 2,
      player: "Victor Wembanyama",
      team: "SAS",
      clutchRating: 97,
      clutchPts: 8.7,
      clutchFgPct: 51.8,
      clutchFtPct: 88.0,
      gameWinners: 3,
      clutchPlusMinus: 21.4,
      biggestMoment:
        "With San Antonio up three and Boston's Jaylen Brown driving the lane for what could have been a game-tying layup in the final minute, Wembanyama materialised from the weak side and swatted the ball into the fourth row — the exclamation point on a performance that left the Celtics' coaching staff shaking their heads. It wasn't just a block; it was a full stop at the end of a sentence Boston couldn't finish.",
      trend: "up",
    },
    {
      rank: 3,
      player: "Giannis Antetokounmpo",
      team: "MIA",
      clutchRating: 96,
      clutchPts: 8.1,
      clutchFgPct: 58.6,
      clutchFtPct: 79.4,
      gameWinners: 3,
      clutchPlusMinus: 16.9,
      biggestMoment:
        "Cleveland tied it at 108 with 1:12 remaining in what felt like a momentum-shifting moment for the Cavaliers, but Giannis answered with a thunderous two-handed put-back dunk off his own miss — a play so primal it rattled the backboard and effectively ended the game before the final whistle. His plus-18 in clutch minutes this week alone is the most dominant two-way differential among frontcourt players on the entire slate.",
      trend: "up",
    },
    {
      rank: 4,
      player: "Scottie Barnes",
      team: "TOR",
      clutchRating: 94,
      clutchPts: 7.8,
      clutchFgPct: 50.0,
      clutchFtPct: 85.7,
      gameWinners: 2,
      clutchPlusMinus: 14.2,
      biggestMoment:
        "With Toronto up one on Denver and Jokic posting up in the paint with 45 seconds left, Barnes stripped the ball clean, pushed in transition, and finished through contact with a lefty floater that banked in — drawing the foul for a potential four-point play. That possession was the dagger, and Barnes delivered it with the calm of a veteran who has stopped caring how big the moment is.",
      trend: "up",
    },
    {
      rank: 5,
      player: "Jalen Johnson",
      team: "ATL",
      clutchRating: 92,
      clutchPts: 7.2,
      clutchFgPct: 52.3,
      clutchFtPct: 83.3,
      gameWinners: 2,
      clutchPlusMinus: 13.5,
      biggestMoment:
        "At Madison Square Garden with Atlanta's lead cut to four and the Knicks crowd roaring back to life, Johnson isolated on the left elbow, faked his defender into the air, and hit a mid-range jumper with 1:50 left that pushed the lead back to six and effectively put the game in the refrigerator. MSG went from electric to funereal in roughly two dribbles.",
      trend: "up",
    },
    {
      rank: 6,
      player: "Keyonte George",
      team: "UTA",
      clutchRating: 90,
      clutchPts: 7.6,
      clutchFgPct: 58.3,
      clutchFtPct: 90.0,
      gameWinners: 2,
      clutchPlusMinus: 11.8,
      biggestMoment:
        "Phoenix cut Utah's lead to two with under two minutes remaining and the Footprint Center crowd smelling blood, but George answered on the very next possession with a catch-and-shoot three from the left corner — his seventh made three of the night — that pushed the cushion back to five and ended Phoenix's rally before it ever truly began. For a 21-year-old on a rebuilding team, his composure in that moment bordered on alarming.",
      trend: "up",
    },
    {
      rank: 7,
      player: "Franz Wagner",
      team: "ORL",
      clutchRating: 88,
      clutchPts: 6.9,
      clutchFgPct: 47.6,
      clutchFtPct: 92.3,
      gameWinners: 2,
      clutchPlusMinus: 10.4,
      biggestMoment:
        "Orlando and Detroit were tied at 102 with 90 seconds left when Wagner received a handoff on the right wing, pump-faked the closeout defender off his feet, took two dribbles into the lane, and kissed a one-handed runner off the glass that gave Orlando the lead for good. He then picked off Cunningham's response pass and walked to the free-throw line to close it out — all within 40 seconds.",
      trend: "up",
    },
    {
      rank: 8,
      player: "Austin Reaves",
      team: "LAL",
      clutchRating: 87,
      clutchPts: 6.4,
      clutchFgPct: 50.0,
      clutchFtPct: 95.0,
      gameWinners: 1,
      clutchPlusMinus: 12.1,
      biggestMoment:
        "With Memphis pressing for a late comeback and Doncic temporarily on the bench in foul trouble, Reaves took over the floor completely — hitting back-to-back mid-range jumpers over Memphis's switching defense that stretched the lead from two to six and effectively made Doncic's late heroics unnecessary. His ability to be the guy when the guy isn't available is quietly becoming his defining trait.",
      trend: "up",
    },
    {
      rank: 9,
      player: "Immanuel Quickley",
      team: "TOR",
      clutchRating: 85,
      clutchPts: 5.1,
      clutchFgPct: 44.4,
      clutchFtPct: 88.9,
      gameWinners: 1,
      clutchPlusMinus: 9.7,
      biggestMoment:
        "With Toronto's upset of Denver hanging by a thread and Jokic hunting a mismatch in the post, Quickley called his own number on the other end — driving baseline, drawing two Denver defenders, and threading a laser pass to a cutting Barnes for a lay-in that pushed the lead to four with 58 seconds left. Fourteen assists on the night, and the most important was the one that nobody could argue with.",
      trend: "up",
    },
    {
      rank: 10,
      player: "Ayo Dosunmu",
      team: "MIN",
      clutchRating: 83,
      clutchPts: 6.8,
      clutchFgPct: 46.7,
      clutchFtPct: 100.0,
      gameWinners: 1,
      clutchPlusMinus: 15.3,
      biggestMoment:
        "Sacramento made a cosmetic run in the fourth quarter to close the gap to five, and Dosunmu immediately ended the conversation by pulling up from the right hash mark and draining a cold-blooded three that had no hesitation whatsoever in it. His slate-best plus-29 differential tells you everything — when Dosunmu is on the floor in tight moments, the Wolves simply do not lose.",
      trend: "up",
    },
    {
      rank: 11,
      player: "Stephen Curry",
      team: "GSW",
      clutchRating: 91,
      clutchPts: 7.3,
      clutchFgPct: 45.5,
      clutchFtPct: 93.8,
      gameWinners: 3,
      clutchPlusMinus: 8.4,
      biggestMoment:
        "Golden State trailed Dallas by one with 22 seconds remaining when Curry — double-teamed at half court — split the trap, dribbled into space near the logo, and launched a 31-footer that went dead center through the net before the arena had time to process the degree of difficulty. The Warriors bench erupted before the ball even landed; everyone in the building knew exactly what had just happened.",
      trend: "stable",
    },
    {
      rank: 12,
      player: "Devin Booker",
      team: "PHX",
      clutchRating: 82,
      clutchPts: 6.6,
      clutchFgPct: 43.8,
      clutchFtPct: 91.7,
      gameWinners: 2,
      clutchPlusMinus: 4.2,
      biggestMoment:
        "Despite Phoenix's tough loss to Utah, Booker gave the Suns a puncher's chance in the final two minutes — scoring five consecutive points in 90 seconds with the kind of shot-making that reminded everyone why he has been a clutch performer for years. His 44.3% clutch FG rate on the week dipped below his season average, but the volume and difficulty of the shots he attempted left nothing on the table.",
      trend: "down",
    },
    {
      rank: 13,
      player: "Jaylen Brown",
      team: "BOS",
      clutchRating: 80,
      clutchPts: 5.9,
      clutchFgPct: 41.2,
      clutchFtPct: 84.6,
      gameWinners: 1,
      clutchPlusMinus: -3.8,
      biggestMoment:
        "In Boston's loss to San Antonio, Brown kept the Celtics within striking distance in the final three minutes with a mid-range pull-up and a pair of free throws that forced the Spurs to earn every possession down the stretch. His late-game aggression in the face of Wembanyama's rim protection was arguably the most courageous shot-making on the losing end of any game this week.",
      trend: "down",
    },
    {
      rank: 14,
      player: "Donovan Mitchell",
      team: "CLE",
      clutchRating: 79,
      clutchPts: 6.1,
      clutchFgPct: 40.0,
      clutchFtPct: 87.5,
      gameWinners: 1,
      clutchPlusMinus: -5.1,
      biggestMoment:
        "Cleveland's loss to Miami was painful, but Mitchell made it competitive until the very end — scoring six clutch-time points in the final five minutes including a floating one-legged jumper over Giannis that cut the deficit to three with 1:40 remaining. He simply ran out of room to maneuver against a Heat team that had too much defensive length and a rampaging Giannis who was simply not going to let the Cavaliers win.",
      trend: "down",
    },
    {
      rank: 15,
      player: "Nikola Jokic",
      team: "DEN",
      clutchRating: 77,
      clutchPts: 5.4,
      clutchFgPct: 38.5,
      clutchFtPct: 75.0,
      gameWinners: 1,
      clutchPlusMinus: -7.3,
      biggestMoment:
        "Jokic fought valiantly to keep Denver's season series hopes alive against Toronto, scoring seven clutch-window points in his signature off-rhythm style and finding cutters for two more baskets when the Raptors tried to wall him off. The loss wasn't on him — his 75% clutch free-throw rate in a game Denver needed to close out is the legitimate crack in the armor that dropped him to 15th on this list.",
      trend: "down",
    },
    {
      rank: 16,
      player: "Darius Garland",
      team: "CLE",
      clutchRating: 74,
      clutchPts: 4.8,
      clutchFgPct: 37.5,
      clutchFtPct: 80.0,
      gameWinners: 0,
      clutchPlusMinus: -6.4,
      biggestMoment:
        "Garland connected on a stepback three with 2:30 left in Cleveland's loss to Miami that momentarily tightened the game to two possessions and had the Rocket Mortgage FieldHouse crowd believing again — only for Giannis to answer immediately with the put-back dunk that extinguished every last flicker of hope. That sequence, in miniature, captures Garland's entire clutch week: good enough to make it interesting, not quite enough to change the ending.",
      trend: "stable",
    },
    {
      rank: 17,
      player: "Josh Giddey",
      team: "OKC",
      clutchRating: 71,
      clutchPts: 4.2,
      clutchFgPct: 36.4,
      clutchFtPct: 66.7,
      gameWinners: 0,
      clutchPlusMinus: -4.9,
      biggestMoment:
        "In a contested Western Conference game that came down to the wire, Giddey made a gorgeous skip pass to an open shooter in the corner that could have given Oklahoma City the lead — only to watch the recipient brick the three and fall into Giddey's own missed free throw sequence 40 seconds later. His facilitation in clutch moments is genuinely elite; his 66.7% from the stripe is the problem the entire league is now designing its late-game fouling strategies around.",
      trend: "down",
    },
    {
      rank: 18,
      player: "RJ Barrett",
      team: "NYK",
      clutchRating: 68,
      clutchPts: 4.5,
      clutchFgPct: 35.7,
      clutchFtPct: 78.6,
      gameWinners: 0,
      clutchPlusMinus: -9.2,
      biggestMoment:
        "With Atlanta up six and MSG growing louder by the possession, Barrett converted a driving layup and a free throw to cut the deficit to three and momentarily silence the Atlanta bench — before Jalen Johnson answered on the very next trip to deliver the shot that officially broke New York's spirit. Barrett's late-game effort was genuine; the Knicks' clutch infrastructure around him, however, is a renovation project that is nowhere near finished.",
      trend: "down",
    },
    {
      rank: 19,
      player: "Ja Morant",
      team: "MEM",
      clutchRating: 65,
      clutchPts: 4.9,
      clutchFgPct: 33.3,
      clutchFtPct: 72.2,
      gameWinners: 0,
      clutchPlusMinus: -11.7,
      biggestMoment:
        "Morant had his moments — including a breathtaking spin move through two Lakers defenders in the fourth quarter that produced an and-one — but his 33.3% shooting in clutch situations against Los Angeles ultimately meant that for every dazzling Ja moment there was a pulled-up three rattling out or a midrange attempt coming off the wrong part of the rim. The highlight reel exists; the winning percentages in those moments, not so much.",
      trend: "down",
    },
    {
      rank: 20,
      player: "Zach LaVine",
      team: "SAC",
      clutchRating: 59,
      clutchPts: 3.6,
      clutchFgPct: 28.6,
      clutchFtPct: 68.8,
      gameWinners: 0,
      clutchPlusMinus: -14.1,
      biggestMoment:
        "LaVine's most memorable clutch moment this week was a step-back three attempt against Minnesota in the dying seconds with Sacramento already down eight — a shot that clanged so emphatically off the back iron that it seemed to echo the Kings' entire late-game philosophy. He is shooting 28.6% in clutch situations this week, a number so low it has become its own news cycle in Sacramento, where the front office is reportedly beginning to ask very pointed questions at practice.",
      trend: "down",
    },
  ],
  clutchKing: {
    player: "Luka Doncic",
    team: "LAL",
    description:
      "Luka Doncic owns this week's Clutch Factor Rankings in the same way he owned FedExForum on Wednesday night — completely, unhurriedly, and with the faint air of a man who has already seen how this ends. His 9.4 clutch points per game lead every player on this list, his 54.2% clutch field-goal percentage is simply not a number that guards are supposed to shoot in the final five minutes against elite defenses, and his four game-winners this season are already two more than the next closest player. What elevates Doncic above the rest this week is not just the volume or the efficiency — it is the specific cruelty of his timing. He does not simply hit big shots; he hits them at precisely the moment an opponent has committed to the belief that they might actually get away with it. The step-back three over Jaren Jackson Jr. with 38 seconds left in Memphis was the definitive clutch sequence of the entire November slate, and it was vintage Luka: improbable, unhurried, and absolutely devastating.",
  },
  worstInClutch: {
    player: "Zach LaVine",
    team: "SAC",
    description:
      "Somewhere in Sacramento, a Kings analytics intern has built a spreadsheet that definitively proves Zach LaVine should not be on the floor in the final five minutes of close games, and that spreadsheet is currently being quietly emailed to everyone in the front office except LaVine himself. His 28.6% clutch field-goal percentage this week is the kind of number that makes you wonder if the basket gets smaller when the clock ticks below five minutes, and his minus-14.1 clutch plus-minus suggests that Sacramento opponents have identified his presence in late-game lineups as, essentially, a gift. To be fair to LaVine, he is out there trying — the step-back threes are still being launched with full conviction, the energy is genuine, and the highlights are still occasionally, heart-stoppingly there. It is merely the results that are catastrophically, almost impressively absent.",
  },
  weeklyHighlight:
    "If the week of November 30 had a thesis, it was this: clutch basketball in the 2026 NBA is a young person's game, and the young people know it. The defining late-game sequence of the entire slate did not come from a grizzled veteran working a pick-and-roll — it came from Luka Doncic, 27 years old and already operating like a basketball oracle, pulling a step-back three from seven feet behind the arc over Jaren Jackson Jr. in a hostile FedExForum with the game on the line and not a molecule of doubt in his body. That shot, and the two free throws that followed it, confirmed what the Lakers' 16-4 record has been quietly announcing for weeks: this team closes. Meanwhile, in Toronto, the Raptors staged the week's most improbable clutch narrative — Scottie Barnes and Immanuel Quickley dismantling Jokic's Denver Nuggets in the fourth quarter of a game nobody gave the 8-11 Raptors a prayer in, with Quickley's threading-the-needle assist and Barnes' and-one layup over Denver's switching defense combining for the kind of two-man game that playoff teams spend entire training camps trying to build. Victor Wembanyama's late-game block to seal the Spurs' win over Boston was the most athletic clutch play of the week — a play so perfectly timed and terrifyingly long that it felt less like a basketball moment and more like a physics lesson about reach and wingspan. At the bottom end of the clutch spectrum, Sacramento's late-game collapses continued to generate their own dark entertainment, with Zach LaVine's 28.6% shooting in crunch time becoming the week's most reliably uncomfortable subplot. The clutch economy this week rewarded the bold, the composed, and the unfairly talented — and punished everyone who showed up to close games without at least two of the three.",
};