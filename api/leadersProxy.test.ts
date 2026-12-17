// @vitest-environment node
import { describe, expect, it } from "vitest";
import { handleLeadersRequest, pullEspnLeaders } from "./_lib/leadersProxy.js";

const statistics = {
  season: { year: 2027, type: 2, displayName: "2026-27", name: "Regular Season" },
};

function athletePayload(value: string) {
  return {
    categories: [
      { name: "general", names: ["gamesPlayed", "avgRebounds"] },
      { name: "offensive", names: ["avgPoints", "avgAssists"] },
      { name: "defensive", names: ["avgSteals", "avgBlocks"] },
    ],
    athletes: [
      {
        athlete: { displayName: "Ada Lovelace", teams: [{ abbreviation: "LAL" }] },
        categories: [
          { name: "general", totals: ["30", value] },
          { name: "offensive", totals: [value, value] },
          { name: "defensive", totals: [value, value] },
        ],
      },
    ],
  };
}

function fetchImpl(ok = true): typeof fetch {
  return (async (input: RequestInfo | URL) => {
    const url = String(input);
    if (!ok) return new Response("no", { status: 503 });
    if (url.includes("/statistics") && !url.includes("byathlete")) {
      return new Response(JSON.stringify(statistics), { status: 200 });
    }
    return new Response(JSON.stringify(athletePayload("12.0")), { status: 200 });
  }) as typeof fetch;
}

describe("leaders proxy", () => {
  it("returns qualified boards labeled by ESPN", async () => {
    const payload = await pullEspnLeaders({ fetchImpl: fetchImpl(), now: () => 10 });
    expect(payload.seasonLabel).toBe("2026-27");
    expect(payload.qualified).toBe(true);
    expect(payload.categories.length).toBeGreaterThan(0);
    expect(payload.categories.every((board) => board.leaders[0]?.name === "Ada Lovelace")).toBe(true);
  });

  it("answers 503 when ESPN does not label a season", async () => {
    const response = await handleLeadersRequest(new Request("https://hoopsintel.net/api/leaders"), {
      fetchImpl: fetchImpl(false),
    });
    expect(response.status).toBe(503);
    const body = (await response.json()) as { error?: string; categories?: unknown };
    expect(body.error).toMatch(/ESPN/);
    expect(body.categories).toBeUndefined();
  });

  it("rejects non-GET", async () => {
    const response = await handleLeadersRequest(new Request("https://hoopsintel.net/api/leaders", { method: "POST" }));
    expect(response.status).toBe(405);
  });
});
