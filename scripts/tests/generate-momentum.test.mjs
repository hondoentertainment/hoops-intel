import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { parseMomentumGames } from "../generate-momentum.mjs";
import { extractExportLiteral } from "../lib/pulse-export-parse.mjs";
import {
  filterMomentumAgainstFinals,
  finalsFromRows,
  momentumGameMatchesFinal,
  resolveOfficialFinals,
  serializeMomentumModule,
} from "../lib/momentum-integrity.mjs";
import {
  deriveMomentumFromPlayByPlay,
  momentumGameFromSummary,
  parseEspnEventIndex,
} from "../lib/momentum-from-pbp.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const SLATE = "20261228";

function event(homeAbbr, awayAbbr, completed = true) {
  return {
    competitions: [
      {
        competitors: [
          { homeAway: "home", team: { abbreviation: homeAbbr, displayName: homeAbbr }, records: [{ summary: "0-0" }], score: "110" },
          { homeAway: "away", team: { abbreviation: awayAbbr, displayName: awayAbbr }, records: [{ summary: "0-0" }], score: "104" },
        ],
        status: { type: { completed, shortDetail: completed ? "Final" : "7:00 PM ET" } },
        venue: { fullName: "Test Arena" },
        leaders: [],
      },
    ],
  };
}

const OFFICIAL = finalsFromRows(
  [
    {
      awayTeam: "MIN",
      homeTeam: "DEN",
      awayScore: 113,
      homeScore: 101,
      status: "final",
      gameId: "MIN-DEN-20261228",
    },
    {
      awayTeam: "GSW",
      homeTeam: "PHX",
      awayScore: 107,
      homeScore: 110,
      status: "final",
      gameId: "GSW-PHX-20261228",
    },
  ],
  SLATE,
);

function swing(overrides = {}) {
  return {
    gameId: "MIN-DEN-20261228",
    teams: { home: "DEN", away: "MIN" },
    finalScore: { home: 101, away: 113 },
    swings: [],
    clutchPlays: [
      {
        player: "Rudy Gobert",
        team: "MIN",
        description: "Gobert finished the possession.",
        timeRemaining: "0:40",
        winProbabilityShift: 12,
      },
    ],
    narrative: "Minnesota closed the road win.",
    ...overrides,
  };
}

test("parseMomentumGames drops exhibition clubs and keeps NBA finals", () => {
  const games = parseMomentumGames({
    events: [event("POR", "LON"), event("ATL", "OKC"), event("WAS", "WSH")],
  });
  assert.equal(games.length, 1);
  assert.deepEqual(
    games.map((g) => `${g.awayTeam}-${g.homeTeam}`),
    ["OKC-ATL"],
  );
  assert.equal(games[0].status, "final");
});

test("generate-momentum retries truncated writes at 16K tokens", () => {
  const src = readFileSync(join(ROOT, "scripts/generate-momentum.mjs"), "utf8");
  assert.match(src, /writeGeneratedFile/);
  assert.match(src, /retries:\s*2/);
  assert.match(src, /MOMENTUM_MAX_TOKENS\s*=\s*16384/);
  assert.match(src, /isNbaFranchiseAbbrev/);
  assert.match(src, /filterMomentumAgainstFinals/);
  assert.match(src, /resolveOfficialFinals/);
  assert.match(src, /Fail closed/);
  assert.doesNotMatch(src, /left game narratives unchanged/);
});

test("a valid momentum game matches the official final", () => {
  assert.equal(momentumGameMatchesFinal(swing(), OFFICIAL[0]), true);
  const filtered = filterMomentumAgainstFinals(
    {
      generatedDate: "2026-12-29",
      date: "December 28, 2026",
      gameOfTheNight: "MIN-DEN-20261228",
      topClutchPerformer: {
        player: "Rudy Gobert",
        team: "MIN",
        clutchRating: 91,
        description: "Gobert finished the possession.",
      },
      games: [swing()],
    },
    OFFICIAL,
    { generatedDate: "2026-12-29", slateEspnDate: SLATE },
  );
  assert.equal(filtered.unavailable, false);
  assert.equal(filtered.games.length, 1);
  assert.equal(filtered.games[0].gameId, "MIN-DEN-20261228");
  assert.equal(filtered.gameOfTheNight, "MIN-DEN-20261228");
  assert.equal(filtered.topClutchPerformer.player, "Rudy Gobert");
});

test("a mismatched matchup is dropped and derived sections are recomputed", () => {
  const invented = swing({
    gameId: "MIN-GSW-20261228",
    teams: { home: "GSW", away: "MIN" },
    finalScore: { home: 105, away: 104 },
    clutchPlays: [
      {
        player: "Stephen Curry",
        team: "GSW",
        description: "Curry closed a game that was not on this slate.",
        timeRemaining: "0:22",
        winProbabilityShift: 28,
      },
    ],
  });
  const filtered = filterMomentumAgainstFinals(
    {
      generatedDate: "2026-12-29",
      date: "December 28, 2026",
      gameOfTheNight: "MIN-GSW-20261228",
      topClutchPerformer: {
        player: "Stephen Curry",
        team: "GSW",
        clutchRating: 97,
        description: "Curry closed a game that was not on this slate.",
      },
      games: [invented, swing()],
    },
    OFFICIAL,
    { generatedDate: "2026-12-29", slateEspnDate: SLATE },
  );
  assert.equal(filtered.games.length, 1);
  assert.equal(filtered.games[0].gameId, "MIN-DEN-20261228");
  assert.equal(filtered.gameOfTheNight, "MIN-DEN-20261228");
  assert.equal(filtered.topClutchPerformer, null);
  assert.equal(filtered.dropped.length, 1);
  assert.equal(filtered.dropped[0].gameId, "MIN-GSW-20261228");
});

test("a mismatched score is dropped even when the teams are right", () => {
  const wrongScore = swing({ finalScore: { home: 105, away: 104 } });
  assert.equal(momentumGameMatchesFinal(wrongScore, OFFICIAL[0]), false);
  const filtered = filterMomentumAgainstFinals(
    { games: [wrongScore], gameOfTheNight: wrongScore.gameId, topClutchPerformer: null },
    OFFICIAL,
    { generatedDate: "2026-12-29", slateEspnDate: SLATE },
  );
  assert.equal(filtered.games.length, 0);
  assert.equal(filtered.unavailable, true);
  assert.equal(filtered.gameOfTheNight, "");
  assert.equal(filtered.topClutchPerformer, null);
});

test("a wrong date is dropped even when teams and score match a real final", () => {
  const stale = swing({ gameId: "MIN-DEN-20261227" });
  assert.equal(momentumGameMatchesFinal(stale, OFFICIAL[0]), false);
  const filtered = filterMomentumAgainstFinals(
    {
      games: [stale],
      gameOfTheNight: stale.gameId,
      topClutchPerformer: {
        player: "Rudy Gobert",
        team: "MIN",
        clutchRating: 91,
        description: "Stale night.",
      },
    },
    OFFICIAL,
    { generatedDate: "2026-12-29", slateEspnDate: SLATE },
  );
  assert.equal(filtered.games.length, 0);
  assert.equal(filtered.unavailable, true);
  assert.match(filtered.unavailableReason, /unavailable for this slate/i);
});

test("unverified finals fail closed instead of publishing", () => {
  const unresolved = resolveOfficialFinals({
    espnGames: null,
    gameResults: null,
    slateEspnDate: SLATE,
    espnError: "ESPN API returned 503",
  });
  assert.equal(unresolved.ok, false);
  assert.match(unresolved.reason, /could not be verified/);
});

test("an empty ESPN slate fails closed unless the desk confirms no finals", () => {
  const unresolved = resolveOfficialFinals({
    espnGames: [],
    gameResults: null,
    slateEspnDate: SLATE,
  });
  assert.equal(unresolved.ok, false);
  assert.match(unresolved.reason, /could not confirm an empty slate/);

  const confirmedEmpty = resolveOfficialFinals({
    espnGames: [],
    gameResults: [],
    slateEspnDate: SLATE,
  });
  assert.equal(confirmedEmpty.ok, true);
  assert.equal(confirmedEmpty.finals.length, 0);
});

test("desk finals are accepted when they cover the slate", () => {
  const resolved = resolveOfficialFinals({
    espnGames: null,
    espnError: "offline",
    slateEspnDate: SLATE,
    gameResults: [
      {
        awayTeam: "MIN",
        homeTeam: "DEN",
        awayScore: 113,
        homeScore: 101,
        status: "final",
        gameId: "MIN-DEN-20261228",
      },
    ],
  });
  assert.equal(resolved.ok, true);
  assert.equal(resolved.source, "desk");
  assert.equal(resolved.finals[0].gameId, "MIN-DEN-20261228");
});

test("serialized momentum keeps unquoted keys so sitemap lastmod can read generatedDate", () => {
  const src = serializeMomentumModule({
    generatedDate: "2027-01-01",
    date: "December 31, 2026",
    gameOfTheNight: "",
    topClutchPerformer: null,
    games: [],
    unavailable: true,
  });
  assert.match(src, /\bgeneratedDate:\s*"2027-01-01"/);
  assert.doesNotMatch(src, /"generatedDate":/);
});

const JAN1_DESK = [
  { homeTeam: "WAS", homeScore: 101, awayTeam: "SAS", awayScore: 120, status: "final", gameId: "SAS-WAS-20270101" },
  { homeTeam: "TOR", homeScore: 130, awayTeam: "LAC", awayScore: 95, status: "final", gameId: "LAC-TOR-20270101" },
  { homeTeam: "UTA", homeScore: 107, awayTeam: "BOS", awayScore: 121, status: "final", gameId: "BOS-UTA-20270101" },
  { homeTeam: "HOU", homeScore: 104, awayTeam: "DAL", awayScore: 114, status: "final", gameId: "DAL-HOU-20270101" },
  { homeTeam: "DET", homeScore: 119, awayTeam: "ORL", awayScore: 104, status: "final", gameId: "ORL-DET-20270101" },
  { homeTeam: "MIL", homeScore: 101, awayTeam: "PHI", awayScore: 113, status: "final", gameId: "PHI-MIL-20270101" },
];

test("January 1 desk finals match ESPN aliases and the 2027 slate stamp", () => {
  const espnAliases = [
    { homeTeam: "WSH", homeScore: 101, awayTeam: "SA", awayScore: 120, status: "final" },
    { homeTeam: "TOR", homeScore: 130, awayTeam: "LAC", awayScore: 95, status: "final" },
    { homeTeam: "UTAH", homeScore: 107, awayTeam: "BOS", awayScore: 121, status: "final" },
    { homeTeam: "HOU", homeScore: 104, awayTeam: "DAL", awayScore: 114, status: "final" },
    { homeTeam: "DET", homeScore: 119, awayTeam: "ORL", awayScore: 104, status: "final" },
    { homeTeam: "MIL", homeScore: 101, awayTeam: "PHI", awayScore: 113, status: "final" },
  ];
  const resolved = resolveOfficialFinals({
    espnGames: espnAliases,
    gameResults: JAN1_DESK,
    slateEspnDate: "20270101",
  });
  assert.equal(resolved.ok, true);
  assert.equal(resolved.finals.length, 6);
  assert.deepEqual(
    resolved.finals.map((row) => row.gameId).sort(),
    JAN1_DESK.map((row) => row.gameId).sort(),
  );
});

test("January 1 play-by-play derivation stamps the desk slate, not the UTC tip date", () => {
  const summary = JSON.parse(
    readFileSync(join(ROOT, "scripts/tests/fixtures/espn-summary-401910235.json"), "utf8"),
  );
  const game = momentumGameFromSummary(
    summary,
    { homeTeam: "WAS", awayTeam: "SAS", homeScore: 101, awayScore: 120 },
    "20270101",
  );
  assert.ok(game);
  assert.equal(game.gameId, "SAS-WAS-20270101");
  assert.equal(game.teams.away, "SAS");
  assert.equal(game.teams.home, "WAS");
  assert.equal(game.finalScore.away, 120);
  assert.equal(game.finalScore.home, 101);
  assert.ok(game.swings.length >= 2);
  assert.match(game.narrative, /SAS beat WAS 120-101/);
  const events = parseEspnEventIndex({
    events: [
      {
        id: "401910236",
        date: "2027-01-02T00:30Z",
        competitions: [
          {
            competitors: [
              { homeAway: "home", team: { abbreviation: "DET" } },
              { homeAway: "away", team: { abbreviation: "ORL" } },
            ],
          },
        ],
      },
    ],
  });
  assert.equal(events[0].utcDate, "2027-01-02T00:30Z");
  assert.equal(events[0].homeTeam, "DET");
});

test("clutch WP shift uses the immediately preceding play, not the previous basket", () => {
  const summary = JSON.parse(
    readFileSync(join(ROOT, "scripts/tests/fixtures/espn-summary-401910238.json"), "utf8"),
  );
  const game = momentumGameFromSummary(
    summary,
    { homeTeam: "MIL", awayTeam: "PHI", homeScore: 101, awayScore: 113 },
    "20270101",
  );
  assert.ok(game);
  const maxey = game.clutchPlays.find(
    (play) => play.player === "Tyrese Maxey" && play.timeRemaining === "3:31",
  );
  const plays = summary.plays;
  const ftIndex = plays.findIndex(
    (play) => play.scoringPlay && /Tyrese Maxey makes free throw 1 of 2/.test(play.text) && play.clock?.displayValue === "3:31",
  );
  assert.ok(ftIndex > 0);
  const wp = new Map(summary.winprobability.map((row) => [String(row.playId), Number(row.homeWinPercentage)]));
  const current = wp.get(String(plays[ftIndex].id));
  const previousEvent = wp.get(String(plays[ftIndex - 1].id));
  const previousBasket = [...plays.slice(0, ftIndex)].reverse().find((play) => play.scoringPlay && play.scoreValue > 0);
  const previousBasketWp = wp.get(String(previousBasket.id));
  const expected = -Math.round((current - previousEvent) * 100);
  const inflated = -Math.round((current - previousBasketWp) * 100);
  assert.notEqual(expected, inflated);
  if (maxey) {
    assert.equal(maxey.winProbabilityShift, expected);
    assert.notEqual(maxey.winProbabilityShift, inflated);
  } else {
    assert.ok(
      game.clutchPlays.every((play) => play.winProbabilityShift !== inflated),
      "featured clutch plays must not use the previous-basket WP baseline",
    );
  }
});

test("a December 31 game is rejected against the January 1 desk slate", () => {
  const stale = {
    gameId: "MIA-OKC-20261231",
    teams: { home: "OKC", away: "MIA" },
    finalScore: { home: 114, away: 109 },
    swings: [],
    clutchPlays: [],
    narrative: "December 31 final.",
  };
  const jan1Game = {
    gameId: "SAS-WAS-20270101",
    teams: { home: "WAS", away: "SAS" },
    finalScore: { home: 101, away: 120 },
    swings: [],
    clutchPlays: [],
    narrative: "SAS beat WAS 120-101.",
  };
  const finals = finalsFromRows(JAN1_DESK, "20270101");
  assert.equal(momentumGameMatchesFinal(stale, finals[0]), false);
  const filtered = filterMomentumAgainstFinals(
    {
      generatedDate: "2027-01-01",
      date: "December 31, 2026",
      gameOfTheNight: stale.gameId,
      topClutchPerformer: null,
      games: [stale, jan1Game],
    },
    finals,
    { generatedDate: "2027-01-02", slateEspnDate: "20270101" },
  );
  assert.equal(filtered.games.length, 1);
  assert.equal(filtered.games[0].gameId, "SAS-WAS-20270101");
  assert.equal(filtered.dropped[0].gameId, "MIA-OKC-20261231");
});

test("CI fast daily path regenerates momentum from play-by-play", () => {
  const src = readFileSync(join(ROOT, "scripts/generate-all-daily.mjs"), "utf8");
  assert.match(src, /generate-momentum\.mjs/);
  assert.match(src, /CI_ESSENTIAL_SCRIPTS[\s\S]*generate-momentum\.mjs/);
  const generator = readFileSync(join(ROOT, "scripts/generate-momentum.mjs"), "utf8");
  assert.match(generator, /deriveMomentumFromPlayByPlay/);
  assert.match(generator, /HOOPS_CI_FAST/);
  assert.match(generator, /Leaving previous momentumData.ts unchanged/);
  assert.match(generator, /process\.exit\(1\)/);
  const midday = readFileSync(join(ROOT, "scripts/run-midday-refresh.mjs"), "utf8");
  assert.match(midday, /optional:\s*true/);
  assert.match(midday, /if \(!job\.optional\) failed\+\+/);
});

test("a final without an 8-point run still publishes from real scoring plays", () => {
  const full = JSON.parse(
    readFileSync(join(ROOT, "scripts/tests/fixtures/espn-summary-401910235.json"), "utf8"),
  );
  const scoring = full.plays.filter((play) => play.scoringPlay && play.scoreValue > 0).slice(0, 9);
  const last = scoring.at(-1);
  const summary = {
    ...full,
    header: {
      competitions: [
        {
          competitors: full.header.competitions[0].competitors.map((row) => ({
            ...row,
            score: row.homeAway === "home" ? String(last.homeScore) : String(last.awayScore),
          })),
        },
      ],
    },
    plays: scoring,
  };
  const game = momentumGameFromSummary(
    summary,
    {
      homeTeam: "WAS",
      awayTeam: "SAS",
      homeScore: last.homeScore,
      awayScore: last.awayScore,
    },
    "20270101",
  );
  assert.ok(game);
  assert.equal(game.gameId, "SAS-WAS-20270101");
  assert.ok(game.swings.length >= 1);
  assert.equal(game.finalScore.home, last.homeScore);
  assert.equal(game.finalScore.away, last.awayScore);
});

test("play-by-play derivation fails closed when any official final is missing", async () => {
  const summary = JSON.parse(
    readFileSync(join(ROOT, "scripts/tests/fixtures/espn-summary-401910235.json"), "utf8"),
  );
  const derived = await deriveMomentumFromPlayByPlay({
    finals: [
      { gameId: "SAS-WAS-20270101", homeTeam: "WAS", awayTeam: "SAS", homeScore: 101, awayScore: 120 },
      { gameId: "DAL-HOU-20270101", homeTeam: "HOU", awayTeam: "DAL", homeScore: 104, awayScore: 114 },
    ],
    espnEvents: [{ eventId: "401910235", homeTeam: "WAS", awayTeam: "SAS" }],
    slateEspnDate: "20270101",
    generatedDate: "2027-01-02",
    displayDate: "January 1, 2027",
    fetchImpl: async () => ({
      ok: true,
      json: async () => summary,
    }),
  });
  assert.equal(derived.incomplete, true);
  assert.equal(derived.games.length, 0);
  assert.deepEqual(derived.missing, ["DAL-HOU-20270101"]);
});

test("committed momentum games match desk finals, lag behind, or are unavailable", () => {
  const momentum = extractExportLiteral(
    readFileSync(join(ROOT, "client/src/lib/momentumData.ts"), "utf8"),
    "momentumData",
  );
  const gameResults = extractExportLiteral(
    readFileSync(join(ROOT, "client/src/lib/pulseData.ts"), "utf8"),
    "gameResults",
  );
  const slate = gameResults[0]?.gameId?.slice(-8);
  const finals = finalsFromRows(gameResults, slate);
  const filtered = filterMomentumAgainstFinals(momentum, finals, {
    generatedDate: momentum.generatedDate,
    slateEspnDate: slate,
  });
  if (momentum.games.length === 0) {
    assert.equal(Boolean(momentum.unavailable) || filtered.unavailable, true);
    return;
  }
  // A failed morning run leaves the previous slate on disk until the midday
  // catch-up. /momentum hides it, so only a same-slate file must match.
  const committedSlates = new Set(momentum.games.map((game) => String(game.gameId).match(/-(\d{8})$/)?.[1]));
  assert.equal(committedSlates.size, 1, "committed momentum mixes slates");
  const [committedSlate] = committedSlates;
  assert.ok(committedSlate, "committed momentum game ids carry a slate date");
  if (!slate || committedSlate < slate) {
    assert.equal(filtered.games.length, 0);
    return;
  }
  assert.equal(filtered.games.length, momentum.games.length);
  for (const game of momentum.games) {
    assert.ok(
      finals.some((final) => momentumGameMatchesFinal(game, final)),
      `${game.gameId} must match a desk final`,
    );
  }
});

test("midday workflow does not commit when refresh validation fails", () => {
  const src = readFileSync(join(ROOT, ".github/workflows/midday-refresh.yml"), "utf8");
  assert.match(
    src,
    /name:\s*Stage midday refresh files\s*\n\s*if:\s*\$\{\{\s*success\(\)\s*\}\}/,
  );
  assert.match(
    src,
    /name:\s*Commit and push refresh\s*\n\s*if:\s*\$\{\{\s*success\(\)\s*&&/,
  );
  assert.doesNotMatch(src, /!cancelled\(\)/);
});

test("weekly workflow stages surviving files after a generator failure", () => {
  const src = readFileSync(join(ROOT, ".github/workflows/weekly-update.yml"), "utf8");
  assert.match(
    src,
    /name:\s*Stage weekly data files[\s\S]{0,80}if:\s*\$\{\{\s*!cancelled\(\)/,
  );
  assert.match(
    src,
    /name:\s*Commit and push weekly data[\s\S]{0,80}if:\s*\$\{\{\s*!cancelled\(\)/,
  );
  assert.match(src, /Partial failure — staging surviving weekly files/);
});
