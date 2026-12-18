import { readFileSync } from "fs";
import { describe, expect, it } from "vitest";
import { collectEditionBoxErrors, playerLinesFromSummary, promptPlayerLine } from "./lib/edition-box-guard.mjs";
import { correctEditionProse, correctProseText, proseIssues } from "./lib/edition-prose-guard.mjs";
import { extractExportLiteral } from "./lib/pulse-export-parse.mjs";

function espnStats({ min = "32", pts, fg = "5-12", tp, ft = "2-2", reb, ast, stl = 1, blk = 0, pm = "0" }) {
  return [String(min), String(pts), fg, tp, ft, String(reb), String(ast), "1", String(stl), String(blk), "1", String(reb), "2", String(pm)];
}

function linesFrom(teams) {
  return playerLinesFromSummary({
    boxscore: {
      players: teams.map((team) => ({
        team: { abbreviation: team.abbr },
        statistics: [{
          athletes: team.players.map((player) => ({
            didNotPlay: false,
            athlete: { displayName: player.name },
            stats: player.stats,
          })),
        }],
      })),
    },
  });
}

const dallasLines = linesFrom([
  {
    abbr: "DAL",
    players: [
      { name: "Cooper Flagg", stats: espnStats({ pts: 12, tp: "1-4", reb: 4, ast: 3, pm: "-8" }) },
      { name: "Zaccharie Risacher", stats: espnStats({ pts: 22, tp: "2-6", reb: 6, ast: 2, pm: "-15" }) },
    ],
  },
  {
    abbr: "MIN",
    players: [
      { name: "Bones Hyland", stats: espnStats({ pts: 17, tp: "5-11", reb: 3, ast: 4, pm: "+18" }) },
      { name: "Anthony Edwards", stats: espnStats({ pts: 20, tp: "2-7", reb: 5, ast: 4, pm: "+21" }) },
    ],
  },
]);

const sunsLines = linesFrom([
  {
    abbr: "PHX",
    players: [
      { name: "Collin Gillespie", stats: espnStats({ pts: 11, tp: "3-9", reb: 2, ast: 3, pm: "+6" }) },
      { name: "Devin Booker", stats: espnStats({ pts: 30, tp: "2-7", reb: 4, ast: 5, stl: 3, pm: "+8" }) },
    ],
  },
  {
    abbr: "CHA",
    players: [
      { name: "LaMelo Ball", stats: espnStats({ pts: 24, tp: "3-10", reb: 5, ast: 8, pm: "-4" }) },
    ],
  },
]);

const finals = [
  {
    awayTeam: "MIN",
    homeTeam: "DAL",
    awayScore: 133,
    homeScore: 94,
    gameId: "MIN-DAL-20261112",
    playerLines: dallasLines,
  },
  {
    awayTeam: "CHA",
    homeTeam: "PHX",
    awayScore: 96,
    homeScore: 101,
    gameId: "CHA-PHX-20261112",
    playerLines: sunsLines,
  },
];

function edition(overrides = {}) {
  const ticker = overrides.ticker ?? [
    '{text:"FINAL: MIN 133, DAL 94 — Hyland 6 threes",type:"score"}',
    '{text:"ALERT: Minnesota handled Dallas behind six Bones Hyland threes",type:"alert"}',
    '{text:"FINAL: PHX 110, CHA 96 — Booker 31 PTS",type:"score"}',
  ];
  const dallasRecap = overrides.dallasRecap ?? "Cooper Flagg led with 12. Flagg scored 12 points in the loss. Dallas is now 8-4.";
  const sunsRecap = overrides.sunsRecap ?? "Devin Booker scored 30 points. Collin Gillespie went 3-for-3 from deep.";
  return `export const tickerItems = [
  ${ticker.join(",\n  ")}
];
export const gameResults = [
  {homeTeam:"DAL",homeScore:94,awayTeam:"MIN",awayScore:133,status:"final",topPerformer:"Zaccharie Risacher",topLine:"22 PTS · 6 REB · 2 AST · 2 3PM",recap:${JSON.stringify(dallasRecap)},gameId:"MIN-DAL-20261112"},
  {homeTeam:"PHX",homeScore:101,awayTeam:"CHA",awayScore:96,status:"final",topPerformer:"Devin Booker",topLine:"30 PTS · 4 REB · 5 AST · 2 3PM",recap:${JSON.stringify(sunsRecap)},gameId:"CHA-PHX-20261112"}
];
export const pulseIndex = [];
export const statLeaders = [];
`;
}

function parsed(source) {
  return {
    tickerItems: extractExportLiteral(source, "tickerItems"),
    gameResults: extractExportLiteral(source, "gameResults"),
    pulseIndex: extractExportLiteral(source, "pulseIndex"),
    statLeaders: extractExportLiteral(source, "statLeaders"),
  };
}

describe("recap and ticker prose box guard", () => {
  it("reads three-point attempts off the ESPN box so a fraction can be checked", () => {
    const gillespie = sunsLines.find((row) => row.player === "Collin Gillespie");
    expect(gillespie).toMatchObject({ pts: 11, tpm: 3, tpa: 9, team: "PHX" });
    expect(promptPlayerLine(gillespie)).toContain("3-9 3PT");
    const flagg = dallasLines.find((row) => row.player === "Cooper Flagg");
    const risacher = dallasLines.find((row) => row.player === "Zaccharie Risacher");
    expect(flagg).toMatchObject({ pts: 12, team: "DAL" });
    expect(risacher).toMatchObject({ pts: 22, team: "DAL" });
    expect(dallasLines.find((row) => row.player === "Bones Hyland")).toMatchObject({ tpm: 5, tpa: 11 });
  });

  it("rewrites the Dallas recap when Flagg's 12 is real but Risacher led with 22", () => {
    const source = edition();
    const dallas = finals[0];
    const recap = "Cooper Flagg led with 12. Flagg scored 12 points in the loss. Dallas is now 8-4.";
    expect(proseIssues(recap, dallas).some((issue) => /Risacher/.test(issue) && /12/.test(issue))).toBe(true);

    const fixed = correctEditionProse(source, finals);
    const results = extractExportLiteral(fixed.source, "gameResults");
    expect(results[0].recap).toBe("Zaccharie Risacher led with 22. Flagg scored 12 points in the loss. Dallas is now 8-4.");
    expect(results[0].recap).not.toMatch(/Flagg led/);
    expect(results[0].recap).not.toMatch(/\b6 rebounds\b/);
    expect(proseIssues(results[0].recap, dallas)).toEqual([]);
    expect(fixed.changes).toContainEqual(expect.objectContaining({
      surface: "recap",
      gameId: "MIN-DAL-20261112",
      action: "rewrite",
      before: "Cooper Flagg led with 12",
      after: "Zaccharie Risacher led with 22",
    }));
    expect(fixed.changes.filter((change) => change.gameId === "MIN-DAL-20261112" && change.surface === "recap")).toHaveLength(1);
  });

  it("rewrites a Hyland ticker from 6 threes to the box's 5 and does not add his other stats", () => {
    const fixed = correctEditionProse(edition(), finals);
    const ticker = extractExportLiteral(fixed.source, "tickerItems").map((item) => item.text);
    expect(ticker).toContain("FINAL: MIN 133, DAL 94 — Hyland 5 threes");
    expect(ticker).toContain("ALERT: Minnesota handled Dallas behind 5 Bones Hyland threes");
    expect(ticker.join(" ")).not.toMatch(/Hyland 6/);
    expect(ticker.join(" ")).not.toMatch(/\bsix\b/);
    expect(ticker.join(" ")).not.toMatch(/\b17\b/);
    const hyland = fixed.changes.filter((change) => /Hyland/.test(change.detail));
    expect(hyland.length).toBeGreaterThanOrEqual(2);
    expect(hyland.every((change) => /ESPN box/.test(change.detail) && /5/.test(change.detail))).toBe(true);
  });

  it("rewrites Gillespie's Suns recap from 3-for-3 to the box's 3-for-9", () => {
    const fixed = correctEditionProse(edition(), finals);
    const recap = extractExportLiteral(fixed.source, "gameResults")[1].recap;
    expect(recap).toBe("Devin Booker scored 30 points. Collin Gillespie went 3-for-9 from deep.");
    expect(recap).not.toMatch(/3-for-3/);
    expect(recap).not.toMatch(/\b11 points\b/);
    expect(proseIssues(recap, finals[1])).toEqual([]);
    expect(fixed.changes).toContainEqual(expect.objectContaining({
      surface: "recap",
      gameId: "CHA-PHX-20261112",
      action: "rewrite",
      detail: expect.stringMatching(/Collin Gillespie 3PT is 3-for-9/),
    }));
  });

  it("corrects a ticker final and a won-by score from the ESPN line without touching a true points total", () => {
    const fixed = correctEditionProse(edition(), finals);
    const ticker = extractExportLiteral(fixed.source, "tickerItems").map((item) => item.text);
    expect(ticker).toContain("FINAL: PHX 101, CHA 96 — Booker 30 PTS");
    expect(ticker.join(" ")).not.toMatch(/\b110\b/);
    expect(ticker.join(" ")).not.toMatch(/\b31 PTS\b/);

    const won = correctEditionProse(edition({
      sunsRecap: "Phoenix won 110-96. Devin Booker scored 30 points.",
    }), finals);
    expect(extractExportLiteral(won.source, "gameResults")[1].recap).toBe("Phoenix won 101-96. Devin Booker scored 30 points.");

    const fell = correctEditionProse(edition({
      dallasRecap: "Dallas fell 90-133. Flagg scored 12 points in the loss.",
    }), finals);
    expect(extractExportLiteral(fell.source, "gameResults")[0].recap).toBe("Dallas fell 94-133. Flagg scored 12 points in the loss.");
  });

  it("leaves a true team-leader sentence alone and still fixes an unqualified game-leader claim", () => {
    const game = {
      awayTeam: "MIN",
      homeTeam: "DAL",
      awayScore: 130,
      homeScore: 110,
      playerLines: linesFrom([
        { abbr: "DAL", players: [{ name: "Cooper Flagg", stats: espnStats({ pts: 12, tp: "1-4", reb: 4, ast: 3 }) }] },
        { abbr: "MIN", players: [{ name: "Anthony Edwards", stats: espnStats({ pts: 22, tp: "3-8", reb: 5, ast: 4 }) }] },
      ]),
    };
    const source = `export const tickerItems = [];
export const gameResults = [
  {homeTeam:"DAL",homeScore:110,awayTeam:"MIN",awayScore:130,status:"final",topPerformer:"Anthony Edwards",topLine:"22 PTS",recap:"Cooper Flagg led Dallas with 12 points. Cooper Flagg led with 12.",gameId:"MIN-DAL-20261112"}
];`;
    const fixed = correctEditionProse(source, [game]);
    expect(extractExportLiteral(fixed.source, "gameResults")[0].recap).toBe(
      "Cooper Flagg led Dallas with 12 points. Anthony Edwards led with 22.",
    );
  });

  it("drops an unverifiable sentence, keeps a true one, and regenerates an empty recap only from the box", () => {
    const dropped = correctEditionProse(edition({
      sunsRecap: "Joe Unknown scored 40 points. Devin Booker scored 30 points.",
    }), finals);
    const suns = extractExportLiteral(dropped.source, "gameResults")[1].recap;
    expect(suns).toBe("Devin Booker scored 30 points.");
    expect(suns).not.toMatch(/Unknown|40/);
    expect(dropped.changes).toContainEqual(expect.objectContaining({
      surface: "recap",
      action: "drop-sentence",
      before: "Joe Unknown scored 40 points.",
    }));

    const nickname = correctEditionProse(edition({
      sunsRecap: "Wemby scored 40 points. Devin Booker scored 30 points.",
    }), finals);
    expect(extractExportLiteral(nickname.source, "gameResults")[1].recap).toBe(
      "Wemby scored 40 points. Devin Booker scored 30 points.",
    );

    const rebuilt = correctEditionProse(edition({
      dallasRecap: "Joe Unknown scored 40 points.",
    }), finals);
    const recap = extractExportLiteral(rebuilt.source, "gameResults")[0].recap;
    expect(recap).toBe("Zaccharie Risacher led with 22 points, 6 rebounds and 2 assists (2-for-6 from three). Final: 133-94.");
    expect(recap).not.toMatch(/Unknown|\b40\b/);
    expect(proseIssues(recap, finals[0])).toEqual([]);
    const allowed = new Set([22, 2, 6, 6, 2, 133, 94]);
    for (const token of recap.match(/\d+/g)) expect(allowed.has(Number(token))).toBe(true);
    expect(rebuilt.changes).toContainEqual(expect.objectContaining({ action: "regenerate", surface: "recap" }));

    const ticker = correctEditionProse(edition({
      ticker: ['{text:"FINAL: MIN 133, DAL 94 — Joe Unknown scored 40 points",type:"score"}'],
    }), finals);
    expect(extractExportLiteral(ticker.source, "tickerItems")[0].text).toBe("FINAL: MIN 133, DAL 94");
    expect(ticker.source).not.toMatch(/Unknown|\b40\b/);

    const removed = correctEditionProse(edition({
      ticker: [
        '{text:"Joe Unknown scored 40 points.",type:"alert"}',
        '{text:"FINAL: MIN 133, DAL 94 — Hyland 5 threes",type:"score"}',
      ],
    }), finals);
    expect(extractExportLiteral(removed.source, "tickerItems").map((item) => item.text)).toEqual([
      "FINAL: MIN 133, DAL 94 — Hyland 5 threes",
    ]);
    expect(removed.changes).toContainEqual(expect.objectContaining({ action: "drop-ticker" }));
  });

  it("does not abort the edition: corrected prose leaves the structured box guard clean and a second pass is a no-op", () => {
    const once = correctEditionProse(edition(), finals);
    const scope = parsed(once.source);
    expect(collectEditionBoxErrors(scope, finals)).toEqual([]);
    const twice = correctEditionProse(once.source, finals);
    expect(twice.changes).toEqual([]);
    expect(twice.source).toBe(once.source);
  });

  it("leaves an accurate multi-sentence recap and ticker line unchanged", () => {
    const game = {
      awayTeam: "DAL",
      homeTeam: "PHX",
      awayScore: 113,
      homeScore: 109,
      playerLines: [
        { player: "Cooper Flagg", team: "DAL", pts: 34, reb: 7, ast: 8, tpm: 1, tpa: 4 },
        { player: "Devin Booker", team: "PHX", pts: 31, reb: 4, ast: 5, tpm: 5, tpa: 11 },
      ],
    };
    const recap = "Cooper Flagg announced his candidacy in a single box score. The Dallas phenom scored 34, dished 8 assists, grabbed 7 boards, and swiped 5 steals in a 113-109 road win at Phoenix. Devin Booker answered with 31 points and five threes in a losing effort. Dallas is now 12-7.";
    const source = `export const tickerItems = [
  {text:"FINAL: DAL 113, PHX 109 — Flagg 34 PTS, 7 REB, 8 AST",type:"score"}
];
export const gameResults = [
  {homeTeam:"PHX",homeScore:109,awayTeam:"DAL",awayScore:113,status:"final",topPerformer:"Cooper Flagg",topLine:"34 PTS",recap:${JSON.stringify(recap)},gameId:"DAL-PHX-20261127"}
];`;
    const fixed = correctEditionProse(source, [game]);
    expect(fixed.changes).toEqual([]);
    expect(fixed.source).toBe(source);
  });

  it("does not let one counting claim rewrite the number of the next", () => {
    const game = {
      awayTeam: "CHA",
      homeTeam: "PHX",
      awayScore: 96,
      homeScore: 101,
      playerLines: [{ player: "Devin Booker", team: "PHX", pts: 30, reb: 4, ast: 5, tpm: 2, tpa: 7 }],
    };
    for (const text of [
      "Devin Booker had 30 points and five assists.",
      "Devin Booker scored 30 points and five assists.",
    ]) {
      expect(correctProseText(text, game).text).toBe(text);
    }
  });

  it("leaves a quarter total alone instead of substituting the full-game line", () => {
    const game = {
      playerLines: [{ player: "Devin Booker", team: "PHX", pts: 30, reb: 4, ast: 5, tpm: 2, tpa: 7 }],
    };
    const text = "Devin Booker scored 12 points in the fourth quarter.";
    expect(correctProseText(text, game)).toEqual({ text, changes: [] });
  });

  it("drops a sentence when an unknown player sits between a known player and a stat", () => {
    const game = {
      playerLines: [{ player: "Devin Booker", team: "PHX", pts: 30, reb: 4, ast: 5, tpm: 2, tpa: 7 }],
    };
    const fixed = correctProseText("Devin Booker scored 30 points while Joe Unknown scored 40 points.", game);
    expect(fixed.text).toBe("");
    expect(fixed.changes).toContainEqual(expect.objectContaining({
      action: "drop-sentence",
      detail: expect.stringMatching(/Joe Unknown/),
    }));
  });

  it("keeps decimals and initials, and still checks the stat after Jr.", () => {
    const game = {
      playerLines: [
        { player: "P.J. Washington", team: "DAL", pts: 18, reb: 6, ast: 2, tpm: 2, tpa: 6 },
        { player: "Gary Trent Jr.", team: "MIL", pts: 22, reb: 3, ast: 2, tpm: 4, tpa: 9 },
      ],
    };
    const fixed = correctProseText(
      "P.J. Washington shot 42.9 percent and scored 18 points. Gary Trent Jr. scored 30 points.",
      game,
    );
    expect(fixed.text).toBe("P.J. Washington shot 42.9 percent and scored 18 points. Gary Trent Jr. scored 22 points.");
  });

  it("generate-edition corrects prose before the aborting box guard and logs the change", () => {
    const src = readFileSync("scripts/generate-edition.mjs", "utf8");
    const correctAt = src.indexOf("correctEditionProse(newPulseContent, finalGames)");
    const abortAt = src.indexOf("collectEditionBoxErrors(scope, finalGames, yesterdayESPN)");
    expect(correctAt).toBeGreaterThan(0);
    expect(abortAt).toBeGreaterThan(correctAt);
    expect(src).toMatch(/prose \$\{change\.action\}/);
    expect(src).toMatch(/must not join parseErrors/);
  });
});
