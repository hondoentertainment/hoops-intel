// ESPN marks the title game as CC/39. Earlier Cup rounds use the standard
// competition type, despite their notes also mentioning the NBA Cup.
import { canonicalNbaAbbrev } from "./content-quality-constants.mjs";
import { exportLiteralBounds, extractExportLiteral } from "./pulse-export-parse.mjs";

export function isNbaCupChampionship(competition) {
  return competition?.type?.abbreviation === "CC" ||
    String(competition?.type?.id) === "39" ||
    (competition?.notes ?? []).some(({ headline }) =>
      /^(?:emirates\s+)?nba cup\s*(?:[-–—]\s*)?(?:championship|final)$/i.test(headline?.trim() ?? ""),
    );
}

export function regularSeasonCompetition(competition, seasonType) {
  return Number(seasonType) === 2 && !isNbaCupChampionship(competition);
}

export function cupFinalTeamStandings(payload, teams) {
  const entries = (payload.children ?? []).flatMap((group) => group.standings?.entries ?? []);
  return Object.fromEntries([...teams].map((team) => {
    const row = entries.find((entry) => canonicalNbaAbbrev(entry.team?.abbreviation ?? "") === team);
    const stats = Object.fromEntries((row?.stats ?? []).map((stat) => [stat.name, stat.displayValue]));
    const { wins, losses, winPercent, gamesBehind, streak, "Last Ten Games": last10 } = stats;
    if (!/^\d+$/.test(wins) || !/^\d+$/.test(losses) || !winPercent || !gamesBehind || !streak || !last10) {
      throw new Error(`Missing verified regular-season standings for Cup finalist ${team}`);
    }
    return [team, {
      wins: Number(wins), losses: Number(losses), pct: winPercent.replace(/^0\./, "."),
      gb: gamesBehind === "-" ? "—" : gamesBehind, streak, last10,
    }];
  }));
}

// Do not rely on the model to retain the regular-season W/L. Stamp both
// structured surfaces from the independent standings feed before writing.
export function stampCupFinalStandings(source, standings) {
  if (!Object.keys(standings).length) return source;
  const seen = new Set();
  for (const name of ["eastStandings", "westStandings", "pulseIndex"]) {
    const current = extractExportLiteral(source, name);
    const rows = current.map((row) => {
      const team = canonicalNbaAbbrev(row.team);
      const record = standings[team];
      if (!record) return row;
      if (name === "pulseIndex") return { ...row, teamRecord: `${record.wins}-${record.losses}` };
      seen.add(team);
      return { ...row, ...record };
    });
    if (rows.every((row, i) => row === current[i])) continue;
    const { start, end } = exportLiteralBounds(source, name);
    const replacement = `[\n  ${rows.map((row) => JSON.stringify(row)).join(",\n  ")}\n]`;
    source = source.slice(0, start) + replacement + source.slice(end);
  }
  for (const team of Object.keys(standings)) {
    if (!seen.has(team)) throw new Error(`Cup finalist ${team} missing from generated standings`);
  }
  return source;
}
