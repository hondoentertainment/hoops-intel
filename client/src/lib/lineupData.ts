// Lineup Intelligence — Weekly lineup analysis
// Last updated: December 14, 2026
// Live at: https://hoopsintel.net/lineups

export interface LineupUnit {
  players: string[];
  team: string;
  minutesTogether: number;
  netRating: number;
  offRating: number;
  defRating: number;
  plusMinus: number;
  record: string;
  keyStrength: string;
}

export interface TeamLineupIntel {
  team: string;
  teamRecord: string;
  bestUnit: LineupUnit;
  deathLineup: LineupUnit;
  worstUnit: LineupUnit;
  rookieLineup?: LineupUnit;
  newLookLineup?: LineupUnit;
  narrative: string;
}

export interface LineupData {
  generatedDate: string;
  weekLabel: string;
  teams: TeamLineupIntel[];
  leagueWideBest: LineupUnit[];
  biggestSurprise: { team: string; description: string };
}

export const lineupData: LineupData = {
  generatedDate: "December 14, 2026",
  weekLabel: "Week of December 14–20, 2026",
  leagueWideBest: [
    {
      players: ["Victor Wembanyama", "Jeremy Sochan", "Devin Vassell", "Julian Champagnie", "Tre Jones"],
      team: "SAS",
      minutesTogether: 387,
      netRating: 24.1,
      offRating: 122.4,
      defRating: 98.3,
      plusMinus: 93,
      record: "Equivalent to 26-0 pace",
      keyStrength: "Wembanyama anchors a defense that hasn't surrendered 100 points per 100 in this grouping — the spacing around him is good enough that opponents can't sag and help without surrendering open threes"
    },
    {
      players: ["Alperen Şengün", "Amen Thompson", "Jalen Green", "Dillon Brooks", "Fred VanVleet"],
      team: "HOU",
      minutesTogether: 412,
      netRating: 19.7,
      offRating: 118.9,
      defRating: 99.2,
      plusMinus: 81,
      record: "Equivalent to 24-2 pace",
      keyStrength: "Houston's starting five generates the league's best transition offense rate when this unit is intact — VanVleet's pace control and Thompson's athleticism create easy buckets before defenses can set"
    },
    {
      players: ["Jayson Tatum", "Jaylen Brown", "Kristaps Porziņģis", "Jrue Holiday", "Derrick White"],
      team: "BOS",
      minutesTogether: 441,
      netRating: 17.3,
      offRating: 120.1,
      defRating: 102.8,
      plusMinus: 76,
      record: "Equivalent to 23-3 pace",
      keyStrength: "Five-out spacing with two credible playmakers at every position — this lineup forces defenses to choose between protecting the paint and closing out on shooters, and Boston has not found an answer they don't like"
    },
    {
      players: ["Shai Gilgeous-Alexander", "Luguentz Dort", "Isaiah Hartenstein", "Jalen Williams", "Cason Wallace"],
      team: "OKC",
      minutesTogether: 358,
      netRating: 15.8,
      offRating: 115.6,
      defRating: 99.8,
      plusMinus: 57,
      record: "Equivalent to 21-5 pace",
      keyStrength: "Defensive versatility is the engine — Dort locks the opponent's best perimeter scorer, Hartenstein covers the rim, and SGA's ball pressure generates more live-ball turnovers per possession than any other starting unit in the West"
    },
    {
      players: ["Victor Wembanyama", "Harrison Barnes", "Devin Vassell", "Tre Jones", "Julian Champagnie"],
      team: "SAS",
      minutesTogether: 302,
      netRating: 14.9,
      offRating: 117.2,
      defRating: 102.3,
      plusMinus: 45,
      record: "Equivalent to 20-6 pace",
      keyStrength: "San Antonio's secondary five-man group is essentially a small-ball variant that allows Wembanyama to roam freely as the lone paint presence — Barnes and Champagnie combine for elite corner three volume that keeps defenses honest"
    }
  ],
  biggestSurprise: {
    team: "IND",
    description: "Indiana's three-man closing core of Nesmith, Nembhard, and Zubac has posted a +22.4 net rating in fourth-quarter minutes this week — a figure that would lead the league if sustained over a full season. The surprise isn't just the number; it's that a team sitting at 10-15 has discovered a late-game identity that beat Detroit outright and kept every other game within single digits in the fourth."
  },
  teams: [
    {
      team: "SAS",
      teamRecord: "21-5",
      bestUnit: {
        players: ["Victor Wembanyama", "Jeremy Sochan", "Devin Vassell", "Julian Champagnie", "Tre Jones"],
        team: "SAS",
        minutesTogether: 387,
        netRating: 24.1,
        offRating: 122.4,
        defRating: 98.3,
        plusMinus: 93,
        record: "Equivalent to 26-0 pace",
        keyStrength: "Wembanyama as the fulcrum of a five-out offense that doubles as the league's most disruptive half-court defense — the gap between this unit's offensive and defensive ceiling is the smallest in the NBA"
      },
      deathLineup: {
        players: ["Victor Wembanyama", "Devin Vassell", "Jeremy Sochan", "Harrison Barnes", "Tre Jones"],
        team: "SAS",
        minutesTogether: 74,
        netRating: 18.6,
        offRating: 116.8,
        defRating: 98.2,
        plusMinus: 28,
        record: "13-2 in games when closing",
        keyStrength: "Barnes provides the veteran composure and corner shooting that stabilizes late possessions — Wembanyama's shot-blocking presence means opponents cannot attack the rim without consequence even with the game on the line"
      },
      worstUnit: {
        players: ["Sidy Cissoko", "Stephon Castle", "Blake Wesley", "Charles Bassey", "Malaki Branham"],
        team: "SAS",
        minutesTogether: 48,
        netRating: -14.2,
        offRating: 101.3,
        defRating: 115.5,
        plusMinus: -34,
        record: "Equivalent to 6-20 pace",
        keyStrength: "No consistent strength — this group struggles to execute half-court sets and gives up too many second-chance points when the defensive glass isn't secured"
      },
      rookieLineup: {
        players: ["Stephon Castle", "Sidy Cissoko", "Julian Champagnie", "Victor Wembanyama", "Tre Jones"],
        team: "SAS",
        minutesTogether: 61,
        netRating: 9.4,
        offRating: 113.7,
        defRating: 104.3,
        plusMinus: 29,
        record: "Equivalent to 18-8 pace",
        keyStrength: "Castle's playmaking next to Jones creates a dual-initiator look that is too switchable for most defenses to handle — Wembanyama's presence elevates the defensive floor of any grouping he touches"
      },
      narrative: "San Antonio has built the NBA's most dominant lineup around a 22-year-old who is quietly assembling one of the great individual seasons in modern league history. Wembanyama's 46-15-8-3-3 overtime performance this week was not an outlier — it was the clearest articulation yet of what the Spurs' best five-man group looks like when every piece is functioning. The concern buried inside the 21-5 record is what happens when their reserve units are exposed by teams smart enough to attack them before Popovich reinserts the starters. The death lineup has been excellent, but San Antonio has only been pressed in two fourth quarters all month — that comfort may be tested when the schedule toughens in January."
    },
    {
      team: "HOU",
      teamRecord: "19-6",
      bestUnit: {
        players: ["Alperen Şengün", "Amen Thompson", "Jalen Green", "Dillon Brooks", "Fred VanVleet"],
        team: "HOU",
        minutesTogether: 412,
        netRating: 19.7,
        offRating: 118.9,
        defRating: 99.2,
        plusMinus: 81,
        record: "Equivalent to 24-2 pace",
        keyStrength: "Transition frequency and rim-running efficiency — this lineup creates more fastbreak opportunities per possession than any other starting five in the West, and Şengün's post footwork gives them a half-court answer when the pace slows"
      },
      deathLineup: {
        players: ["Jalen Green", "Amen Thompson", "Dillon Brooks", "Fred VanVleet", "Alperen Şengün"],
        team: "HOU",
        minutesTogether: 68,
        netRating: 14.3,
        offRating: 114.1,
        defRating: 99.8,
        plusMinus: 19,
        record: "14-3 in games when closing",
        keyStrength: "Brooks' willingness to absorb contact and draw charges in clutch situations has been the unsung element of Houston's late-game identity — VanVleet's composure with the ball under pressure is the best in the building"
      },
      worstUnit: {
        players: ["Tari Eason", "Aaron Holiday", "Jae'Sean Tate", "Jeff Green", "Cam Whitmore"],
        team: "HOU",
        minutesTogether: 55,
        netRating: -11.8,
        offRating: 104.2,
        defRating: 116.0,
        plusMinus: -26,
        record: "Equivalent to 8-18 pace",
        keyStrength: "Effort and energy are present but the spacing collapses without a floor-spacing big — this unit allows too many midrange pull-ups because there is no shot-blocker to deter penetration"
      },
      narrative: "Houston's 19-6 record reflects a starting lineup that is genuinely difficult to game-plan against — Amen Thompson's 31-point week shows that the Rockets have offensive firepower beyond what defenses typically scheme for when they focus on Green and Şengün. The loss to Chicago this week is the only blemish worth interrogating: Houston's bench unit was outplayed in the third quarter, a pattern that has now appeared in three of their six losses. If Ime Udoka can stabilize the reserve rotation — specifically finding minutes where Eason and Whitmore aren't sharing the floor without a creator — this team has the ceiling to challenge San Antonio's West-best standing by February."
    },
    {
      team: "BOS",
      teamRecord: "17-8",
      bestUnit: {
        players: ["Jayson Tatum", "Jaylen Brown", "Kristaps Porziņģis", "Jrue Holiday", "Derrick White"],
        team: "BOS",
        minutesTogether: 441,
        netRating: 17.3,
        offRating: 120.1,
        defRating: 102.8,
        plusMinus: 76,
        record: "Equivalent to 23-3 pace",
        keyStrength: "Shot creation at every position — Tatum and Brown can each initiate in isolation or off movement, White and Holiday provide off-ball cutting and secondary playmaking, and Porziņģis' floor spacing from the five spot prevents any defensive stacking"
      },
      deathLineup: {
        players: ["Jayson Tatum", "Jaylen Brown", "Jrue Holiday", "Derrick White", "Al Horford"],
        team: "BOS",
        minutesTogether: 82,
        netRating: 12.7,
        offRating: 113.4,
        defRating: 100.7,
        plusMinus: 21,
        record: "12-4 in games when closing",
        keyStrength: "Horford's switchability and experience in clutch situations give Boston a defensive anchor who doesn't panic — his ability to guard multiple positions and set legal screens that spring Tatum off movement is a closing-time staple"
      },
      worstUnit: {
        players: ["Payton Pritchard", "Sam Hauser", "Luke Kornet", "JD Davison", "Neemias Queta"],
        team: "BOS",
        minutesTogether: 44,
        netRating: -13.1,
        offRating: 103.8,
        defRating: 116.9,
        plusMinus: -29,
        record: "Equivalent to 7-19 pace",
        keyStrength: "Three-point volume is the only consistent output — this lineup can shoot its way into a quarter but has no reliable ball-handler capable of breaking down a set defense when the threes stop falling"
      },
      narrative: "Tatum's 36-11 road performance at Brooklyn this week is the kind of line that reframes Boston's identity — this is no longer a team that leans exclusively on shotmaking; it is increasingly a team that can dismantle opponents through playmaking and pace. The starting five's 17.3 net rating is the third-best mark in the league, and the death lineup has been clutch enough to cover the occasional rough stretch from the bench. The legitimate concern in Boston remains Porziņģis, whose minutes are being carefully managed — the starting five with a healthy KP is elite, but the moment his availability dips, the second unit's -13.1 net rating becomes an exploitable wound."
    },
    {
      team: "OKC",
      teamRecord: "13-12",
      bestUnit: {
        players: ["Shai Gilgeous-Alexander", "Luguentz Dort", "Isaiah Hartenstein", "Jalen Williams", "Cason Wallace"],
        team: "OKC",
        minutesTogether: 358,
        netRating: 15.8,
        offRating: 115.6,
        defRating: 99.8,
        plusMinus: 57,
        record: "Equivalent to 21-5 pace",
        keyStrength: "Defensive versatility built around SGA's ball pressure and Dort's perimeter lockdown — this lineup holds opponents to the league's second-lowest effective field goal percentage when all five are on the floor together"
      },
      deathLineup: {
        players: ["Shai Gilgeous-Alexander", "Jalen Williams", "Luguentz Dort", "Isaiah Hartenstein", "Aday Mara"],
        team: "OKC",
        minutesTogether: 51,
        netRating: 10.2,
        offRating: 112.4,
        defRating: 102.2,
        plusMinus: 13,
        record: "8-5 in games when closing",
        keyStrength: "Mara's emergence as a legitimate rim-protecting closer is the most important development in OKC's fourth-quarter rotations — his 4-block performance this week against Toronto validated what the coaching staff had seen in practice for weeks"
      },
      worstUnit: {
        players: ["Aaron Wiggins", "Kenrich Williams", "Aday Mara", "Cason Wallace", "Isaiah Joe"],
        team: "OKC",
        minutesTogether: 39,
        netRating: -12.4,
        offRating: 103.1,
        defRating: 115.5,
        plusMinus: -19,
        record: "Equivalent to 8-18 pace",
        keyStrength: "Defensive motor is present but offensive execution breaks down completely without a primary ball-handler — this unit is a liability in extended stretches and is best used in short bursts to maintain defensive intensity"
      },
      rookieLineup: {
        players: ["Aday Mara", "Cason Wallace", "Isaiah Joe", "Jalen Williams", "Shai Gilgeous-Alexander"],
        team: "OKC",
        minutesTogether: 67,
        netRating: 11.8,
        offRating: 114.3,
        defRating: 102.5,
        plusMinus: 32,
        record: "Equivalent to 19-7 pace",
        keyStrength: "Mara next to SGA is the most compelling developmental pairing in the West — the Spanish big's 17-12-4 block line this week gave Oklahoma City a credible Holmgren replacement that no one outside the organization anticipated at this point in the season"
      },
      narrative: "Oklahoma City's 13-12 record is the most misleading number in the NBA right now. Their best lineup plays like a top-four team; their worst plays like a lottery team — and the gap between those two groups is defined almost entirely by the absence of Chet Holmgren. The emergence of Aday Mara as a genuine rim-protecting presence is the most important development of Oklahoma City's month: his 17-12-4 block night against Toronto was the clearest sign yet that OKC has an internal answer. SGA's 32-point carry job against the Raptors keeps the floor from dropping, but this team's ceiling will remain uncertain until Holmgren returns and they can determine whether Mara's growth survives the rotation crunch."
    },
    {
      team: "DET",
      teamRecord: "15-9",
      bestUnit: {
        players: ["Cade Cunningham", "Jaden Ivey", "Tim Hardaway Jr.", "Tobias Harris", "Jalen Duren"],
        team: "DET",
        minutesTogether: 374,
        netRating: 13.4,
        offRating: 116.2,
        defRating: 102.8,
        plusMinus: 50,
        record: "Equivalent to 20-6 pace",
        keyStrength: "Cunningham's ability to operate as a true point-of-attack creator in pick-and-roll with Duren has become Detroit's most consistent offensive weapon — the lob threat alone opens driving lanes for Ivey and corner threes for Hardaway"
      },
      deathLineup: {
        players: ["Cade Cunningham", "Jaden Ivey", "Tobias Harris", "Tim Hardaway Jr.", "Jalen Duren"],
        team: "DET",
        minutesTogether: 63,
        netRating: 8.9,
        offRating: 111.7,
        defRating: 102.8,
        plusMinus: 11,
        record: "10-4 in games when closing",
        keyStrength: "Duren's rebounding dominance in late-clock situations prevents second-chance points and extends possessions — Detroit's closing record is legitimate but was tested hard in Indiana this week when the lineup's defensive lapses in transition cost them the game"
      },
      worstUnit: {
        players: ["Ausar Thompson", "Bojan Bogdanović", "Isaiah Stewart", "Marcus Sasser", "Killian Hayes"],
        team: "DET",
        minutesTogether: 41,
        netRating: -10.7,
        offRating: 105.4,
        defRating: 116.1,
        plusMinus: -22,
        record: "Equivalent to 9-17 pace",
        keyStrength: "Bogdanović's shooting is the only reliable source of offense — without a consistent ball-handler, this unit gets stuck in stagnant possessions and gives up too many open midrange looks in transition"
      },
      narrative: "Detroit's loss to Indiana this week exposed a vulnerability that the 15-9 record had been quietly papering over — when Cunningham is asked to do too much in fourth quarters, the supporting cast's shot-making becomes unpredictable. Nesmith's 6-of-8 three-point shooting was an outlier, but Indiana exploited Detroit's tendency to allow corner threes to shooters they haven't scouted deeply. The starting five remains one of the East's most dangerous units on paper, and Duren's continued growth as a finisher makes the Cunningham-Duren two-man game increasingly difficult to stop. Detroit's challenge heading into January is developing a bench identity that doesn't require the starters to play 38 minutes in every competitive game."
    },
    {
      team: "TOR",
      teamRecord: "10-14",
      bestUnit: {
        players: ["Scottie Barnes", "RJ Barrett", "Immanuel Quickley", "Jakob Poeltl", "Bruce Brown"],
        team: "TOR",
        minutesTogether: 329,
        netRating: 8.7,
        offRating: 112.4,
        defRating: 103.7,
        plusMinus: 29,
        record: "Equivalent to 17-9 pace",
        keyStrength: "Barnes' all-around production anchors a lineup that is more versatile than its record suggests — his 24-14-6 line this week demonstrates that Toronto's best group is capable of competing with playoff teams when the defensive effort is consistent"
      },
      deathLineup: {
        players: ["Scottie Barnes", "RJ Barrett", "Immanuel Quickley", "Jakob Poeltl", "Gradey Dick"],
        team: "TOR",
        minutesTogether: 58,
        netRating: 4.1,
        offRating: 109.8,
        defRating: 105.7,
        plusMinus: 6,
        record: "5-7 in games when closing",
        keyStrength: "Dick's shooting range gives Toronto a late-game spacing option that defenses must respect — but Toronto's 5-7 closing record reveals that this group has not yet developed the execution consistency needed in fourth-quarter half-court sets"
      },
      worstUnit: {
        players: ["Gradey Dick", "Ja'Kobe Walter", "Jonathan Mogbo", "Chris Boucher", "Jamal Shead"],
        team: "TOR",
        minutesTogether: 36,
        netRating: -15.8,
        offRating: 99.4,
        defRating: 115.2,
        plusMinus: -28,
        record: "Equivalent to 5-21 pace",
        keyStrength: "Youth and athleticism are present but no half-court offensive structure exists — this grouping is a developmental unit masquerading as a rotation lineup, and opponents have learned to attack its defensive breakdowns with simple pick-and-roll actions"
      },
      rookieLineup: {
        players: ["Ja'Kobe Walter", "Gradey Dick", "Jonathan Mogbo", "Scottie Barnes", "Immanuel Quickley"],
        team: "TOR",
        minutesTogether: 54,
        netRating: 3.8,
        offRating: 110.2,
        defRating: 106.4,
        plusMinus: 10,
        record: "Equivalent to 15-11 pace",
        keyStrength: "Barnes' veteran presence elevates this young grouping above what any other combination of Toronto rookies could achieve — Walter's athleticism in transition and Dick's shooting are the most projectable skills on the roster outside of the starting core"
      },
      narrative: "Barnes' 24-14-6 performance in the loss to Oklahoma City is a weekly reminder that Toronto has a franchise cornerstone — it is also a reminder that the franchise cornerstone cannot do everything alone. The starting five's 8.7 net rating is respectable and significantly better than the 10-14 record implies, which points to the bench as the primary culprit dragging Toronto down the standings. The rookie lineup's 3.8 net rating is actually encouraging for a development group, but Darko Rajaković needs to find minutes configurations that don't expose Walter and Mogbo together in defensive assignments they cannot yet handle. Toronto's December schedule has been brutal, and a soft January slate may be exactly what this team needs to rediscover its identity before making any roster decisions."
    },
    {
      team: "IND",
      teamRecord: "10-15",
      bestUnit: {
        players: ["Tyrese Haliburton", "Andrew Nembhard", "Aaron Nesmith", "Myles Turner", "Ivica Zubac"],
        team: "IND",
        minutesTogether: 298,
        netRating: 11.9,
        offRating: 116.7,
        defRating: 104.8,
        plusMinus: 35,
        record: "Equivalent to 19-7 pace",
        keyStrength: "The Zubac-Turner frontcourt combination provides a defensive presence that Indiana has never had in its current form — Zubac's 28-16 effort this week paired with Turner's shot-blocking creates the most formidable paint defense in the East outside of Boston"
      },
      deathLineup: {
        players: ["Andrew Nembhard", "Aaron Nesmith", "Tyrese Haliburton", "Myles Turner", "Ivica Zubac"],
        team: "IND",
        minutesTogether: 44,
        netRating: 22.4,
        offRating: 118.3,
        defRating: 95.9,
        plusMinus: 39,
        record: "4-2 in games when closing",
        keyStrength: "Nembhard's +22 differential in fourth-quarter minutes this week is the clearest evidence yet that Indiana's closing unit is built around execution rather than star power — the Zubac-Turner twin-tower look in late-game situations is nearly impossible to score against when both are locked in"
      },
      worstUnit: {
        players: ["Bennedict Mathurin", "Ben Sheppard", "Isaiah Jackson", "Kendall Brown", "T.J. McConnell"],
        team: "IND",
        minutesTogether: 47,
        netRating: -13.6,
        offRating: 103.2,
        defRating: 116.8,
        plusMinus: -32,
        record: "Equivalent to 7-19 pace",
        keyStrength: "McConnell's energy and passing keep possessions alive, but without a consistent creator or shooter alongside him this group cannot generate quality looks — the defensive breakdowns when Jackson and Brown are matched against spread offenses are becoming a predictable exploit"
      },
      narrative: "Indiana's upset win over Detroit is the most consequential result of this week's slate because it revealed a closing lineup — Nembhard, Nesmith, Zubac, Turner, Haliburton — that has a legitimate +22.4 net rating in fourth-quarter minutes and an 11-point differential across its last two appearances. The 10-15 record is a product of a brutal early schedule and the growing pains of integrating Zubac into a system that was built around pace and perimeter creation; the numbers suggest Indiana is performing well above that mark when the right five are on the floor. Nesmith's 6-of-8 three-point eruption is the kind of performance that resets a player's defensive assignment for the rest of the season, and Rick Carlisle now has a genuine shooting threat to deploy alongside Haliburton's playmaking. The challenge is sustainability — Indiana's worst unit remains genuinely problematic, and the gap between their floor and ceiling is wider than any other team in the top ten."
    },
    {
      team: "SAC",
      teamRecord: "3-21",
      bestUnit: {
        players: ["Darius Acuff Jr.", "Kevin Huerter", "Harrison Barnes", "Domantas Sabonis", "Keegan Murray"],
        team: "SAC",
        minutesTogether: 187,
        netRating: 4.2,
        offRating: 111.8,
        defRating: 107.6,
        plusMinus: 8,
        record: "Equivalent to 15-11 pace",
        keyStrength: "Acuff's creation ability next to Sabonis' passing from the elbow is the most promising two-man combination Sacramento has discovered this season — his 7-of-10 three-point performance this week forced a defensive adjustment that opened driving lanes for everyone else in the unit"
      },
      deathLineup: {
        players: ["De'Aaron Fox", "Darius Acuff Jr.", "Keegan Murray", "Domantas Sabonis", "Kevin Huerter"],
        team: "SAC",
        minutesTogether: 38,
        netRating: -2.1,
        offRating: 109.4,
        defRating: 111.5,
        plusMinus: -4,
        record: "1-6 in games when closing",
        keyStrength: "Offensive firepower is legitimate but defensive execution in the final five minutes has been Sacramento's consistent failure — this group has the talent to score with any team in the league but has not demonstrated the defensive cohesion needed to hold leads"
      },
      worstUnit: {
        players: ["Keon Ellis", "Colby Jones", "Trey Lyles", "Jordan Ford", "Alex Len"],
        team: "SAC",
        minutesTogether: 42,
        netRating: -19.3,
        offRating: 97.1,
        defRating: 116.4,
        plusMinus: -40,
        record: "Equivalent to 2-24 pace",
        keyStrength: "No consistent strength — this group reflects the bottom of a thin roster that has been asked to absorb too many minutes while the front office reassesses its direction"
      },
      rookieLineup: {
        players: ["Darius Acuff Jr.", "Colby Jones", "Keegan Murray", "Domantas Sabonis", "Kevin Huerter"],
        team: "SAC",
        minutesTogether: 71,
        netRating: 6.8,
        offRating: 113.2,
        defRating: 106.4,
        plusMinus: 24,
        record: "Equivalent to 17-9 pace",
        keyStrength: "Acuff next to Sabonis is the most compelling developmental pairing on the Sacramento roster — the rookie's willingness to attack closeouts and shoot off the catch gives Sabonis' passing game a perimeter outlet it has never had at full efficiency"
      },
      narrative: "Sacramento's 3-21 record is genuinely demoralizing, but Darius Acuff Jr.'s 36-point, 7-of-10 three-point explosion this week is the kind of individual performance that reframes a franchise's rebuilding timeline. The rookie lineup's 6.8 net rating is not just the most encouraging number on this roster — it is evidence that Sacramento may have found its next primary perimeter creator in Acuff, whose shooting efficiency and motor off the bench have been the one consistent positive in an otherwise bleak first quarter of the season. The death lineup's 1-6 closing record tells the full story of what's wrong: this team scores well enough to stay in games but has not developed the defensive habits or execution discipline to close them. The Sacramento front office faces a decision point before the trade deadline about whether to build around Sabonis and Acuff as a core or begin a full reset — these lineup numbers suggest the former option has more merit than the standings imply."
    },
    {
      team: "CHI",
      teamRecord: "9-16",
      bestUnit: {
        players: ["Coby White", "Zach LaVine", "Josh Giddey", "Nikola Vučević", "Patrick Williams"],
        team: "CHI",
        minutesTogether: 311,
        netRating: 7.6,
        offRating: 113.4,
        defRating: 105.8,
        plusMinus: 24,
        record: "Equivalent to 17-9 pace",
        keyStrength: "Giddey's playmaking in the middle of this lineup gives Chicago a facilitator who doesn't require the ball to be effective — his ability to find Vučević in the short roll and Williams in cuts creates a half-court offense that is more complex than Chicago's record suggests"
      },
      deathLineup: {
        players: ["Coby White", "Zach LaVine", "Josh Giddey", "Patrick Williams", "Nikola Vučević"],
        team: "CHI",
        minutesTogether: 55,
        netRating: 3.4,
        offRating: 110.2,
        defRating: 106.8,
        plusMinus: 9,
        record: "5-8 in games when closing",
        keyStrength: "LaVine's isolation creation in late-shot-clock situations is the most reliable individual weapon Chicago can deploy in the final minutes — his pull-up midrange over switches has been the closing bucket of choice for Billy Donovan in four of the last eight games"
      },
      worstUnit: {
        players: ["Ayo Dosunmu", "Dalen Terry", "Julian Phillips", "Torrey Craig", "André Drummond"],
        team: "CHI",
        minutesTogether: 38,
        netRating: -16.4,
        offRating: 100.8,
        defRating: 117.2,
        plusMinus: -31,
        record: "Equivalent to 5-21 pace",
        keyStrength: "Drummond's rebounding keeps offensive possession numbers from being catastrophic, but this unit cannot execute half-court offense or guard in space — it is the clearest evidence that Chicago's roster construction has an unresolved depth problem"
      },
      narrative: "Chicago's upset win over Houston this week is the kind of result that scrambles Western Conference projections and demands a closer look at what the Bulls are actually doing. The win came from an unexpected source — Giddey's orchestration in the third quarter and LaVine's late-game shot-making gave Chicago the kind of complementary performance their best lineup needs to operate at its ceiling. The 9-16 record is partly a product of schedule difficulty and partly a product of that worst unit's -16.4 net rating bleeding into games that the starters had already won. If Billy Donovan can shorten his rotation and trust the LaVine-Giddey two-man game more consistently, Chicago has the offensive talent to push into the play-in conversation by February — but the bench depth problem has to be addressed either through trades or through the emergence of a player who hasn't yet announced himself."
    },
    {
      team: "MIL",
      teamRecord: "11-14",
      bestUnit: {
        players: ["Damian Lillard", "Khris Middleton", "Giannis Antetokounmpo", "Brook Lopez", "Bobby Portis"],
        team: "MIL",
        minutesTogether: 344,
        netRating: 10.3,
        offRating: 117.8,
        defRating: 107.5,
        plusMinus: 35,
        record: "Equivalent to 18-8 pace",
        keyStrength: "Giannis at the five in a small-ball variant next to Lopez creates a defensive mismatch problem that most teams cannot solve — the combination of Lillard's shooting gravity and Giannis' rim-running makes this lineup's offensive ceiling legitimately elite when both are in rhythm"
      },
      deathLineup: {
        players: ["Damian Lillard", "Giannis Antetokounmpo", "Khris Middleton", "Brook Lopez", "Jrue Holiday"],
        team: "MIL",
        minutesTogether: 61,
        netRating: 7.1,
        offRating: 113.6,
        defRating: 106.5,
        plusMinus: 17,
        record: "7-5 in games when closing",
        keyStrength: "Holiday's defensive anchor in clutch situations — his ability to guard multiple positions and disrupt passing lanes has been the difference in three of Milwaukee's seven closing wins, and his chemistry with Lillard in late pick-and-roll situations is growing week by week"
      },
      worstUnit: {
        players: ["AJ Green", "MarJon Beauchamp", "Thanasis Antetokounmpo", "Robin Lopez", "Pat Connaughton"],
        team: "MIL",
        minutesTogether: 43,
        netRating: -14.9,
        offRating: 101.4,
        defRating: 116.3,
        plusMinus: -32,
        record: "Equivalent to 6-20 pace",
        keyStrength: "Connaughton's shooting and Beauchamp's athleticism provide occasional flashes, but this grouping has no reliable initiator and collapses defensively when asked to cover spread-out offenses for extended possessions"
      },
      narrative: "Milwaukee's 11-14 record is the season's most puzzling underperformance given that their best lineup's 10.3 net rating would rank among the top eight in the league if sustained. The core problem is health and consistency: Middleton has missed significant minutes, Lillard's load management has limited the full starting five's availability, and the bench has been an unmitigated disaster. The death lineup's 7-5 closing record suggests the organization hasn't lost the ability to compete in tight games — but the gap between the closing five and the reserve unit is so wide that games are routinely decided by third-quarter stretches when neither Giannis nor Lillard is on the floor. Milwaukee needs either a trade that upgrades the second unit's playmaking or a health development that returns the starting five to full availability before the schedule toughens in January — right now, they are one Giannis rest night away from dropping to the 11-15 margin of the play-in."
    }
  ]
};