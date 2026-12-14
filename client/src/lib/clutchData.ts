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
  generatedDate: "December 14, 2026",
  weekLabel: "Week of December 14–20, 2026",
  players: [
    {
      rank: 1,
      player: "Victor Wembanyama",
      team: "SAS",
      clutchRating: 99,
      clutchPts: 11.4,
      clutchFgPct: 58.3,
      clutchFtPct: 92.0,
      gameWinners: 4,
      clutchPlusMinus: 18.6,
      biggestMoment:
        "With 38 seconds left in overtime and San Antonio down two, Wembanyama caught a lob at the nail, pump-faked his defender into the air, stepped back to the mid-post, and drained a silky 17-footer to tie the game — then sealed it with a swat on the ensuing possession that sent the AT&T Center into a frenzy.",
      trend: "up",
    },
    {
      rank: 2,
      player: "Shai Gilgeous-Alexander",
      team: "OKC",
      clutchRating: 97,
      clutchPts: 10.8,
      clutchFgPct: 54.7,
      clutchFtPct: 95.2,
      gameWinners: 4,
      clutchPlusMinus: 15.9,
      biggestMoment:
        "With OKC clinging to a one-point lead against Toronto and 1:04 on the clock, SGA received a hand-off at the top of the key, killed the shot clock with a stop-and-pop mid-range jumper over Pascal Siakam's outstretched arm — the kind of impossible bucket that only he manufactures — and the Raptors never recovered.",
      trend: "up",
    },
    {
      rank: 3,
      player: "Jayson Tatum",
      team: "BOS",
      clutchRating: 95,
      clutchPts: 9.9,
      clutchFgPct: 51.4,
      clutchFtPct: 91.8,
      gameWinners: 3,
      clutchPlusMinus: 13.2,
      biggestMoment:
        "Down three in the final minute at Barclays Center, Tatum dribbled baseline off a Brogdon screen, rose over two Brooklyn defenders, and buried a contested corner three to tie the game — then immediately turned to Brooklyn's bench and held up three fingers, daring them to answer.",
      trend: "up",
    },
    {
      rank: 4,
      player: "Stephen Curry",
      team: "GSW",
      clutchRating: 94,
      clutchPts: 10.1,
      clutchFgPct: 49.8,
      clutchFtPct: 93.5,
      gameWinners: 3,
      clutchPlusMinus: 12.7,
      biggestMoment:
        "Curry caught a Draymond Green outlet at half-court with four seconds left and San Francisco down one — he didn't hesitate, didn't pump-fake, didn't even blink — just one dribble left, elevated over two closing defenders, and released a 28-footer that split the net as the horn sounded at Chase Center.",
      trend: "stable",
    },
    {
      rank: 5,
      player: "Luka Dončić",
      team: "LAL",
      clutchRating: 93,
      clutchPts: 10.5,
      clutchFgPct: 47.9,
      clutchFtPct: 88.4,
      gameWinners: 3,
      clutchPlusMinus: 11.4,
      biggestMoment:
        "With 14 seconds left in a tied game against Phoenix, Luka posted up Devin Booker on the right block, spun baseline with that deceptive first step of his, and laid the ball high off the glass for the go-ahead bucket — immediately calling timeout in the Suns' huddle with his right hand as he backpedaled.",
      trend: "stable",
    },
    {
      rank: 6,
      player: "Nikola Jokić",
      team: "DEN",
      clutchRating: 92,
      clutchPts: 8.7,
      clutchFgPct: 55.1,
      clutchFtPct: 84.3,
      gameWinners: 2,
      clutchPlusMinus: 14.1,
      biggestMoment:
        "Jokić received a pass at the high post with Denver trailing by one and 22 seconds left, surveyed the floor like a chess grandmaster reading five moves ahead, found Aaron Gordon cutting backdoor with a no-look bounce pass through three defenders, and Gordon finished the layup before Utah could even blink.",
      trend: "stable",
    },
    {
      rank: 7,
      player: "Donovan Mitchell",
      team: "CLE",
      clutchRating: 91,
      clutchPts: 9.3,
      clutchFgPct: 48.6,
      clutchFtPct: 90.1,
      gameWinners: 3,
      clutchPlusMinus: 10.8,
      biggestMoment:
        "Spida absorbed contact on a driving floater over Brook Lopez with Cleveland down two and 31 seconds remaining, converted the and-one at the line, then locked down Khris Middleton on the ensuing possession with his arms everywhere — the kind of two-way clutch sequence that separates him from every other guard on the Eastern Conference ladder.",
      trend: "up",
    },
    {
      rank: 8,
      player: "Jaylen Brown",
      team: "BOS",
      clutchRating: 89,
      clutchPts: 8.4,
      clutchFgPct: 50.2,
      clutchFtPct: 87.6,
      gameWinners: 2,
      clutchPlusMinus: 9.5,
      biggestMoment:
        "Brown dribble-drove straight at Mikal Bridges in the final minute at Brooklyn with zero hesitation, absorbed the foul on a pull-up jumper, and calmly drained both free throws — not flashy, not cinematic, just the cold, mechanical execution of someone who has decided that pressure is irrelevant.",
      trend: "up",
    },
    {
      rank: 9,
      player: "Devin Booker",
      team: "PHX",
      clutchRating: 88,
      clutchPts: 9.0,
      clutchFgPct: 46.3,
      clutchFtPct: 92.7,
      gameWinners: 2,
      clutchPlusMinus: 8.9,
      biggestMoment:
        "Booker took over Phoenix's final three possessions of regulation against Dallas — a mid-range pull-up, a two-free-throw conversion after drawing contact on a crafty drive, and a stepback three from the left wing that rimmed out by an inch, reminding everyone that he lives on the knife's edge of glory and heartbreak.",
      trend: "stable",
    },
    {
      rank: 10,
      player: "Aaron Nesmith",
      team: "IND",
      clutchRating: 86,
      clutchPts: 7.8,
      clutchFgPct: 52.9,
      clutchFtPct: 85.0,
      gameWinners: 2,
      clutchPlusMinus: 11.3,
      biggestMoment:
        "Nesmith drilled back-to-back threes in the final three minutes of Indiana's upset win over Detroit — the second one, a trail three off a Nembhard drive-and-kick with the Pistons' entire defense collapsing, was the dagger that ended Detroit's comeback attempt and officially announced his arrival as a late-game threat.",
      trend: "up",
    },
    {
      rank: 11,
      player: "Andrew Nembhard",
      team: "IND",
      clutchRating: 85,
      clutchPts: 5.2,
      clutchFgPct: 53.8,
      clutchFtPct: 88.9,
      gameWinners: 1,
      clutchPlusMinus: 14.7,
      biggestMoment:
        "With Indiana up one and Detroit pressing full-court in the final 90 seconds, Nembhard handled every possession like a surgeon — no turnovers, no hesitation, drawing two fouls and converting three straight free throws while running 1:12 off the clock to effectively end the game without Indiana ever needing another field goal.",
      trend: "up",
    },
    {
      rank: 12,
      player: "Ja Morant",
      team: "MEM",
      clutchRating: 84,
      clutchPts: 8.9,
      clutchFgPct: 44.1,
      clutchFtPct: 79.3,
      gameWinners: 2,
      clutchPlusMinus: 7.6,
      biggestMoment:
        "Morant exploded baseline in the final minute against New Orleans, elevated between two Pelicans defenders at the rim, and finished an acrobatic reverse layup with his left hand that defied both gravity and logic — a bucket so athletic that the Memphis crowd didn't react for a full second, as if they needed a moment to confirm it was real.",
      trend: "up",
    },
    {
      rank: 13,
      player: "Scottie Barnes",
      team: "TOR",
      clutchRating: 82,
      clutchPts: 6.4,
      clutchFgPct: 48.7,
      clutchFtPct: 83.1,
      gameWinners: 1,
      clutchPlusMinus: 6.3,
      biggestMoment:
        "Barnes ripped a defensive rebound from Mara's hands in the final minute, pushed the pace in transition before OKC could set its defense, and finished a two-handed power slam over a trailing defender — a play that encapsulated exactly why Toronto refuses to give up on this season no matter what the standings say.",
      trend: "stable",
    },
    {
      rank: 14,
      player: "Kyrie Irving",
      team: "DAL",
      clutchRating: 81,
      clutchPts: 9.2,
      clutchFgPct: 43.6,
      clutchFtPct: 86.4,
      gameWinners: 2,
      clutchPlusMinus: 5.8,
      biggestMoment:
        "Kyrie dribbled through two Phoenix defenders in the final minute like he was threading a needle in zero gravity — a right-hand-to-left-hand behind-the-back move that left Jusuf Nurkić completely airborne — before finishing an improbable finger roll off the wrong foot that made the Footprint Center audience groan in reluctant admiration.",
      trend: "down",
    },
    {
      rank: 15,
      player: "Amen Thompson",
      team: "HOU",
      clutchRating: 79,
      clutchPts: 7.1,
      clutchFgPct: 46.2,
      clutchFtPct: 71.4,
      gameWinners: 1,
      clutchPlusMinus: 4.2,
      biggestMoment:
        "Thompson threw down a thunderous one-handed put-back dunk in the final two minutes at Chicago that cut the Bulls' lead to one and briefly had the Rockets believing they could steal it — an explosive moment of pure athleticism that showed why Houston's future has a 6-foot-7 engine at its center.",
      trend: "stable",
    },
    {
      rank: 16,
      player: "Darius Acuff Jr.",
      team: "SAC",
      clutchRating: 76,
      clutchPts: 6.8,
      clutchFgPct: 50.0,
      clutchFtPct: 78.6,
      gameWinners: 1,
      clutchPlusMinus: -2.1,
      biggestMoment:
        "Acuff drilled a step-back three with two minutes left to cut San Antonio's lead to four — a gorgeous, high-release pull-up from the right wing that brought the Sacramento bench to its feet — but the Spurs answered on the very next possession, and Sacramento's deficit only widened from there, a painful reminder that individual brilliance and team results don't always align.",
      trend: "up",
    },
    {
      rank: 17,
      player: "Ivica Zubac",
      team: "IND",
      clutchRating: 74,
      clutchPts: 5.9,
      clutchFgPct: 61.5,
      clutchFtPct: 68.2,
      gameWinners: 1,
      clutchPlusMinus: 8.4,
      biggestMoment:
        "Zubac sealed his man on the low block in Indiana's final defensive possession against Detroit, out-muscled Jalen Duren for a contested defensive rebound with 11 seconds left, and held the ball against his chest with both hands like he was cradling a Fabergé egg — simple, unglamorous, and absolutely decisive.",
      trend: "up",
    },
    {
      rank: 18,
      player: "LeBron James",
      team: "LAL",
      clutchRating: 72,
      clutchPts: 7.3,
      clutchFgPct: 41.8,
      clutchFtPct: 73.5,
      gameWinners: 1,
      clutchPlusMinus: 3.1,
      biggestMoment:
        "LeBron, 41 years old and apparently allergic to retirement, drove the lane with 45 seconds left against Phoenix, got fouled in the act, and walked to the line with the quiet menace of someone who invented this moment — he made one of two, which is very much a LeBron James 2026 sentence.",
      trend: "down",
    },
    {
      rank: 19,
      player: "Aday Mara",
      team: "OKC",
      clutchRating: 70,
      clutchPts: 4.3,
      clutchFgPct: 57.1,
      clutchFtPct: 62.5,
      gameWinners: 0,
      clutchPlusMinus: 6.7,
      biggestMoment:
        "With OKC up three and Toronto inbounding under their own basket with 28 seconds left, Mara switched onto a Raptors guard on the perimeter, used his 7-foot-6 wingspan to deflect the pass intended for the corner, and fell on the loose ball to essentially end the game — a heady, smart play from a 20-year-old learning fast.",
      trend: "up",
    },
    {
      rank: 20,
      player: "Franz Wagner",
      team: "ORL",
      clutchRating: 68,
      clutchPts: 6.1,
      clutchFgPct: 40.3,
      clutchFtPct: 80.0,
      gameWinners: 0,
      clutchPlusMinus: 1.4,
      biggestMoment:
        "Wagner attacked the paint on consecutive possessions in the final three minutes against Miami, drawing two fouls and converting three of four free throws to keep Orlando within striking distance — not glamorous, not viral, but the kind of professional late-game problem-solving that makes him one of the Eastern Conference's most underrated clutch pieces.",
      trend: "stable",
    },
  ],
  clutchKing: {
    player: "Victor Wembanyama",
    team: "SAS",
    description:
      "Victor Wembanyama doesn't just perform in the clutch — he rewrites what the clutch is supposed to look like. This week, with San Antonio's unbeaten run on the line in overtime, he scored, defended, facilitated, and blocked his way through the game's most pressurized minutes with the calm of someone who finds chaos clarifying. His overtime performance wasn't just the best clutch showing of the week — it was an argument that there has never been a player this complete at this age in this kind of moment. At 22 years old, with a 21-5 record and an entire league watching, Wembanyama is not building toward clutch greatness. He is already there.",
  },
  worstInClutch: {
    player: "LeBron James",
    team: "LAL",
    description:
      "Look, we say this with the deepest possible respect for a man who has seventeen thousand game-winning shots and a Wikipedia page that crashes servers — but LeBron James, in the clutch, in December 2026, is a complicated sentence. The drives are still there. The IQ is still supernatural. The free-throw line, however, has become something of a philosophical experiment: he goes up there, stares at the rim with the intensity of a man disarming a bomb, and then makes one of two as though the basketball gods have imposed a strict 50% tariff on late-game LeBron heroics. At 41, he remains the most thoughtful bad clutch performer in league history, and honestly, that's still a Hall of Fame sentence.",
  },
  weeklyHighlight:
    "The week of December 14–20 delivered what may be the single richest clutch-performance slate of the entire December window, anchored by a Wembanyama overtime spectacle in San Antonio that felt less like a basketball game and more like a coronation. With the Spurs clinging to their best record in the Western Conference, Wembanyama authored a 46-point, 15-rebound, overtime masterpiece against a team that refused to fold — his clutch sequences in the final minutes and extra period were the week's defining images, a 7-foot-4 alien calmly dismantling pressure situations that would rattle any human player. But the week had layers. Andrew Nembhard quietly posted the best clutch plus-minus of any guard on the entire slate — a +14.7 differential in Indiana's upset win over Detroit that nobody outside Indianapolis is talking about but everybody inside the building felt. Aaron Nesmith's consecutive daggers in the same game announced him as a legitimate late-game perimeter weapon, a development that suddenly makes the Pacers' second unit one of the most dangerous finishing groups in the East. Stephen Curry stayed Curry, manufacturing a 28-footer at the buzzer against Golden State's Friday opponent with the same casual expression he uses to order coffee. And somewhere in the middle of all this, LeBron James made one of two free throws with Los Angeles's season hanging in the balance, which is either a tragedy or a comedy depending entirely on your feelings about basketball mortality.",
};