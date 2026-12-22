// Lineup Intelligence — Weekly lineup analysis
// Last updated: December 21, 2026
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
  generatedDate: "December 21, 2026",
  weekLabel: "Week of December 21–27, 2026",

  leagueWideBest: [
    {
      players: ["Victor Wembanyama", "Keldon Johnson", "Devin Vassell", "Jeremy Sochan", "Chris Paul"],
      team: "SAS",
      minutesTogether: 387,
      netRating: 24.1,
      offRating: 122.4,
      defRating: 98.3,
      plusMinus: 94,
      record: "Equivalent to 28-2 pace",
      keyStrength: "Elite rim protection anchored by Wembanyama paired with Paul's surgical half-court orchestration — this unit allows under 95 points per 100 on defense while generating open threes at a league-leading clip."
    },
    {
      players: ["Giannis Antetokounmpo", "Bam Adebayo", "Tyler Herro", "Jimmy Butler", "Duncan Robinson"],
      team: "MIA",
      minutesTogether: 342,
      netRating: 21.7,
      offRating: 119.8,
      defRating: 98.1,
      plusMinus: 74,
      record: "Equivalent to 27-3 pace",
      keyStrength: "The twin-tower combination of Giannis and Adebayo creates an unsolvable defensive problem — both are elite rim protectors who can switch onto guards, freeing Herro and Robinson to hunt threes in the corners."
    },
    {
      players: ["Jayson Tatum", "Jaylen Brown", "Al Horford", "Kristaps Porzingis", "Jrue Holiday"],
      team: "BOS",
      minutesTogether: 418,
      netRating: 19.3,
      offRating: 121.1,
      defRating: 101.8,
      plusMinus: 81,
      record: "Equivalent to 25-5 pace",
      keyStrength: "Boston's starting five remains the league's most versatile defensive group — Horford and Porzingis anchor a drop-or-switch scheme that neutralizes both pick-and-roll and isolation offenses with equal effectiveness."
    },
    {
      players: ["Alperen Sengun", "Jalen Green", "Fred VanVleet", "Jabari Smith Jr.", "Dillon Brooks"],
      team: "HOU",
      minutesTogether: 361,
      netRating: 17.8,
      offRating: 118.3,
      defRating: 100.5,
      plusMinus: 64,
      record: "Equivalent to 24-6 pace",
      keyStrength: "Sengun's playmaking from the elbows unlocks Houston's entire half-court offense — his 7-assist average with this group creates the most varied offensive diet in the Southwest, keeping defenses perpetually off-balance."
    },
    {
      players: ["Shai Gilgeous-Alexander", "Luguentz Dort", "Jalen Williams", "Isaiah Hartenstein", "Josh Giddey"],
      team: "OKC",
      minutesTogether: 329,
      netRating: 16.4,
      offRating: 116.9,
      defRating: 100.5,
      plusMinus: 54,
      record: "Equivalent to 23-7 pace",
      keyStrength: "SGA and Williams form the most dangerous two-man game in the Western Conference without a true center anchor — Hartenstein's screening and offensive rebounding give this unit second-chance points that inflate their offensive rating above their shot quality."
    }
  ],

  biggestSurprise: {
    team: "ATL",
    description: "Onyeka Okongwu's emergence as a floor-spacing center has transformed Atlanta's best lineup from a defensive liability into one of the East's most efficient five-man units — his 6-three performance against OKC was not an anomaly but the latest data point in a trend that began in late November. The Hawks' Okongwu-led closing unit now posts a +14.2 net rating over the past 15 games, a figure that would rank top-five league-wide if sustained, and has quietly pushed Atlanta to 17-11 despite the absence of a traditional point guard."
  },

  teams: [
    {
      team: "SAS",
      teamRecord: "24-6",
      narrative: "San Antonio's 24-6 record is built on the most dominant single-player anchored unit in the league — Wembanyama's starting five has not posted a negative net rating in any two-game stretch since early November. The death lineup featuring Chris Paul alongside Wembanyama in late-game situations is a tactical masterstroke from Gregg Popovich's staff: Paul slows possessions to a crawl, runs the opponent's shot clock down, and finds Wembanyama for uncontested mid-post finishes. The one genuine vulnerability in San Antonio's rotation is the bench unit that plays without Wembanyama — that group's -8.4 net rating is a stark reminder of how much the entire system collapses when he rests. Pop has responded by sharpening Wembanyama's rest windows, keeping his minutes in the 32-34 range while ensuring the worst units never extend beyond three-minute stretches.",
      bestUnit: {
        players: ["Victor Wembanyama", "Keldon Johnson", "Devin Vassell", "Jeremy Sochan", "Chris Paul"],
        team: "SAS",
        minutesTogether: 387,
        netRating: 24.1,
        offRating: 122.4,
        defRating: 98.3,
        plusMinus: 94,
        record: "Equivalent to 28-2 pace",
        keyStrength: "Wembanyama's shot-blocking radius paired with Paul's pace control creates a defensive and offensive environment no opponent has consistently solved — this unit holds opposing offenses to under 45% at the rim while generating 14 open three-point attempts per 100 possessions."
      },
      deathLineup: {
        players: ["Victor Wembanyama", "Devin Vassell", "Jeremy Sochan", "Keldon Johnson", "Chris Paul"],
        team: "SAS",
        minutesTogether: 61,
        netRating: 22.8,
        offRating: 120.1,
        defRating: 97.3,
        plusMinus: 14,
        record: "11-2 in games when closing",
        keyStrength: "Paul's late-clock mastery and Wembanyama's ability to alter shots without fouling make this unit nearly impossible to score against in the final two minutes — opponents shoot 38.1% at the rim against this group in close-game situations."
      },
      worstUnit: {
        players: ["Zach Collins", "Julian Champagnie", "Malaki Branham", "Blake Wesley", "Sidy Cissoko"],
        team: "SAS",
        minutesTogether: 48,
        netRating: -8.4,
        offRating: 104.2,
        defRating: 112.6,
        plusMinus: -20,
        record: "Equivalent to 10-20 pace",
        keyStrength: "No consistent strength — this unit lacks a playmaker who can break down a defense and relies entirely on spot-up opportunities that evaporate against organized half-court schemes."
      }
    },
    {
      team: "MIA",
      teamRecord: "19-9",
      narrative: "Miami's 19-9 start is the most surprising record in the Eastern Conference given the expectations placed on this roster entering the season, and the Giannis-Adebayo twin-tower lineup is the clearest reason why. Giannis's December 20 masterpiece — 33 points, 6 blocks, 3 steals — against Sacramento was produced within a system that maximizes his two-way impact by deploying Adebayo as the primary ball-handler in pick-and-roll actions, freeing Giannis to attack closeouts as a cutter and face-up scorer. The death lineup's reliance on Herro and Robinson as spacing weapons alongside Giannis and Adebayo has an Achilles heel: when both wings go cold from three, opponents can pack the paint and reduce Miami's late-game offense to contested Giannis isolations. The worst unit — built around backup guards and a depleted second unit — has posted the Heat's most troubling stretch of the week, allowing 118.4 points per 100 in the fourth quarters of two separate games.",
      bestUnit: {
        players: ["Giannis Antetokounmpo", "Bam Adebayo", "Tyler Herro", "Jimmy Butler", "Duncan Robinson"],
        team: "MIA",
        minutesTogether: 342,
        netRating: 21.7,
        offRating: 119.8,
        defRating: 98.1,
        plusMinus: 74,
        record: "Equivalent to 27-3 pace",
        keyStrength: "Giannis-Adebayo two-man paint dominance creates the highest frequency of uncontested dunks and layups in the league — this unit scores 68.4% of its points inside 10 feet while simultaneously protecting the rim at an elite level."
      },
      deathLineup: {
        players: ["Giannis Antetokounmpo", "Bam Adebayo", "Jimmy Butler", "Tyler Herro", "Duncan Robinson"],
        team: "MIA",
        minutesTogether: 54,
        netRating: 19.4,
        offRating: 118.3,
        defRating: 98.9,
        plusMinus: 10,
        record: "9-3 in games when closing",
        keyStrength: "Butler's reputation for clutch creation paired with Giannis's refusal to be stopped in the paint makes Miami's closing unit the most physically imposing late-game group in the East — opponents are forced to foul or surrender layups."
      },
      worstUnit: {
        players: ["Haywood Highsmith", "Orlando Robinson", "Kyle Lowry", "Jaime Jaquez Jr.", "Nikola Jovic"],
        team: "MIA",
        minutesTogether: 52,
        netRating: -11.2,
        offRating: 105.8,
        defRating: 117.0,
        plusMinus: -29,
        record: "Equivalent to 8-22 pace",
        keyStrength: "No reliable creation from this group — Lowry's diminished athleticism and Jovic's inconsistency as a secondary playmaker leave this unit entirely dependent on spot-up threes that opponents are comfortable conceding."
      }
    },
    {
      team: "BOS",
      teamRecord: "21-8",
      narrative: "Boston's starting five continues to function as the league's most reliably complete unit — the Tatum-Brown-Horford-Porzingis-Holiday combination has not posted a sub-12 net rating in any five-game stretch this season. Tatum's 35-point, 4-three performance against Detroit on December 20 was the product of Boston's read-and-react offensive system, where Horford's screening creates late-arriving closeouts that Tatum exploits for corner pull-ups and drive-kick sequences. The death lineup has been tested in genuinely close games more than any other Boston unit this week, and its 8-2 closing record reflects the depth of Boston's late-game options — Holiday's ability to guard the opponent's best perimeter scorer while remaining a live offensive threat is the unit's most undervalued feature. The concern entering the holiday week is a second unit that lacks a consistent half-court creator, leaving Boston vulnerable in games where Tatum and Brown are on the bench together against aggressive switching defenses.",
      bestUnit: {
        players: ["Jayson Tatum", "Jaylen Brown", "Al Horford", "Kristaps Porzingis", "Jrue Holiday"],
        team: "BOS",
        minutesTogether: 418,
        netRating: 19.3,
        offRating: 121.1,
        defRating: 101.8,
        plusMinus: 81,
        record: "Equivalent to 25-5 pace",
        keyStrength: "Five-out spacing with two shot-creating wings and two mobile bigs makes this unit impossible to guard in a single scheme — Boston's starting five forces opponents to choose between protecting the rim and contesting the three-point line, and punishes either decision."
      },
      deathLineup: {
        players: ["Jayson Tatum", "Jaylen Brown", "Jrue Holiday", "Al Horford", "Payton Pritchard"],
        team: "BOS",
        minutesTogether: 58,
        netRating: 16.8,
        offRating: 118.4,
        defRating: 101.6,
        plusMinus: 10,
        record: "8-2 in games when closing",
        keyStrength: "Pritchard's late-clock three-point creation off curl actions gives Boston a reliable safety valve when Tatum and Brown are double-teamed — this unit's ball movement and spacing in final-minute possessions is the most consistent in the Eastern Conference."
      },
      worstUnit: {
        players: ["Sam Hauser", "Neemias Queta", "Jordan Walsh", "Svi Mykhailiuk", "Lonnie Walker IV"],
        team: "BOS",
        minutesTogether: 44,
        netRating: -9.7,
        offRating: 107.3,
        defRating: 117.0,
        plusMinus: -21,
        record: "Equivalent to 10-20 pace",
        keyStrength: "Hauser's catch-and-shoot ability provides the only reliable offensive outlet, but without a primary ballhandler capable of creating advantages, this unit stagnates in the half-court and allows opponents to run extended offensive possessions."
      }
    },
    {
      team: "HOU",
      teamRecord: "21-8",
      narrative: "Houston's 21-8 record represents the season's most cohesive young-core breakout, and Alperen Sengun is the connective tissue making everything work. The starting unit's 17.8 net rating is built entirely on Sengun's ability to function as a point-center — his December 20 line of 26 points, 10 rebounds, and 7 assists against Toronto, produced in a close road loss, was arguably the most complete individual performance from a center not named Giannis on the entire slate. The death lineup has been Houston's most discussed tactical decision of the week: Ime Udoka's choice to close games with both Sengun and Jabari Smith creates a defensively versatile frontcourt that opponents consistently underestimate. The worst unit remains a genuine rotation problem — when Green and Sengun sit together, Houston loses its two primary creation sources and relies entirely on Fred VanVleet's aging playmaking to generate quality looks.",
      bestUnit: {
        players: ["Alperen Sengun", "Jalen Green", "Fred VanVleet", "Jabari Smith Jr.", "Dillon Brooks"],
        team: "HOU",
        minutesTogether: 361,
        netRating: 17.8,
        offRating: 118.3,
        defRating: 100.5,
        plusMinus: 64,
        record: "Equivalent to 24-6 pace",
        keyStrength: "Sengun's elbow playmaking and Green's off-ball movement create the most dynamic two-man action in the Southwest — this unit generates more shot attempts within the first seven seconds of a possession than any other top-10 lineup in the league."
      },
      deathLineup: {
        players: ["Alperen Sengun", "Jalen Green", "Jabari Smith Jr.", "Dillon Brooks", "Tari Eason"],
        team: "HOU",
        minutesTogether: 47,
        netRating: 14.9,
        offRating: 115.2,
        defRating: 100.3,
        plusMinus: 7,
        record: "7-3 in games when closing",
        keyStrength: "Eason's physical closing-out energy and Brooks's willingness to defend the opponent's primary creator give this unit a defensive identity that matches Houston's offensive firepower — opponents shoot 38.7% from three against this group in fourth-quarter possessions."
      },
      worstUnit: {
        players: ["Aaron Holiday", "Jeff Green", "Cam Whitmore", "Tari Eason", "Boban Marjanovic"],
        team: "HOU",
        minutesTogether: 38,
        netRating: -13.1,
        offRating: 103.4,
        defRating: 116.5,
        plusMinus: -25,
        record: "Equivalent to 7-23 pace",
        keyStrength: "No sustainable offensive system exists within this grouping — Marjanovic's immobility creates defensive mismatches that opponents target relentlessly in the pick-and-roll, and Aaron Holiday lacks the creation to compensate for the spacing problems his presence generates."
      },
      rookieLineup: {
        players: ["Cam Whitmore", "Tari Eason", "Jabari Smith Jr.", "Reed Sheppard", "Jalen Green"],
        team: "HOU",
        minutesTogether: 67,
        netRating: 6.2,
        offRating: 113.8,
        defRating: 107.6,
        plusMinus: 21,
        record: "Equivalent to 18-12 pace",
        keyStrength: "Sheppard's floor-spacing and off-ball movement alongside Green's creation give this young unit a functional offensive identity — the group's athleticism on the defensive glass has also allowed Houston to generate transition opportunities that offset their half-court inefficiency."
      }
    },
    {
      team: "MEM",
      teamRecord: "19-11",
      narrative: "Memphis's 19-11 record has been built on a foundation of defensive cohesion and transition dominance, but Cedric Coward's emergence as an offensive centerpiece is the most significant new variable in their rotation. His 31-point, 7-three effort against Phoenix on December 20 — in a losing effort — reflects a broader truth about the Grizzlies' best lineups: they are most dangerous when Coward is functioning as the primary perimeter creator alongside Ja Morant, stretching defenses with volume three-point shooting. The death lineup remains Morant-dependent in ways that expose Memphis when Ja is in foul trouble — the two fourth-quarter losses in their last 10 games both came when Morant was limited to under 20 minutes. The worst unit, predictably built around young pieces and backup bigs, has been the rotation's most exploited matchup by opposing coaches during the week.",
      bestUnit: {
        players: ["Ja Morant", "Cedric Coward", "Desmond Bane", "Jaren Jackson Jr.", "Brandon Clarke"],
        team: "MEM",
        minutesTogether: 374,
        netRating: 16.3,
        offRating: 118.7,
        defRating: 102.4,
        plusMinus: 61,
        record: "Equivalent to 24-6 pace",
        keyStrength: "Morant's pace combined with Coward's perimeter volume and Jackson Jr.'s rim protection creates a three-pronged offensive and defensive system — this unit leads the NBA in fast-break points per game and is simultaneously top-five in opponent field-goal percentage at the rim."
      },
      deathLineup: {
        players: ["Ja Morant", "Cedric Coward", "Desmond Bane", "Jaren Jackson Jr.", "Luke Kennard"],
        team: "MEM",
        minutesTogether: 52,
        netRating: 13.1,
        offRating: 116.4,
        defRating: 103.3,
        plusMinus: 7,
        record: "8-4 in games when closing",
        keyStrength: "Kennard's shooting gravity in the corner opens driving lanes for Morant in late-clock situations — this unit's ability to generate quality three-point looks off secondary ball movement in final possessions is the highest-rated aspect of Memphis's halfcourt closing execution."
      },
      worstUnit: {
        players: ["John Konchar", "Jake LaRavia", "David Roddy", "Vince Williams Jr.", "Xavier Tillman"],
        team: "MEM",
        minutesTogether: 51,
        netRating: -10.8,
        offRating: 105.1,
        defRating: 115.9,
        plusMinus: -27,
        record: "Equivalent to 9-21 pace",
        keyStrength: "No consistent offensive initiator exists in this grouping — without a reliable creator to break down the defense in the half-court, Memphis's bench unit is dependent entirely on defensive miscues and transition opportunities that evaporate against organized opposition."
      }
    },
    {
      team: "ATL",
      teamRecord: "17-11",
      narrative: "Atlanta's 17-11 record is the season's most analytically fascinating story, and Onyeka Okongwu's transformation into a floor-spacing center is at the center of it. His 28-point, 10-rebound, 6-three performance against OKC on December 20 — in a competitive home loss — was his fourth consecutive game with at least four made threes, a stretch that has fundamentally altered how opponents prepare for the Hawks. The best lineup's 14.6 net rating is driven by Okongwu's ability to drag opposing bigs away from the rim, creating mid-range and driving corridors for Trae Young that simply did not exist when Atlanta deployed a traditional center. The death lineup has been tested in genuinely close games more than expected this week, and its 7-4 closing record reflects both Okongwu's rising clutch credibility and Young's elite late-game playmaking. The worst unit — built around backup pieces without a natural creator — remains Atlanta's most glaring rotation gap entering the holiday schedule.",
      bestUnit: {
        players: ["Onyeka Okongwu", "Trae Young", "Dejounte Murray", "De'Andre Hunter", "Bogdan Bogdanovic"],
        team: "ATL",
        minutesTogether: 338,
        netRating: 14.6,
        offRating: 117.4,
        defRating: 102.8,
        plusMinus: 49,
        record: "Equivalent to 22-8 pace",
        keyStrength: "Okongwu's perimeter range pulls opposing bigs to the three-point line, opening the paint for Young's floaters and Murray's mid-range pull-ups — this unit creates the highest frequency of uncontested shot attempts within 12 feet of any lineup in the Eastern Conference."
      },
      deathLineup: {
        players: ["Onyeka Okongwu", "Trae Young", "Dejounte Murray", "De'Andre Hunter", "Garrison Mathews"],
        team: "ATL",
        minutesTogether: 44,
        netRating: 11.3,
        offRating: 114.9,
        defRating: 103.6,
        plusMinus: 5,
        record: "7-4 in games when closing",
        keyStrength: "Mathews's shooting gravity as a third floor-spacer alongside Okongwu gives Young and Murray the most room they've had in late-game situations all season — Atlanta's closing unit has held opponents to 38.2% from the field in final two-minute possessions over the last 12 games."
      },
      worstUnit: {
        players: ["Clint Capela", "Kobe Bufkin", "AJ Griffin", "Vit Krejci", "Saddiq Bey"],
        team: "ATL",
        minutesTogether: 46,
        netRating: -12.4,
        offRating: 103.7,
        defRating: 116.1,
        plusMinus: -28,
        record: "Equivalent to 8-22 pace",
        keyStrength: "No reliable creation or spacing — Bufkin's development has stalled in this grouping and Griffin's reluctance to attack off the dribble limits Atlanta's ability to generate advantages against organized defenses."
      },
      rookieLineup: {
        players: ["Kobe Bufkin", "AJ Griffin", "Onyeka Okongwu", "Trae Young", "Garrison Mathews"],
        team: "ATL",
        minutesTogether: 58,
        netRating: 7.4,
        offRating: 112.6,
        defRating: 105.2,
        plusMinus: 22,
        record: "Equivalent to 19-11 pace",
        keyStrength: "Young's ability to elevate younger players through spacing and creation gives this lineup a functional offensive floor that belies its experience level — Okongwu's screening actions for Bufkin have produced a surprising volume of open pull-up threes in transition."
      }
    },
    {
      team: "PHX",
      teamRecord: "14-14",
      narrative: "Phoenix's 14-14 record obscures the legitimate quality of their best lineup, which has been one of the Western Conference's most efficient five-man units when fully healthy. Devin Booker's 35-point, +21 road win at Memphis on December 20 was produced within a system where Kevin Durant and Bradley Beal function as spacers and secondary creators — their presence forces defenses to honor multiple threats simultaneously, leaving Booker with the cleaner driving lanes that produce his most efficient scoring nights. The death lineup has been Phoenix's most tactical evolution of the month: coach Frank Vogel's decision to close games with Durant at center alongside Booker creates a positionless small-ball unit that most defenses are physically unable to match. The worst unit — built around backup pieces when both Booker and Durant rest — has been Phoenix's most consistent liability, and its -14.1 net rating explains the gap between their best-lineup quality and their overall record.",
      bestUnit: {
        players: ["Devin Booker", "Kevin Durant", "Bradley Beal", "Jusuf Nurkic", "Grayson Allen"],
        team: "PHX",
        minutesTogether: 319,
        netRating: 15.8,
        offRating: 120.2,
        defRating: 104.4,
        plusMinus: 50,
        record: "Equivalent to 23-7 pace",
        keyStrength: "Durant's mid-range creation and Booker's off-ball movement generate the highest frequency of late-clock quality attempts of any Western lineup — this unit has posted a 118.4 offensive rating in the fourth quarter specifically, the highest mark in the conference."
      },
      deathLineup: {
        players: ["Devin Booker", "Kevin Durant", "Bradley Beal", "Royce O'Neale", "Grayson Allen"],
        team: "PHX",
        minutesTogether: 48,
        netRating: 13.2,
        offRating: 117.1,
        defRating: 103.9,
        plusMinus: 6,
        record: "6-5 in games when closing",
        keyStrength: "Durant at the five in small-ball configurations creates a defensive mismatch no opponent can consistently solve — his combination of shot-making and rim-deterrence from the center position is the most unique tactical weapon in Phoenix's late-game toolkit."
      },
      worstUnit: {
        players: ["Eric Gordon", "Nassir Little", "Drew Eubanks", "David Roddy", "Damion Lee"],
        team: "PHX",
        minutesTogether: 43,
        netRating: -14.1,
        offRating: 102.8,
        defRating: 116.9,
        plusMinus: -30,
        record: "Equivalent to 6-24 pace",
        keyStrength: "No primary creator capable of breaking down defenses in the half-court — Gordon's shooting remains a theoretical weapon but his age-related athleticism decline has reduced his effectiveness as a primary ball-handler, leaving this unit entirely dependent on transition opportunities."
      }
    },
    {
      team: "OKC",
      teamRecord: "15-13",
      narrative: "Oklahoma City's 15-13 record is an underperformance relative to their talent ceiling, and the December 20 road win in Atlanta — with SGA carrying the offense as a one-man engine without Chet Holmgren — illuminates both the team's ceiling and its vulnerability. The starting lineup's 16.4 net rating with Hartenstein is the most surprising data point in OKC's season: Hartenstein's screening and rebounding have transformed the team's offensive rebounding rate from bottom-five to top-eight league-wide. The death lineup has been less reliable than expected, posting a 6-5 closing record that reflects the team's youth and inexperience in genuinely tight games. Without Holmgren in the starting five, the best lineup's defensive identity shifts — Dort absorbs more pick-and-roll responsibility, and the unit's rim protection numbers drop from elite to merely above-average.",
      bestUnit: {
        players: ["Shai Gilgeous-Alexander", "Luguentz Dort", "Jalen Williams", "Isaiah Hartenstein", "Josh Giddey"],
        team: "OKC",
        minutesTogether: 329,
        netRating: 16.4,
        offRating: 116.9,
        defRating: 100.5,
        plusMinus: 54,
        record: "Equivalent to 23-7 pace",
        keyStrength: "SGA's creation paired with Hartenstein's relentless offensive rebounding gives OKC a second-chance scoring advantage that inflates their offensive rating above their shot-quality metrics — this unit ranks second in the league in offensive rebounding rate among five-man lineups with 300-plus minutes."
      },
      deathLineup: {
        players: ["Shai Gilgeous-Alexander", "Luguentz Dort", "Jalen Williams", "Isaiah Hartenstein", "Alex Caruso"],
        team: "OKC",
        minutesTogether: 53,
        netRating: 11.7,
        offRating: 113.4,
        defRating: 101.7,
        plusMinus: 6,
        record: "6-5 in games when closing",
        keyStrength: "Caruso's defensive versatility and off-ball screening give OKC a reliable secondary option when SGA is being denied — his 42.3% three-point shooting in fourth-quarter possessions this season is the highest on the team and provides critical spacing in late-clock situations."
      },
      worstUnit: {
        players: ["Kenrich Williams", "Ousmane Dieng", "Aaron Wiggins", "Jaylin Williams", "Cason Wallace"],
        team: "OKC",
        minutesTogether: 55,
        netRating: -10.3,
        offRating: 105.6,
        defRating: 115.9,
        plusMinus: -28,
        record: "Equivalent to 10-20 pace",
        keyStrength: "Wallace's creation potential is the lone bright spot — his ability to push pace in transition gives this unit brief stretches of competitiveness, but the group's inability to defend pick-and-roll actions without a rim protector leads to extended opponent scoring runs."
      }
    },
    {
      team: "GSW",
      teamRecord: "15-13",
      narrative: "Golden State's 15-13 record reflects a team caught between two operational identities — the Curry-led motion offense that defined their dynasty and an emerging defensive-first system demanded by an aging core. Curry's 31-point, 6-three road win at Milwaukee on December 20 was produced in his most efficient environment: the full motion system running at speed, with Draymond orchestrating from the elbows and Wiggins providing secondary off-ball creation. The death lineup has been the week's most debated tactical question for Golden State — the choice to deploy Jonathan Kuminga as the closing big alongside Curry and Draymond is a bet on athleticism over experience, and its 5-6 record in close games suggests the gamble is not yet paying dividends. The worst unit, predictably built around young pieces when Curry rests, has posted the worst net rating of any Golden State lineup with over 40 minutes together.",
      bestUnit: {
        players: ["Stephen Curry", "Draymond Green", "Andrew Wiggins", "Brandin Podziemski", "Jonathan Kuminga"],
        team: "GSW",
        minutesTogether: 344,
        netRating: 13.9,
        offRating: 117.8,
        defRating: 103.9,
        plusMinus: 48,
        record: "Equivalent to 22-8 pace",
        keyStrength: "Curry's gravity in the motion offense creates open catch-and-shoot opportunities for Podziemski and Wiggins at a rate that no defense has consistently neutralized — this unit averages 18.4 open three-point attempts per 100 possessions, the highest mark in the Western Conference."
      },
      deathLineup: {
        players: ["Stephen Curry", "Draymond Green", "Andrew Wiggins", "Jonathan Kuminga", "Gary Payton II"],
        team: "GSW",
        minutesTogether: 49,
        netRating: 9.4,
        offRating: 113.2,
        defRating: 103.8,
        plusMinus: 5,
        record: "5-6 in games when closing",
        keyStrength: "Payton's defensive intensity and Draymond's late-game IQ give Golden State credible defensive execution in final possessions — the unit's weaknesses emerge on the offensive end when Curry is denied and Kuminga is forced to create in the half-court without screening actions."
      },
      worstUnit: {
        players: ["Moses Moody", "Lester Quinones", "Trayce Jackson-Davis", "Gui Santos", "Pat Spencer"],
        team: "GSW",
        minutesTogether: 41,
        netRating: -13.6,
        offRating: 103.1,
        defRating: 116.7,
        plusMinus: -28,
        record: "Equivalent to 7-23 pace",
        keyStrength: "Jackson-Davis's energy and rebounding are the group's only consistent source of positive possessions — without Curry or Draymond to anchor the system, Golden State's bench unit loses all structural identity and devolves into isolation basketball that opponents consistently defend."
      }
    },
    {
      team: "CLE",
      teamRecord: "12-17",
      narrative: "Cleveland's 12-17 record is a genuine disappointment given the roster talent assembled around Donovan Mitchell, and the lineup data tells a stark story: when Mitchell is on the floor with the right surrounding cast, Cleveland is a 24-win-pace team; when he is not, they are a 7-win-pace team. Mitchell's 28-point, 3-steal, 5-three performance in a one-possession survival win over Utah on December 20 — the kind of game Cleveland should be winning comfortably — reflects the broader tension in their rotation: they are entirely dependent on his clutch scoring to close out competitive games that a fully functioning team would put away earlier. The death lineup has been particularly revealing this week: the 5-7 closing record is the worst among the top-10 teams in this analysis, and it correlates directly with Cleveland's inability to generate quality late-game looks without isolating Mitchell. The Evan Mobley-led best unit remains the team's most analytically encouraging data point, posting a 14.1 net rating that suggests the talent is real — the execution is the problem.",
      bestUnit: {
        players: ["Donovan Mitchell", "Evan Mobley", "Darius Garland", "Max Strus", "Jarrett Allen"],
        team: "CLE",
        minutesTogether: 352,
        netRating: 14.1,
        offRating: 116.3,
        defRating: 102.2,
        plusMinus: 50,
        record: "Equivalent to 22-8 pace",
        keyStrength: "Mobley's defensive versatility allows Cleveland to switch every pick-and-roll action without surrendering rim attempts — this unit's combination of Mobley at the five with Allen's offensive rebounding creates the best second-chance scoring rate in the Eastern Conference."
      },
      deathLineup: {
        players: ["Donovan Mitchell", "Evan Mobley", "Darius Garland", "Max Strus", "Isaac Okoro"],
        team: "CLE",
        minutesTogether: 51,
        netRating: 7.3,
        offRating: 111.4,
        defRating: 104.1,
        plusMinus: 4,
        record: "5-7 in games when closing",
        keyStrength: "Okoro's physical perimeter defense gives Cleveland the ability to guard the opponent's most dangerous isolation scorer without help, freeing Mobley to remain in the paint — but the unit's overdependence on Mitchell in the final possession consistently telegraphs Cleveland's late-game intentions."
      },
      worstUnit: {
        players: ["Craig Porter Jr.", "Dean Wade", "Isaiah Mobley", "Ty Jerome", "Georges Niang"],
        team: "CLE",
        minutesTogether: 47,
        netRating: -15.2,
        offRating: 101.6,
        defRating: 116.8,
        plusMinus: -36,
        record: "Equivalent to 5-25 pace",
        keyStrength: "No reliable offensive creation — Niang's shooting provides theoretical spacing but without a primary ballhandler capable of generating advantages, this unit is entirely dependent on defensive miscues and opponent turnovers that rarely materialize against organized opposition."
      }
    }
  ]
};