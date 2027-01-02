#!/usr/bin/env node
// Drop committed momentum games that no longer match the desk slate.
// Daily CI-fast skips generate-momentum.mjs, so morning editions otherwise
// keep yesterday's games against today's gameResults and fail CI.

import { readFileSync, writeFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { displayDateToIso } from "./lib/edition-date-alignment.mjs";
import {
  filterMomentumAgainstFinals,
  finalsFromRows,
  serializeMomentumModule,
} from "./lib/momentum-integrity.mjs";
import { extractExportLiteral } from "./lib/pulse-export-parse.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ROOT = join(__dirname, "..");

function pulseEditionIso(pulseSrc) {
  const date = pulseSrc.match(/export const pulseEdition\s*=\s*\{[^}]*\bdate:\s*"([^"]+)"/)?.[1];
  return displayDateToIso(date);
}

export function stampMomentumToDesk(pulseSrc, momentumSrc, editionIso) {
  const momentum = extractExportLiteral(momentumSrc, "momentumData");
  const gameResults = extractExportLiteral(pulseSrc, "gameResults");
  const slate = gameResults[0]?.gameId?.slice(-8) ?? null;
  const finals = finalsFromRows(gameResults, slate);
  const generatedDate = editionIso || momentum.generatedDate;
  const filtered = filterMomentumAgainstFinals(momentum, finals, {
    generatedDate,
    slateEspnDate: slate,
  });

  const previousGames = momentum.games ?? [];
  const sameGames =
    filtered.games.length === previousGames.length &&
    filtered.games.every((game, i) => game.gameId === previousGames[i]?.gameId);
  const sameUnavailable = Boolean(filtered.unavailable) === Boolean(momentum.unavailable);
  if (sameGames && sameUnavailable) {
    return { changed: false, src: momentumSrc, data: momentum };
  }

  const { dropped: _dropped, ...payload } = filtered;
  return { changed: true, src: serializeMomentumModule(payload), data: payload };
}

export function stampCommittedMomentum(root = ROOT) {
  const pulsePath = join(root, "client/src/lib/pulseData.ts");
  const momentumPath = join(root, "client/src/lib/momentumData.ts");
  const pulseSrc = readFileSync(pulsePath, "utf8");
  const momentumSrc = readFileSync(momentumPath, "utf8");
  const result = stampMomentumToDesk(pulseSrc, momentumSrc, pulseEditionIso(pulseSrc));
  if (result.changed) {
    writeFileSync(momentumPath, result.src, "utf8");
  }
  return result;
}

function main() {
  const result = stampCommittedMomentum();
  if (result.changed) {
    const count = result.data.games?.length ?? 0;
    if (result.data.unavailable || count === 0) {
      console.log("⚠  Stamped momentum unavailable — committed games did not match the desk slate.");
    } else {
      console.log(`✅ Stamped momentum to ${count} desk-verified game(s).`);
    }
    return;
  }
  console.log("✅ Committed momentum already matches the desk slate.");
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) main();
