// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import handler from "./og";
import {
  compareStatLeader,
  genericCompareCardModel,
  ogSafeLabel,
  renderCompareCardPng,
  resolveComparePair,
} from "../client/src/lib/compareOgCard";
import { decodePng, isPng, pngSize } from "../client/src/lib/ogRaster";

function overview(pts: string, reb: string, ast: string, fg = "48.1", tp = "36.4") {
  return {
    nextGame: { league: { events: [{ season: 2027 }] } },
    statistics: {
      names: ["avgPoints", "avgRebounds", "avgAssists", "fieldGoalPct", "threePointPct", "freeThrowPct", "avgSteals", "avgBlocks"],
      splits: [{ displayName: "Regular Season", stats: [pts, reb, ast, fg, tp, "88.0", "1.4", "0.6"] }],
    },
  };
}

function mockEspn(lines: Record<number, ReturnType<typeof overview>>) {
  return vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input);
    const match = /athletes\/(\d+)\/overview/.exec(url);
    if (!match) return new Response("missing", { status: 404 });
    const body = lines[Number(match[1])];
    if (!body) return new Response("missing", { status: 404 });
    return new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json" } });
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("compare open graph cards", () => {
  it("resolves two roster slugs and marks the higher season average as the leader", () => {
    const pair = resolveComparePair("luka-doncic", "shai-gilgeous-alexander");
    expect(pair?.left.name).toMatch(/Luka/);
    expect(pair?.right.name).toMatch(/Gilgeous-Alexander/);
    expect(resolveComparePair("luka-doncic", "luka-doncic")).toBeNull();
    expect(resolveComparePair("not-a-player", "luka-doncic")).toBeNull();
    expect(compareStatLeader(33.1, 32.4)).toBe("a");
    expect(compareStatLeader(5.1, 8.2)).toBe("b");
    expect(compareStatLeader(10, 10)).toBe("tie");
    expect(compareStatLeader(null, null)).toBe("none");
    expect(ogSafeLabel("Luka Dončić")).toBe("Luka Doncic");
    expect(ogSafeLabel("Nikola Jokić")).toBe("Nikola Jokic");
  });

  it("renders a 1200x630 pairing PNG from mocked ESPN season averages", async () => {
    const pair = resolveComparePair("luka-doncic", "shai-gilgeous-alexander")!;
    const fetchImpl = mockEspn({
      [pair.left.espnId]: overview("33.1", "8.2", "8.1"),
      [pair.right.espnId]: overview("32.4", "5.5", "6.2"),
    });
    const png = await renderCompareCardPng("luka-doncic", "shai-gilgeous-alexander", undefined, fetchImpl as typeof fetch);
    expect(isPng(png)).toBe(true);
    expect(pngSize(png)).toEqual({ width: 1200, height: 630 });
    expect(png.length).toBeGreaterThan(8000);
    expect(fetchImpl).toHaveBeenCalled();

    const swapped = await renderCompareCardPng(
      "luka-doncic",
      "shai-gilgeous-alexander",
      undefined,
      mockEspn({
        [pair.left.espnId]: overview("20.0", "4.0", "4.0"),
        [pair.right.espnId]: overview("30.0", "8.0", "8.0"),
      }) as typeof fetch,
    );
    expect(png).not.toEqual(swapped);

    const raster = await decodePng(png);
    expect(raster).toBeTruthy();
  }, 15000);

  it("falls back to a generic compare card when a or b is missing or invalid", async () => {
    const generic = genericCompareCardModel();
    expect(generic.title).toMatch(/Compare any two players/);
    const missing = await handler(new Request("https://hoopsintel.net/api/og?type=compare"));
    const invalid = await handler(new Request("https://hoopsintel.net/api/og?type=compare&a=not-a-player&b=also-fake"));
    for (const res of [missing, invalid]) {
      expect(res.status).toBe(200);
      expect(res.headers.get("content-type")).toContain("image/png");
      const bytes = new Uint8Array(await res.arrayBuffer());
      expect(isPng(bytes)).toBe(true);
      expect(pngSize(bytes)).toEqual({ width: 1200, height: 630 });
    }
  }, 15000);

  it("serves the pairing card from /api/og?type=compare using ESPN overview data", async () => {
    const pair = resolveComparePair("luka-doncic", "shai-gilgeous-alexander")!;
    vi.stubGlobal(
      "fetch",
      mockEspn({
        [pair.left.espnId]: overview("33.1", "8.2", "8.1"),
        [pair.right.espnId]: overview("32.4", "5.5", "6.2"),
      }),
    );
    const res = await handler(
      new Request("https://hoopsintel.net/api/og?type=compare&a=luka-doncic&b=shai-gilgeous-alexander"),
    );
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("image/png");
    const bytes = new Uint8Array(await res.arrayBuffer());
    expect(isPng(bytes)).toBe(true);
    expect(pngSize(bytes)).toEqual({ width: 1200, height: 630 });
  }, 15000);
});
