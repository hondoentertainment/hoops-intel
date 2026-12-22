import { describe, expect, it } from "vitest";
import {
  backToBackBadges,
  buildMatchupRestContext,
  denseScheduleFlags,
  mergeTeamRestLogs,
  parseGameId,
  parseTeamRestLog,
  restDaysBefore,
  restDaysLabel,
  restEdgeLabel,
  seasonSeriesLabel,
  type TeamRestLog,
} from "../lib/restContext";

function log(team: string, dates: string[], series: Array<{ date: string; opponent: string; win: boolean }> = []): TeamRestLog {
  return {
    team,
    games: [
      ...dates.map((date) => ({
        date,
        opponent: "XXX",
        home: true,
        completed: true,
        win: true,
        countsInSeries: false,
      })),
      ...series.map((game) => ({
        date: game.date,
        opponent: game.opponent,
        home: true,
        completed: true,
        win: game.win,
        countsInSeries: true,
      })),
    ],
  };
}

describe("restContext", () => {
  it("treats a game the next night as a back-to-back with 0d rest", () => {
    expect(restDaysBefore(["2026-12-19"], "2026-12-20")).toBe(0);
    expect(restDaysLabel(0)).toBe("0d");
    expect(denseScheduleFlags(["2026-12-19"], "2026-12-20")).toEqual(["B2B"]);
  });

  it("labels 1d, 2d, and 3d+ rest from ESPN calendar dates", () => {
    expect(restDaysLabel(restDaysBefore(["2026-12-18"], "2026-12-20"))).toBe("1d");
    expect(restDaysLabel(restDaysBefore(["2026-12-17"], "2026-12-20"))).toBe("2d");
    expect(restDaysLabel(restDaysBefore(["2026-12-16"], "2026-12-20"))).toBe("3d+");
    expect(restDaysBefore([], "2026-12-20")).toBeNull();
  });

  it("flags 3-in-4 when tonight is the third game in four nights", () => {
    expect(denseScheduleFlags(["2026-12-17", "2026-12-18"], "2026-12-20")).toEqual(["3 in 4"]);
    expect(denseScheduleFlags(["2026-12-18", "2026-12-19"], "2026-12-20")).toEqual(["B2B", "3 in 4"]);
    expect(denseScheduleFlags(["2026-12-16", "2026-12-18"], "2026-12-20")).toEqual([]);
  });

  it("names the rest edge when one club has more rest", () => {
    expect(restEdgeLabel("OKC", "ATL", 2, 1)).toBe("OKC +1d rest");
    expect(restEdgeLabel("OKC", "ATL", 0, 2)).toBe("ATL +2d rest");
    expect(restEdgeLabel("OKC", "ATL", 1, 1)).toBeNull();
    expect(restEdgeLabel("OKC", "ATL", null, 1)).toBeNull();
  });

  it("writes first meeting, tied, and leading season-series labels", () => {
    expect(seasonSeriesLabel("SAS", "NOP", 0, 0)).toBe("First meeting");
    expect(seasonSeriesLabel("SAS", "NOP", 1, 1)).toBe("Series tied 1-1");
    expect(seasonSeriesLabel("SAS", "NOP", 1, 0)).toBe("SAS leads 1-0");
    expect(seasonSeriesLabel("SAS", "NOP", 0, 2)).toBe("NOP leads 2-0");
  });

  it("builds matchup context from team logs without inventing rest", () => {
    const logs = new Map<string, TeamRestLog>([
      [
        "OKC",
        log("OKC", ["2026-12-17"], [{ date: "2026-11-02", opponent: "ATL", win: true }]),
      ],
      [
        "ATL",
        log("ATL", ["2026-12-19"], [{ date: "2026-11-02", opponent: "OKC", win: false }]),
      ],
    ]);
    const context = buildMatchupRestContext(
      { gameId: "OKC-ATL-20261220", date: "2026-12-20", away: "OKC", home: "ATL" },
      logs,
    );
    expect(context.away.restLabel).toBe("2d");
    expect(context.home.restLabel).toBe("0d");
    expect(context.home.denseFlags).toEqual(["B2B"]);
    expect(context.restEdge).toBe("OKC +2d rest");
    expect(context.seasonSeries).toBe("OKC leads 1-0");
    expect(backToBackBadges(context)).toEqual(["ATL B2B"]);
    expect(backToBackBadges(null)).toEqual([]);
  });

  it("parses ESPN schedule documents into rest logs and skips postponed games", () => {
    const parsed = parseTeamRestLog(
      {
        status: "success",
        events: [
          {
            date: "2026-12-19T23:00:00Z",
            competitions: [
              {
                date: "2026-12-19T23:00:00Z",
                status: { type: { state: "post", completed: true } },
                competitors: [
                  { homeAway: "home", winner: true, score: { value: 110 }, team: { abbreviation: "ATL" } },
                  { homeAway: "away", winner: false, score: { value: 99 }, team: { abbreviation: "OKC" } },
                ],
              },
            ],
          },
          {
            date: "2026-12-20T23:00:00Z",
            competitions: [
              {
                date: "2026-12-20T23:00:00Z",
                status: { type: { state: "pre", completed: false } },
                competitors: [
                  { homeAway: "home", team: { abbreviation: "ATL" } },
                  { homeAway: "away", team: { abbreviation: "OKC" } },
                ],
              },
            ],
          },
          {
            date: "2026-12-18T23:00:00Z",
            competitions: [
              {
                date: "2026-12-18T23:00:00Z",
                status: { type: { state: "pre", completed: false, name: "STATUS_POSTPONED" } },
                competitors: [
                  { homeAway: "home", team: { abbreviation: "ATL" } },
                  { homeAway: "away", team: { abbreviation: "BOS" } },
                ],
              },
            ],
          },
        ],
      },
      "ATL",
    );
    expect(parsed?.games.map((game) => `${game.date}:${game.opponent}:${game.completed}`)).toEqual([
      "2026-12-19:OKC:true",
      "2026-12-20:OKC:false",
    ]);
    expect(parseGameId("OKC-ATL-20261220")).toEqual({
      gameId: "OKC-ATL-20261220",
      date: "2026-12-20",
      away: "OKC",
      home: "ATL",
    });
  });

  it("merges postseason dates into rest without adding them to the season series", () => {
    const regular = parseTeamRestLog(
      {
        status: "success",
        events: [
          {
            date: "2026-04-12T23:00:00Z",
            competitions: [
              {
                date: "2026-04-12T23:00:00Z",
                status: { type: { state: "post", completed: true } },
                competitors: [
                  { homeAway: "home", winner: true, score: { value: 110 }, team: { abbreviation: "OKC" } },
                  { homeAway: "away", winner: false, score: { value: 99 }, team: { abbreviation: "DEN" } },
                ],
              },
            ],
          },
        ],
      },
      "OKC",
    );
    const postseason = parseTeamRestLog(
      {
        status: "success",
        events: [
          {
            date: "2026-05-08T23:00:00Z",
            competitions: [
              {
                date: "2026-05-08T23:00:00Z",
                status: { type: { state: "post", completed: true } },
                competitors: [
                  { homeAway: "home", winner: true, score: { value: 108 }, team: { abbreviation: "OKC" } },
                  { homeAway: "away", winner: false, score: { value: 101 }, team: { abbreviation: "ATL" } },
                ],
              },
            ],
          },
        ],
      },
      "OKC",
      { countsInSeries: false },
    );
    const merged = mergeTeamRestLogs(regular, postseason);
    expect(merged?.games.map((game) => game.date)).toEqual(["2026-04-12", "2026-05-08"]);
    const context = buildMatchupRestContext(
      { gameId: "OKC-ATL-20260510", date: "2026-05-10", away: "OKC", home: "ATL" },
      new Map([
        ["OKC", merged!],
        ["ATL", { team: "ATL", games: postseason!.games.map((game) => ({ ...game, opponent: "OKC", home: false, win: false })) }],
      ]),
    );
    expect(context.away.restLabel).toBe("1d");
    expect(context.seasonSeries).toBe("First meeting");
  });
});
