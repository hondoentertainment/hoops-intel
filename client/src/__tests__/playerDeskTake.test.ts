import { describe, expect, it } from "vitest";
import { buildPlayerDeskModel } from "../lib/playerDeskTake";
import { parseAthleteGamelog, readPlayerForm, storyChart, type PlayerGameLine } from "../lib/playerForm";
import type { SeasonStatLine } from "../lib/playerSeasonStats";
import { profileSeoIndexable } from "../lib/playerRosterStatus";

function line(partial: Partial<PlayerGameLine> & Pick<PlayerGameLine, "date">): PlayerGameLine {
  return {
    opponent: "BOS",
    home: true,
    result: "W",
    pts: 20,
    reb: 5,
    ast: 5,
    ...partial,
  };
}

const season: SeasonStatLine = {
  pts: 30,
  reb: 12,
  ast: 4,
  stl: null,
  blk: null,
  to: null,
  min: null,
  fg: null,
  tp: null,
  ft: null,
  gp: 20,
  pf: null,
};

describe("player form", () => {
  it("charts the stat farthest from the season line and waits for three games", () => {
    const short = [line({ date: "2026-12-01", pts: 40 }), line({ date: "2026-12-02", pts: 40 })];
    expect(storyChart(short, season)).toBeNull();
    const games = [
      line({ date: "2026-12-01", pts: 30, reb: 12, ast: 4 }),
      line({ date: "2026-12-03", pts: 30, reb: 12, ast: 4 }),
      line({ date: "2026-12-05", pts: 30, reb: 18, ast: 4 }),
    ];
    const chart = storyChart(games, season);
    expect(chart?.key).toBe("reb");
    expect(chart?.points).toHaveLength(3);
    expect(chart?.average).toBe(12);
  });

  it("uses points when the overview has no season line", () => {
    const games = [1, 2, 3].map((day) => line({ date: `2026-12-0${day}`, pts: 10 + day, reb: null, ast: null }));
    const chart = storyChart(games, null);
    expect(chart?.key).toBe("pts");
    expect(chart?.average).toBeNull();
  });

  it("reads a parsed log and rejects a row with no counting line", () => {
    const parsed = parseAthleteGamelog(
      {
        names: ["points", "totalRebounds", "assists"],
        events: { "4": { gameDate: "2026-12-16T01:00:00Z", atVs: "vs", gameResult: "W", opponent: { abbreviation: "NY" } } },
        seasonTypes: [
          {
            displayName: "2026-27 Regular Season",
            categories: [{ type: "event", events: [{ eventId: "4", stats: ["—", "3", "2"] }] }],
          },
        ],
      },
      7,
    );
    expect(parsed.games[0]).toMatchObject({ opponent: "NYK", pts: null, reb: 3, home: true });
    expect(readPlayerForm({ espnId: 7, seasonLabel: "2026-27", games: [{ date: "2026-12-01", opponent: "BOS", home: true, result: "W", pts: null, reb: null, ast: null }] })).toBeNull();
  });
});

describe("player desk take", () => {
  it("quotes the card and compares the window to the season average", () => {
    const games = [1, 2, 3, 4].map((day) => line({ date: `2026-12-0${day}`, pts: 34, reb: 11, ast: 3 }));
    const model = buildPlayerDeskModel({
      name: "Victor Wembanyama",
      pulse: { rank: 1, trend: "up", keyStats: "39 PTS · 12 REB", note: "A complete night." },
      injury: null,
      formStatus: "ready",
      games,
      formSeasonLabel: "2026-27",
      seasonStatus: "ready",
      season,
      seasonLabel: "2026-27",
    });
    const text = model.paragraphs.join(" ");
    expect(text).toContain("Today's card says: A complete night.");
    expect(text).toContain("Pulse rank 1, and the card is trending up");
    expect(text).toContain("The card lists 39 PTS · 12 REB.");
    expect(text).toContain("Averaging 34.0 points over the last 4 games, 4.0 above the 30.0 2026-27 season average.");
    expect(text).not.toContain("against a 2026-27 average");
    expect(text).not.toContain("level with that average");
    expect(model.chart?.key).toBe("pts");
    expect(model.rows.map((row) => row.recent)).toEqual(["34.0", "11.0", "3.0"]);
    expect(text).not.toMatch(/odds|moneyline|wager|spread/i);
  });

  it("states the gap instead of filling a missing log or a missing card", () => {
    const empty = buildPlayerDeskModel({
      name: "Kawhi Leonard",
      pulse: null,
      injury: null,
      formStatus: "missing",
      games: [],
      formSeasonLabel: null,
      seasonStatus: "missing",
      season: null,
      seasonLabel: null,
    });
    expect(empty.paragraphs.join(" ")).toContain("not in the roster directory");
    expect(empty.chart).toBeNull();
    expect(empty.rows).toEqual([]);

    const down = buildPlayerDeskModel({
      name: "Kawhi Leonard",
      pulse: null,
      injury: { status: "Out", injury: "Knee" },
      formStatus: "error",
      games: [],
      formSeasonLabel: null,
      seasonStatus: "error",
      season: null,
      seasonLabel: null,
    });
    const text = down.paragraphs.join(" ");
    expect(text).toContain("lists Kawhi Leonard as Out: Knee");
    expect(text).toContain("game log is unavailable");
    expect(text).toContain("season line is unavailable");
    expect(text).not.toMatch(/\d+\.\d/);
    expect(profileSeoIndexable("Kawhi Leonard", { substantive: false })).toBe(false);
  });

  it("says the recent window is right on a matching season average", () => {
    const games = [1, 2, 3, 4].map((day) => line({ date: `2026-12-0${day}`, pts: 33.3, reb: 4.8, ast: 3.5 }));
    const model = buildPlayerDeskModel({
      name: "Anthony Edwards",
      pulse: null,
      injury: { status: "Out", injury: "Knee", source: "live" },
      formStatus: "ready",
      games,
      formSeasonLabel: "2026-27",
      seasonStatus: "ready",
      season: { ...season, pts: 20, reb: 4.8, ast: 8 },
      seasonLabel: "2026-27",
    });
    const text = model.paragraphs.join(" ");
    expect(model.chart?.key).toBe("pts");
    expect(text).toContain("Averaging 33.3 points over the last 4 games, 13.3 above the 20.0 2026-27 season average.");

    const matched = buildPlayerDeskModel({
      name: "Anthony Edwards",
      pulse: null,
      injury: { status: "Out", injury: "Knee", source: "live" },
      formStatus: "ready",
      games,
      formSeasonLabel: "2026-27",
      seasonStatus: "ready",
      season: { ...season, pts: 33.3, reb: 4.8, ast: 3.5 },
      seasonLabel: "2026-27",
    });
    const matchedText = matched.paragraphs.join(" ");
    expect(matchedText).toContain("Right on the 33.3 2026-27 season average over the last 4 games.");
    expect(matchedText).not.toMatch(/against a 2026-27 average/);
    expect(matchedText).not.toMatch(/level with that average/);
    expect(matchedText).not.toMatch(/rebounds are 4\.8/);

    const rebounds = buildPlayerDeskModel({
      name: "Anthony Edwards",
      pulse: null,
      injury: null,
      formStatus: "ready",
      games: [1, 2, 3, 4].map((day) => line({ date: `2026-12-0${day}`, pts: null, reb: 4.8, ast: null })),
      formSeasonLabel: "2026-27",
      seasonStatus: "ready",
      season: { ...season, pts: null, reb: 4.8, ast: null },
      seasonLabel: "2026-27",
    });
    expect(rebounds.chart?.key).toBe("reb");
    expect(rebounds.paragraphs.join(" ")).toContain("Right on the 4.8 2026-27 season average over the last 4 games.");
  });
});
