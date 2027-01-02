import { describe, expect, it } from "vitest";
import { lineupData } from "../lib/lineupData";
import { tradeValueData } from "../lib/tradeValueData";
import {
  conferenceSlices,
  displayedTeamRecord,
  editionStandingsSourceLabel,
  editionTeamRecordMap,
  hydrateLeagueRecordCopy,
  hydrateRecordCopy,
  liveStandingsSourceLabel,
  resolveTeamHubRecord,
  resolvedTeamRecordMap,
  teamRecordMap,
  weeklyStaleRecords,
} from "../lib/teamRecords";
import { communityPulseData } from "../lib/communityPulseData";
import { westStandings } from "../lib/pulseData";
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

  it("lets a live ESPN row override the edition snapshot, including Home and Away", () => {
    const live = resolveTeamHubRecord({
      team: "OKC",
      liveBoard: {
        ...board(),
        west: [
          ...board().west,
          {
            seed: 9, team: "OKC", name: "Oklahoma City Thunder", shortName: "Thunder",
            wins: 15, losses: 13, pct: ".536", pctValue: 0.536, gb: "8", gbValue: 8,
            streak: "W1", streakValue: 1, last10: "5-5", home: "8-4", away: "7-9",
            conf: "west", zone: "play-in",
          },
        ],
      },
      edition: {
        team: "OKC", rank: 10, wins: 14, losses: 13, pct: ".519", gb: "8",
        streak: "L1", last10: "5-5", conf: "west",
      },
      editionDate: "December 20, 2026",
    });
    expect(live).toMatchObject({
      record: "15-13",
      winPct: ".536",
      seed: 9,
      streak: "W1",
      last10: "5-5",
      homeRecord: "8-4",
      awayRecord: "7-9",
      source: "live",
    });
    expect(live?.sourceLabel.startsWith("Live ESPN · updated ")).toBe(true);
    expect(liveStandingsSourceLabel(1_700_000_000_000)).toMatch(/^Live ESPN · updated /);
  });

  it("falls back to the edition snapshot only when live standings are missing", () => {
    const fallback = resolveTeamHubRecord({
      team: "MIN",
      liveBoard: null,
      edition: {
        team: "MIN", rank: 4, wins: 20, losses: 9, pct: ".690", gb: "2.5",
        streak: "L2", last10: "7-3", conf: "west",
      },
      editionDate: "December 20, 2026",
    });
    expect(fallback).toMatchObject({
      record: "20-9",
      last10: "7-3",
      homeRecord: "—",
      awayRecord: "—",
      source: "edition",
      sourceLabel: "Edition snapshot · December 20, 2026",
    });
    expect(editionStandingsSourceLabel("December 20, 2026")).toBe("Edition snapshot · December 20, 2026");
    expect(resolveTeamHubRecord({ team: "MIN", liveBoard: null, edition: null })).toBeNull();
  });

  it("builds a live conference slice with Home and Away for the phone hub", () => {
    const slices = conferenceSlices(board(), "west", []);
    expect(slices.find((row) => row.team === "SAS")).toMatchObject({
      rank: 1,
      wins: 23,
      losses: 6,
      home: "11-4",
      away: "12-2",
    });
  });

  it("rewrites stale weekly W-L tokens without touching box-score lines", () => {
    const stale = weeklyStaleRecords();
    const weeklySas = lineupData.teams.find((row) => row.team === "SAS")?.teamRecord ?? "";
    expect(stale.get("SAS")?.has(weeklySas)).toBe(true);
    const wemby = tradeValueData.players.find((row) => row.player === "Victor Wembanyama")?.rationale ?? "";
    expect(wemby).toContain(weeklySas);
    const hydrated = hydrateRecordCopy(wemby, "SAS", "23-6", stale.get("SAS"));
    expect(hydrated).toContain("23-6");
    expect(hydrated).not.toContain(weeklySas);
    expect(hydrated).toContain("soft-tissue injury");
    expect(hydrateRecordCopy(wemby, "SAS", undefined, stale.get("SAS"))).toBe(wemby);
    const surprise = lineupData.biggestSurprise.description;
    expect(surprise.length).toBeGreaterThan(0);
  });

  it("keeps the weekly lineup fallback records available for offline rendering", () => {
    const sas = lineupData.teams.find((row) => row.team === "SAS");
    const mia = lineupData.teams.find((row) => row.team === "MIA");
    expect(sas?.teamRecord).toMatch(/^\d{1,2}-\d{1,2}$/);
    expect(mia?.teamRecord).toMatch(/^\d{1,2}-\d{1,2}$/);
  });

  it("syncs weekly pages to the daily edition standings before live ESPN returns", () => {
    const edition = editionTeamRecordMap();
    const sas = westStandings.find((row) => row.team === "SAS");
    expect(sas).toBeTruthy();
    expect(edition.get("SAS")).toBe(`${sas!.wins}-${sas!.losses}`);
    expect(resolvedTeamRecordMap(null).get("SAS")).toBe(edition.get("SAS"));
    const weeklySas = lineupData.teams.find((row) => row.team === "SAS")?.teamRecord ?? "";
    expect(displayedTeamRecord("SAS", weeklySas, resolvedTeamRecordMap(null))).toBe(edition.get("SAS"));
    const live = resolvedTeamRecordMap(board());
    expect(live.get("SAS")).toBe("23-6");
  });

  it("rewrites unique weekly W-L tokens in league-wide community prose", () => {
    const narrative = communityPulseData.weeklyNarrative;
    const weeklySas = communityPulseData.powerRankings.find((row) => row.team === "SAS")?.record ?? "";
    expect(narrative).toContain(weeklySas);
    const hydrated = hydrateLeagueRecordCopy(narrative, editionTeamRecordMap());
    const liveSas = editionTeamRecordMap().get("SAS");
    expect(liveSas).toBeTruthy();
    expect(hydrated).toContain(liveSas);
    if (liveSas !== weeklySas) expect(hydrated).not.toContain(weeklySas);
  });
});
