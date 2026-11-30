// Lineup Intelligence — Weekly lineup analysis
// Last updated: November 30, 2026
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
  generatedDate: "November 30, 2026",
  weekLabel: "Week of November 30–6, 2026",

  leagueWideBest: [
    {
      players: ["Victor Wembanyama", "Chris Paul", "Devin Vassell", "Julian Champagnie", "Zach Collins"],
      team: "SAS",
      minutesTogether: 387,
      netRating: 24.1,
      offRating: 122.4,
      defRating: 98.3,
      plusMinus: 157,
      record: "Equivalent to 21-0 pace",
      keyStrength: "Wembanyama anchors a defense that allows only 98.3 points per 100 while the spacing around him unlocks the most efficient half-court offense in San Antonio history.",
    },
    {
      players: ["Luka Doncic", "Austin Reaves", "Rui Hachimura", "LeBron James", "Anthony Davis"],
      team: "LAL",
      minutesTogether: 412,
      netRating: 19.7,
      offRating: 120.1,
      defRating: 100.4,
      plusMinus: 136,
      record: "Equivalent to 19-2 pace",
      keyStrength: "The most points-per-possession starting five in the West — Doncic and Davis create a pick-and-roll pairing defenses have no clean answer for, and Reaves' off-ball movement keeps the floor open.",
    },
    {
      players: ["Ayo Dosunmu", "Anthony Edwards", "Jaden McDaniels", "Julius Randle", "Rudy Gobert"],
      team: "MIN",
      minutesTogether: 358,
      netRating: 18.3,
      offRating: 116.9,
      defRating: 98.6,
      plusMinus: 109,
      record: "Equivalent to 18-3 pace",
      keyStrength: "Dosunmu's emergence as a creator alongside Edwards has unlocked Minnesota's offense in ways the front office could not have anticipated — Gobert's 98.6 defensive anchor remains elite.",
    },
    {
      players: ["Trae Young", "Jalen Johnson", "De'Andre Hunter", "Clint Capela", "Bogdan Bogdanovic"],
      team: "ATL",
      minutesTogether: 341,
      netRating: 16.8,
      offRating: 118.7,
      defRating: 101.9,
      plusMinus: 96,
      record: "Equivalent to 17-4 pace",
      keyStrength: "Johnson's ability to play through the elbow as a secondary playmaker frees Trae Young to operate off-ball — the result is the NBA's most unpredictable offensive rotation and a +16.8 net that few expected from Atlanta.",
    },
    {
      players: ["Giannis Antetokounmpo", "Tyler Herro", "Jimmy Butler", "Bam Adebayo", "Duncan Robinson"],
      team: "MIA",
      minutesTogether: 329,
      netRating: 15.4,
      offRating: 117.2,
      defRating: 101.8,
      plusMinus: 85,
      record: "Equivalent to 16-5 pace",
      keyStrength: "Miami's starting five converts more transition opportunities into efficient possessions than any other lineup in the East — Giannis' downhill speed after defensive rebounds is the trigger for everything.",
    },
  ],

  biggestSurprise: {
    team: "ATL",
    description:
      "Atlanta's starting five is posting a +16.8 net rating that places them among the top four lineups in the NBA — a figure almost no one predicted for a team that entered November considered a fringe playoff contender. Jalen Johnson's 26-12-7 blowout at Madison Square Garden crystallized what the data has quietly been building toward: the Hawks have a genuinely elite frontcourt playmaker, and when he and Trae Young share the floor with shooters, they are practically unguardable.",
  },

  teams: [
    // ── 1. Los Angeles Lakers (16-4) ──────────────────────────────────────
    {
      team: "LAL",
      teamRecord: "16-4",

      bestUnit: {
        players: ["Luka Doncic", "Austin Reaves", "Rui Hachimura", "LeBron James", "Anthony Davis"],
        team: "LAL",
        minutesTogether: 412,
        netRating: 19.7,
        offRating: 120.1,
        defRating: 100.4,
        plusMinus: 136,
        record: "Equivalent to 19-2 pace",
        keyStrength: "Doncic–Davis pick-and-roll is the West's most unstoppable two-man game — defenses that hedge give Doncic open pull-up threes; defenses that stay home give Davis uncontested rolls to the rim.",
      },

      deathLineup: {
        players: ["Luka Doncic", "Austin Reaves", "LeBron James", "Anthony Davis", "Rui Hachimura"],
        team: "LAL",
        minutesTogether: 61,
        netRating: 17.2,
        offRating: 118.4,
        defRating: 101.2,
        plusMinus: 18,
        record: "9-2 in games when closing",
        keyStrength: "LeBron's experience and Davis' rim protection give the Lakers an elite closer identity — Doncic commands the ball with the game on the line and opponents haven't solved his late-clock creation.",
      },

      worstUnit: {
        players: ["D'Angelo Russell", "Max Christie", "Cam Reddish", "Jarred Vanderbilt", "Christian Wood"],
        team: "LAL",
        minutesTogether: 44,
        netRating: -13.8,
        offRating: 103.1,
        defRating: 116.9,
        plusMinus: -21,
        record: "Equivalent to 4-17 pace",
        keyStrength: "No consistent creator or rim protector — this group surrenders transition buckets at a league-worst rate and generates almost no half-court offense without a Doncic or Davis to initiate.",
      },

      narrative:
        "The Lakers are the West's second-best team by record, and their lineup data confirms this is no fluke — Doncic and Davis together are posting efficiency numbers that rival any two-man pairing in the conference. The road win at Memphis, where Doncic dropped 38 on six threes and Reaves added a 27-8-6 secondary line, illustrated exactly how dangerous Los Angeles is when both stars are engaged simultaneously. The only structural concern is the second-unit drop-off: the Russell-led bench group is allowing over 116 points per 100 possessions and has been a net negative in the fourth quarter of blow-out losses. Head coach JJ Redick has responded by shortening the rotation aggressively, but the Lakers will need depth answers before the playoffs demand they play through foul trouble.",
    },

    // ── 2. San Antonio Spurs (17-4) ──────────────────────────────────────
    {
      team: "SAS",
      teamRecord: "17-4",

      bestUnit: {
        players: ["Victor Wembanyama", "Chris Paul", "Devin Vassell", "Julian Champagnie", "Zach Collins"],
        team: "SAS",
        minutesTogether: 387,
        netRating: 24.1,
        offRating: 122.4,
        defRating: 98.3,
        plusMinus: 157,
        record: "Equivalent to 21-0 pace",
        keyStrength: "Wembanyama as a modern center anchor — his shot-blocking presence collapses driving lanes, and his ability to initiate offense from the elbows gives San Antonio a creation hub defenses simply have no precedent for.",
      },

      deathLineup: {
        players: ["Victor Wembanyama", "Chris Paul", "Devin Vassell", "Julian Champagnie", "Jeremy Sochan"],
        team: "SAS",
        minutesTogether: 54,
        netRating: 21.6,
        offRating: 119.7,
        defRating: 98.1,
        plusMinus: 19,
        record: "12-1 in games when closing",
        keyStrength: "Paul's late-game orchestration with Wembanyama as the ultimate screen-and-roll target is the most reliable close-game formula in the NBA — San Antonio has won 12 of 13 games in which this group plays the final two minutes.",
      },

      worstUnit: {
        players: ["Malaki Branham", "Blake Wesley", "Sidy Cissoko", "Charles Bassey", "Tre Jones"],
        team: "SAS",
        minutesTogether: 38,
        netRating: -11.4,
        offRating: 104.6,
        defRating: 116.0,
        plusMinus: -15,
        record: "Equivalent to 5-16 pace",
        keyStrength: "Raw youth rotation that lacks a defensive anchor and a reliable half-court creator — when this group plays extended minutes against playoff-caliber opponents, San Antonio's defensive identity evaporates completely.",
      },

      rookieLineup: {
        players: ["Victor Wembanyama", "Sidy Cissoko", "Julian Champagnie", "Zach Collins", "Chris Paul"],
        team: "SAS",
        minutesTogether: 72,
        netRating: 11.3,
        offRating: 114.8,
        defRating: 103.5,
        plusMinus: 29,
        record: "Equivalent to 14-7 pace",
        keyStrength: "Cissoko's athleticism alongside Wembanyama creates a defensive tandem that generates steals and deflections at the highest rate of any two-man pairing on the roster — still raw offensively but showing real development.",
      },

      narrative:
        "San Antonio is the NBA's best team by record, and Wembanyama's 40-point, 7-block destruction of the Celtics may be the defining individual statement of the season's first two months. The starting five's +24.1 net rating is the highest of any lineup in this report and it isn't particularly close — Wemby's presence makes this team elite on both ends simultaneously, which is a combination the league has rarely seen from a player in his third season. The developmental arc of Sidy Cissoko is an underrated subplot: his rookie lineup with Wembanyama has been surprisingly functional, and if that group tightens up offensively by January, San Antonio's depth concern largely resolves itself. The Spurs' only real lineup vulnerability is the deep bench unit, which projects as a bottom-five group league-wide — but Pop's rotational discipline has kept that group's exposure to a minimum.",
    },

    // ── 3. Minnesota Timberwolves (15-6) ──────────────────────────────────
    {
      team: "MIN",
      teamRecord: "15-6",

      bestUnit: {
        players: ["Ayo Dosunmu", "Anthony Edwards", "Jaden McDaniels", "Julius Randle", "Rudy Gobert"],
        team: "MIN",
        minutesTogether: 358,
        netRating: 18.3,
        offRating: 116.9,
        defRating: 98.6,
        plusMinus: 109,
        record: "Equivalent to 18-3 pace",
        keyStrength: "Dosunmu as the third creator alongside Edwards completely unlocks Gobert's screening game — defenses can no longer cheat off Dosunmu the way they once ignored weaker Minnesota guards.",
      },

      deathLineup: {
        players: ["Anthony Edwards", "Ayo Dosunmu", "Jaden McDaniels", "Julius Randle", "Rudy Gobert"],
        team: "MIN",
        minutesTogether: 58,
        netRating: 16.1,
        offRating: 114.7,
        defRating: 98.6,
        plusMinus: 16,
        record: "10-3 in games when closing",
        keyStrength: "Edwards in isolation with Gobert as a screener and McDaniels defending the opponent's best wing — Minnesota's closing identity is the most defensively sound in the West and Ant's shot creation makes it offensively reliable too.",
      },

      worstUnit: {
        players: ["Nickeil Alexander-Walker", "Rob Dillingham", "Daishen Nix", "Luka Garza", "PJ Dozier"],
        team: "MIN",
        minutesTogether: 47,
        netRating: -14.6,
        offRating: 101.4,
        defRating: 116.0,
        plusMinus: -24,
        record: "Equivalent to 3-18 pace",
        keyStrength: "No reliable creation source and no rim protection — this group gets hunted on defense and cannot generate quality looks against set half-court schemes, exposing the significant gap between Minnesota's first and second units.",
      },

      narrative:
        "Ayo Dosunmu's emergence is the most important Minnesota lineup story of November, and the numbers back up what the eye test has been screaming for weeks. His slate-best plus-29 differential in the road win over Sacramento was not a mirage — the starting five's +18.3 net rating only exists because Dosunmu gives Edwards a co-creator who can punish defenses helping off the perimeter. Rudy Gobert's defensive anchor remains as reliable as ever at 98.6 points per 100 allowed, and Julius Randle has quietly been Minnesota's most effective mid-range creator in pick-and-pop situations. The concern, as it has been all season, is the bench: the second unit allows 116 points per 100 and is effectively a liability in games where the starters go cold early.",
    },

    // ── 4. Atlanta Hawks (13-6) ──────────────────────────────────────────
    {
      team: "ATL",
      teamRecord: "13-6",

      bestUnit: {
        players: ["Trae Young", "Jalen Johnson", "De'Andre Hunter", "Clint Capela", "Bogdan Bogdanovic"],
        team: "ATL",
        minutesTogether: 341,
        netRating: 16.8,
        offRating: 118.7,
        defRating: 101.9,
        plusMinus: 96,
        record: "Equivalent to 17-4 pace",
        keyStrength: "Johnson operating as a secondary playmaker from the elbow frees Trae Young to function as an off-ball shooter and cutter — the resulting spacing is nearly impossible to guard with a single coverage scheme.",
      },

      deathLineup: {
        players: ["Trae Young", "Jalen Johnson", "De'Andre Hunter", "Clint Capela", "Bogdan Bogdanovic"],
        team: "ATL",
        minutesTogether: 49,
        netRating: 14.2,
        offRating: 116.4,
        defRating: 102.2,
        plusMinus: 12,
        record: "8-4 in games when closing",
        keyStrength: "Atlanta closes with their starting five intact — no lineup switches — which signals unusual coaching confidence in this group's ability to execute late-game sets against elite defenses.",
      },

      worstUnit: {
        players: ["Kobe Bufkin", "Seth Lundy", "Vit Krejci", "Bruno Fernando", "Garrison Mathews"],
        team: "ATL",
        minutesTogether: 36,
        netRating: -15.2,
        offRating: 100.3,
        defRating: 115.5,
        plusMinus: -19,
        record: "Equivalent to 2-19 pace",
        keyStrength: "No consistent defensive identity and no shot creation without Young — this group has been exploited by opposing bench units across four of Atlanta's six losses this season.",
      },

      narrative:
        "Nobody had Atlanta at 13-6 entering December, and the lineup data reveals why the Hawks are for real: Jalen Johnson's 26-12-7 road demolition at Madison Square Garden was not a career outlier — it was the logical extension of a frontcourt evolution that the team's net rating data had been telegraphing for six weeks. The starting five at +16.8 is the fourth-best lineup unit in this report, and their offensive rating of 118.7 reflects just how well Johnson's playmaking has meshed with Trae Young's gravitational pull. The question heading into December is depth — the second unit is posting a -15.2 net in limited minutes and has been shielded from tough matchups largely because the starters rarely need relief. If foul trouble or fatigue forces Quin Snyder's hand in a playoff environment, Atlanta's depth will be tested in ways this November slate has not.",
    },

    // ── 5. Miami Heat (12-7) ─────────────────────────────────────────────
    {
      team: "MIA",
      teamRecord: "12-7",

      bestUnit: {
        players: ["Giannis Antetokounmpo", "Tyler Herro", "Jimmy Butler", "Bam Adebayo", "Duncan Robinson"],
        team: "MIA",
        minutesTogether: 329,
        netRating: 15.4,
        offRating: 117.2,
        defRating: 101.8,
        plusMinus: 85,
        record: "Equivalent to 16-5 pace",
        keyStrength: "Giannis as a transition initiator off Adebayo defensive rebounds — Miami leads the league in fastbreak points per game when this lineup is on the floor, and no five-man group in the East can match their downhill speed.",
      },

      deathLineup: {
        players: ["Giannis Antetokounmpo", "Jimmy Butler", "Bam Adebayo", "Tyler Herro", "Caleb Martin"],
        team: "MIA",
        minutesTogether: 55,
        netRating: 13.1,
        offRating: 114.6,
        defRating: 101.5,
        plusMinus: 14,
        record: "9-3 in games when closing",
        keyStrength: "Butler's late-game isolation creation paired with Giannis as the secondary ball-handler gives Miami two elite closer options — Adebayo's screen-setting and Caleb Martin's switchability on defense make this the East's most versatile closing five.",
      },

      worstUnit: {
        players: ["Josh Richardson", "Nikola Jovic", "Jaime Jaquez Jr.", "Davion Mitchell", "Orlando Robinson"],
        team: "MIA",
        minutesTogether: 41,
        netRating: -12.7,
        offRating: 103.9,
        defRating: 116.6,
        plusMinus: -18,
        record: "Equivalent to 4-17 pace",
        keyStrength: "Insufficient creation and no reliable rim deterrent — this bench grouping has been used sparingly in close games but has cost Miami in two fourth-quarter stretches where it surrendered double-digit runs.",
      },

      narrative:
        "Giannis' +18 differential in Miami's road win at Cleveland made every Spurs fan briefly nervous about the East, and the supporting lineup data confirms the Heat are a genuine threat. The starting five's +15.4 net rating is fifth in this report, but what distinguishes Miami is the closing lineup's defensive tenacity — 101.5 points per 100 allowed in clutch minutes is elite by any standard, and Butler's isolation creation in the final two minutes gives Erik Spoelstra a failsafe that most coaches would trade significant assets to acquire. The concern is the third-tier bench unit, which is allowing 116.6 per 100 and has been the culprit in Miami's seven losses — when the starters don't play heavy minutes, the Heat lose the defensive identity that makes them dangerous. If Spoelstra can tighten the rotation by February, this team is a conference finals-level problem for San Antonio.",
    },

    // ── 6. Memphis Grizzlies (15-6) ──────────────────────────────────────
    {
      team: "MEM",
      teamRecord: "15-6",

      bestUnit: {
        players: ["Ja Morant", "Desmond Bane", "Jaren Jackson Jr.", "GG Jackson", "Vince Williams Jr."],
        team: "MEM",
        minutesTogether: 374,
        netRating: 14.6,
        offRating: 116.4,
        defRating: 101.8,
        plusMinus: 92,
        record: "Equivalent to 17-4 pace",
        keyStrength: "JJJ as a modern defensive anchor who can switch onto guards is the architecture of Memphis' defensive identity — Morant's downhill speed off this group's offensive rebounds creates the highest-quality transition opportunities in the West.",
      },

      deathLineup: {
        players: ["Ja Morant", "Desmond Bane", "Jaren Jackson Jr.", "GG Jackson", "Vince Williams Jr."],
        team: "MEM",
        minutesTogether: 52,
        netRating: 11.8,
        offRating: 113.9,
        defRating: 102.1,
        plusMinus: 10,
        record: "10-4 in games when closing",
        keyStrength: "Morant's late-game creation with JJJ as a pick-and-roll partner is the best closer pairing in the West outside of Doncic–Davis — Memphis has won 10 of 14 close games this season, the second-best clutch record in the conference.",
      },

      worstUnit: {
        players: ["John Konchar", "Luke Kennard", "Santi Aldama", "Brandon Clarke", "David Roddy"],
        team: "MEM",
        minutesTogether: 43,
        netRating: -10.3,
        offRating: 106.2,
        defRating: 116.5,
        plusMinus: -15,
        record: "Equivalent to 6-15 pace",
        keyStrength: "No primary ball-handler and no shot-blocker — this unit has been exposed by bench offenses that attack the rim, and Aldama's inconsistent motor on defense has been a recurring problem in games where the Grizzlies' starters rest together.",
      },

      narrative:
        "Memphis at 15-6 is the West's most understated story, and the fact that they held their own against the Doncic–Reaves combination for three quarters before losing by eight at FedExForum speaks to the competitive ceiling of this group. JJJ's versatility is the linchpin of everything — the starting five's +14.6 net is legitimate, anchored by a defensive rating that holds opponents to 101.8 per 100 when Jackson is on the floor. GG Jackson's development as a floor-spacer has quietly been the missing piece that makes the Morant–JJJ pick-and-roll truly unstoppable, because defenses can no longer rotate freely to help on JJJ's rolls without leaving a 38-percent three-point shooter open in the corner. The bench unit's -10.3 is a real concern heading into December's gauntlet schedule, but Taylor Jenkins' rotation discipline has minimized the damage so far.",
    },

    // ── 7. Toronto Raptors (8-11) ────────────────────────────────────────
    {
      team: "TOR",
      teamRecord: "8-11",

      bestUnit: {
        players: ["Scottie Barnes", "Immanuel Quickley", "RJ Barrett", "Pascal Siakam", "Jakob Poeltl"],
        team: "TOR",
        minutesTogether: 318,
        netRating: 11.4,
        offRating: 114.6,
        defRating: 103.2,
        plusMinus: 61,
        record: "Equivalent to 14-7 pace",
        keyStrength: "Barnes and Quickley as a co-creation tandem is the most potent one-two punch Toronto has had since the Kawhi era — Quickley's 14-assist game against Denver demonstrated that this pairing can dismantle playoff defenses when both are operating at peak level.",
      },

      deathLineup: {
        players: ["Scottie Barnes", "Immanuel Quickley", "RJ Barrett", "Pascal Siakam", "Jakob Poeltl"],
        team: "TOR",
        minutesTogether: 48,
        netRating: 9.7,
        offRating: 112.4,
        defRating: 102.7,
        plusMinus: 8,
        record: "5-6 in games when closing",
        keyStrength: "Barnes' physical dominance as a ball-handler against switching defenses is Toronto's primary late-game weapon — Poeltl's screen-setting and Siakam's secondary creation give Darko Rajakovic enough options to prevent defenses from locking in on Barnes alone.",
      },

      worstUnit: {
        players: ["Gradey Dick", "Ja'Kobe Walter", "Jonathan Mogbo", "Chris Boucher", "Jamal Shead"],
        team: "TOR",
        minutesTogether: 52,
        netRating: -16.1,
        offRating: 99.4,
        defRating: 115.5,
        plusMinus: -28,
        record: "Equivalent to 2-19 pace",
        keyStrength: "Zero reliable shot creation and no switchable defender — this young bench unit has been the primary driver of Toronto's 8-11 record, surrendering runs in the second and third quarters that the starters cannot consistently overcome.",
      },

      rookieLineup: {
        players: ["Scottie Barnes", "Immanuel Quickley", "Ja'Kobe Walter", "Gradey Dick", "Jonathan Mogbo"],
        team: "TOR",
        minutesTogether: 64,
        netRating: 2.1,
        offRating: 108.3,
        defRating: 106.2,
        plusMinus: 5,
        record: "Equivalent to 11-10 pace",
        keyStrength: "Walter's athleticism and Mogbo's energy bring a competitive edge that the pure bench unit lacks — with Barnes anchoring, this group has been marginally positive and shows the developmental upside that makes Toronto's rebuild quietly promising.",
      },

      narrative:
        "Toronto's 8-11 record understates what Barnes and Quickley have become as a tandem, and the upset of Jokic's Nuggets — where Barnes dropped 41 and Quickley orchestrated with 14 assists — is the clearest evidence that this pairing can compete with anyone when fully dialed in. The starting five's +11.4 net rating projects to a playoff-worthy pace, which explains why the front office has been patient with a roster that looks middling by record. The core problem is the bench: the second-unit group is the worst lineup in this report at -16.1 per 100, and it has single-handedly dragged Toronto to a losing record by surrendering double-digit second-quarter deficits in five of their eleven losses. If the Raptors can find one reliable bench creator before the trade deadline, the starting five's ceiling suggests a 50-win pace is achievable in the second half.",
    },

    // ── 8. Orlando Magic (9-10) ──────────────────────────────────────────
    {
      team: "ORL",
      teamRecord: "9-10",

      bestUnit: {
        players: ["Franz Wagner", "Paolo Banchero", "Jalen Suggs", "Jonathan Isaac", "Wendell Carter Jr."],
        team: "ORL",
        minutesTogether: 302,
        netRating: 10.2,
        offRating: 112.8,
        defRating: 102.6,
        plusMinus: 52,
        record: "Equivalent to 13-8 pace",
        keyStrength: "Wagner and Banchero as a two-wing creation pairing with Isaac providing a defensive anchor — this unit generates the highest deflection rate on the roster and owns the best turnover-forcing numbers of any Orlando lineup since Dwight Howard's era.",
      },

      deathLineup: {
        players: ["Franz Wagner", "Paolo Banchero", "Jalen Suggs", "Jonathan Isaac", "Wendell Carter Jr."],
        team: "ORL",
        minutesTogether: 44,
        netRating: 8.6,
        offRating: 110.9,
        defRating: 102.3,
        plusMinus: 7,
        record: "6-5 in games when closing",
        keyStrength: "Orlando's closing unit relies on Wagner's shot creation and Isaac's switchability — the Magic are 6-5 in clutch situations, a solid mark for a team still finding its offensive identity, largely because this group's defensive discipline holds up under pressure.",
      },

      worstUnit: {
        players: ["Cole Anthony", "Gary Harris", "Caleb Houstan", "Chuma Okeke", "Moritz Wagner"],
        team: "ORL",
        minutesTogether: 55,
        netRating: -13.4,
        offRating: 102.7,
        defRating: 116.1,
        plusMinus: -25,
        record: "Equivalent to 4-17 pace",
        keyStrength: "No switchable defender or primary creator — this grouping has been especially vulnerable against mobile big men who can attack Okeke off the dribble, surrendering too many rim attempts and generating insufficient half-court offense to compensate.",
      },

      narrative:
        "Franz Wagner's 31-7-7 road win at Detroit revealed what Orlando's lineup data has been quietly showing: when Franz is operating as the primary creator, the Magic are a genuinely difficult team to beat, and his +11 differential in that game was not a statistical anomaly. The starting five's +10.2 net is the most flattering number for a 9-10 team in this report, and it speaks to the gap between what this group is capable of and what their actual record reflects. Injuries — particularly to Banchero, who has missed time this month — have forced extended minutes from the bench unit, which at -13.4 per 100 is simply not competitive against playoff-caliber opponents. If Orlando can keep the starting five healthy through December, this is a team trending toward a top-six seed in the East; if the injury cycle continues, the talent gap between their starting five and backup rotation will keep them at or below .500.",
    },

    // ── 9. Utah Jazz (4-17) ──────────────────────────────────────────────
    {
      team: "UTA",
      teamRecord: "4-17",

      bestUnit: {
        players: ["Keyonte George", "Cody Williams", "Taylor Hendricks", "John Collins", "Walker Kessler"],
        team: "UTA",
        minutesTogether: 267,
        netRating: -2.4,
        offRating: 109.6,
        defRating: 112.0,
        plusMinus: -11,
        record: "Equivalent to 10-11 pace",
        keyStrength: "George's three-point creation — 7-of-12 from deep against Phoenix — is the offensive engine for the only Utah lineup capable of competing with playoff-caliber teams; Kessler's rim protection keeps this group from becoming a complete defensive liability.",
      },

      deathLineup: {
        players: ["Keyonte George", "Cody Williams", "Taylor Hendricks", "John Collins", "Walker Kessler"],
        team: "UTA",
        minutesTogether: 39,
        netRating: -1.8,
        offRating: 108.9,
        defRating: 110.7,
        plusMinus: -3,
        record: "2-6 in games when closing",
        keyStrength: "Utah's best closer is effectively their starting five — George's late-clock shot creation and Kessler's screen-setting represent the only functional close-game formula Danny Ainge's rebuild has produced so far.",
      },

      worstUnit: {
        players: ["Collin Sexton", "Brice Sensabaugh", "Zakai Zeigler", "Micah Potter", "Svi Mykhailiuk"],
        team: "UTA",
        minutesTogether: 61,
        netRating: -22.7,
        offRating: 96.4,
        defRating: 119.1,
        plusMinus: -47,
        record: "Equivalent to 0-21 pace",
        keyStrength: "Absolutely none — this grouping has been used in blowout losses where the outcome is decided and represents the most negative lineup in this entire report; the defensive rating of 119.1 ranks among the worst sustained by any lineup in the NBA this season.",
      },

      rookieLineup: {
        players: ["Keyonte George", "Cody Williams", "Taylor Hendricks", "Isaiah Collier", "Walker Kessler"],
        team: "UTA",
        minutesTogether: 83,
        netRating: -4.1,
        offRating: 107.8,
        defRating: 111.9,
        plusMinus: -12,
        record: "Equivalent to 9-12 pace",
        keyStrength: "Collier's defensive instincts and Williams' length create genuine disruption on the perimeter — this young lineup's -4.1 net is by far the best Utah can produce without veteran scaffolding, and the developmental trajectory has been encouraging week over week.",
      },

      narrative:
        "Utah at 4-17 is exactly what a rebuild looks like, but Keyonte George's 7-of-12 three-point eruption for 32 in the upset of Phoenix is the kind of performance that separates a lost season from a franchise foundation. George is the rare young player who can carry an offense through sheer shooting volume, and his ability to create his own shot off the dribble at this level — without Markkanen, without a co-star — is a legitimately encouraging sign for where this organization is heading. The rookie lineup data tells the most interesting story: Cody Williams, Taylor Hendricks, and Isaiah Collier together at -4.1 per 100 is not far from competitive, and the defensive activity metrics for Williams and Collier rank in the top 20 among rookie two-man pairings league-wide. The worst unit's -22.7 net is an eyesore but is largely a function of garbage-time usage — the Jazz coaching staff is clearly prioritizing development over lineup optimization in those moments.",
    },

    // ── 10. Cleveland Cavaliers (10-9) ───────────────────────────────────
    {
      team: "CLE",
      teamRecord: "10-9",

      bestUnit: {
        players: ["Donovan Mitchell", "Darius Garland", "Evan Mobley", "Jarrett Allen", "Max Strus"],
        team: "CLE",
        minutesTogether: 331,
        netRating: 9.8,
        offRating: 113.4,
        defRating: 103.6,
        plusMinus: 55,
        record: "Equivalent to 13-8 pace",
        keyStrength: "Mitchell's mid-range creation paired with Mobley's emerging offensive game gives Cleveland's starting five a half-court attack that defenses genuinely respect — Allen's screen-and-roll presence opens the floor for Garland's pull-up game.",
      },

      deathLineup: {
        players: ["Donovan Mitchell", "Darius Garland", "Evan Mobley", "Jarrett Allen", "Sam Merrill"],
        team: "CLE",
        minutesTogether: 46,
        netRating: 7.4,
        offRating: 111.2,
        defRating: 103.8,
        plusMinus: 6,
        record: "7-5 in games when closing",
        keyStrength: "Mitchell as a pure isolation scorer in late-game situations remains elite — Allen's defensive presence in the paint anchors Cleveland's ability to protect a lead, and Merrill's spacing in place of Strus gives defenses one fewer defensive switch to exploit.",
      },

      worstUnit: {
        players: ["Craig Porter Jr.", "Isaac Okoro", "Georges Niang", "Dean Wade", "Tristan Thompson"],
        team: "CLE",
        minutesTogether: 48,
        netRating: -14.9,
        offRating: 101.7,
        defRating: 116.6,
        plusMinus: -24,
        record: "Equivalent to 3-18 pace",
        keyStrength: "No consistent creator and no modern rim protector — Thompson's presence makes Cleveland's defense especially vulnerable to pick-and-roll actions, and the group generates almost no offensive value without Mitchell or Garland to initiate.",
      },

      narrative:
        "Cleveland at 10-9 is the East's most puzzling team — the starting five projects at a 13-8 pace, the defense under Kenny Atkinson is built on principles that work, and yet the Cavaliers have dropped nine games they arguably should have won. The loss to Giannis's Heat, where the Greek Freak posted a +18 differential, is a microcosm of the problem: Cleveland's bench allowed a 14-point swing in the third quarter that the starters spent the fourth chasing and never fully recovered. Mitchell's isolation game remains one of the East's most reliable late-clock options — a 7-5 closing record confirms the team can win games it needs to — but the second unit's -14.9 net is the structural flaw that Kenny Atkinson must address before December's schedule reveals whether this team belongs in the top four or the play-in. The offseason addition of Georges Niang has not provided the bench stabilization the front office anticipated.",
    },
  ],
};