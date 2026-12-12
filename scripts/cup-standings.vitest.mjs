// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { cupFinalTeamStandings, isNbaCupChampionship, regularSeasonCompetition, stampCupFinalStandings } from "./lib/cup-standings.mjs";
import { extractExportLiteral } from "./lib/pulse-export-parse.mjs";

const cupFinal = { type: { id: "39", abbreviation: "CC" }, notes: [{ headline: "NBA Cup Championship" }] };
const cupSemifinal = { type: { id: "1", abbreviation: "STD" }, notes: [{ headline: "NBA Cup - Semifinals" }] };

function entry(abbreviation, wins, losses, winPercent, gamesBehind, streak, last10) {
  return {
    team: { abbreviation },
    stats: Object.entries({ wins, losses, winPercent, gamesBehind, streak, "Last Ten Games": last10 })
      .map(([name, displayValue]) => ({ name, displayValue })),
  };
}

const official = { children: [
  { standings: { entries: [entry("BOS", "16", "8", ".667", "1.5", "W4", "5-5")] } },
  { standings: { entries: [entry("SA", "20", "5", ".800", "-", "W3", "8-2")] } },
] };

describe("NBA Cup regular-season separation", () => {
  it("excludes the championship even when ESPN's season type is regular season", () => {
    expect(regularSeasonCompetition(cupFinal, 2)).toBe(false);
    expect(isNbaCupChampionship({ notes: cupFinal.notes })).toBe(true);
    expect(isNbaCupChampionship({ type: cupFinal.type })).toBe(true);
  });

  it("includes earlier Cup rounds and ordinary regular-season games", () => {
    expect(regularSeasonCompetition(cupSemifinal, 2)).toBe(true);
    expect(regularSeasonCompetition({ notes: [{ headline: "NBA Cup - Group Play" }] }, 2)).toBe(true);
    expect(regularSeasonCompetition({}, 2)).toBe(true);
    expect(regularSeasonCompetition({}, 3)).toBe(false);
  });

  it("corrects standings and Pulse chips without touching scores or box lines", () => {
    const source = `
export const eastStandings = [{team:"BOS",wins:17,losses:8}];
export const westStandings = [{team:"SAS",wins:20,losses:6},{team:"LAL",wins:18,losses:5}];
export const pulseIndex = [{team:"BOS",teamRecord:"17-8",keyStats:"14 PTS"},{team:"SAS",teamRecord:"20-6",keyStats:"30 PTS"}];
export const gameResults = [{homeScore:94,awayScore:84,topLine:"30 PTS"}];`;
    const stamped = stampCupFinalStandings(source, cupFinalTeamStandings(official, new Set(["BOS", "SAS"])));
    expect(extractExportLiteral(stamped, "eastStandings")[0]).toMatchObject({ wins: 16, losses: 8, streak: "W4" });
    expect(extractExportLiteral(stamped, "westStandings")).toMatchObject([{ wins: 20, losses: 5, streak: "W3" }, { team: "LAL", wins: 18, losses: 5 }]);
    expect(extractExportLiteral(stamped, "pulseIndex")).toMatchObject([{ teamRecord: "16-8", keyStats: "14 PTS" }, { teamRecord: "20-5", keyStats: "30 PTS" }]);
    expect(extractExportLiteral(stamped, "gameResults")).toEqual(extractExportLiteral(source, "gameResults"));
  });

  it("does not silently invent a missing record", () => {
    expect(() => cupFinalTeamStandings(official, new Set(["LAL"]))).toThrow(/Missing verified/);
  });

  it("fixes the Dec. 12 edition's actual record and final score while it is current", () => {
    const source = readFileSync(new URL("../client/src/lib/pulseData.ts", import.meta.url), "utf8");
    if (extractExportLiteral(source, "pulseEdition").date !== "December 12, 2026") return;
    expect(extractExportLiteral(source, "eastStandings").find((row) => row.team === "BOS")).toMatchObject({ wins: 16, losses: 8 });
    expect(extractExportLiteral(source, "westStandings").find((row) => row.team === "SAS")).toMatchObject({ wins: 20, losses: 5 });
    expect(extractExportLiteral(source, "gameResults")[0]).toMatchObject({ homeScore: 94, awayScore: 84 });
    expect(extractExportLiteral(source, "narrative").headline).toContain("NBA Cup");
  });
});
