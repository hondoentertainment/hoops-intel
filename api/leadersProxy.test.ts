// @vitest-environment node
import { describe, expect, it } from "vitest";
import { handleLeadersRequest, pullEspnLeaders } from "./_lib/leadersProxy.js";

const statistics = {
  season: { year: 2027, type: 2, displayName: "2026-27", name: "Regular Season" },
};

function athleteRow(name: string, value: string) {
  return {
    athlete: { displayName: name, teams: [{ abbreviation: "LAL" }] },
    categories: [
      { name: "general", totals: ["30", value] },
      { name: "offensive", totals: [value, value] },
      { name: "defensive", totals: [value, value] },
    ],
  };
}

function athletePayload(value: string, count = 1) {
  return {
    categories: [
      { name: "general", names: ["gamesPlayed", "avgRebounds"] },
      { name: "offensive", names: ["avgPoints", "avgAssists"] },
      { name: "defensive", names: ["avgSteals", "avgBlocks"] },
    ],
    athletes: Array.from({ length: count }, (_, index) =>
      athleteRow(index === 0 ? "Ada Lovelace" : `Player ${index + 1}`, index === 0 ? value : `${Number(value) - index * 0.1}`),
    ),
  };
}

function fetchImpl(ok = true, options: { count?: number; urls?: string[] } = {}): typeof fetch {
  return (async (input: RequestInfo | URL) => {
    const url = String(input);
    options.urls?.push(url);
    if (!ok) return new Response("no", { status: 503 });
    if (url.includes("/statistics") && !url.includes("byathlete")) {
      return new Response(JSON.stringify(statistics), { status: 200 });
    }
    return new Response(JSON.stringify(athletePayload("12.0", options.count ?? 1)), { status: 200 });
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

  it("asks ESPN for 25 qualified leaders and keeps a 25-row board", async () => {
    const urls: string[] = [];
    const payload = await pullEspnLeaders({ fetchImpl: fetchImpl(true, { count: 25, urls }), now: () => 10 });
    const athleteUrls = urls.filter((url) => url.includes("byathlete"));
    expect(athleteUrls.length).toBeGreaterThan(0);
    expect(athleteUrls.every((url) => url.includes("limit=25"))).toBe(true);
    expect(payload.categories.every((board) => board.leaders.length === 25)).toBe(true);
    expect(payload.categories[0]?.leaders[24]?.name).toBe("Player 25");
  });

  it("ranks tied displayed values with competition ranking", async () => {
    const tied = {
      categories: [
        { name: "general", names: ["gamesPlayed", "avgRebounds"] },
        { name: "offensive", names: ["avgPoints", "avgAssists"] },
        { name: "defensive", names: ["avgSteals", "avgBlocks"] },
      ],
      athletes: [
        athleteRow("Trae Young", "8.9"),
        athleteRow("Davion Mitchell", "8.9"),
        athleteRow("Nikola Jokic", "8.7"),
        athleteRow("Josh Giddey", "8.7"),
      ],
    };
    const fetchTied = (async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/statistics") && !url.includes("byathlete")) {
        return new Response(JSON.stringify(statistics), { status: 200 });
      }
      return new Response(JSON.stringify(tied), { status: 200 });
    }) as typeof fetch;
    const payload = await pullEspnLeaders({ fetchImpl: fetchTied, now: () => 10 });
    expect(payload.categories[0]?.leaders.map((row) => row.rank)).toEqual([1, 1, 3, 3]);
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
