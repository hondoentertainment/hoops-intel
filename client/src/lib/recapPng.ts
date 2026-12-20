import { clampLine, type MorningCoffeeModel } from "./morningRecap";
import { drawText, wrapText } from "./ogFont";
import {
  INK,
  MUTED,
  OG_WIDTH,
  RED,
  RULE,
  createRaster,
  encodePng,
  fillRect,
  strokeRect,
} from "./ogRaster";
import { loadOgTypefaces } from "./ogTypefaces";

/**
 * 1200×630 PNG of the recap card. Share targets such as X ignore SVG Open
 * Graph images, so the homepage metadata points at this raster.
 * Scores are stacked so the third final cannot clip off the right edge.
 */

export type RecapCardCopy = {
  meta: string;
  scores: string[];
  standout: string;
  standoutLine: string;
  stat: string;
  tonight: string;
  tonightNote: string;
};

/** The words painted on the share card. Betting fields are never read. */
export function recapCardCopy(model: MorningCoffeeModel): RecapCardCopy {
  const meta = [model.date, model.edition].filter(Boolean).join(" · ") || "Daily NBA desk";
  const scores =
    model.results.length > 0
      ? model.results
          .slice(0, 3)
          .map((game) => `${game.awayTeam} ${game.awayScore}, ${game.homeTeam} ${game.homeScore}`)
      : ["No finals in this edition."];
  const standout = model.standout
    ? `${model.standout.player}${model.standout.team ? ` · ${model.standout.team}` : ""}`
    : "No standout. The edition has no final.";
  const stat = model.stat
    ? `${model.stat.value} ${model.stat.category.toLowerCase()} · ${model.stat.player}`
    : "No slate leader in this edition.";
  const tonight =
    model.watch.length > 0
      ? model.watch
          .slice(0, 3)
          .map((game) => `${game.awayTeam} at ${game.homeTeam}`)
          .join("   ·   ")
      : "No games on tonight's slate.";
  const lead = model.watch[0];
  const tonightNote = lead?.reason ? clampLine(lead.reason, 78) : "";
  return {
    meta,
    scores,
    standout,
    standoutLine: model.standout?.line ?? "",
    stat,
    tonight,
    tonightNote,
  };
}

export async function paintRecapCard(model: MorningCoffeeModel, origin?: string) {
  const faces = await loadOgTypefaces(origin);
  const raster = createRaster();
  fillRect(raster, 0, 0, OG_WIDTH, 14, RED);
  strokeRect(raster, 48, 40, 1104, 548, RULE, 2);
  const copy = recapCardCopy(model);
  drawText(raster, faces.semibold, "LAST NIGHT IN 90 SECONDS", 80, 92, 20, RED);
  drawText(raster, faces.regular, copy.meta, 80, 124, 20, MUTED);
  drawText(raster, faces.semibold, "TOP RESULTS", 80, 164, 16, MUTED);
  copy.scores.forEach((line, index) => {
    drawText(raster, faces.bold, line, 80, 204 + index * 36, 30, INK);
  });
  const afterScores = 204 + Math.max(copy.scores.length, 1) * 36;
  drawText(raster, faces.semibold, "STANDOUT", 80, afterScores + 16, 16, MUTED);
  drawText(raster, faces.bold, copy.standout, 80, afterScores + 52, 32, INK);
  if (copy.standoutLine) {
    const line = wrapText(faces.regular, copy.standoutLine, 22, 1040)[0] ?? copy.standoutLine;
    drawText(raster, faces.regular, line, 80, afterScores + 84, 22, MUTED);
  }
  drawText(raster, faces.semibold, "THE STAT THAT MATTERS", 80, 430, 16, MUTED);
  drawText(raster, faces.bold, copy.stat, 80, 464, 26, INK);
  drawText(raster, faces.semibold, "TONIGHT", 80, 508, 16, MUTED);
  const tonight = wrapText(faces.regular, copy.tonight, 22, 1040)[0] ?? copy.tonight;
  drawText(raster, faces.regular, tonight, 80, 538, 22, INK);
  if (copy.tonightNote) {
    const note = wrapText(faces.regular, copy.tonightNote, 18, 1040)[0] ?? copy.tonightNote;
    drawText(raster, faces.regular, note, 80, 566, 18, MUTED);
  }
  return raster;
}

export async function renderRecapCardPng(
  model: MorningCoffeeModel,
  origin?: string,
): Promise<Uint8Array<ArrayBuffer>> {
  return encodePng(await paintRecapCard(model, origin));
}

export { OG_WIDTH };
