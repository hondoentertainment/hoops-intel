// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";
import { handlePlayerHealthRequest, resetPlayerHealthProxy } from "./_lib/playerHealthProxy.js";
import {
  mergePlayerHealth,
  parseEspnInjuries,
  parseEspnTeams,
  PLAYER_HEALTH_CACHE_CONTROL,
} from "../client/src/lib/playerHealth.js";

const TEAMS_DOC = {
  sports: [
    {
      leagues: [
        {
          teams: [
            { team: { id: "1", abbreviation: "ATL", displayName: "Atlanta Hawks" } },
            { team: { id: "2", abbreviation: "BOS", displayName: "Boston Celtics" } },
            { team: { id: "17", abbreviation: "BKN", displayName: "Brooklyn Nets" } },
          ],
        },
      ],
    },
  ],
};

function roster(players: Array<{ id: string; name: string; pos?: string; injury?: string }>) {
  return {
    athletes: players.map((player) => ({
      id: player.id,
      displayName: player.name,
      position: { abbreviation: player.pos ?? "G" },
      injuries: player.injury ? [{ status: player.injury }] : [],
    })),
  };
}

const INJURIES_DOC = {
  injuries: [
    {
      displayName: "Atlanta Hawks",
      injuries: [
        {
          status: "Out",
          shortComment: "Young is out with a knee sprain.",
          details: { type: "Knee", returnDate: "2026-12-28" },
          athlete: {
            displayName: "Trae Young",
            links: [{ href: "https://www.espn.com/nba/player/_/id/101/trae-young" }],
          },
        },
      ],
    },
    {
      displayName: "Boston Celtics",
      injuries: [
        {
          status: "Day-To-Day",
          shortComment: "Tatum is questionable.",
          details: { type: "Ankle", returnDate: "2026-12-21" },
          athlete: {
            displayName: "Jayson Tatum",
            links: [{ href: "https://www.espn.com/nba/player/_/id/202/jayson-tatum" }],
          },
        },
      ],
    },
  ],
};

const SCOREBOARD = {
  events: [
    {
      id: "401",
      date: "2026-12-20T20:00Z",
      competitions: [
        {
          status: { type: { shortDetail: "7:00 PM ET" } },
          broadcasts: [{ names: ["ESPN"] }],
          competitors: [
            { homeAway: "home", team: { abbreviation: "BOS" } },
            { homeAway: "away", team: { abbreviation: "ATL" } },
          ],
        },
      ],
    },
  ],
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

describe("player-health merger", () => {
  it("canonicalizes ESPN abbreviations and merges roster plus injury rows", () => {
    const teams = parseEspnTeams(TEAMS_DOC);
    expect(teams.map((team) => team.abbr)).toEqual(["ATL", "BOS", "BRK"]);
    const injuries = parseEspnInjuries(INJURIES_DOC, teams);
    expect(injuries[0]?.id).toBe("101");
    expect(injuries[1]?.status).toBe("Day-to-Day");

    const payload = mergePlayerHealth({
      teams,
      rosters: {
        "1": roster([
          { id: "101", name: "Trae Young", injury: "Out" },
          { id: "102", name: "Dyson Daniels" },
        ]),
        "2": roster([
          { id: "202", name: "Jayson Tatum" },
          { id: "203", name: "Jaylen Brown" },
        ]),
        "17": roster([{ id: "301", name: "Cam Thomas" }]),
      },
      injuries: INJURIES_DOC,
      scoreboard: SCOREBOARD,
      requestedDate: "20261220",
      slateDate: "20261220",
      updatedAt: "2026-12-20T18:00:00.000Z",
    });

    expect(payload.updatedAt).toBe("2026-12-20T18:00:00.000Z");
    expect(payload.summary.totalActive).toBe(5);
    expect(payload.summary.listed).toBe(2);
    expect(payload.summary.out).toBe(1);
    expect(payload.summary.dayToDay).toBe(1);
    expect(payload.summary.healthy).toBe(3);
    expect(payload.summary.injuryTypeCounts.Knee).toBe(1);
    expect(payload.games).toHaveLength(1);
    expect(payload.games[0]?.id).toBe("ATL-BOS-20261220");
    expect(payload.games[0]?.away.outCount).toBe(1);
    expect(payload.games[0]?.home.dtdCount).toBe(1);
    expect(payload.games[0]?.away.listedPlayers[0]?.slug).toBe("trae-young");
    expect(payload.games[0]?.home.healthyPlayers.map((player) => player.name)).toEqual(["Jaylen Brown"]);
    expect(payload.teams.find((team) => team.abbr === "ATL")?.availabilityPct).toBe(50);
    expect(payload.players.find((player) => player.name === "Trae Young")?.returnDate).toBe("2026-12-28");
  });

  it("keeps a team when one roster document is missing", () => {
    const teams = parseEspnTeams(TEAMS_DOC);
    const payload = mergePlayerHealth({
      teams,
      rosters: {
        "1": roster([{ id: "101", name: "Trae Young" }]),
        "2": roster([{ id: "202", name: "Jayson Tatum" }]),
      },
      injuries: { injuries: [] },
      scoreboard: { events: [] },
      requestedDate: "20261220",
      slateDate: "20261220",
    });
    expect(payload.warnings.some((warning) => warning.includes("BRK"))).toBe(true);
    expect(payload.players).toHaveLength(2);
    expect(payload.games).toEqual([]);
  });
});

describe("handlePlayerHealthRequest", () => {
  beforeEach(() => {
    resetPlayerHealthProxy();
  });

  it("returns cached structured JSON and falls forward when the requested date is empty", async () => {
    const fetchImpl: typeof fetch = async (input) => {
      const url = String(input);
      if (url.endsWith("/teams")) return jsonResponse(TEAMS_DOC);
      if (url.endsWith("/injuries")) return jsonResponse(INJURIES_DOC);
      if (url.includes("/teams/1/roster")) {
        return jsonResponse(roster([{ id: "101", name: "Trae Young" }, { id: "102", name: "Dyson Daniels" }]));
      }
      if (url.includes("/teams/2/roster")) {
        return jsonResponse(roster([{ id: "202", name: "Jayson Tatum" }, { id: "203", name: "Jaylen Brown" }]));
      }
      if (url.includes("/teams/17/roster")) return jsonResponse(roster([{ id: "301", name: "Cam Thomas" }]));
      if (url.includes("dates=20260715")) return jsonResponse({ events: [] });
      if (url.includes("dates=20260716")) return jsonResponse(SCOREBOARD);
      if (url.includes("/scoreboard")) return jsonResponse(SCOREBOARD);
      return jsonResponse({ error: "missing" }, 404);
    };

    const response = await handlePlayerHealthRequest(new Request("https://hoopsintel.net/api/player-health?date=20260715"), {
      fetchImpl,
      now: () => new Date("2026-07-15T16:00:00.000Z"),
    });
    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe(PLAYER_HEALTH_CACHE_CONTROL);
    const body = await response.json();
    expect(body.requestedDate).toBe("20260715");
    expect(body.slateDate).toBe("20260716");
    expect(body.slateNotice).toMatch(/No NBA games/);
    expect(body.games[0]?.id).toBe("ATL-BOS-20260716");
    expect(body.summary.totalActive).toBe(5);

    const cached = await handlePlayerHealthRequest(new Request("https://hoopsintel.net/api/player-health?date=20260715"), {
      fetchImpl: async () => {
        throw new Error("should use memory cache");
      },
      now: () => new Date("2026-07-15T16:00:30.000Z"),
    });
    expect(cached.status).toBe(200);
  });

  it("degrades when the injury feed fails and still returns roster players", async () => {
    const fetchImpl: typeof fetch = async (input) => {
      const url = String(input);
      if (url.endsWith("/teams")) return jsonResponse(TEAMS_DOC);
      if (url.endsWith("/injuries")) return jsonResponse({ error: "down" }, 503);
      if (url.includes("/roster")) return jsonResponse(roster([{ id: "1", name: "Available Player" }]));
      if (url.includes("/scoreboard")) return jsonResponse(SCOREBOARD);
      return jsonResponse({}, 404);
    };
    const response = await handlePlayerHealthRequest(new Request("https://hoopsintel.net/api/player-health?date=20261220"), {
      fetchImpl,
      now: () => new Date("2026-12-20T16:00:00.000Z"),
    });
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.warnings).toContain("Injury feed unavailable");
    expect(body.players.length).toBeGreaterThan(0);
    expect(body.summary.listed).toBe(0);
  });

  it("rejects non-GET methods", async () => {
    const response = await handlePlayerHealthRequest(new Request("https://hoopsintel.net/api/player-health", { method: "POST" }));
    expect(response.status).toBe(405);
  });
});
