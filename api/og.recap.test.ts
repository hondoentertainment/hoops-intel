import { describe, expect, it } from "vitest";
import handler from "./og";
import { buildMorningCoffee } from "../client/src/lib/morningRecap";
import { recapCardCopy, renderRecapCardPng } from "../client/src/lib/recapPng";
import { gamePreviews, gameResults } from "../client/src/lib/pulseData";

function pngSize(bytes: Uint8Array): { width: number; height: number } {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return { width: view.getUint32(16), height: view.getUint32(20) };
}

describe("recap open graph image", () => {
  it("returns a 1200x630 PNG and keeps spreads off the painted lines", async () => {
    const res = await handler(new Request("https://hoopsintel.net/api/og?type=recap"));
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("image/png");
    const bytes = new Uint8Array(await res.arrayBuffer());
    expect(Array.from(bytes.subarray(0, 8))).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
    expect(pngSize(bytes)).toEqual({ width: 1200, height: 630 });

    const copy = recapCardCopy(
      buildMorningCoffee({
        date: "December 16, 2026",
        edition: "Vol. 2026 · No. 322",
        results: gameResults,
        previews: gamePreviews,
        pulse: [],
        leaders: [],
      }),
    );
    const painted = Object.values(copy).join(" ");
    for (const preview of gamePreviews) {
      if (preview.spread) expect(painted).not.toContain(preview.spread);
      if (preview.overUnder) expect(painted).not.toContain(preview.overUnder);
    }
    if (gameResults[0]) {
      expect(painted).toContain(String(gameResults[0].awayScore));
      expect(painted).toContain(gameResults[0].awayTeam);
    }
    if (gameResults[2]) {
      expect(copy.scores.join(" ")).toContain(gameResults[2].awayTeam);
      expect(copy.scores.join(" ")).toContain(String(gameResults[2].homeScore));
    }
  }, 15000);

  it("changes the pixels when the finals change", async () => {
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
