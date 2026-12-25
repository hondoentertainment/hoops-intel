// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import handler from "./og";
import { resetPlayerHealthProxy } from "./_lib/playerHealthProxy.js";
import {
  cardHasRealData,
  playerHealthCardModel,
  repoPlayerHealthCardModel,
} from "../client/src/lib/ogCards";
import { decodePng, isPng, pngSize } from "../client/src/lib/ogRaster";
import { injuryUpdates } from "../client/src/lib/pulseData";
import { publishedGamePreviews as gamePreviews } from "../client/src/lib/publishedGamePreviews";
import type { PlayerHealthPayload } from "../client/src/lib/playerHealth";

const PAYLOAD: PlayerHealthPayload = {
  updatedAt: "2026-12-20T18:00:00.000Z",
  requestedDate: "20261220",
  slateDate: "20261220",
  slateNotice: null,
  warnings: [],
  summary: {
    totalActive: 4,
    healthy: 2,
    listed: 2,
    out: 1,
    dayToDay: 1,
    statusCounts: { Healthy: 2, Out: 1, "Day-to-Day": 1 },
    injuryTypeCounts: { Knee: 1, Ankle: 1 },
  },
  teams: [],
  players: [
    {
      id: "101",
      name: "Trae Young",
      slug: "trae-young",
      teamAbbr: "ATL",
      teamName: "Atlanta Hawks",
      conference: "East",
      position: "G",
      status: "Out",
      injuryType: "Knee",
      shortComment: "Young is out.",
      returnDate: "2026-12-28",
    },
  ],
  games: [
    {
      id: "ATL-BOS-20261220",
      espnId: "401",
      status: "7:00 PM ET",
      tipoff: "2026-12-20T20:00:00.000Z",
      broadcast: "ESPN",
      away: {
        abbr: "ATL",
        name: "Atlanta Hawks",
        conference: "East",
        healthyCount: 1,
        injuredCount: 1,
        outCount: 1,
        dtdCount: 0,
        listedPlayers: [],
        healthyPlayers: [],
      },
      home: {
        abbr: "BOS",
        name: "Boston Celtics",
        conference: "East",
        healthyCount: 1,
        injuredCount: 1,
        outCount: 0,
        dtdCount: 1,
        listedPlayers: [],
        healthyPlayers: [],
      },
    },
  ],
};

const TEAMS_DOC = {
  sports: [
    {
      leagues: [
        {
          teams: [
            { team: { id: "1", abbreviation: "ATL", displayName: "Atlanta Hawks" } },
            { team: { id: "2", abbreviation: "BOS", displayName: "Boston Celtics" } },
          ],
        },
      ],
    },
  ],
};

function roster(players: Array<{ id: string; name: string }>) {
  return {
    athletes: players.map((player) => ({
      id: player.id,
      displayName: player.name,
      position: { abbreviation: "G" },
    })),
  };
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

async function pngFrom(url: string) {
  const res = await handler(new Request(url));
  const bytes = new Uint8Array(await res.arrayBuffer());
  return { res, bytes };
}

describe("player-health OG card", () => {
  beforeEach(() => {
    resetPlayerHealthProxy();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    resetPlayerHealthProxy();
  });

  it("builds a slate card from live player-health counts", () => {
    const model = playerHealthCardModel(PAYLOAD);
    expect(cardHasRealData(model)).toBe(true);
    expect(model.kicker).toBe("PLAYER HEALTH");
    expect(model.title).toBe("ATL at BOS");
    expect(model.meta).toContain("4 active");
    expect(model.meta).toContain("2 listed");
    expect(model.lines[0]?.text).toContain("ATL 1 out · 0 DTD");
    expect(model.lines[0]?.text).toContain("BOS 0 out · 1 DTD");
    expect(model.footer).toBe("hoopsintel.net/player-health");
    expect(model.dense).toBe(true);
  });

  it("falls back to the published slate and injury wire without inventing roster totals", () => {
    const model = repoPlayerHealthCardModel("2026-12-20");
    expect(cardHasRealData(model)).toBe(true);
    expect(model.meta).toContain(`${injuryUpdates.length} listed`);
    expect(model.meta).not.toMatch(/\d+ active/);
    if (gamePreviews[0]) {
      expect(model.title).toBe(`${gamePreviews[0].awayTeam} at ${gamePreviews[0].homeTeam}`);
      expect(model.lines[0]?.text).toContain(gamePreviews[0].awayTeam);
    } else {
      expect(model.title).toBe("Tonight's slate health");
      expect(model.lines[0]?.text).toContain("no games on tonight's slate");
      expect(model.teams).toEqual([]);
    }
  });

  it("does not relabel the published fallback slate with a different requested date", () => {
    const model = repoPlayerHealthCardModel("2099-12-31");
    expect(model.meta).toContain("live data for");
    expect(model.meta).toContain("unavailable");
    expect(model.meta).not.toMatch(/^Thu, Dec 31, 2099/);
    if (gamePreviews[0]) {
      expect(model.lines[0]?.text).toContain(gamePreviews[0].awayTeam);
    }
  });

  it("renders a 1200x630 PNG from live ESPN player-health data", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo) => {
        const url = String(input);
        if (url.includes("/teams/1/roster")) {
          return jsonResponse(roster([{ id: "101", name: "Trae Young" }, { id: "102", name: "Dyson Daniels" }]));
        }
        if (url.includes("/teams/2/roster")) {
          return jsonResponse(roster([{ id: "202", name: "Jayson Tatum" }, { id: "203", name: "Jaylen Brown" }]));
        }
        if (url.includes("/injuries")) {
          return jsonResponse({
            injuries: [
              {
                displayName: "Atlanta Hawks",
                injuries: [
                  {
                    status: "Out",
                    shortComment: "Young is out.",
                    details: { type: "Knee" },
                    athlete: { displayName: "Trae Young", id: "101" },
                  },
                ],
              },
              {
                displayName: "Boston Celtics",
                injuries: [
                  {
                    status: "Day-To-Day",
                    shortComment: "Tatum is questionable.",
                    details: { type: "Ankle" },
                    athlete: { displayName: "Jayson Tatum", id: "202" },
                  },
                ],
              },
            ],
          });
        }
        if (url.includes("scoreboard")) {
          return jsonResponse({
            events: [
              {
                id: "401",
                date: "2026-12-20T20:00Z",
                competitions: [
                  {
                    status: { type: { shortDetail: "7:00 PM ET" } },
                    competitors: [
                      { homeAway: "home", team: { abbreviation: "BOS" } },
                      { homeAway: "away", team: { abbreviation: "ATL" } },
                    ],
                  },
                ],
              },
            ],
          });
        }
        if (url.includes("/teams")) return jsonResponse(TEAMS_DOC);
        return new Response("missing", { status: 404 });
      }),
    );

    const { res, bytes } = await pngFrom("https://hoopsintel.net/api/og?type=player-health&date=2026-12-20");
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("image/png");
    expect(isPng(bytes)).toBe(true);
    expect(pngSize(bytes)).toEqual({ width: 1200, height: 630 });
    expect(bytes.length).toBeGreaterThan(8000);
    const raster = await decodePng(bytes);
    expect(raster).toBeTruthy();
  }, 15000);

  it("still returns a PNG when the live player-health pull fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("nope", { status: 503 })),
    );
    const { res, bytes } = await pngFrom("https://hoopsintel.net/api/og?type=player-health&date=2026-12-20");
    expect(res.status).toBe(200);
    expect(isPng(bytes)).toBe(true);
    expect(pngSize(bytes)).toEqual({ width: 1200, height: 630 });
  }, 15000);
});
