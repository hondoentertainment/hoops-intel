import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  buildGameStory,
  canonicalFromEspn,
  displayClock,
  espnEventIdForMatchup,
  loadGameStory,
  parseEspnSummary,
  type NarrativePlay,
} from "../lib/gameNarrative";

function play(partial: Partial<NarrativePlay> & Pick<NarrativePlay, "id" | "period" | "clock" | "awayScore" | "homeScore">): NarrativePlay {
  return {
    sequence: partial.sequence ?? null,
    text: partial.text ?? "",
    homeWinPct: partial.homeWinPct ?? null,
    tiePct: partial.tiePct ?? null,
    ...partial,
  };
}

describe("displayClock", () => {
  it("keeps minute clocks and reads ESPN's seconds-only clock as time remaining", () => {
    expect(displayClock("11:00")).toBe("11:00");
    expect(displayClock("0.0")).toBe("0:00");
    expect(displayClock("34.3")).toBe("0:34.3");
    expect(displayClock("0.1")).toBe("0:00.1");
  });
});

describe("canonicalFromEspn", () => {
  it("maps ESPN abbreviations onto the desk's team codes", () => {
    expect(canonicalFromEspn("SA")).toBe("SAS");
    expect(canonicalFromEspn("NY")).toBe("NYK");
    expect(canonicalFromEspn("GS")).toBe("GSW");
    expect(canonicalFromEspn("NO")).toBe("NOP");
    expect(canonicalFromEspn("BKN")).toBe("BRK");
    expect(canonicalFromEspn("WSH")).toBe("WAS");
    expect(canonicalFromEspn("UTAH")).toBe("UTA");
    expect(canonicalFromEspn("PHO")).toBe("PHX");
    expect(canonicalFromEspn("CLE")).toBe("CLE");
  });
});

describe("espnEventIdForMatchup", () => {
  const events = [
    {
      id: "401910115",
      competitions: [{ competitors: [
        { homeAway: "away", team: { abbreviation: "SA" } },
        { homeAway: "home", team: { abbreviation: "CLE" } },
      ] }],
    },
    {
      id: "401910124",
      competitions: [{ competitors: [
        { homeAway: "home", team: { abbreviation: "CHI" } },
        { homeAway: "away", team: { abbreviation: "UTAH" } },
      ] }],
    },
  ];

  it("matches ESPN abbreviations to the desk's home and away", () => {
    expect(espnEventIdForMatchup(events, "SAS", "CLE")).toBe("401910115");
    expect(espnEventIdForMatchup(events, "UTA", "CHI")).toBe("401910124");
  });

  it("does not attach a game whose home and away are swapped", () => {
    expect(espnEventIdForMatchup(events, "CLE", "SAS")).toBeNull();
  });
});

describe("buildGameStory", () => {
  it("names a run from the scoring plays and does not count the first lead as a change", () => {
    const story = buildGameStory({
      away: "SAS",
      home: "CLE",
      winProbFieldPresent: true,
      winProbReadable: true,
      periods: [],
      plays: [
        play({ id: "1", sequence: 1, period: 1, clock: "11:00", awayScore: 2, homeScore: 0, text: "Wembanyama makes layup", homeWinPct: 0.48, tiePct: 0 }),
        play({ id: "2", sequence: 2, period: 1, clock: "10:30", awayScore: 4, homeScore: 0, text: "Castle makes jumper", homeWinPct: 0.4, tiePct: 0 }),
        play({ id: "3", sequence: 3, period: 1, clock: "10:00", awayScore: 7, homeScore: 0, text: "Wembanyama makes three point jumper", homeWinPct: 0.22, tiePct: 0 }),
        play({ id: "4", sequence: 4, period: 1, clock: "9:40", awayScore: 7, homeScore: 2, text: "Mitchell makes layup", homeWinPct: 0.3, tiePct: 0 }),
      ],
    });
    expect(story).not.toBeNull();
    expect(story!.basis).toBe("plays");
    expect(story!.leadChanges).toBe(0);
    expect(story!.leadNote).toBe("The lead did not change hands.");
    expect(story!.runs).toHaveLength(1);
    expect(story!.runs[0]).toMatchObject({ team: "SAS", points: 7, kind: "run" });
    expect(story!.runs[0]!.note).toBe("SAS had a 7-point run from Q1 11:00 (SAS 0, CLE 0) to Q1 10:00 (SAS 7, CLE 0).");
    expect(story!.runs[0]!.playTexts).toEqual([
      "Wembanyama makes layup",
      "Castle makes jumper",
      "Wembanyama makes three point jumper",
    ]);
    expect(story!.largestLeadNote).toBe("Largest lead: SAS by 7, first reached at Q1 10:00 (SAS 7, CLE 0).");
    expect(story!.swingNote).toContain("CLE's ESPN win probability went from 40% to 22% at Q1 10:00.");
    expect(story!.swingNote).toContain("Wembanyama makes three point jumper");
    expect(story!.winProbability?.chartable).toBe(true);
    expect(story!.winProbability?.latestHome).toBe(30);
    expect(story!.margin).toBeNull();
    expect(story!.limitation).toBeNull();
  });

  it("counts a lead change when the other team goes ahead after a tie, and not before", () => {
    const story = buildGameStory({
      away: "SAS",
      home: "CLE",
      winProbFieldPresent: false,
      periods: [],
      plays: [
        play({ id: "1", period: 1, clock: "11:00", awayScore: 2, homeScore: 0, text: "SAS basket" }),
        play({ id: "2", period: 1, clock: "10:00", awayScore: 2, homeScore: 2, text: "CLE basket ties" }),
        play({ id: "3", period: 1, clock: "9:00", awayScore: 2, homeScore: 4, text: "Mitchell makes layup" }),
      ],
    });
    expect(story!.leadChanges).toBe(1);
    expect(story!.leadNote).toBe("The lead changed hands once.");
    expect(story!.leadChangeMoments).toEqual([
      { when: "Q1 9:00", leader: "CLE", score: "SAS 2, CLE 4", text: "Mitchell makes layup" },
    ]);
  });

  it("withholds a run when a later correction takes its points back", () => {
    const story = buildGameStory({
      away: "SAS",
      home: "CLE",
      winProbFieldPresent: false,
      periods: [],
      plays: [
        play({ id: "1", period: 1, clock: "11:00", awayScore: 2, homeScore: 0, text: "First basket" }),
        play({ id: "2", period: 1, clock: "10:40", awayScore: 4, homeScore: 0, text: "Second basket" }),
        play({ id: "3", period: 1, clock: "10:20", awayScore: 7, homeScore: 0, text: "Third basket" }),
        play({ id: "4", period: 1, clock: "10:10", awayScore: 6, homeScore: 0, text: "Score correction" }),
        play({ id: "5", period: 1, clock: "10:00", awayScore: 8, homeScore: 0, text: "Fourth basket" }),
      ],
    });
    expect(story!.runs.map((run) => run.points)).not.toContain(7);
    expect(story!.runsNote).toBe("No unanswered stretch of 4 or more is on the play-by-play.");
  });

  it("keeps an earlier run when a correction is above the score that run reached", () => {
    const story = buildGameStory({
      away: "SAS",
      home: "CLE",
      winProbFieldPresent: false,
      periods: [],
      plays: [
        play({ id: "1", period: 1, clock: "11:00", awayScore: 3, homeScore: 0, text: "Three" }),
        play({ id: "2", period: 1, clock: "10:30", awayScore: 6, homeScore: 0, text: "Another three" }),
        play({ id: "3", period: 1, clock: "10:00", awayScore: 6, homeScore: 2, text: "Home basket" }),
        play({ id: "4", period: 2, clock: "8:00", awayScore: 20, homeScore: 12, text: "Later basket" }),
        play({ id: "5", period: 2, clock: "7:50", awayScore: 19, homeScore: 12, text: "Later correction" }),
      ],
    });
    expect(story!.runs.map((run) => run.points)).toContain(6);
  });

  it("does not turn a scoreboard jump above 4 points into a run", () => {
    const story = buildGameStory({
      away: "SAS",
      home: "CLE",
      winProbFieldPresent: false,
      periods: [],
      plays: [play({ id: "1", period: 2, clock: "8:00", awayScore: 10, homeScore: 0, text: "Score correction" })],
    });
    expect(story!.runs).toEqual([]);
    expect(story!.runsNote).toBe("No unanswered stretch of 4 or more is on the play-by-play.");
    expect(story!.largestLeadNote).toContain("SAS by 10");
  });

  it("calls a 4-point unanswered stretch by that name", () => {
    const story = buildGameStory({
      away: "DEN",
      home: "POR",
      winProbFieldPresent: false,
      periods: [],
      plays: [
        play({ id: "1", period: 3, clock: "6:00", awayScore: 2, homeScore: 0, text: "Jokic makes layup" }),
        play({ id: "2", period: 3, clock: "5:30", awayScore: 4, homeScore: 0, text: "Murray makes jumper" }),
      ],
    });
    expect(story!.runs[0]!.kind).toBe("stretch");
    expect(story!.runs[0]!.note).toContain("4-point unanswered stretch");
  });

  it("uses the score margin when ESPN does not publish a win probability", () => {
    const story = buildGameStory({
      away: "SAS",
      home: "CLE",
      winProbFieldPresent: false,
      periods: [],
      plays: [
        play({ id: "1", period: 1, clock: "11:00", awayScore: 2, homeScore: 0 }),
        play({ id: "2", period: 1, clock: "10:00", awayScore: 2, homeScore: 2 }),
      ],
    });
    expect(story!.winProbability).toBeNull();
    expect(story!.margin?.series).toEqual([0, 2, 0]);
    expect(story!.margin?.caption).toContain("not a win probability");
    expect(story!.limitation).toBe(
      "ESPN published the play-by-play and did not publish a win probability for this game. The chart is the score margin from the plays, not a win probability.",
    );
  });

  it("leaves win-probability values off when they are not on ESPN's 0–1 scale", () => {
    const story = buildGameStory({
      away: "SAS",
      home: "CLE",
      winProbFieldPresent: true,
      winProbReadable: false,
      periods: [],
      plays: [play({ id: "1", period: 1, clock: "11:00", awayScore: 2, homeScore: 0, homeWinPct: null })],
    });
    expect(story!.winProbability).toBeNull();
    expect(story!.limitation).toContain("not on the 0–1 scale");
  });

  it("derives only quarter facts when play-by-play is missing", () => {
    const story = buildGameStory({
      away: "SAS",
      home: "CLE",
      winProbFieldPresent: false,
      periods: [
        { period: 1, away: 20, home: 30 },
        { period: 2, away: 30, home: 10 },
      ],
      plays: [],
    });
    expect(story!.basis).toBe("periods");
    expect(story!.runs).toEqual([]);
    expect(story!.leadChanges).toBeNull();
    expect(story!.winProbability).toBeNull();
    expect(story!.margin).toBeNull();
    expect(story!.limitation).toBe(
      "Play-by-play was not on ESPN's summary. These notes use the quarter scores only. They do not name runs, shots, or lead changes inside a quarter, and they are not a win probability.",
    );
    expect(story!.periodNotes[0]).toBe("The largest quarter margin was SAS by 20 in Q2 (SAS 30, CLE 10).");
    expect(story!.periodNotes[1]).toContain("The biggest lead at a quarter break was CLE by 10 after Q1 (SAS 20, CLE 30).");
    expect(story!.periodNotes[1]).toContain("The lead changed hands once between quarters.");
    expect(story!.quarters).toEqual([
      { label: "Q1", away: 20, home: 30 },
      { label: "Q2", away: 30, home: 10 },
    ]);
  });

  it("returns nothing when there are no plays and no quarter scores", () => {
    expect(buildGameStory({
      away: "SAS",
      home: "CLE",
      winProbFieldPresent: false,
      periods: [],
      plays: [],
    })).toBeNull();
  });

  it("totals quarters from the plays when ESPN's quarter line does not match", () => {
    const story = buildGameStory({
      away: "SAS",
      home: "CLE",
      winProbFieldPresent: false,
      periods: [
        { period: 1, away: 1, home: 1 },
        { period: 2, away: 1, home: 1 },
      ],
      plays: [
        play({ id: "1", period: 1, clock: "0:01", awayScore: 10, homeScore: 8 }),
        play({ id: "2", period: 2, clock: "0:01", awayScore: 20, homeScore: 16 }),
      ],
    });
    expect(story!.quarterSource).toBe("plays");
    expect(story!.quarters).toEqual([
      { label: "Q1", away: 10, home: 8 },
      { label: "Q2", away: 10, home: 8 },
    ]);
    expect(story!.quarterCaveat).toContain("did not add up");
  });
});

describe("parseEspnSummary", () => {
  const summary = {
    header: {
      competitions: [{
        competitors: [
          { homeAway: "away", team: { abbreviation: "SA" }, linescores: [{ displayValue: "34" }, { displayValue: "31" }] },
          { homeAway: "home", team: { abbreviation: "CLE" }, linescores: [{ displayValue: "34" }, { displayValue: "25" }] },
        ],
      }],
    },
    plays: [
      {
        id: "p1",
        sequenceNumber: "2",
        period: { number: 1 },
        clock: { displayValue: "11:00" },
        text: "Victor Wembanyama makes layup",
        awayScore: "2",
        homeScore: "0",
      },
    ],
    winprobability: [{ playId: "p1", homeWinPercentage: 0.42, tiePercentage: 0 }],
  };

  it("joins ESPN win probability by play id and reads Spurs as SAS", () => {
    const parsed = parseEspnSummary(summary, "SAS", "CLE");
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.winProbReadable).toBe(true);
    expect(parsed.plays[0]).toMatchObject({ homeWinPct: 0.42, tiePct: 0, text: "Victor Wembanyama makes layup", awayScore: 2 });
    expect(parsed.periods).toEqual([
      { period: 1, away: 34, home: 34 },
      { period: 2, away: 31, home: 25 },
    ]);
  });

  it("rejects a summary for a different matchup", () => {
    expect(parseEspnSummary(summary, "BOS", "NYK")).toEqual({ ok: false, reason: "mismatch" });
  });

  it("drops win-probability rows that are not on the 0–1 scale", () => {
    const parsed = parseEspnSummary({
      ...summary,
      winprobability: [{ playId: "p1", homeWinPercentage: 42, tiePercentage: 0 }],
    }, "SAS", "CLE");
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.winProbFieldPresent).toBe(true);
    expect(parsed.winProbReadable).toBe(false);
    expect(parsed.plays[0]!.homeWinPct).toBeNull();
  });
});

describe("loadGameStory", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("does not call ESPN for a non-NBA abbreviation pair", async () => {
    const fetchSpy = vi.spyOn(global, "fetch");
    const result = await loadGameStory({ away: "AAA", home: "BBB", slateStamp: "20261215", status: "final" });
    expect(result).toMatchObject({ kind: "holding" });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("says when the scoreboard has no matching game", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue({ ok: true, json: async () => ({ events: [] }) } as Response);
    const result = await loadGameStory({ away: "SAS", home: "CLE", slateStamp: "20261215", status: "final" });
    expect(result.kind).toBe("holding");
    if (result.kind !== "holding") return;
    expect(result.message).toContain("no game for SAS at CLE");
    expect(result.message).toContain("December 15, 2026");
  });

  it("loads the summary for the matched ESPN id and does not invent a story from an empty feed", async () => {
    const fetchSpy = vi.spyOn(global, "fetch").mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes("scoreboard")) {
        return { ok: true, json: async () => ({ events: [{ id: "99", competitions: [{ competitors: [
          { homeAway: "away", team: { abbreviation: "SA" } },
          { homeAway: "home", team: { abbreviation: "CLE" } },
        ] }] }] }) } as Response;
      }
      return { ok: true, json: async () => ({ header: { competitions: [{ competitors: [
        { homeAway: "away", team: { abbreviation: "SA" } },
        { homeAway: "home", team: { abbreviation: "CLE" } },
      ] }] }, plays: [] }) } as Response;
    });
    const result = await loadGameStory({ away: "SAS", home: "CLE", slateStamp: "20261215", status: "final" });
    expect(fetchSpy).toHaveBeenCalledTimes(2);
    expect(String(fetchSpy.mock.calls[1]?.[0])).toContain("summary?event=99");
    expect(result.kind).toBe("holding");
    if (result.kind !== "holding") return;
    expect(result.message).toContain("Nothing here is inferred");
  });

  it("returns aborted when the request is cancelled", async () => {
    vi.spyOn(global, "fetch").mockRejectedValue(Object.assign(new Error("aborted"), { name: "AbortError" }));
    const result = await loadGameStory({ espnGameId: "99", away: "SAS", home: "CLE", slateStamp: "", status: "live" });
    expect(result.kind).toBe("aborted");
  });
});
