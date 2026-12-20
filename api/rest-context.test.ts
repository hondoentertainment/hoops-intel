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
          if (url.includes("seasontype=3")) return schedule([]);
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
    expect(calls).toHaveLength(4);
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

  it("uses a postseason game for rest without counting it in the regular-season series", async () => {
    const res = await handleRestContextRequest(
      new Request("https://hoopsintel.net/api/rest-context?games=OKC-ATL-20260510"),
      {
        now: () => 1_700_000_000_000,
        fetchImpl: async (input) => {
          const url = String(input);
          const postseason = url.includes("seasontype=3");
          if (url.includes("/okc/schedule") || url.includes("/atl/schedule")) {
            if (postseason) {
              return schedule([
                game("2026-05-08", "OKC", "ATL", true, 110, 100),
                game("2026-05-10", "ATL", "OKC", false),
              ]);
            }
            return schedule([game("2026-04-12", url.includes("/okc/") ? "OKC" : "ATL", "DEN", true, 120, 100)]);
          }
          return new Response("missing", { status: 404 });
        },
      },
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.games[0].away.restLabel).toBe("1d");
    expect(body.games[0].home.restLabel).toBe("1d");
    expect(body.games[0].seasonSeries).toBe("First meeting");
  });

  it("still returns the matchups whose schedules loaded", async () => {
    const res = await handleRestContextRequest(
      new Request("https://hoopsintel.net/api/rest-context?games=OKC-ATL-20261220,SAS-NOP-20261220"),
      {
        now: () => 1_700_000_000_000,
        fetchImpl: async (input) => {
          const url = String(input);
          if (url.includes("/sas/schedule") || url.includes("/nop/schedule")) {
            return new Response("missing", { status: 404 });
          }
          if (url.includes("seasontype=3")) return schedule([]);
          if (url.includes("/okc/schedule") || url.includes("/atl/schedule")) {
            return schedule([game("2026-12-18", "OKC", "DEN", true, 110, 100)]);
          }
          return new Response("missing", { status: 404 });
        },
      },
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.complete).toBe(false);
    expect(body.games.map((row: { gameId: string }) => row.gameId)).toEqual(["OKC-ATL-20261220"]);
  });
});
