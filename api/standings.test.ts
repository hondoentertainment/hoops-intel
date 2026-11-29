// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";
import { handleStandingsRequest, resetStandingsProxy } from "./_lib/standingsProxy.js";
import { FRESH_CACHE_CONTROL, STALE_CACHE_CONTROL } from "../client/src/lib/standingsFeed.js";
import { espnStandingsPayload, jsonResponse } from "../client/src/__tests__/espnStandingsFixture.js";

const REQ = new Request("https://hoopsintel.net/api/standings");

describe("handleStandingsRequest", () => {
  beforeEach(() => {
    resetStandingsProxy();
  });

  it("caches only a full 30-team response and serves it stale when ESPN fails later", async () => {
    const delays: number[] = [];
    let calls = 0;
    const fresh = await handleStandingsRequest(REQ, {
      random: () => 0,
      sleep: async (ms) => {
        delays.push(ms);
      },
      fetchImpl: async () => {
        calls += 1;
        if (calls < 3) return new Response("upstream", { status: 503 });
        return jsonResponse(espnStandingsPayload());
      },
    });

    expect(calls).toBe(3);
    expect(delays).toEqual([200, 400]);
    expect(fresh.status).toBe(200);
    expect(fresh.headers.get("Cache-Control")).toBe(FRESH_CACHE_CONTROL);
    expect(fresh.headers.get("Vercel-CDN-Cache-Control")).toContain("stale-if-error=21600");
    expect(fresh.headers.get("X-Hoops-Standings")).toBe("fresh");
    const freshBody = await fresh.json();
    expect(freshBody.east).toHaveLength(15);
    expect(freshBody.west).toHaveLength(15);
    expect(freshBody.stale).toBe(false);

    const stale = await handleStandingsRequest(REQ, {
      attempts: 1,
      sleep: async () => {},
      fetchImpl: async () => jsonResponse(espnStandingsPayload(["BOS"])),
    });
    expect(stale.status).toBe(503);
    expect(stale.headers.get("Cache-Control")).toBe(STALE_CACHE_CONTROL);
    expect(stale.headers.get("Vercel-CDN-Cache-Control")).toBe("no-store");
    expect(stale.headers.get("X-Hoops-Standings")).toBe("stale");
    const staleBody = await stale.json();
    expect(staleBody.stale).toBe(true);
    expect(staleBody.east).toHaveLength(15);
    expect(staleBody.west).toHaveLength(15);
    expect(staleBody.fetchedAt).toBe(freshBody.fetchedAt);
  });

  it("returns 503 with no table when nothing complete has been stored", async () => {
    const res = await handleStandingsRequest(REQ, {
      attempts: 1,
      sleep: async () => {},
      fetchImpl: async () => jsonResponse({ code: 404 }, 200),
    });
    expect(res.status).toBe(503);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    const body = await res.json();
    expect(body.error).toBe("standings_unavailable");
    expect(body.east).toBeUndefined();
  });

  it("rejects non-GET methods", async () => {
    const res = await handleStandingsRequest(new Request("https://hoopsintel.net/api/standings", { method: "POST" }));
    expect(res.status).toBe(405);
  });

  it("shares one ESPN fetch across overlapping requests", async () => {
    let calls = 0;
    let release: (res: Response) => void = () => {};
    const pending = new Promise<Response>((resolve) => {
      release = resolve;
    });
    const deps = {
      fetchImpl: () => {
        calls += 1;
        return pending;
      },
    };
    const first = handleStandingsRequest(REQ, deps);
    const second = handleStandingsRequest(REQ, deps);
    expect(calls).toBe(1);
    release(jsonResponse(espnStandingsPayload()));
    const [a, b] = await Promise.all([first, second]);
    expect(a.status).toBe(200);
    expect(b.status).toBe(200);
    expect((await a.json()).west).toHaveLength(15);
    expect((await b.json()).east).toHaveLength(15);
  });
});
