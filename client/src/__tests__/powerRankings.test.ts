import { describe, expect, it } from "vitest";
import { TEAM_NAMES } from "../lib/identity";
import {
  deskNote,
  formatSigned,
  movementBetween,
  pacificWeekKey,
  parseEspnPowerStandings,
  parsePowerArchive,
  priorWeek,
  rankPowerTeams,
  snapshotWeek,
  upsertPowerWeek,
  weekLabel,
  type PowerRankRow,
  type PowerTeamInput,
} from "../lib/powerRankings";

const EAST = ["BOS", "PHI", "DET", "ATL", "MIA", "NY", "CLE", "TOR", "ORL", "IND", "CHA", "WSH", "BKN", "CHI", "MIL"];
const WEST = ["SA", "LAL", "HOU", "POR", "MIN", "MEM", "GS", "OKC", "DEN", "DAL", "PHX", "NO", "LAC", "SAC", "UTAH"];

function entry(abbr: string, wins: number, margin: number, last10 = "5-5") {
  return {
    team: { abbreviation: abbr, displayName: abbr, shortDisplayName: abbr },
    stats: [
      { name: "wins", displayValue: String(wins), value: wins },
      { name: "losses", displayValue: String(30 - wins), value: 30 - wins },
      { name: "differential", displayValue: `${margin > 0 ? "+" : ""}${margin.toFixed(1)}`, value: margin },
      { name: "Last Ten Games", displayValue: last10 },
      { name: "streak", displayValue: wins >= 15 ? "W2" : "L2", value: wins >= 15 ? 2 : -2 },
    ],
  };
}

function payload(tweak?: (abbr: string, index: number, conf: "east" | "west") => { wins: number; margin: number; last10: string }) {
  const conference = (name: string, abbrs: string[], conf: "east" | "west") => ({
    name,
    abbreviation: conf === "east" ? "East" : "West",
    isConference: true,
    standings: {
      entries: abbrs.map((abbr, index) => {
        const custom = tweak?.(abbr, index, conf);
        const wins = custom?.wins ?? 20 - index;
        return entry(abbr, wins, custom?.margin ?? wins - 15, custom?.last10 ?? "5-5");
      }),
    },
  });
  return {
    season: { displayName: "2026-27" },
    children: [
      conference("Eastern Conference", EAST, "east"),
      conference("Western Conference", WEST, "west"),
    ],
  };
}

function row(partial: Partial<PowerRankRow> & Pick<PowerRankRow, "team" | "rank">): PowerRankRow {
  return {
    name: TEAM_NAMES[partial.team] ?? partial.team,
    conf: "west",
    wins: 20,
    losses: 10,
    margin: 2,
    last10: "6-4",
    last10Wins: 6,
    last10Games: 10,
    streak: "W1",
    winPct: 20 / 30,
    formPct: 0.6,
    marginNorm: 0.5,
    score: 0.5,
    ...partial,
  };
}

describe("parseEspnPowerStandings", () => {
  it("reads record, point differential, and last 10 for all 30 teams", () => {
    const parsed = parseEspnPowerStandings(payload());
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.seasonLabel).toBe("2026-27");
    expect(parsed.teams).toHaveLength(30);
    expect(parsed.teams.map((team) => team.team).sort()).toEqual(Object.keys(TEAM_NAMES).sort());
    const knicks = parsed.teams.find((team) => team.team === "NYK");
    expect(knicks?.name).toBe("New York Knicks");
    const spurs = parsed.teams.find((team) => team.team === "SAS");
    expect(spurs?.margin).toBeGreaterThan(0);
    expect(spurs?.last10).toBe("5-5");
  });

  it("holds the board when point differential is missing", () => {
    const data = payload();
    const first = data.children[0].standings.entries[0];
    first.stats = first.stats.filter((stat) => stat.name !== "differential");
    const parsed = parseEspnPowerStandings(data);
    expect(parsed.ok).toBe(false);
    if (parsed.ok) return;
    expect(parsed.reason).toMatch(/point differential/i);
  });

  it("holds the board when a team has not played", () => {
    const parsed = parseEspnPowerStandings(
      payload((abbr) => ({ wins: abbr === "MIL" ? 0 : 10, margin: 0, last10: abbr === "MIL" ? "0-0" : "5-5" })),
    );
    expect(parsed.ok).toBe(false);
    if (parsed.ok) return;
    expect(parsed.reason).toMatch(/Milwaukee|last-10|no games/i);
  });
});

describe("rankPowerTeams", () => {
  it("puts the better record, margin, and last 10 ahead", () => {
    const parsed = parseEspnPowerStandings(
      payload((abbr) => {
        if (abbr === "SA") return { wins: 22, margin: 10, last10: "9-1" };
        if (abbr === "MIL") return { wins: 5, margin: -12, last10: "1-9" };
        return { wins: 15, margin: 0, last10: "5-5" };
      }),
    );
    if (!parsed.ok) throw new Error(parsed.reason);
    const ranked = rankPowerTeams(parsed.teams);
    expect(ranked).toHaveLength(30);
    expect(ranked[0]?.team).toBe("SAS");
    expect(ranked[29]?.team).toBe("MIL");
    expect(new Set(ranked.map((team) => team.rank))).toEqual(new Set(Array.from({ length: 30 }, (_, i) => i + 1)));
  });

  it("breaks a tie on point differential, then team code", () => {
    const base = (team: string, margin: number): PowerTeamInput => ({
      team,
      name: TEAM_NAMES[team],
      conf: "east",
      wins: 15,
      losses: 15,
      margin,
      last10: "5-5",
      last10Wins: 5,
      last10Games: 10,
      streak: "",
    });
    const teams = Object.keys(TEAM_NAMES).map((team, index) => base(team, team === "BOS" ? 4 : team === "ATL" ? 1 : index));
    const ranked = rankPowerTeams(teams);
    const boston = ranked.find((team) => team.team === "BOS");
    const atlanta = ranked.find((team) => team.team === "ATL");
    expect(boston && atlanta && boston.rank < atlanta.rank).toBe(true);
  });
});

describe("desk notes and movement", () => {
  it("writes a top-of-the-board note from the row's own numbers", () => {
    const note = deskNote(
      row({ team: "SAS", rank: 1, wins: 22, losses: 5, margin: 10.2, last10: "8-2", last10Wins: 8, formPct: 0.8, winPct: 22 / 27, streak: "W5" }),
      { kind: "up", spots: 2 },
    );
    expect(note).toContain("San Antonio Spurs is No. 1 at 22-5");
    expect(note).toContain("+10.2 points per game");
    expect(note).toContain("8-2 in the last 10");
    expect(note).toContain("Current streak: W5.");
    expect(note).toContain("Up 2 spots from last week.");
    expect(note).not.toMatch(/title favorite|lock|odds/i);
  });

  it("says when the wins are ahead of the margin", () => {
    const note = deskNote(row({ team: "PHI", rank: 12, conf: "east", wins: 18, losses: 9, margin: -1, winPct: 18 / 27, formPct: 0.4 }), { kind: "flat" });
    expect(note).toContain("wins are ahead of the point margin");
    expect(note).toContain("Unchanged from last week.");
  });

  it("does not invent movement before a prior week exists", () => {
    expect(movementBetween(4, undefined, false)).toEqual({ kind: "none" });
    expect(deskNote(row({ team: "DEN", rank: 4 }), { kind: "none" })).not.toMatch(/last week/);
  });

  it("formats a negative margin with a minus", () => {
    expect(formatSigned(-3.25)).toBe("-3.3");
    expect(formatSigned(0)).toBe("0.0");
  });
});

describe("weekly archive", () => {
  it("uses the Pacific Monday as the week label", () => {
    expect(pacificWeekKey(new Date("2026-12-16T20:00:00Z"))).toBe("2026-W51");
    expect(weekLabel("2026-W51")).toBe("Week of Dec 14, 2026");
    expect(pacificWeekKey(new Date("2026-12-14T07:30:00Z"))).toBe("2026-W50");
  });

  it("replaces the same week and drops the oldest once the cap is hit", () => {
    const parsed = parseEspnPowerStandings(payload());
    if (!parsed.ok) throw new Error(parsed.reason);
    const rows = rankPowerTeams(parsed.teams);
    let weeks = [] as ReturnType<typeof snapshotWeek>[];
    for (let week = 1; week <= 5; week += 1) {
      weeks = upsertPowerWeek(weeks, { ...snapshotWeek(rows, "2026-27", new Date("2026-12-16T20:00:00Z")), weekKey: `2026-W0${week}`, weekLabel: `Week ${week}` }, 3);
    }
    expect(weeks.map((week) => week.weekKey)).toEqual(["2026-W03", "2026-W04", "2026-W05"]);
    const replaced = upsertPowerWeek(weeks, { ...weeks[2], savedAt: 99, rows: weeks[2].rows.map((item) => ({ ...item, wins: 1 })) });
    expect(replaced).toHaveLength(3);
    expect(replaced.find((week) => week.weekKey === "2026-W05")?.savedAt).toBe(99);
    expect(priorWeek(replaced, "2026-27", "2026-W05")?.weekKey).toBe("2026-W04");
    expect(priorWeek(replaced, "2025-26", "2026-W05")).toBeNull();
  });

  it("ignores a stored week that is not a full board", () => {
    const parsed = parsePowerArchive(JSON.stringify([{ weekKey: "2026-W50", seasonLabel: "2026-27", rows: [{ team: "SAS" }] }]));
    expect(parsed).toEqual([]);
  });
});
