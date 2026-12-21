// @vitest-environment node
import { describe, expect, it } from "vitest";
import handler from "./og";
import {
  cardHasRealData,
  editionCardModel,
  extractArchiveScoreLines,
  resolveEditionOgDate,
} from "../client/src/lib/ogCards";
import { editionsForDate, liveEditionIso, uniqueEditionDatesNewestFirst } from "../client/src/lib/editionPermalinks";
import { decodePng, isPng, pngSize } from "../client/src/lib/ogRaster";
import { gameResults } from "../client/src/lib/pulseData";

async function pngFrom(url: string) {
  const res = await handler(new Request(url));
  const bytes = new Uint8Array(await res.arrayBuffer());
  return { res, bytes };
}

describe("date-specific edition open graph cards", () => {
  it("renders a 1200x630 recap PNG for a published archive date", async () => {
    const live = liveEditionIso()!;
    const archiveDate = uniqueEditionDatesNewestFirst().find((iso) => iso !== live)!;
    expect(archiveDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    const record = editionsForDate(archiveDate)[0]!;
    const model = editionCardModel(archiveDate);
    expect(resolveEditionOgDate(archiveDate)).toBe(archiveDate);
    expect(cardHasRealData(model)).toBe(true);
    expect(model.meta).toContain(record.displayDate || archiveDate);
    expect(model.title).toContain((record.headline || record.subheadline || "").slice(0, 18));
    expect(model.footer).toBe(`hoopsintel.net/edition/${archiveDate}`);
    const extracted = extractArchiveScoreLines(record);
    if (extracted.length > 0) {
      expect(model.lines.some((line) => extracted.some((score) => line.text.includes(score.split(",")[0]!)))).toBe(true);
    }
    const dec18 = editionsForDate("2026-12-18")[0];
    if (dec18) {
      const scores = extractArchiveScoreLines(dec18).join(" | ");
      expect(scores).toContain("PHI 111, DAL 108");
      expect(scores).toContain("ATL 122, DEN 115");
      expect(scores).toContain("POR 108, IND 100");
      expect(scores).not.toContain("ATL 108, DEN 100");
    }
    const dec12 = editionsForDate("2026-12-12")[0];
    if (dec12) {
      const scores = extractArchiveScoreLines(dec12).join(" | ");
      expect(scores).toContain("BOS 94, SAS 84");
      expect(scores).not.toContain("SAS 94, BOS 84");
    }
    const dec13 = editionsForDate("2026-12-13")[0];
    if (dec13) {
      const scores = extractArchiveScoreLines(dec13).join(" | ");
      expect(scores).toContain("GSW 116, CLE 106");
      expect(scores).not.toContain("CLE 116, GSW 106");
    }
    const dec19 = editionsForDate("2026-12-19")[0];
    if (dec19) {
      const scores = extractArchiveScoreLines(dec19).join(" | ");
      expect(scores).toContain("BOS 144, UTA 129");
      expect(scores).toContain("ORL 101, BRK 97");
      expect(scores).not.toContain("ORL 144, MIN 129");
    }
    const dec17 = editionsForDate("2026-12-17")[0];
    if (dec17) {
      const scores = extractArchiveScoreLines(dec17).join(" | ");
      expect(scores).toContain("LAL 121, MIN 118");
      expect(scores).toContain("SAS 106, TOR 93");
      expect(scores).not.toContain("LAL 106, MIN 93");
    }

    const { res, bytes } = await pngFrom(`https://hoopsintel.net/api/og?type=edition&date=${archiveDate}`);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("image/png");
    expect(isPng(bytes)).toBe(true);
    expect(pngSize(bytes)).toEqual({ width: 1200, height: 630 });
    expect(bytes.length).toBeGreaterThan(8000);
    const raster = await decodePng(bytes);
    expect(raster).toBeTruthy();
  }, 15000);

  it("renders today's edition from live desk scores", async () => {
    const live = liveEditionIso()!;
    const model = editionCardModel(live);
    expect(resolveEditionOgDate(live)).toBe(live);
    expect(cardHasRealData(model)).toBe(true);
    expect(model.meta).toContain(`${gameResults.length} games`);
    if (gameResults[0]) {
      expect(model.lines.some((line) => line.text.includes(String(gameResults[0]!.awayScore)))).toBe(true);
      expect(model.lines.some((line) => line.text.includes(gameResults[0]!.awayTeam))).toBe(true);
    }

    const dated = await pngFrom(`https://hoopsintel.net/api/og?type=edition&date=${live}`);
    const undated = await pngFrom("https://hoopsintel.net/api/og?type=edition");
    expect(dated.res.status).toBe(200);
    expect(undated.res.status).toBe(200);
    expect(pngSize(dated.bytes)).toEqual({ width: 1200, height: 630 });
    expect(dated.bytes).toEqual(undated.bytes);
  }, 15000);

  it("falls back to the latest edition card for invalid or missing archive dates", async () => {
    const live = liveEditionIso()!;
    const latest = editionCardModel(live);
    expect(resolveEditionOgDate(null)).toBe(live);
    expect(resolveEditionOgDate("")).toBe(live);
    expect(resolveEditionOgDate("yesterday")).toBe(live);
    expect(resolveEditionOgDate("2026-13-40")).toBe(live);
    expect(resolveEditionOgDate("2026-02-31")).toBe(live);
    expect(resolveEditionOgDate("1999-01-01")).toBe(live);
    expect(editionCardModel("yesterday").title).toBe(latest.title);
    expect(editionCardModel("1999-01-01").footer).toBe(latest.footer);

    const latestPng = await pngFrom(`https://hoopsintel.net/api/og?type=edition&date=${live}`);
    for (const date of ["yesterday", "2026-02-31", "1999-01-01"]) {
      const { res, bytes } = await pngFrom(`https://hoopsintel.net/api/og?type=edition&date=${date}`);
      expect(res.status).toBe(200);
      expect(res.headers.get("content-type")).toContain("image/png");
      expect(isPng(bytes)).toBe(true);
      expect(pngSize(bytes)).toEqual({ width: 1200, height: 630 });
      expect(bytes).toEqual(latestPng.bytes);
    }
  }, 20000);

  it("paints a different card for an archive date than for today", async () => {
    const live = liveEditionIso()!;
    const archiveDate = uniqueEditionDatesNewestFirst().find((iso) => iso !== live)!;
    const today = await pngFrom(`https://hoopsintel.net/api/og?type=edition&date=${live}`);
    const archive = await pngFrom(`https://hoopsintel.net/api/og?type=edition&date=${archiveDate}`);
    expect(today.bytes).not.toEqual(archive.bytes);
    expect(editionCardModel(live).title).not.toBe(editionCardModel(archiveDate).title);
  }, 15000);
});
