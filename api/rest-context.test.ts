// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";
import { handleRestContextRequest, resetRestContextProxy } from "./_lib/restContextProxy.js";

function schedule(events: unknown[]) {
  return new Response(
    JSON.stringify({
      status: "success",
      season: { displayName: "2026-27" },
      events,
    }),
    { status: 200, headers: { "content-type": "application/json" } },
  );
}

function game(date: string, home: string, away: string, completed: boolean, homeScore?: number, awayScore?: number) {
  return {
    date: `${date}T23:00:00Z`,
    competitions: [
      {
        date: `${date}T23:00:00Z`,
        status: { type: { state: completed ? "post" : "pre", completed } },
        competitors: [
          {
            homeAway: "home",
            winner: completed ? (homeScore ?? 0) > (awayScore ?? 0) : undefined,
            score: completed ? { value: homeScore } : undefined,
            team: { abbreviation: home },
          },
          {
            homeAway: "away",
            winner: completed ? (awayScore ?? 0) > (homeScore ?? 0) : undefined,
            score: completed ? { value: awayScore } : undefined,
            team: { abbreviation: away },
          },
        ],
      },
    ],
  };
}

describe("handleRestContextRequest", () => {
  beforeEach(() => resetRestContextProxy());

  it("computes B2B, rest edge, and season series from one batched schedule pull", async () => {
    const calls: string[] = [];
    const res = await handleRestContextRequest(
      new Request("https://hoopsintel.net/api/rest-context?games=OKC-ATL-20261220"),
      {
        now: () => 1_700_000_000_000,
        fetchImpl: async (input) => {
          const url = String(input);
          calls.push(url);
          if (url.includes("/okc/schedule")) {
            return schedule([
              game("2026-11-02", "OKC", "ATL", true, 120, 110),
              game("2026-12-17", "OKC", "DEN", true, 118, 100),
              game("2026-12-20", "ATL", "OKC", false),
            ]);
          }
          if (url.includes("/atl/schedule")) {
            return schedule([
              game("2026-11-02", "OKC", "ATL", true, 120, 110),
              game("2026-12-19", "ATL", "ORL", true, 99, 91),
              game("2026-12-20", "ATL", "OKC", false),
            ]);
          }
          return new Response("missing", { status: 404 });
        },
      },
    );
    expect(res.status).toBe(200);
    expect(calls).toHaveLength(2);
    const body = await res.json();
    expect(body.complete).toBe(true);
    expect(body.games).toHaveLength(1);
    expect(body.games[0].away.restLabel).toBe("2d");
    expect(body.games[0].home.restLabel).toBe("0d");
    expect(body.games[0].home.denseFlags).toEqual(["B2B"]);
    expect(body.games[0].restEdge).toBe("OKC +2d rest");
    expect(body.games[0].seasonSeries).toBe("OKC leads 1-0");
  });

  it("rejects a missing games query", async () => {
    const res = await handleRestContextRequest(new Request("https://hoopsintel.net/api/rest-context"));
    expect(res.status).toBe(400);
  });
});
