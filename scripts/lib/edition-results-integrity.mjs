// Shared structural rules for generated and committed edition game rows.
// A single NBA matchup on a slate has one identity even if a draft swaps its teams.
import { GAME_ID_PATTERN, TEAM_ABBR_SET, canonicalNbaAbbrev } from "./content-quality-constants.mjs";
import { displayDateToIso, isoToEspnDate } from "./edition-date-alignment.mjs";
import { extractExportLiteral } from "./pulse-export-parse.mjs";

export function matchupKey(game) {
  return [canonicalNbaAbbrev(game?.awayTeam), canonicalNbaAbbrev(game?.homeTeam)].sort().join("@");
}

export function validFinalScores(game) {
  return [game?.awayScore, game?.homeScore].every((score) => Number.isSafeInteger(score) && score >= 0)
    && game.awayScore !== game.homeScore;
}

export function gameRowsStructureErrors(rows, { name = "gameResults", dateEspn } = {}) {
  if (!Array.isArray(rows)) return [`${name} must be an array`];
  const errors = [];
  const ids = new Set();
  const matchups = new Set();
  for (const [index, row] of rows.entries()) {
    if (!row || typeof row !== "object" || Array.isArray(row)) {
      errors.push(`${name} row ${index + 1} must be an object`);
      continue;
    }
    const { awayTeam, homeTeam, gameId } = row;
    const label = `${name} row ${index + 1} (${awayTeam} @ ${homeTeam})`;
    if (!TEAM_ABBR_SET.has(awayTeam) || !TEAM_ABBR_SET.has(homeTeam) || awayTeam === homeTeam) {
      errors.push(`${label} must have two distinct canonical NBA teams`);
    }
    if (typeof gameId !== "string" || !GAME_ID_PATTERN.test(gameId)) {
      errors.push(`${label} must publish gameId AWAY-HOME-YYYYMMDD`);
    } else {
      const expected = `${awayTeam}-${homeTeam}-${dateEspn ?? gameId.slice(-8)}`;
      if (gameId !== expected) errors.push(`${label} has gameId ${gameId}; expected ${expected}`);
      if (ids.has(gameId)) errors.push(`${name} duplicate gameId ${gameId}`);
      ids.add(gameId);
    }
    const key = matchupKey(row);
    if (matchups.has(key)) errors.push(`${name} duplicate matchup ${key} (including reversed orientation)`);
    matchups.add(key);
    if (name === "gameResults") {
      if (row.status !== "final") errors.push(`${label} must have status final`);
      if (!validFinalScores(row)) errors.push(`${label} must have distinct nonnegative integer final scores`);
    }
  }
  return errors;
}

// Preserve existing archive semantics: count yesterday's finals, or tonight's
// previews when there were no finals. Duplicates must fail validation, not be hidden.
export function editionGamesCount(results, previews) {
  if (!Array.isArray(results) || !Array.isArray(previews)) {
    throw new Error("gameResults and gamePreviews must both be arrays for archive gamesCount");
  }
  return results.length || previews.length;
}

export function previousEspnDate(editionIso) {
  const date = new Date(`${editionIso}T00:00:00Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== editionIso) return null;
  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10).replaceAll("-", "");
}

/** Offline pre-push/CI check: no ESPN request, no historical archive count guesses. */
export function collectCommittedEditionGameErrors({ pulseSource, archiveSource }) {
  try {
    const edition = extractExportLiteral(pulseSource, "pulseEdition");
    const editionIso = displayDateToIso(edition?.date);
    const yesterdayEspn = previousEspnDate(editionIso);
    if (!yesterdayEspn) return ["pulseEdition.date is invalid for game coverage"];
    const results = extractExportLiteral(pulseSource, "gameResults");
    const previews = extractExportLiteral(pulseSource, "gamePreviews");
    const errors = [
      ...gameRowsStructureErrors(results, { dateEspn: yesterdayEspn }),
      ...gameRowsStructureErrors(previews, { name: "gamePreviews", dateEspn: isoToEspnDate(editionIso) }),
    ];
    if (!Array.isArray(results) || !Array.isArray(previews)) return errors;
    const archive = extractExportLiteral(archiveSource, "archiveEditions");
    if (!Array.isArray(archive)) return [...errors, "archiveEditions must be an array"];
    const entries = archive.filter((row) => row?.id === editionIso);
    if (entries.length !== 1) {
      errors.push(`archive must have exactly one entry for ${editionIso}; found ${entries.length}`);
    } else {
      const expected = editionGamesCount(results, previews);
      if (entries[0].gamesCount !== expected) {
        errors.push(`archive ${editionIso} gamesCount is ${JSON.stringify(entries[0].gamesCount)}; expected ${expected}`);
      }
    }
    return errors;
  } catch (err) {
    return [`could not parse edition game/archive data: ${err.message}`];
  }
}
