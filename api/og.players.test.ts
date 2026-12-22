// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import handler from "./og";
import { resetPlayerHealthProxy } from "./_lib/playerHealthProxy.js";
import { cardHasRealData, playersCardModel, repoPlayersCardModel } from "../client/src/lib/ogCards";
import { decodePng, isPng, pngSize } from "../client/src/lib/ogRaster";
import { nbaDirectoryMeta } from "../client/src/lib/nbaDirectoryMeta";
import { injuryUpdates, statLeaders } from "../client/src/lib/pulseData";
import type { PlayerHealthPayload } from "../client/src/lib/playerHealth";

const PAYLOAD: PlayerHealthPayload = {
  updatedAt: "2026-12-20T18:00:00.000Z",
  requestedDate: "20261220",
  slateDate: "20261220",
  slateNotice: null,
  warnings: [],
  summary: {
    totalActive: 530,
    healthy: 416,
    listed: 114,
    out: 98,
    dayToDay: 16,
    statusCounts: { Healthy: 416, Out: 98, "Day-to-Day": 16 },
    injuryTypeCounts: { Knee: 31 },
  },
  teams: [
    {
      abbr: "ATL",
      name: "Atlanta Hawks",
      conference: "East",
      availabilityPct: 80,
      healthyCount: 12,
      injuredCount: 3,
      outCount: 2,
      dtdCount: 1,
      activeCount: 15,
    },
  ],
  players: [],
  games: [],
};

async function pngFrom(url: string) {
  const res = await handler(new Request(url));
  const bytes = new Uint8Array(await res.arrayBuffer());
  return { res, bytes };
}

describe("players directory OG card", () => {
  beforeEach(() => {
    resetPlayerHealthProxy();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    resetPlayerHealthProxy();
  });

  it("builds a directory card from live player-health counts and desk leaders", () => {
    const model = playersCardModel(PAYLOAD);
    expect(cardHasRealData(model)).toBe(true);
    expect(model.kicker).toBe("PLAYER DIRECTORY");
    expect(model.title).toBe("530 active NBA players");
    expect(model.meta).toContain("416 healthy");
    expect(model.meta).toContain("114 listed");
    expect(model.lines.some((line) => line.text.includes("ATL 12 healthy"))).toBe(true);
    expect(model.lines.some((line) => line.text.includes(statLeaders[0]!.player))).toBe(true);
    expect(model.footer).toBe("hoopsintel.net/players");
  });

  it("falls back to the committed directory and injury wire without inventing healthy totals", () => {
    const model = repoPlayersCardModel();
    expect(cardHasRealData(model)).toBe(true);
    expect(model.title).toBe(`${nbaDirectoryMeta.activeCount} active NBA players`);
    expect(model.meta).toContain(`${injuryUpdates.length} listed on the desk injury wire`);
    expect(model.meta).not.toMatch(/\d+ healthy/);
  });

  it("renders a 1200x630 PNG for /api/og?type=players", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("nope", { status: 503 })),
    );
    const { res, bytes } = await pngFrom("https://hoopsintel.net/api/og?type=players");
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("image/png");
    expect(isPng(bytes)).toBe(true);
    expect(pngSize(bytes)).toEqual({ width: 1200, height: 630 });
    expect(bytes.length).toBeGreaterThan(8000);
    const raster = await decodePng(bytes);
    expect(raster).toBeTruthy();
  }, 15000);
});
