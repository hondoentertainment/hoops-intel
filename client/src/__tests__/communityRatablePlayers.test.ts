import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { communityPulseData } from "../lib/communityPulseData";
import {
  RATABLE_TEAM_FALLBACKS,
  currentTeamFromActiveRoster,
  ratablePlayers,
  resolveRatableTeam,
} from "../lib/communityRatablePlayers";
import { canonicalizeTeamCode } from "../lib/identity";
import { normalizeDirectoryText } from "../lib/nbaDirectory";
import type { DirectoryPlayer } from "../lib/nbaDirectory";

const dataDir = join(dirname(fileURLToPath(import.meta.url)), "../data/nba-directory");
const activeRoster = JSON.parse(readFileSync(join(dataDir, "active.json"), "utf8")) as DirectoryPlayer[];

function rosterRow(player: string): DirectoryPlayer | undefined {
  const key = normalizeDirectoryText(player);
  return activeRoster.find((row) => normalizeDirectoryText(row.name) === key);
}

function rosterCurrentTeam(player: string): string {
  const teams = rosterRow(player)?.teams ?? [];
  const last = teams[teams.length - 1] ?? "";
  return last ? canonicalizeTeamCode(last) : "";
}

describe("community ratable players", () => {
  it("resolves every ratable player's team from the active roster dataset", () => {
    expect(ratablePlayers).toHaveLength(20);
    for (const row of ratablePlayers) {
      const roster = rosterRow(row.player);
      expect(roster, row.player).toBeDefined();
      expect(row.team).toBe(rosterCurrentTeam(row.player));
      expect(row.team).toBe(currentTeamFromActiveRoster(row.player));
      expect(row.team).toBe(resolveRatableTeam(row.player));
    }
  });

  it("keeps accurate 2026-27 clubs for traded ratable players", () => {
    const teamOf = (player: string) => ratablePlayers.find((row) => row.player === player)?.team;
    expect(teamOf("Anthony Davis")).toBe("WAS");
    expect(teamOf("Trae Young")).toBe("WAS");
    expect(teamOf("Kawhi Leonard")).toBe("TOR");
    expect(teamOf("Brandon Ingram")).toBe("LAC");
    expect(teamOf("LaMelo Ball")).toBe("MIN");
    expect(teamOf("Julius Randle")).toBe("BRK");
    expect(RATABLE_TEAM_FALLBACKS["Anthony Davis"]).toBe("WAS");
    expect(RATABLE_TEAM_FALLBACKS["Trae Young"]).toBe("WAS");
    expect(RATABLE_TEAM_FALLBACKS["Kawhi Leonard"]).toBe("TOR");
    expect(RATABLE_TEAM_FALLBACKS["Brandon Ingram"]).toBe("LAC");
    expect(RATABLE_TEAM_FALLBACKS["LaMelo Ball"]).toBe("MIN");
    expect(RATABLE_TEAM_FALLBACKS["Julius Randle"]).toBe("BRK");
  });

  it("keeps Darius Garland on LAC and Ivica Zubac on IND", () => {
    const garland = communityPulseData.mvpRankings.find((row) => row.player === "Darius Garland");
    const zubac = communityPulseData.mvpRankings.find((row) => row.player === "Ivica Zubac");
    if (garland) expect(garland.team).toMatch(/Clippers|LAC/);
    if (zubac) expect(zubac.team).toMatch(/Pacers|IND/);
    expect(rosterCurrentTeam("Darius Garland")).toBe("LAC");
    expect(rosterCurrentTeam("Ivica Zubac")).toBe("IND");
  });
});
