// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";
import { handlePlayerFormRequest, resetPlayerFormProxy } from "./_lib/playerFormProxy.js";

const gamelog = {
  names: ["points", "totalRebounds", "assists"],
  events: {
    "1": { gameDate: "2026-12-15T01:00:00.000Z", atVs: "@", gameResult: "W", opponent: { abbreviation: "CLE" } },
    "2": { gameDate: "2026-12-10T01:00:00.000Z", atVs: "vs", gameResult: "L", opponent: { abbreviation: "SA" } },
  },
  seasonTypes: [
    {
      displayName: "2026-27 Preseason",
      categories: [{ type: "event", events: [{ eventId: "9", stats: ["40", "10", "10"] }] }],
    },
    {
      displayName: "2026-27 Regular Season",
      categories: [
        {
          type: "event",
          events: [
            { eventId: "1", stats: ["39", "12", "1"] },
            { eventId: "2", stats: ["22", "8", "4"] },
          ],
        },
      ],
    },
  ],
};

describe("handlePlayerFormRequest", () => {
  beforeEach(() => resetPlayerFormProxy());

  it("returns counted regular-season games and drops preseason", async () => {
    const res = await handlePlayerFormRequest(new Request("https://hoopsintel.net/api/player-form?id=5104157"), {
      now: () => 100,
      fetchImpl: async (input) => {
        expect(String(input)).toContain("/5104157/gamelog");
        return new Response(JSON.stringify(gamelog), { status: 200 });
      },
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.seasonLabel).toBe("2026-27");
    expect(body.games).toHaveLength(2);
    expect(body.games[1]).toMatchObject({ opponent: "CLE", pts: 39, home: false, result: "W" });
    expect(body.games[0].opponent).toBe("SAS");
    expect(body.filters).toBeUndefined();
  });

  it("does not invent a log when ESPN fails", async () => {
    const missing = await handlePlayerFormRequest(new Request("https://hoopsintel.net/api/player-form"));
    expect(missing.status).toBe(400);
    const down = await handlePlayerFormRequest(new Request("https://hoopsintel.net/api/player-form?id=4"), {
      fetchImpl: async () => new Response("nope", { status: 503 }),
    });
    expect(down.status).toBe(503);
    expect(await down.json()).toEqual({ error: "game_log_unavailable" });
  });
});
