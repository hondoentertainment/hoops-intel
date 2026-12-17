// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";
import { handleAwardRacesRequest, resetAwardRacesProxy } from "./_lib/awardRacesProxy.js";

const EAST = ["BOS", "PHI", "DET", "ATL", "MIA", "NY", "CLE", "TOR", "ORL", "IND", "CHA", "WSH", "BKN", "CHI", "MIL"];
const WEST = ["SA", "LAL", "HOU", "POR", "MIN", "MEM", "GS", "OKC", "DEN", "DAL", "PHX", "NO", "LAC", "SAC", "UTAH"];

function standings() {
  const conference = (name: string, abbrs: string[]) => ({
    name,
    abbreviation: name.startsWith("Eastern") ? "East" : "West",
    standings: {
      entries: abbrs.map((abbr, index) => ({
        team: { abbreviation: abbr },
        stats: [
          { name: "wins", value: 20 - index },
          { name: "losses", value: 8 },
          { name: "differential", value: 1 },
          { name: "Last Ten Games", displayValue: "6-4" },
        ],
      })),
    },
  });
  return { season: { displayName: "2026-27" }, children: [conference("Eastern Conference", EAST), conference("Western Conference", WEST)] };
}

function stats() {
  return {
    pagination: { pages: 1 },
    categories: [
      { name: "general", names: ["gamesPlayed", "avgRebounds"] },
      { name: "offensive", names: ["avgPoints", "avgAssists", "avgTurnovers"] },
      { name: "defensive", names: ["avgSteals", "avgBlocks"] },
    ],
    athletes: [
      {
        athlete: { id: "rook", displayName: "Rookie One", teams: [{ abbreviation: "MIL" }] },
        categories: [
          { name: "general", values: [15, 4] },
          { name: "offensive", values: [16, 4, 2] },
          { name: "defensive", values: [1, 0.4] },
        ],
      },
      {
        athlete: { id: "vet", displayName: "Veteran One", teams: [{ abbreviation: "SA" }] },
        categories: [
          { name: "general", values: [22, 8] },
          { name: "offensive", values: [28, 6, 3] },
          { name: "defensive", values: [1.2, 1] },
        ],
      },
    ],
  };
}

function teams() {
  return {
    sports: [
      {
        leagues: [
          {
            teams: Array.from({ length: 30 }, (_, index) => ({ team: { id: String(index + 1), abbreviation: "BOS" } })),
          },
        ],
      },
    ],
  };
}

describe("handleAwardRacesRequest", () => {
  beforeEach(() => resetAwardRacesProxy());

  it("joins qualified stats to roster experience and team records", async () => {
    const response = await handleAwardRacesRequest(new Request("https://hoopsintel.net/api/award-races"), {
      now: () => 5_000,
      fetchImpl: async (url) => {
        const target = String(url);
        if (target.includes("standings")) return new Response(JSON.stringify(standings()), { status: 200 });
        if (target.includes("byathlete")) return new Response(JSON.stringify(stats()), { status: 200 });
        if (target.includes("/roster")) {
          return new Response(
            JSON.stringify({
              athletes: [
                { id: "rook", experience: { years: 0 } },
                { id: "vet", experience: { years: 6 } },
              ],
            }),
            { status: 200 },
          );
        }
        if (target.includes("/teams")) return new Response(JSON.stringify(teams()), { status: 200 });
        return new Response("missing", { status: 404 });
      },
    });
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.ok).toBe(true);
    expect(body.rookieRosterComplete).toBe(true);
    expect(body.seasonLabel).toBe("2026-27");
    const rookie = body.players.find((row: { id: string }) => row.id === "rook");
    const veteran = body.players.find((row: { id: string }) => row.id === "vet");
    expect(rookie).toMatchObject({ experienceYears: 0, team: "MIL", ppg: 16 });
    expect(veteran).toMatchObject({ experienceYears: 6, team: "SAS" });
    expect(body.winPct.MIL).toBeGreaterThan(0);
    expect(body.winPct.SAS).toBeGreaterThan(body.winPct.MIL);
  });

  it("holds the rookie race when a qualified player has no roster experience", async () => {
    const response = await handleAwardRacesRequest(new Request("https://hoopsintel.net/api/award-races"), {
      now: () => 7_000,
      fetchImpl: async (url) => {
        const target = String(url);
        if (target.includes("standings")) return new Response(JSON.stringify(standings()), { status: 200 });
        if (target.includes("byathlete")) return new Response(JSON.stringify(stats()), { status: 200 });
        if (target.includes("/roster")) {
          return new Response(JSON.stringify({ athletes: [{ id: "vet", experience: { years: 6 } }] }), { status: 200 });
        }
        if (target.includes("/teams")) return new Response(JSON.stringify(teams()), { status: 200 });
        return new Response("missing", { status: 404 });
      },
    });
    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    const body = await response.json();
    expect(body.ok).toBe(true);
    expect(body.rookieRosterComplete).toBe(false);
    expect(body.players.find((row: { id: string }) => row.id === "rook")?.experienceYears).toBeNull();
    expect(body.players.find((row: { id: string }) => row.id === "vet")?.experienceYears).toBe(6);
  });

  it("holds the races when the statistics table is missing a category", async () => {
    const response = await handleAwardRacesRequest(new Request("https://hoopsintel.net/api/award-races"), {
      now: () => 6_000,
      fetchImpl: async (url) => {
        const target = String(url);
        if (target.includes("byathlete")) return new Response(JSON.stringify({ athletes: [], categories: [] }), { status: 200 });
        if (target.includes("standings")) return new Response(JSON.stringify(standings()), { status: 200 });
        if (target.includes("/teams")) return new Response(JSON.stringify(teams()), { status: 200 });
        return new Response(JSON.stringify({ athletes: [{ id: "rook", experience: { years: 0 } }] }), { status: 200 });
      },
    });
    const body = await response.json();
    expect(body.ok).toBe(false);
    expect(body.reason).toMatch(/counting category|statistics/i);
  });
});
