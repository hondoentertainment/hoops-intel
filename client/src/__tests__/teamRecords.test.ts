import { describe, expect, it } from "vitest";
import { lineupData } from "../lib/lineupData";
import { tradeValueData } from "../lib/tradeValueData";
import {
  displayedTeamRecord,
  hydrateRecordCopy,
  teamRecordMap,
  weeklyStaleRecords,
} from "../lib/teamRecords";
import type { NbaStandings } from "../lib/standings";

function board(): NbaStandings {
  return {
    seasonLabel: "2026-27",
    fetchedAt: 1,
    east: [
      {
        seed: 1, team: "BOS", name: "Boston Celtics", shortName: "Celtics",
        wins: 20, losses: 8, pct: ".714", pctValue: 0.714, gb: "—", gbValue: 0,
        streak: "W8", streakValue: 8, last10: "8-2", home: "10-2", away: "10-6",
        conf: "east", zone: "playoff",
      },
      {
        seed: 15, team: "MIL", name: "Milwaukee Bucks", shortName: "Bucks",
        wins: 5, losses: 24, pct: ".172", pctValue: 0.172, gb: "15.5", gbValue: 15.5,
        streak: "L6", streakValue: -6, last10: "3-7", home: "4-11", away: "1-13",
        conf: "east", zone: "out",
      },
    ],
    west: [
      {
        seed: 1, team: "SAS", name: "San Antonio Spurs", shortName: "Spurs",
        wins: 23, losses: 6, pct: ".793", pctValue: 0.793, gb: "—", gbValue: 0,
        streak: "L1", streakValue: -1, last10: "8-2", home: "11-4", away: "12-2",
        conf: "west", zone: "playoff",
      },
      {
        seed: 3, team: "HOU", name: "Houston Rockets", shortName: "Rockets",
        wins: 21, losses: 7, pct: ".750", pctValue: 0.75, gb: "1.5", gbValue: 1.5,
        streak: "W2", streakValue: 2, last10: "8-2", home: "14-2", away: "7-5",
        conf: "west", zone: "playoff",
      },
    ],
  };
}

describe("standings-backed team records", () => {
  it("maps live standings onto W-L labels and falls back when the board is missing", () => {
    const live = teamRecordMap(board());
    expect(live.get("SAS")).toBe("23-6");
    expect(live.get("BOS")).toBe("20-8");
    expect(live.get("HOU")).toBe("21-7");
    expect(live.get("MIL")).toBe("5-24");
    expect(displayedTeamRecord("SAS", "21-5", live)).toBe("23-6");
    expect(displayedTeamRecord("SAS", "21-5", new Map())).toBe("21-5");
    expect(displayedTeamRecord("SA", "21-5", live)).toBe("23-6");
  });

  it("rewrites stale weekly W-L tokens without touching box-score lines", () => {
    const stale = weeklyStaleRecords();
    expect(stale.get("SAS")?.has("21-5")).toBe(true);
    const wemby = tradeValueData.players.find((row) => row.player === "Victor Wembanyama")?.rationale ?? "";
    expect(wemby).toContain("21-5");
    const hydrated = hydrateRecordCopy(wemby, "SAS", "23-6", stale.get("SAS"));
    expect(hydrated).toContain("23-6");
    expect(hydrated).not.toContain("21-5");
    expect(hydrated).toContain("46-15-8-3-3");
    expect(hydrateRecordCopy(wemby, "SAS", undefined, stale.get("SAS"))).toBe(wemby);
    const surprise = lineupData.biggestSurprise.description;
    expect(surprise).toContain("10-15");
    expect(hydrateRecordCopy(surprise, "IND", "11-16", stale.get("IND"))).toContain("11-16");
    expect(hydrateRecordCopy(surprise, "IND", "11-16", stale.get("IND"))).not.toContain("10-15");
  });

  it("keeps the weekly lineup fallback records available for offline rendering", () => {
    const sas = lineupData.teams.find((row) => row.team === "SAS");
    const mil = lineupData.teams.find((row) => row.team === "MIL");
    expect(sas?.teamRecord).toBe("21-5");
    expect(mil?.teamRecord).toBe("11-14");
  });
});
