// @vitest-environment node
import { describe, expect, it } from "vitest";
import { handlePlayerSeasonRequest } from "./_lib/playerSeasonProxy.js";

const overview = {
  nextGame: { league: { events: [{ season: 2027 }] } },
  statistics: {
    names: ["avgPoints", "avgRebounds", "gamesPlayed"],
    splits: [{ displayName: "Regular Season", stats: ["32.4", "12.4", "25"] }],
  },
  news: [{ headline: "ignore me" }],
};

describe("handlePlayerSeasonRequest", () => {
  it("returns the regular-season split and drops the rest of the overview", async () => {
    const res = await handlePlayerSeasonRequest(new Request("https://hoopsintel.net/api/player-season?id=5104157"), {
      fetchImpl: async () => new Response(JSON.stringify(overview), { status: 200 }),
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.espnId).toBe(5104157);
    expect(body.stats.pts).toBe(32.4);
    expect(body.stats.gp).toBe(25);
    expect(body.news).toBeUndefined();
    expect(res.headers.get("Cache-Control")).toContain("s-maxage=600");
  });

  it("does not invent a line when the id is missing or ESPN fails", async () => {
    const missing = await handlePlayerSeasonRequest(new Request("https://hoopsintel.net/api/player-season"));
    expect(missing.status).toBe(400);

    const down = await handlePlayerSeasonRequest(new Request("https://hoopsintel.net/api/player-season?id=4"), {
      fetchImpl: async () => new Response("nope", { status: 503 }),
    });
    expect(down.status).toBe(503);
    expect(await down.json()).toEqual({ error: "season_stats_unavailable" });
  });
});
