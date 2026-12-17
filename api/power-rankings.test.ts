// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";
import { handlePowerRankingsRequest, resetPowerRankingsProxy } from "./_lib/powerRankingsProxy.js";

const EAST = ["BOS", "PHI", "DET", "ATL", "MIA", "NY", "CLE", "TOR", "ORL", "IND", "CHA", "WSH", "BKN", "CHI", "MIL"];
const WEST = ["SA", "LAL", "HOU", "POR", "MIN", "MEM", "GS", "OKC", "DEN", "DAL", "PHX", "NO", "LAC", "SAC", "UTAH"];

function payload() {
  const conference = (name: string, abbrs: string[]) => ({
    name,
    abbreviation: name.startsWith("Eastern") ? "East" : "West",
    standings: {
      entries: abbrs.map((abbr, index) => ({
        team: { abbreviation: abbr, displayName: abbr },
        stats: [
          { name: "wins", value: 20 - index },
          { name: "losses", value: 10 + index },
          { name: "differential", value: 8 - index },
          { name: "Last Ten Games", displayValue: "6-4" },
          { name: "streak", displayValue: "W1" },
        ],
      })),
    },
  });
  return { season: { displayName: "2026-27" }, children: [conference("Eastern Conference", EAST), conference("Western Conference", WEST)] };
}

describe("handlePowerRankingsRequest", () => {
  beforeEach(() => resetPowerRankingsProxy());

  it("returns the ESPN table and holds the board when the feed fails", async () => {
    const fresh = await handlePowerRankingsRequest(new Request("https://hoopsintel.net/api/power-rankings"), {
      now: () => 1_000,
      fetchImpl: async () => new Response(JSON.stringify(payload()), { status: 200 }),
    });
    expect(fresh.status).toBe(200);
    const body = await fresh.json();
    expect(body.ok).toBe(true);
    expect(body.teams).toHaveLength(30);
    expect(body.seasonLabel).toBe("2026-27");

    resetPowerRankingsProxy();
    const held = await handlePowerRankingsRequest(new Request("https://hoopsintel.net/api/power-rankings"), {
      now: () => 2_000,
      fetchImpl: async () => new Response("nope", { status: 503 }),
    });
    expect(held.status).toBe(200);
    const hold = await held.json();
    expect(hold.ok).toBe(false);
    expect(hold.reason).toMatch(/held/i);
  });
});
