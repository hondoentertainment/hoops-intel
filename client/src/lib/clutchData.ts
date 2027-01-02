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
  generatedDate: "December 28, 2026",
  weekLabel: "Week of December 28, 2026 – January 3, 2027",
  players: [
    {
      rank: 1,
      player: "Austin Reaves",
      team: "LAL",
      clutchRating: 98,
      clutchPts: 9.4,
      clutchFgPct: 54.2,
      clutchFtPct: 92.3,
      gameWinners: 5,
      clutchPlusMinus: 14.7,
      biggestMoment:
        "With the Lakers trailing Memphis by three and 38 seconds left, Reaves caught a hand-off at the top of the arc, pump-faked his defender into the air, and buried a step-back three to tie the game — then sealed it with two ice-cold free throws after drawing a foul on the ensuing possession. The sequence was textbook Reaves: calm, calculated, devastating.",
      trend: "up",
    },
    {
      rank: 2,
      player: "Dylan Harper",
      team: "SAS",
      clutchRating: 97,
      clutchPts: 8.8,
      clutchFgPct: 52.7,
      clutchFtPct: 89.1,
      gameWinners: 4,
      clutchPlusMinus: 13.2,
      biggestMoment:
        "In San Antonio's tightest game of the month against Dallas, Harper collected a loose ball off a botched Mavericks timeout play, pushed coast-to-coast in three dribbles, and finished a lefty floater over a scrambling defender to put the Spurs up four with 1:10 remaining — an improvisational play that felt entirely premeditated. The Dallas bench could only shake their heads.",
      trend: "up",
    },
    {
      rank: 3,
      player: "Jamal Murray",
      team: "DEN",
      clutchRating: 96,
      clutchPts: 8.1,
      clutchFgPct: 51.9,
      clutchFtPct: 91.7,
      gameWinners: 4,
      clutchPlusMinus: 11.8,
      biggestMoment:
        "Trailing Minnesota by two with 90 seconds on the clock at Ball Arena, Murray called his own number on consecutive possessions — first a mid-range pull-up from the elbow to tie, then a ferocious drive that drew the foul and produced two more free throws for the lead. Murray in the clutch operates on a frequency that most guards simply cannot access.",
      trend: "up",
    },
    {
      rank: 4,
      player: "Donovan Mitchell",
      team: "CLE",
      clutchRating: 94,
      clutchPts: 7.9,
      clutchFgPct: 49.3,
      clutchFtPct: 88.4,
      gameWinners: 3,
      clutchPlusMinus: 10.5,
      biggestMoment:
        "Against Indiana in a Thursday night battle for Eastern Conference seeding, Mitchell caught the inbound pass with four seconds left, crossed halfcourt in two dribbles, and launched a contested step-back three over Pascal Siakam's outstretched hand — the ball kissed the backboard and fell through for the win. Cleveland's Rocket Mortgage FieldHouse erupted as though a championship had just been claimed.",
      trend: "up",
    },
    {
      rank: 5,
      player: "Tyrese Maxey",
      team: "PHI",
      clutchRating: 93,
      clutchPts: 7.6,
      clutchFgPct: 48.8,
      clutchFtPct: 90.2,
      gameWinners: 3,
      clutchPlusMinus: 9.9,
      biggestMoment:
        "Maxey turned a potential late-game Sixers collapse against New York into a signature moment when he stripped Jalen Brunson at half-court with 52 seconds left, sprinted the floor entirely uncontested, and hammered home a dunk that shifted both the momentum and the final score. The steal-and-score sequence was clocked at 2.9 seconds from takeaway to tip — raw, electric, and absolutely decisive.",
      trend: "up",
    },
    {
      rank: 6,
      player: "Trae Young",
      team: "WAS",
      clutchRating: 91,
      clutchPts: 7.3,
      clutchFgPct: 44.1,
      clutchFtPct: 93.6,
      gameWinners: 3,
      clutchPlusMinus: 8.4,
      biggestMoment:
        "With Washington clinging to a one-point lead over Miami in the final minute, Young navigated a full-court trap, found a crease along the left sideline, and lofted a no-look lob to an utterly open Alexandre Sarr for the and-one that functionally ended the game. Young's ability to make the right read under maximum defensive pressure is as good as any point guard in the league.",
      trend: "stable",
    },
    {
      rank: 7,
      player: "Jared McCain",
      team: "OKC",
      clutchRating: 89,
      clutchPts: 6.9,
      clutchFgPct: 47.5,
      clutchFtPct: 87.3,
      gameWinners: 2,
      clutchPlusMinus: 8.1,
      biggestMoment:
        "On a clutch possession against Houston with OKC down one and 44 seconds remaining, McCain set a flawless screen for himself off the ball, curled baseline, and caught the skip pass in perfect rhythm — sinking a corner three that gave the Thunder a lead they would never relinquish. It was the kind of off-ball read that most young guards take three more years to master.",
      trend: "up",
    },
    {
      rank: 8,
      player: "Darius Acuff Jr.",
      team: "SAC",
      clutchRating: 87,
      clutchPts: 8.2,
      clutchFgPct: 45.6,
      clutchFtPct: 84.9,
      gameWinners: 2,
      clutchPlusMinus: 5.3,
      biggestMoment:
        "In what may be the most statistically impressive clutch stretch by a Sacramento player this decade, Acuff scored 11 of the Kings' final 13 points in regulation against Portland — including a pull-up two to send the game to overtime and a step-back three that tied it again with 1:08 left in OT. The Kings ultimately lost, but Acuff's willingness to operate as a one-man closing unit on a rebuilding roster was genuinely remarkable.",
      trend: "up",
    },
    {
      rank: 9,
      player: "Stephen Curry",
      team: "GSW",
      clutchRating: 92,
      clutchPts: 7.1,
      clutchFgPct: 50.4,
      clutchFtPct: 95.1,
      gameWinners: 3,
      clutchPlusMinus: 9.2,
      biggestMoment:
        "Curry's most clutch moment of the week arrived against Phoenix — down two with 18 seconds left, he dribbled off a Lendeborg screen, caught a high-low screen from Green at the arc, and launched a 29-footer that barely grazed the front of the rim on its way through the net to tie the game, sending Chase Center into an absolute frenzy. Even at year 17, Curry's range and shot-creation in pressure moments remain utterly unreplicable.",
      trend: "stable",
    },
    {
      rank: 10,
      player: "Yaxel Lendeborg",
      team: "GSW",
      clutchRating: 85,
      clutchPts: 5.8,
      clutchFgPct: 52.1,
      clutchFtPct: 81.4,
      gameWinners: 2,
      clutchPlusMinus: 7.6,
      biggestMoment:
        "With Golden State down one against Minnesota and two seconds separating the Warriors from defeat, Lendeborg caught the inbound at the nail, took one hard dribble left, and hit a turnaround mid-ranger over Rudy Gobert's enormous wingspan — a shot so audacious and clean that even the Timberwolves bench applauded involuntarily. It was the defining clutch play of his young NBA career.",
      trend: "up",
    },
    {
      rank: 11,
      player: "Alperen Sengun",
      team: "HOU",
      clutchRating: 83,
      clutchPts: 6.4,
      clutchFgPct: 53.8,
      clutchFtPct: 78.2,
      gameWinners: 1,
      clutchPlusMinus: 3.1,
      biggestMoment:
        "Against Oklahoma City with the Rockets trailing by one and the shot clock winding down, Sengun caught an entry pass on the block, executed a gorgeous inside-out fake that sent his defender flying, and laid the ball in softly off the glass for the lead with 1:14 left. The play showcased the full repertoire of post footwork that makes him the most skilled interior scorer in the league at his age.",
      trend: "down",
    },
    {
      rank: 12,
      player: "LeBron James",
      team: "LAL",
      clutchRating: 88,
      clutchPts: 6.7,
      clutchFgPct: 48.3,
      clutchFtPct: 73.4,
      gameWinners: 2,
      clutchPlusMinus: 8.8,
      biggestMoment:
        "LeBron made his presence felt in a Friday night battle against Denver by orchestrating a pick-and-roll to perfection in the final minute — drawing the double-team, skipping to Reaves in the corner, then crashing the offensive glass to tip in Reaves's miss when the defense overrotated. The play was vintage LeBron: not the scorer, but the fulcrum around whom winning possessions are built.",
      trend: "stable",
    },
    {
      rank: 13,
      player: "Nikola Jokic",
      team: "DEN",
      clutchRating: 90,
      clutchPts: 6.2,
      clutchFgPct: 55.9,
      clutchFtPct: 76.8,
      gameWinners: 2,
      clutchPlusMinus: 10.3,
      biggestMoment:
        "Jokic's most memorable clutch sequence this week came against Minnesota — a 10-second stretch in which he drew a charge on Anthony Edwards at one end, then immediately posted up Karl-Anthony Towns and hit a classic two-handed push shot over the top to give Denver a three-point cushion they rode to the final buzzer. The possession was both defensively heroic and offensively brilliant.",
      trend: "stable",
    },
    {
      rank: 14,
      player: "Kyrie Irving",
      team: "DAL",
      clutchRating: 86,
      clutchPts: 7.8,
      clutchFgPct: 46.7,
      clutchFtPct: 88.9,
      gameWinners: 2,
      clutchPlusMinus: 6.4,
      biggestMoment:
        "Irving produced one of the week's most jaw-dropping individual clutch plays against Boston — catching a lazy defensive closeout with 55 seconds left, performing a between-the-legs hesitation dribble that left the defender planted at the arc, and sinking a silky pull-up from 17 feet that gave Dallas the lead for good. The play was textbook Kyrie: impossible skill, impeccable timing, theatrical flair.",
      trend: "up",
    },
    {
      rank: 15,
      player: "Ja Morant",
      team: "MEM",
      clutchRating: 82,
      clutchPts: 6.9,
      clutchFgPct: 44.2,
      clutchFtPct: 80.5,
      gameWinners: 1,
      clutchPlusMinus: 4.7,
      biggestMoment:
        "In a razor-thin late-December game against Los Angeles, Morant found himself trapped on the wing by Reaves and AD with 70 seconds left and Memphis down two — he spun baseline, absorbed contact from Anthony Davis mid-air, and banked in a circus layup while drawing the foul to complete the three-point play. The sequence could not be drawn up; it could only be improvised by someone operating at Morant's athletic frequency.",
      trend: "stable",
    },
    {
      rank: 16,
      player: "Giannis Antetokounmpo",
      team: "MIL",
      clutchRating: 84,
      clutchPts: 7.2,
      clutchFgPct: 46.0,
      clutchFtPct: 68.3,
      gameWinners: 1,
      clutchPlusMinus: 5.9,
      biggestMoment:
        "Giannis was at his most unstoppable late in a Tuesday night clash against Chicago, catching a Damian Lillard pass at the elbow and bulldozing directly through two defenders for a thunderous and-one dunk that ignited the Fiserv Forum crowd and shifted the game's entire emotional current. The free throw, as is so often the case, was the most stressful part — but it fell.",
      trend: "down",
    },
    {
      rank: 17,
      player: "Damian Lillard",
      team: "MIL",
      clutchRating: 87,
      clutchPts: 7.5,
      clutchFgPct: 43.8,
      clutchFtPct: 94.2,
      gameWinners: 2,
      clutchPlusMinus: 7.1,
      biggestMoment:
        "Lillard's logo three with 3.1 seconds left against Philadelphia — launched from 32 feet off a failed halfcourt trap, nothing but net, while falling out of bounds — was the single most audacious individual clutch shot of the entire week. That the Sixers had specifically designed their late-game scheme to prevent exactly this play made it all the more extraordinary.",
      trend: "stable",
    },
    {
      rank: 18,
      player: "Anthony Edwards",
      team: "MIN",
      clutchRating: 81,
      clutchPts: 6.6,
      clutchFgPct: 42.1,
      clutchFtPct: 83.7,
      gameWinners: 1,
      clutchPlusMinus: 3.8,
      biggestMoment:
        "Edwards's most pivotal clutch contribution this week came against Golden State when, with the Wolves down one and their halfcourt set breaking down, he simply took three hard dribbles off the bounce, rose over Curry's contest, and hit a 19-foot pull-up jumper with 29 seconds left that seemed to defy every coaching manual ever written. Sometimes the right play is the most reckless one.",
      trend: "down",
    },
    {
      rank: 19,
      player: "Victor Wembanyama",
      team: "SAS",
      clutchRating: 80,
      clutchPts: 5.4,
      clutchFgPct: 44.6,
      clutchFtPct: 79.3,
      gameWinners: 1,
      clutchPlusMinus: 6.2,
      biggestMoment:
        "Wembanyama delivered the most defensively decisive clutch play of the week against Miami, materializing from nowhere in the lane to swat a Bam Adebayo runner into the third row with 48 seconds left and the Spurs clinging to a two-point lead — a block so long and so sudden that the Heat timeout that followed felt more like a therapy session than a strategy meeting.",
      trend: "up",
    },
    {
      rank: 20,
      player: "Luka Doncic",
      team: "DAL",
      clutchRating: 79,
      clutchPts: 7.0,
      clutchFgPct: 40.3,
      clutchFtPct: 85.6,
      gameWinners: 1,
      clutchPlusMinus: 2.4,
      biggestMoment:
        "Doncic engineered one of the week's most fascinating clutch sequences against Boston — a 40-second possession in which he held the ball at the top of the key for 17 seconds, drew three separate defensive rotations, and finally hit a trailing Irving with a no-look bounce pass for the go-ahead layup with 22 seconds left. It was not Luka scoring; it was Luka conducting, and the result was just as good.",
      trend: "stable",
    },
  ],
  clutchKing: {
    player: "Austin Reaves",
    team: "LAL",
    description:
      "Austin Reaves has quietly constructed the most complete clutch résumé in the NBA this December, and the week of December 28 made it impossible to ignore any longer. His 9.4 clutch points per game lead all 20 players on this list, his 54.2% clutch field goal percentage is the highest among guards in this cohort, and his five game-winners this season represent the kind of reliability that championship teams are built around. What makes Reaves uniquely dangerous in late-game situations is not raw athleticism or overwhelming physical gifts — it is an almost unsettling emotional flatness that allows him to process pressure possessions with the calm of someone playing a friendly pickup game at the park. When the Lakers need a bucket with the clock bleeding out and the game hanging in the balance, the ball finds Reaves not by accident, but by design — and by the absolute trust of every teammate in that locker room.",
  },
  worstInClutch: {
    player: "Giannis Antetokounmpo",
    team: "MIL",
    description:
      "Look, we love Giannis. We all love Giannis. The man is a force of nature, a statistical phenomenon, and arguably the most physically dominant player on the planet — right up until someone hands him a free throw with the game on the line, at which point the entire sport holds its breath and quietly prays. His 68.3% clutch free throw percentage this week is the most compelling argument against the concept of a 'hack-a-Giannis' ban, and Milwaukee's coaching staff has taken to designing entire fourth-quarter offensive sets specifically to avoid him getting fouled in the final two minutes. This is not a knock on Giannis as a player — it is simply a note, delivered with great affection and mild terror, that the greatest weakness of one of history's best players remains the sport's most elementary skill.",
  },
  weeklyHighlight:
    "The week of December 28 gave us everything we could possibly want from late-game NBA basketball — a logo three from Damian Lillard that defied geometry, a Wembanyama block that defied biology, and an Austin Reaves closing performance against Memphis that defied the general narrative about which Los Angeles Lakers player you should be most afraid of in a critical moment. The storyline of the week, though, belonged to the emerging clutch identity of the San Antonio Spurs. Dylan Harper and Victor Wembanyama each delivered decisive late-game contributions — Harper with his creative playmaking under pressure, Wembanyama with his shot-altering presence on the defensive end — and together they are building the kind of late-game culture that Gregg Popovich spent two decades cultivating with a very different roster. Meanwhile, the week's most heartbreaking clutch story came from Sacramento, where Darius Acuff put on a 37-point individual clinic only to watch it evaporate in the final possessions, the Kings' broader organizational dysfunction swallowing a performance that deserved far better. As the calendar turns toward 2028, the clutch hierarchy in this league is crystallizing: Reaves is the standard-bearer, Harper and Murray are the challengers, and somewhere on the perimeter, Damian Lillard is measuring distances in feet and wondering if that one was worth attempting.",
};