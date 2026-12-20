// @vitest-environment node
import { describe, expect, it } from "vitest";
import handler from "./og";
import {
  FLAGSHIP_OG_TYPES,
  cardHasRealData,
  flagshipCardModel,
  gameCardModel,
  playerCardModel,
  teamCardModel,
} from "../client/src/lib/ogCards";
import { recapCardCopy, renderRecapCardPng } from "../client/src/lib/recapPng";
import { buildMorningCoffee } from "../client/src/lib/morningRecap";
import { decodePng, isPng, pngSize } from "../client/src/lib/ogRaster";
import { gamePreviews, gameResults, pulseEdition, pulseIndex, statLeaders } from "../client/src/lib/pulseData";

async function pngFrom(url: string) {
  const res = await handler(new Request(url));
  const bytes = new Uint8Array(await res.arrayBuffer());
  return { res, bytes };
}

function inkRightEdge(raster: { width: number; height: number; data: Uint8ClampedArray }, y0: number, y1: number) {
  let right = 0;
  for (let y = y0; y < y1; y += 1) {
    for (let x = 0; x < raster.width; x += 1) {
      const i = (y * raster.width + x) * 4;
      const paper = raster.data[i] === 0xf6 && raster.data[i + 1] === 0xf4 && raster.data[i + 2] === 0xef;
      const rule = raster.data[i] === 0x82 && raster.data[i + 1] === 0x7c && raster.data[i + 2] === 0x70;
      if (!paper && !rule) right = Math.max(right, x);
    }
  }
  return right;
}

describe("dynamic PNG open graph cards", () => {
  it("returns a 1200x630 recap PNG with every stacked score inside the frame", async () => {
    const { res, bytes } = await pngFrom("https://hoopsintel.net/api/og?type=recap");
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("image/png");
    expect(isPng(bytes)).toBe(true);
    expect(pngSize(bytes)).toEqual({ width: 1200, height: 630 });

    const copy = recapCardCopy(
      buildMorningCoffee({
        date: pulseEdition.date,
        edition: pulseEdition.edition,
        results: gameResults,
        previews: gamePreviews,
        pulse: pulseIndex,
        leaders: statLeaders,
      }),
    );
    expect(copy.scores.length).toBeGreaterThan(2);
    expect(copy.scores[2]).toContain(String(gameResults[2]?.awayScore ?? gameResults[0]!.awayScore));

    const raster = await decodePng(bytes);
    expect(raster).toBeTruthy();
    expect(inkRightEdge(raster!, 180, 300)).toBeLessThan(1120);
  }, 15000);

  it.each([...FLAGSHIP_OG_TYPES])("renders a real-data PNG for %s", async (type) => {
    const model = flagshipCardModel(type);
    expect(cardHasRealData(model)).toBe(true);
    const { res, bytes } = await pngFrom(`https://hoopsintel.net/api/og?type=${type}`);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("image/png");
    expect(isPng(bytes)).toBe(true);
    expect(pngSize(bytes)).toEqual({ width: 1200, height: 630 });
    expect(bytes.length).toBeGreaterThan(8000);
  }, 15000);

  it("renders game, team, and player PNG cards from desk data", async () => {
    const gameId = gameResults[0]!.gameId!;
    const game = gameCardModel(gameId);
    const team = teamCardModel("LAL");
    const player = playerCardModel("cooper-flagg");
    expect(cardHasRealData(game)).toBe(true);
    expect(cardHasRealData(team)).toBe(true);
    expect(cardHasRealData(player)).toBe(true);
    expect(game.lines.some((line) => line.text.includes(String(gameResults[0]!.awayScore)))).toBe(true);
    expect(team.title).toContain("Lakers");
    expect(player.title).toBe("Cooper Flagg");

    for (const url of [
      `https://hoopsintel.net/api/og?type=game&gameId=${gameId}`,
      "https://hoopsintel.net/api/og?type=team&team=LAL",
      "https://hoopsintel.net/api/og?player=cooper-flagg",
    ]) {
      const { res, bytes } = await pngFrom(url);
      expect(res.status).toBe(200);
      expect(res.headers.get("content-type")).toContain("image/png");
      expect(isPng(bytes)).toBe(true);
      expect(pngSize(bytes)).toEqual({ width: 1200, height: 630 });
    }
  }, 20000);

  it("changes recap pixels when the finals change", async () => {
    const empty = await renderRecapCardPng(buildMorningCoffee({ results: [], previews: [], pulse: [], leaders: [] }));
    const filled = await renderRecapCardPng(
      buildMorningCoffee({
        results: [
          { awayTeam: "SAS", homeTeam: "CLE", awayScore: 117, homeScore: 113, gameId: "SAS-CLE-20261215" },
        ],
        previews: [],
        pulse: [{ player: "Victor Wembanyama", team: "SAS", keyStats: "39 PTS", rank: 1 }],
        leaders: [{ category: "Points", player: "Victor Wembanyama", team: "SAS", value: "39" }],
      }),
    );
    expect(empty).not.toEqual(filled);
  }, 15000);
});
