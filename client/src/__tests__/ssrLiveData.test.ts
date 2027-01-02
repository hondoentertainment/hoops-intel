import { describe, expect, it } from "vitest";
import { buildPlayerDeskModel } from "../lib/playerDeskTake";
import { resolvePlayerAvailability, resolveTeamInjuries } from "../lib/playerAvailability";
import {
  emptySsrLiveSnapshot,
  hydrateSsrLiveFromDocument,
  peekSsrForm,
  peekSsrHealth,
  peekSsrSchedule,
  peekSsrSeason,
  peekSsrStandings,
  peekSsrTeamResults,
  resetSsrLiveSnapshot,
  serializeSsrLiveSnapshot,
  setSsrLiveSnapshot,
  ssrLiveScriptTag,
  SSR_LIVE_SCRIPT_ID,
} from "../lib/ssrLiveData";
import type { PlayerHealthPayload } from "../lib/playerHealth";
import { snapshotForRoute, type SsrLiveCatalog } from "../lib/ssrLiveFetch";

const health: PlayerHealthPayload = {
  updatedAt: "2026-12-21T01:25:02.604Z",
  requestedDate: "20261221",
  slateDate: "20261221",
  slateNotice: null,
  games: [],
  summary: {
    totalActive: 1,
    healthy: 0,
    listed: 1,
    out: 1,
    dayToDay: 0,
    statusCounts: { Out: 1 },
    injuryTypeCounts: { Knee: 1 },
  },
  teams: [],
  players: [
    {
      id: "4594268",
      name: "Anthony Edwards",
      slug: "anthony-edwards",
      teamAbbr: "MIN",
      teamName: "Minnesota Timberwolves",
      conference: "West",
      position: "G",
      status: "Out",
      injuryType: "Knee",
      shortComment: "Knee procedure.",
      returnDate: "2026-12-21",
    },
  ],
  warnings: [],
};

describe("SSR live snapshot", () => {
  it("seeds availability, season lines, and game logs without a loading placeholder", () => {
    setSsrLiveSnapshot({
      ...emptySsrLiveSnapshot(),
      health,
      healthAttempted: true,
      healthFailed: false,
      form: {
        "4594268": {
          espnId: 4594268,
          seasonLabel: "2026-27",
          games: [{ date: "2026-10-26", opponent: "CLE", home: false, result: "L", pts: 47, reb: 4, ast: 4 }],
        },
      },
      formFailed: {},
      season: {
        "4594268": {
          espnId: 4594268,
          split: "Regular Season",
          seasonLabel: "2026-27",
          stats: {
            pts: 33.3,
            reb: 4.8,
            ast: 3.5,
            stl: 2,
            blk: 0.8,
            to: 3.5,
            min: 33.8,
            fg: 48.1,
            tp: 40,
            ft: 75,
            gp: 4,
            pf: 2,
          },
        },
      },
      seasonFailed: {},
      teamResults: {
        MIN: {
          team: "MIN",
          seasonLabel: "2026-27",
          games: [{ date: "2026-12-19", opponent: "LAL", home: true, teamScore: 108, oppScore: 120, win: false }],
        },
      },
      teamResultsFailed: {},
    });

    expect(peekSsrHealth()).toMatchObject({ loading: false, error: null });
    expect(peekSsrForm(4594268).status).toBe("ready");
    expect(peekSsrSeason(4594268).payload?.stats?.pts).toBe(33.3);
    expect(peekSsrTeamResults("MIN").payload?.games).toHaveLength(1);

    const availability = resolvePlayerAvailability({
      name: "Anthony Edwards",
      slug: "anthony-edwards",
      espnId: 4594268,
      team: "MIN",
      onLiveDesk: true,
      live: peekSsrHealth().data,
      liveLoading: peekSsrHealth().loading,
      liveFailed: Boolean(peekSsrHealth().error),
    });
    expect(availability).toMatchObject({ kind: "listed", label: "Out", source: "live" });

    const injuries = resolveTeamInjuries({
      team: "MIN",
      morning: [],
      live: peekSsrHealth().data,
      liveLoading: peekSsrHealth().loading,
      liveFailed: Boolean(peekSsrHealth().error),
    });
    expect(injuries.source).toBe("live");
    expect(injuries.rows.map((row) => row.player)).toEqual(["Anthony Edwards"]);

    const desk = buildPlayerDeskModel({
      name: "Anthony Edwards",
      pulse: null,
      injury: { status: "Out", injury: "Knee", source: "live" },
      formStatus: "ready",
      games: peekSsrForm(4594268).payload?.games ?? [],
      formSeasonLabel: "2026-27",
      seasonStatus: "ready",
      season: peekSsrSeason(4594268).payload?.stats ?? null,
      seasonLabel: "2026-27",
    });
    expect(desk.paragraphs.join(" ")).not.toContain("Checking the ESPN game log");
    expect(desk.paragraphs.join(" ")).toContain("33.3 points");
    expect(desk.log[0]?.detail).toContain("47.0 points");
  });

  it("falls back cleanly when the live pull failed", () => {
    setSsrLiveSnapshot({
      ...emptySsrLiveSnapshot(),
      health: null,
      healthAttempted: true,
      healthFailed: true,
      formFailed: { "4594268": true },
      seasonFailed: { "4594268": true },
      teamResultsFailed: { MIN: true },
      standingsAttempted: true,
      standingsFailed: true,
      scheduleAttempted: true,
      scheduleFailed: true,
    });
    expect(peekSsrHealth()).toEqual({
      data: null,
      loading: false,
      error: "Live player health is unavailable",
    });
    expect(peekSsrForm(4594268).status).toBe("error");
    expect(peekSsrSeason(4594268).status).toBe("error");
    expect(peekSsrTeamResults("MIN").status).toBe("error");
    expect(peekSsrStandings()).toEqual({
      data: null,
      loading: false,
      error: "Live standings are unavailable",
    });
    expect(peekSsrSchedule().status).toBe("error");
  });

  it("reads the baked JSON from the document for hydration", () => {
    const snapshot = {
      ...emptySsrLiveSnapshot(),
      health,
      healthAttempted: true,
      healthFailed: false,
    };
    document.body.innerHTML = ssrLiveScriptTag(snapshot);
    resetSsrLiveSnapshot();
    expect(peekSsrHealth().loading).toBe(true);
    hydrateSsrLiveFromDocument();
    expect(document.getElementById(SSR_LIVE_SCRIPT_ID)).toBeTruthy();
    expect(peekSsrHealth().data?.players[0]?.name).toBe("Anthony Edwards");
    expect(serializeSsrLiveSnapshot(snapshot)).not.toContain("<");
  });

  it("keeps the full health roster so later team pages are not scoped to the first club", () => {
    const lakers = {
      ...health.players[0]!,
      id: "3945274",
      name: "Luka Doncic",
      slug: "luka-doncic",
      teamAbbr: "LAL",
      teamName: "Los Angeles Lakers",
      status: "Day-to-Day" as const,
      injuryType: "Calf",
    };
    const catalog: SsrLiveCatalog = {
      health: { ...health, players: [...health.players, lakers] },
      healthAttempted: true,
      healthFailed: false,
      form: new Map(),
      season: new Map(),
      teamResults: new Map(),
      standings: null,
      standingsAttempted: true,
      standingsFailed: true,
      schedule: null,
      scheduleAttempted: true,
      scheduleFailed: true,
    };
    const min = snapshotForRoute("/team/min", catalog);
    const directory = snapshotForRoute("/players", catalog);
    const standings = snapshotForRoute("/standings", catalog);
    const community = snapshotForRoute("/community-pulse", catalog);
    const tradeValue = snapshotForRoute("/trade-value", catalog);
    const lineups = snapshotForRoute("/lineups", catalog);
    expect(directory.health?.players).toHaveLength(2);
    const injuryReport = snapshotForRoute("/injuries", catalog);
    expect(injuryReport.health?.players).toHaveLength(2);
    expect(injuryReport.standingsAttempted).toBe(false);
    expect(directory.healthAttempted).toBe(true);
    expect(standings.standingsAttempted).toBe(true);
    expect(community.standingsAttempted).toBe(true);
    expect(tradeValue.standingsAttempted).toBe(true);
    expect(lineups.standingsAttempted).toBe(true);
    expect(standings.standingsFailed).toBe(true);
    expect(standings.standings).toBeNull();
    expect(min.health?.players.map((player) => player.teamAbbr).sort()).toEqual(["LAL", "MIN"]);
    const injuries = resolveTeamInjuries({
      team: "LAL",
      morning: [],
      live: min.health,
      liveLoading: false,
      liveFailed: false,
    });
    expect(injuries.source).toBe("live");
    expect(injuries.rows.map((row) => row.player)).toEqual(["Luka Doncic"]);
  });
});
