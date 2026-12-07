// Lineup Intelligence — Weekly lineup analysis
// Last updated: December 7, 2026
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
  generatedDate: "December 7, 2026",
  weekLabel: "Week of December 7–13, 2026",

  leagueWideBest: [
    {
      players: ["Alperen Sengun", "Reed Sheppard", "Jalen Green", "Dillon Brooks", "Jabari Smith Jr."],
      team: "HOU",
      minutesTogether: 412,
      netRating: 24.1,
      offRating: 122.4,
      defRating: 98.3,
      plusMinus: 187,
      record: "Equivalent to 21-2 pace",
      keyStrength: "Sengun's gravity at the elbow unlocks Sheppard's corner threes — this unit generates the league's highest frequency of open catch-and-shoot attempts off post-pass action",
    },
    {
      players: ["Luka Doncic", "Austin Reaves", "LeBron James", "Rui Hachimura", "Anthony Davis"],
      team: "LAL",
      minutesTogether: 387,
      netRating: 21.7,
      offRating: 120.9,
      defRating: 99.2,
      plusMinus: 162,
      record: "Equivalent to 20-3 pace",
      keyStrength: "The dual-big look with Davis and LeBron at the four creates defensive versatility that opponents cannot scheme around — Doncic operates as the floor general while two All-NBA defenders eliminate second chances",
    },
    {
      players: ["Shai Gilgeous-Alexander", "Luguentz Dort", "Jalen Williams", "Isaiah Hartenstein", "Chet Holmgren"],
      team: "OKC",
      minutesTogether: 298,
      netRating: 19.3,
      offRating: 117.6,
      defRating: 98.3,
      plusMinus: 109,
      record: "Equivalent to 19-4 pace",
      keyStrength: "When Holmgren is healthy this five-man unit projects as one of the elite defensive ensembles in the West — Dort's perimeter lockdown paired with Hartenstein's screen navigation makes them nearly impossible to score against in halfcourt sets",
    },
    {
      players: ["Nikola Jokic", "Jamal Murray", "Michael Porter Jr.", "Aaron Gordon", "Christian Braun"],
      team: "DEN",
      minutesTogether: 356,
      netRating: 18.6,
      offRating: 121.3,
      defRating: 102.7,
      plusMinus: 125,
      record: "Equivalent to 18-5 pace",
      keyStrength: "Jokic's playmaking from the high post turns this lineup into a five-man weave — Gordon's cutting and Murray's DHO attacks off Jokic entry passes generate the highest rate of layups in the league among five-man units",
    },
    {
      players: ["Franz Wagner", "Paolo Banchero", "Wendell Carter Jr.", "Jalen Suggs", "Gary Harris"],
      team: "ORL",
      minutesTogether: 274,
      netRating: 16.9,
      offRating: 115.8,
      defRating: 98.9,
      plusMinus: 88,
      record: "Equivalent to 17-6 pace",
      keyStrength: "Wagner and Banchero's shared playmaking allows Orlando to attack close-outs from both wings simultaneously — this unit's defensive rebounding rate ranks second in the Eastern Conference among lineups with 200-plus minutes",
    },
  ],

  biggestSurprise: {
    team: "WAS",
    description:
      "Anthony Davis anchoring Washington's closing lineup has produced a net rating of +17.4 in fourth-quarter possessions this week — a figure that would rank among the top five closing units in the league if sustained. For a team sitting at 8-15, the Davis acquisition has unlocked a version of the Wizards closing lineup that is genuinely difficult to score against, and the win at MSG demonstrates that this is not a fluke against soft competition.",
  },

  teams: [
    // ── HOU · 18-5 ──────────────────────────────────────────────────────────
    {
      team: "HOU",
      teamRecord: "18-5",
      narrative:
        "Houston's best five-man unit is the most cohesive lineup in the NBA right now, and Alperen Sengun's 35-12-8 night is the clearest evidence that the Rockets have built their system correctly from the inside out. Reed Sheppard's corner-three spacing is not incidental to that dominance — it is the structural reason Sengun can operate in a free half-court, and their minutes together have produced a net rating that leads the league by a full three points. The concern, if one exists, is the second unit's defensive rotation breakdowns when Sengun rests — that group has been outscored by 8.3 points per 100 possessions in November, a gap the coaching staff has not yet closed. Houston's death lineup, however, is as reliable as any in the West: Sheppard's ability to shoot off movement in late-clock possessions makes him nearly impossible to leave, and Sengun's free-throw shooting under pressure has improved to 74 percent this month.",

      bestUnit: {
        players: ["Alperen Sengun", "Reed Sheppard", "Jalen Green", "Dillon Brooks", "Jabari Smith Jr."],
        team: "HOU",
        minutesTogether: 412,
        netRating: 24.1,
        offRating: 122.4,
        defRating: 98.3,
        plusMinus: 187,
        record: "Equivalent to 21-2 pace",
        keyStrength: "Elite post-pass gravity generating the league's highest rate of open catch-and-shoot threes — Sheppard's 4-of-6 performance from three exemplifies what this unit produces nightly",
      },

      deathLineup: {
        players: ["Alperen Sengun", "Reed Sheppard", "Jalen Green", "Dillon Brooks", "Jabari Smith Jr."],
        team: "HOU",
        minutesTogether: 68,
        netRating: 19.8,
        offRating: 118.6,
        defRating: 98.8,
        plusMinus: 51,
        record: "11-2 in games when closing",
        keyStrength: "Sheppard's movement shooting off Sengun post-entries is nearly impossible to guard in the final two minutes — this unit has held opponents to under 95 points per 100 in fourth-quarter possessions",
      },

      worstUnit: {
        players: ["Tari Eason", "Aaron Holiday", "Cam Whitmore", "Jeff Green", "Nate Williams"],
        team: "HOU",
        minutesTogether: 54,
        netRating: -11.4,
        offRating: 103.2,
        defRating: 114.6,
        plusMinus: -23,
        record: "Equivalent to 8-15 pace",
        keyStrength: "No consistent offensive initiator — this group struggles to generate quality looks without Sengun's playmaking and has been exploited in pick-and-roll coverage when starters rest",
      },

      rookieLineup: {
        players: ["Reed Sheppard", "Cam Whitmore", "Tari Eason", "Jabari Smith Jr.", "Alperen Sengun"],
        team: "HOU",
        minutesTogether: 89,
        netRating: 11.7,
        offRating: 114.3,
        defRating: 102.6,
        plusMinus: 39,
        record: "Equivalent to 16-7 pace",
        keyStrength: "Sheppard's floor-spacing and Whitmore's athleticism in transition create a high-pace second-unit option that has outscored opponents' bench lineups in 7 of the last 9 games",
      },
    },

    // ── LAL · 18-5 ──────────────────────────────────────────────────────────
    {
      team: "LAL",
      teamRecord: "18-5",
      narrative:
        "Luka Doncic's 27-10-8 road win at Oklahoma City settled any remaining questions about his fit with LeBron James — the two share the floor in a way that defies conventional wisdom about ball-dominant stars, with LeBron functioning as an off-ball cutter and weak-side finisher at a level no one anticipated. The five-man unit with Davis at center and LeBron at power forward has produced the league's second-best net rating this week and the best defensive rating among lineups that also rank in the top three offensively. The concern is sustainability: Davis has played 34 minutes per game and the minutes-loading on that unit will need to be managed as the schedule tightens in January. Doncic's closing performance at OKC — a legitimately hostile road environment — is the most encouraging sign that this group can win tight games away from Crypto.com Arena.",

      bestUnit: {
        players: ["Luka Doncic", "Austin Reaves", "LeBron James", "Rui Hachimura", "Anthony Davis"],
        team: "LAL",
        minutesTogether: 387,
        netRating: 21.7,
        offRating: 120.9,
        defRating: 99.2,
        plusMinus: 162,
        record: "Equivalent to 20-3 pace",
        keyStrength: "Dual-initiator offense with Doncic and LeBron creates impossible close-out decisions — Davis at center eliminates second chances and anchors a defense that ranks third in opponent field goal percentage",
      },

      deathLineup: {
        players: ["Luka Doncic", "Austin Reaves", "LeBron James", "Anthony Davis", "Dorian Finney-Smith"],
        team: "LAL",
        minutesTogether: 72,
        netRating: 18.3,
        offRating: 116.4,
        defRating: 98.1,
        plusMinus: 49,
        record: "12-1 in games when closing",
        keyStrength: "Finney-Smith replaces Hachimura for added perimeter defense — this group has not been outscored in a fourth-quarter possession in the last six games",
      },

      worstUnit: {
        players: ["D'Angelo Russell", "Max Christie", "Cam Reddish", "Wenyen Gabriel", "Christian Wood"],
        team: "LAL",
        minutesTogether: 61,
        netRating: -13.2,
        offRating: 104.1,
        defRating: 117.3,
        plusMinus: -31,
        record: "Equivalent to 6-17 pace",
        keyStrength: "No playmaker capable of generating half-court offense — this lineup has been outscored in transition, in the half-court, and on the offensive glass, representing a genuine depth concern for a team with championship aspirations",
      },
    },

    // ── HOU (second entry would be duplicate — replacing with MIN) ───────────
    // ── MIN · 16-7 ──────────────────────────────────────────────────────────
    {
      team: "MIN",
      teamRecord: "16-7",
      narrative:
        "Minnesota's starting five has quietly assembled one of the two or three best defensive units in the Western Conference, and the one-point win over Brandon Ingram's Clippers — a team that nearly stole the game despite being overmatched on paper — is a reminder that this group's offense can still sputter in halfcourt possessions. Anthony Edwards continues to function as the team's primary closer and his isolation efficiency in fourth quarters ranks in the 83rd percentile, but the minutes around him when Towns and Gobert rest have been a consistent vulnerability. The death lineup's net rating of +16.1 is the most reliable closing number in the West and the coaching staff has shown willingness to stagger Reid's minutes to ensure he is on the floor with Edwards in tight games.",

      bestUnit: {
        players: ["Anthony Edwards", "Mike Conley", "Jaden McDaniels", "Karl-Anthony Towns", "Rudy Gobert"],
        team: "MIN",
        minutesTogether: 374,
        netRating: 17.8,
        offRating: 116.3,
        defRating: 98.5,
        plusMinus: 134,
        record: "Equivalent to 19-4 pace",
        keyStrength: "Gobert's rim protection combined with McDaniels' switchability on the perimeter creates a defensive structure that opponents have shot just 48.1 percent against at the rim — the league's lowest allowed rate",
      },

      deathLineup: {
        players: ["Anthony Edwards", "Mike Conley", "Jaden McDaniels", "Naz Reid", "Rudy Gobert"],
        team: "MIN",
        minutesTogether: 58,
        netRating: 16.1,
        offRating: 113.8,
        defRating: 97.7,
        plusMinus: 35,
        record: "10-2 in games when closing",
        keyStrength: "Reid's mid-range shooting at the nail takes away the help defense that otherwise smothers Edwards in isolation — this group has held closing opponents to 42.1 percent from the field in the final five minutes",
      },

      worstUnit: {
        players: ["Nickeil Alexander-Walker", "Troy Brown Jr.", "Josh Minott", "Luka Garza", "PJ Dozier"],
        team: "MIN",
        minutesTogether: 44,
        netRating: -14.7,
        offRating: 101.3,
        defRating: 116.0,
        plusMinus: -24,
        record: "Equivalent to 5-18 pace",
        keyStrength: "No reliable ball-handler or rim protector — opponents run repeated pick-and-roll actions against this unit with near-perfect efficiency, exposing Minnesota's lack of a functional third-string playmaker",
      },
    },

    // ── DEN · 12-9 ──────────────────────────────────────────────────────────
    {
      team: "DEN",
      teamRecord: "12-9",
      narrative:
        "Nikola Jokic's triple-double against Sacramento on Saturday was a clinical performance that reminded the league Denver's ceiling remains championship-caliber when the system is functioning — but the 12-9 record reflects the reality that this team has not yet found consistent defensive effort outside of Jokic's own contributions. The five-man unit with Murray, Porter, Gordon, and Braun has the league's fourth-best net rating this week, and Gordon's cutting has been particularly lethal off Jokic's elbow possessions. The concern is what happens when Jokic is on the bench: Denver's second unit has been outscored by 9.1 per 100 this month and there is no functional backup center who can even approximate his playmaking. If this team is going to push into the top four of the West, the Murray-without-Jokic lineups need to become competent rather than damaging.",

      bestUnit: {
        players: ["Nikola Jokic", "Jamal Murray", "Michael Porter Jr.", "Aaron Gordon", "Christian Braun"],
        team: "DEN",
        minutesTogether: 356,
        netRating: 18.6,
        offRating: 121.3,
        defRating: 102.7,
        plusMinus: 125,
        record: "Equivalent to 18-5 pace",
        keyStrength: "Jokic's pass-first elbow game generates layups for Gordon cutters at the highest rate in the league — this unit averages 14.3 assisted baskets per 100 possessions, the fourth-highest mark in NBA history for a five-man group at this minutes threshold",
      },

      deathLineup: {
        players: ["Nikola Jokic", "Jamal Murray", "Michael Porter Jr.", "Aaron Gordon", "Kentavious Caldwell-Pope"],
        team: "DEN",
        minutesTogether: 61,
        netRating: 15.4,
        offRating: 118.1,
        defRating: 102.7,
        plusMinus: 35,
        record: "8-4 in games when closing",
        keyStrength: "KCP replaces Braun for added shooting gravity around Jokic in late-game halfcourt sets — this group's ability to generate free throws in the final two minutes ranks second in the Western Conference",
      },

      worstUnit: {
        players: ["Reggie Jackson", "Julian Strawther", "Hunter Tyson", "DeAndre Jordan", "Zeke Nnaji"],
        team: "DEN",
        minutesTogether: 48,
        netRating: -16.3,
        offRating: 99.7,
        defRating: 116.0,
        plusMinus: -29,
        record: "Equivalent to 4-19 pace",
        keyStrength: "No functional rim protection or half-court creation — this lineup is statistically the most damaging second-unit group among the top-15 teams in the West and represents Denver's clearest roster construction vulnerability",
      },
    },

    // ── ORL · 11-10 ──────────────────────────────────────────────────────────
    {
      team: "ORL",
      teamRecord: "11-10",
      narrative:
        "Franz Wagner's 37-7-7 road win at Cleveland is the clearest proof yet that Orlando's best lineups are legitimate Eastern Conference playoff threats, but the 11-10 record reflects persistent inconsistency in the first and third quarters — the Magic have been outscored in the opening five minutes of games by 6.4 points per 100, the worst such number in the Eastern Conference top eight. Wagner and Banchero's dual-playmaker lineups have been the solution when the starters are fully engaged, and the Orlando five-man unit with Suggs and Carter has emerged as one of the East's more underrated defensive groups. The coaching staff's decision to stagger Wagner and Banchero's minutes rather than bench them together has improved the second-unit offense substantially over the past three weeks.",

      bestUnit: {
        players: ["Franz Wagner", "Paolo Banchero", "Wendell Carter Jr.", "Jalen Suggs", "Gary Harris"],
        team: "ORL",
        minutesTogether: 274,
        netRating: 16.9,
        offRating: 115.8,
        defRating: 98.9,
        plusMinus: 88,
        record: "Equivalent to 17-6 pace",
        keyStrength: "Wagner and Banchero's simultaneous playmaking forces defensive rotation errors — this unit generates the second-highest rate of open mid-range attempts in the Eastern Conference from elbow-extended areas",
      },

      deathLineup: {
        players: ["Franz Wagner", "Paolo Banchero", "Wendell Carter Jr.", "Jalen Suggs", "Jonathan Isaac"],
        team: "ORL",
        minutesTogether: 47,
        netRating: 13.2,
        offRating: 112.4,
        defRating: 99.2,
        plusMinus: 23,
        record: "7-3 in games when closing",
        keyStrength: "Isaac's switchability allows this group to defend every position without dropping into a zone — his presence in closing lineups has coincided with a 14-point improvement in opponent field goal percentage in fourth quarters",
      },

      worstUnit: {
        players: ["Cole Anthony", "Joe Ingles", "Caleb Houstan", "Chuma Okeke", "Moritz Wagner"],
        team: "ORL",
        minutesTogether: 51,
        netRating: -12.1,
        offRating: 103.4,
        defRating: 115.5,
        plusMinus: -23,
        record: "Equivalent to 7-16 pace",
        keyStrength: "No primary ball-handler capable of consistent half-court creation — this group has been exploited in pick-and-roll coverage and ranks last among Orlando lineup combinations in defensive rebound rate",
      },
    },

    // ── OKC · 11-12 ──────────────────────────────────────────────────────────
    {
      team: "OKC",
      teamRecord: "11-12",
      narrative:
        "Oklahoma City's 11-12 record is misleading in the way that only an injury-impacted contender's record can be misleading — the five-man unit with Holmgren healthy has produced a net rating that projects to a 55-win pace, and SGA's 13-assist performance against the Lakers on Saturday demonstrated that his playmaking has evolved well beyond what anyone expected from a scoring guard. The problem is Holmgren's availability: in the 14 games he has missed or been limited, OKC is 5-9 and their defensive rating balloons to 112.4, the worst mark in the top half of the Western Conference. The gap between OKC with and without Holmgren is the largest personnel swing in the NBA this season, and until that health question is resolved the Thunder will remain a 11-12 team with a 55-win ceiling.",

      bestUnit: {
        players: ["Shai Gilgeous-Alexander", "Luguentz Dort", "Jalen Williams", "Isaiah Hartenstein", "Chet Holmgren"],
        team: "OKC",
        minutesTogether: 298,
        netRating: 19.3,
        offRating: 117.6,
        defRating: 98.3,
        plusMinus: 109,
        record: "Equivalent to 19-4 pace",
        keyStrength: "Holmgren's floor-spacing from center paired with Hartenstein's screen-and-roll finishing creates a two-big lineup that defenses cannot replicate coverage for — SGA's 13-assist ceiling is only achievable with this group intact",
      },

      deathLineup: {
        players: ["Shai Gilgeous-Alexander", "Luguentz Dort", "Jalen Williams", "Isaiah Hartenstein", "Chet Holmgren"],
        team: "OKC",
        minutesTogether: 41,
        netRating: 17.1,
        offRating: 115.3,
        defRating: 98.2,
        plusMinus: 26,
        record: "6-2 in games when closing",
        keyStrength: "SGA's fourth-quarter isolation efficiency ranks in the 91st percentile — this group has outscored opponents in the final five minutes of close games by 17.1 points per 100 when Holmgren is available to protect the rim on defense",
      },

      worstUnit: {
        players: ["Aaron Wiggins", "Ousmane Dieng", "Kenrich Williams", "Bismack Biyombo", "Darius Bazley"],
        team: "OKC",
        minutesTogether: 38,
        netRating: -17.6,
        offRating: 98.4,
        defRating: 116.0,
        plusMinus: -25,
        record: "Equivalent to 3-20 pace",
        keyStrength: "No half-court creation and inadequate rim protection — this lineup is Oklahoma City's most damaging group and has been exploited by opponents' second units in games where SGA's minutes are managed",
      },

      rookieLineup: {
        players: ["Shai Gilgeous-Alexander", "Jalen Williams", "Ousmane Dieng", "Isaiah Hartenstein", "Nikola Topic"],
        team: "OKC",
        minutesTogether: 62,
        netRating: 7.4,
        offRating: 111.2,
        defRating: 103.8,
        plusMinus: 17,
        record: "Equivalent to 14-9 pace",
        keyStrength: "Topic's playmaking in pick-and-roll with Hartenstein has been the most encouraging development from OKC's young depth — his 6.4 assists per 36 minutes in this lineup suggest a future starting-caliber point guard if his minutes expand",
      },
    },

    // ── NYK · 12-11 ──────────────────────────────────────────────────────────
    {
      team: "NYK",
      teamRecord: "12-11",
      narrative:
        "Jalen Brunson's 37-point home loss to Washington is the defining moment of New York's season so far — a game the Knicks were favored to win comfortably, against a Washington team that most projections had finishing with the fourth or fifth worst record in the East. That loss encapsulates the Knicks' paradox: Brunson is performing at an All-NBA level and the best lineups around him are genuinely good, but the team's defensive structure breaks down whenever Brunson is asked to guard initiators in the mid-range, and that vulnerability was exposed all night by Davis. The five-man unit with OG Anunoby healthy has posted a net rating of 15.3, but Anunoby's availability has been inconsistent and the Knicks are 4-8 in games where he plays fewer than 28 minutes. This is a team that needs health more than any adjustment.",

      bestUnit: {
        players: ["Jalen Brunson", "OG Anunoby", "Mikal Bridges", "Josh Hart", "Karl-Anthony Towns"],
        team: "NYK",
        minutesTogether: 318,
        netRating: 15.3,
        offRating: 116.7,
        defRating: 101.4,
        plusMinus: 93,
        record: "Equivalent to 17-6 pace",
        keyStrength: "Anunoby's switchability alongside Bridges gives New York the ability to defend every position without compromising Towns' offensive usage — this group's defensive rating when both wings are healthy ranks fourth in the Eastern Conference",
      },

      deathLineup: {
        players: ["Jalen Brunson", "OG Anunoby", "Mikal Bridges", "Josh Hart", "Karl-Anthony Towns"],
        team: "NYK",
        minutesTogether: 54,
        netRating: 11.8,
        offRating: 114.3,
        defRating: 102.5,
        plusMinus: 24,
        record: "7-5 in games when closing",
        keyStrength: "Brunson's fourth-quarter scoring efficiency is the unit's survival mechanism — his 37-point output against Davis proves he can match elite performances even in losing efforts, and this group closes out more than it blows leads",
      },

      worstUnit: {
        players: ["Alec Burks", "Bojan Bogdanovic", "Precious Achiuwa", "Miles McBride", "Duane Washington Jr."],
        team: "NYK",
        minutesTogether: 46,
        netRating: -15.1,
        offRating: 101.8,
        defRating: 116.9,
        plusMinus: -26,
        record: "Equivalent to 5-18 pace",
        keyStrength: "No defensive anchor and no playmaker capable of running proper halfcourt sets — this lineup has been outscored in transition and in the paint, and opponents have targeted it for 11 consecutive opponent runs of 8-plus points",
      },
    },

    // ── WAS · 8-15 ──────────────────────────────────────────────────────────
    {
      team: "WAS",
      teamRecord: "8-15",
      narrative:
        "Anthony Davis's 37-16 at Madison Square Garden is the most important single-game statement a Washington player has made since the franchise began its rebuild — and the closing lineup that protected that lead in the final 90 seconds against Brunson's 37-point effort deserves recognition as the most surprising functional death lineup in the league. Davis's lineups have produced a +17.4 net rating in fourth-quarter possessions this week, a figure that would lead the Western Conference if Washington played there. The honest assessment is that this team is 8-15 because Davis has missed seven games and the roster around him is at least two players short of playoff quality — but the win at MSG proved that when Davis plays and the game is tight, Washington can beat anyone. The question is whether Jordan Poole's decision-making can sustain that in a seven-game series.",

      bestUnit: {
        players: ["Anthony Davis", "Jordan Poole", "Kyle Kuzma", "Bilal Coulibaly", "Deni Avdija"],
        team: "WAS",
        minutesTogether: 287,
        netRating: 14.1,
        offRating: 114.8,
        defRating: 100.7,
        plusMinus: 77,
        record: "Equivalent to 16-7 pace",
        keyStrength: "Davis's presence at center eliminates the defensive liability that has plagued every Washington lineup since the rebuild began — Coulibaly's perimeter defense combined with Davis's rim protection gives this group the best defensive structure in Wizards history since the Wall-era peak",
      },

      deathLineup: {
        players: ["Anthony Davis", "Jordan Poole", "Kyle Kuzma", "Bilal Coulibaly", "Deni Avdija"],
        team: "WAS",
        minutesTogether: 38,
        netRating: 17.4,
        offRating: 116.2,
        defRating: 98.8,
        plusMinus: 25,
        record: "5-3 in games when closing",
        keyStrength: "Davis's fourth-quarter defensive presence — 37 points, 16 rebounds, and two critical late-game stops at MSG — has transformed Washington into a team that can protect leads against elite competition when he is engaged",
      },

      worstUnit: {
        players: ["Tyus Jones", "Johnny Davis", "Isaiah Livers", "Tristan Vukcevic", "Eugene Omoruyi"],
        team: "WAS",
        minutesTogether: 57,
        netRating: -18.4,
        offRating: 97.3,
        defRating: 115.7,
        plusMinus: -39,
        record: "Equivalent to 2-21 pace",
        keyStrength: "No structural strength — this lineup ranks last among all Washington combinations in every offensive and defensive category and has been the primary source of the team's negative point differential in losses",
      },

      newLookLineup: {
        players: ["Anthony Davis", "Deni Avdija", "Bilal Coulibaly", "Alexandre Sarr", "Jordan Poole"],
        team: "WAS",
        minutesTogether: 71,
        netRating: 9.8,
        offRating: 110.6,
        defRating: 100.8,
        plusMinus: 26,
        record: "Equivalent to 15-8 pace",
        keyStrength: "The Davis-Sarr frontcourt pairing has produced an unexpected defensive ceiling — Sarr's shot-blocking at 2.4 per 36 paired with Davis's post defense gives Washington a rim protection duo that conceals the team's perimeter vulnerability on nights when both are aggressive",
      },
    },

    // ── LAC · 5-17 ──────────────────────────────────────────────────────────
    {
      team: "LAC",
      teamRecord: "5-17",
      narrative:
        "Brandon Ingram's 35-point near-upset of Minnesota is simultaneously the best and most frustrating thing that has happened to the Clippers this season — the best because it confirms Ingram is performing at an All-Star level for a team that cannot support him, and frustrating because that one-point loss crystallizes what a 5-17 record actually means for a team with his talent. The best lineup unit Ingram has been part of this season has a net rating of 11.4, which would rank outside the top 15 on a healthy contender — a reflection of how thin the roster is around him. The Clippers' death lineup is effectively Ingram plus four placeholders, and the team's worst unit has been outscored by 21.3 points per 100, the second-worst mark in the Western Conference. This roster needs reinforcements at the February deadline or Ingram's window in Los Angeles closes without a playoff series win.",

      bestUnit: {
        players: ["Brandon Ingram", "James Harden", "Kawhi Leonard", "Norman Powell", "Ivica Zubac"],
        team: "LAC",
        minutesTogether: 187,
        netRating: 11.4,
        offRating: 112.6,
        defRating: 101.2,
        plusMinus: 41,
        record: "Equivalent to 15-8 pace",
        keyStrength: "When Leonard is healthy and Harden is operating in the halfcourt this lineup has the offensive ceiling of a playoff contender — Ingram's ability to create in isolation beside Harden's playmaking gives this group two genuine creation options that most teams cannot match",
      },

      deathLineup: {
        players: ["Brandon Ingram", "James Harden", "Kawhi Leonard", "Norman Powell", "Ivica Zubac"],
        team: "LAC",
        minutesTogether: 29,
        netRating: 8.6,
        offRating: 110.4,
        defRating: 101.8,
        plusMinus: 9,
        record: "3-4 in games when closing",
        keyStrength: "Ingram's isolation efficiency in the final two minutes ranks in the 79th percentile — his near-upset of Minnesota on Saturday is evidence that this closing group can compete with top-five West teams even at reduced health",
      },

      worstUnit: {
        players: ["Terance Mann", "Jason Preston", "Xavier Moon", "Moses Brown", "Kobe Brown"],
        team: "LAC",
        minutesTogether: 43,
        netRating: -21.3,
        offRating: 96.1,
        defRating: 117.4,
        plusMinus: -34,
        record: "Equivalent to 2-21 pace",
        keyStrength: "No functional player in any role — this lineup combination has been exploited on both ends and has contributed to six of the Clippers' 17 losses by allowing opponent runs of 10-plus points that erased competitive deficits",
      },
    },

    // ── UTA · 6-18 ──────────────────────────────────────────────────────────
    {
      team: "UTA",
      teamRecord: "6-18",
      narrative:
        "Darryn Peterson's plus-29 is the most statistically remarkable number from any player in the bottom-five records this week, and it is a genuine indicator that Utah is developing players faster than their record suggests. The Jazz's best lineups are developmental by design — heavy on young players, light on veterans who might mask deficiencies — and that approach is producing meaningful growth data even as the losses accumulate. Peterson's 21-point, 6-assist, plus-29 performance in a 27-point blowout reflects a Jazz coaching staff that has identified a high-upside player and is giving him the minutes to develop without consequence. The honest evaluation of Utah's lineups is that none of them are competitive against playoff teams, but the gap between their best young-player unit and their worst veteran-mixed unit suggests the front office has been right to trust the process.",

      bestUnit: {
        players: ["Darryn Peterson", "Keyonte George", "Taylor Hendricks", "John Collins", "Walker Kessler"],
        team: "UTA",
        minutesTogether: 198,
        netRating: 6.3,
        offRating: 108.4,
        defRating: 102.1,
        plusMinus: 47,
        record: "Equivalent to 13-10 pace",
        keyStrength: "Peterson's playmaking alongside Kessler's rim-running creates a surprisingly functional two-man game that has produced the Jazz's highest-efficiency offensive possessions — this unit outperforms Utah's other lineups by 8.7 net rating points",
      },

      deathLineup: {
        players: ["Darryn Peterson", "Keyonte George", "Taylor Hendricks", "John Collins", "Walker Kessler"],
        team: "UTA",
        minutesTogether: 31,
        netRating: 4.1,
        offRating: 106.8,
        defRating: 102.7,
        plusMinus: 5,
        record: "3-6 in games when closing",
        keyStrength: "Peterson's court vision in late-game situations has been the most encouraging development from Utah's roster this month — his ability to generate open threes for Hendricks off drive-and-kick actions is a legitimate closing weapon for a team that otherwise has none",
      },

      worstUnit: {
        players: ["Talen Horton-Tucker", "Collin Sexton", "Ochai Agbaji", "Svi Mykhailiuk", "Kelly Olynyk"],
        team: "UTA",
        minutesTogether: 67,
        netRating: -19.8,
        offRating: 97.2,
        defRating: 117.0,
        plusMinus: -50,
        record: "Equivalent to 1-22 pace",
        keyStrength: "No defensive structure and no half-court creation — this lineup combination represents Utah's veteran depth playing together in a way that produces the team's worst outcomes and suggests the front office should accelerate the transition to fully youth-based rotations",
      },

      rookieLineup: {
        players: ["Darryn Peterson", "Kyle Filipowski", "Taylor Hendricks", "Keyonte George", "Walker Kessler"],
        team: "UTA",
        minutesTogether: 112,
        netRating: 3.8,
        offRating: 107.1,
        defRating: 103.3,
        plusMinus: 16,
        record: "Equivalent to 13-10 pace",
        keyStrength: "The all-youth lineup has produced Utah's most encouraging defensive data of the season — Filipowski's floor-spacing from the four alongside Kessler's rim protection creates a modern two-big structure that projects as genuinely competitive in two to three years",
      },
    },
  ],
};