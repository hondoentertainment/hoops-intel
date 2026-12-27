import { describe, expect, it } from "vitest";
import { eastStandings, westStandings } from "../lib/pulseData";
import {
  cutlineCopy,
  editionPlayoffPreview,
  livePlayoffPreview,
  previewHasSeeds,
  rowBySeed,
} from "../lib/playoffPreview";
import { zoneForSeed, type NbaStandings, type StandingRow } from "../lib/standings";

function liveRow(partial: Pick<StandingRow, "seed" | "team" | "name" | "wins" | "losses" | "gb" | "gbValue" | "conf">): StandingRow {
  return {
    shortName: partial.team,
    pct: ".500",
    pctValue: 0.5,
    streak: "W1",
    streakValue: 1,
    last10: "5-5",
    home: "1-1",
    away: "1-1",
    zone: zoneForSeed(partial.seed),
    ...partial,
  };
}

describe("playoff preview snapshot", () => {
  it("builds East and West seeds from the bundled daily edition table", () => {
    const board = editionPlayoffPreview();
    expect(previewHasSeeds(board)).toBe(true);
    expect(board.source).toBe("edition");
    expect(board.east).toHaveLength(eastStandings.length);
    expect(board.west).toHaveLength(westStandings.length);
    expect(rowBySeed(board.east, 1)?.team).toBe(eastStandings[0]?.team);
    expect(rowBySeed(board.west, 1)?.wins).toBe(westStandings[0]?.wins);
    expect(rowBySeed(board.east, 6)?.gb).toBe(eastStandings.find((row) => row.rank === 6)?.gb);
    expect(rowBySeed(board.west, 10)?.losses).toBe(westStandings.find((row) => row.rank === 10)?.losses);
  });

  it("labels 6-seed and 10-seed cutlines from snapshot games-back values", () => {
    const board = editionPlayoffPreview();
    const sixth = rowBySeed(board.east, 6)!;
    const tenth = rowBySeed(board.west, 10)!;
    expect(cutlineCopy(sixth, 6)).toContain("Playoff cutline");
    expect(cutlineCopy(sixth, 6)).toContain(sixth.name);
    expect(cutlineCopy(sixth, 6)).toContain(`${sixth.gb} ${sixth.gb === "1" ? "game" : "games"} back of the leader`);
    expect(cutlineCopy(tenth, 10)).toContain("Play-In cutline");
    expect(cutlineCopy(tenth, 10)).toContain(tenth.name);
  });

  it("maps a live standings table without inventing clubs", () => {
    const east = Array.from({ length: 10 }, (_, index) =>
      liveRow({
        seed: index + 1,
        team: ["BOS", "NYK", "CLE", "MIL", "ORL", "PHI", "MIA", "IND", "ATL", "CHI"][index]!,
        name: `East ${index + 1}`,
        wins: 40 - index,
        losses: 10 + index,
        gb: index === 0 ? "—" : String(index),
        gbValue: index,
        conf: "east",
      }),
    );
    const west = Array.from({ length: 10 }, (_, index) =>
      liveRow({
        seed: index + 1,
        team: ["OKC", "DEN", "MIN", "DAL", "LAC", "PHX", "SAC", "NOP", "GSW", "LAL"][index]!,
        name: `West ${index + 1}`,
        wins: 41 - index,
        losses: 9 + index,
        gb: index === 0 ? "—" : String(index),
        gbValue: index,
        conf: "west",
      }),
    );
    const live: NbaStandings = {
      seasonLabel: "2026-27",
      east,
      west,
      fetchedAt: Date.UTC(2026, 11, 27, 12, 0),
    };
    const preview = livePlayoffPreview(live);
    expect(preview?.source).toBe("live");
    expect(preview?.sourceLabel).toContain("Live ESPN");
    expect(preview?.east.map((row) => row.team)).toEqual(east.map((row) => row.team));
    expect(rowBySeed(preview!.west, 8)?.wins).toBe(34);
    expect(livePlayoffPreview({ ...live, stale: true })).toBeNull();
  });
});
