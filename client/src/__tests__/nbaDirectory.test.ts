import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { collegesOverlap, namesAlign, personKeys } from "../../../scripts/fetch-player-directory.mjs";
import { playerHeadshotIds } from "../lib/playerHeadshotData";
import {
  directoryLetter,
  directoryPageSlice,
  directoryYearsLabel,
  filterDirectoryPlayers,
  sortDirectoryPlayers,
  type DirectoryPlayer,
} from "../lib/nbaDirectory";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../..");
const dataDir = join(root, "client/src/data/nba-directory");

function player(partial: Partial<DirectoryPlayer> & Pick<DirectoryPlayer, "id" | "name">): DirectoryPlayer {
  return { status: "retired", teams: [], ...partial };
}

describe("nba directory query", () => {
  const rows: DirectoryPlayer[] = [
    player({
      id: "Q1",
      name: "Michael Jordan",
      status: "retired",
      fromYear: 1984,
      toYear: 2003,
      pos: "SG",
      teams: ["CHI", "WAS"],
      college: "University of North Carolina",
      height: "198 cm",
    }),
    player({
      id: "Q2",
      name: "LeBron James",
      status: "active",
      fromYear: 2003,
      toYear: 2026,
      pos: "SF/PF",
      teams: ["CLE", "MIA", "LAL"],
      country: "United States",
      height: "6' 9\"",
    }),
    player({
      id: "Q3",
      name: "Oscar Robertson",
      status: "retired",
      fromYear: 1960,
      toYear: 1974,
      pos: "PG",
      teams: ["CIN"],
      college: "University of Cincinnati",
    }),
    player({
      id: "Q4",
      name: "A.C. Green",
      status: "retired",
      fromYear: 1985,
      toYear: 2001,
      pos: "PF",
      teams: ["LAL"],
    }),
    player({
      id: "espn:9",
      name: "Rookie Only",
      status: "active",
      pos: "C",
      teams: ["BOS"],
    }),
  ];

  it("searches name, college, and team without inventing a hit", () => {
    expect(filterDirectoryPlayers(rows, { text: "jordan" }).map((row) => row.id)).toEqual(["Q1"]);
    expect(filterDirectoryPlayers(rows, { text: "cincinnati" }).map((row) => row.id)).toEqual(["Q3"]);
    expect(filterDirectoryPlayers(rows, { text: "lal" }).map((row) => row.id)).toEqual(["Q4", "Q2"]);
    expect(filterDirectoryPlayers(rows, { text: "zzzz-not-a-player" })).toEqual([]);
    expect(filterDirectoryPlayers(rows, { text: "A.C." }).map((row) => row.name)).toEqual(["A.C. Green"]);
  });

  it("filters status, decade, team, position, and letter", () => {
    expect(filterDirectoryPlayers(rows, { status: "active" }).map((row) => row.name)).toEqual([
      "LeBron James",
      "Rookie Only",
    ]);
    expect(filterDirectoryPlayers(rows, { status: "retired", decade: 1960 }).map((row) => row.name)).toEqual([
      "Oscar Robertson",
    ]);
    expect(filterDirectoryPlayers(rows, { decade: 2020 }).map((row) => row.id)).toEqual(["Q2"]);
    expect(filterDirectoryPlayers(rows, { decade: 1990, team: "CHI" }).map((row) => row.id)).toEqual(["Q1"]);
    expect(filterDirectoryPlayers(rows, { position: "SF" }).map((row) => row.id)).toEqual(["Q2"]);
    expect(filterDirectoryPlayers(rows, { position: "PF" }).map((row) => row.name)).toEqual(["A.C. Green", "LeBron James"]);
    expect(filterDirectoryPlayers(rows, { letter: "R" }).map((row) => row.name)).toEqual(["Oscar Robertson"]);
    expect(filterDirectoryPlayers(rows, { letter: "O" }).map((row) => row.name)).toEqual(["Rookie Only"]);
    expect(filterDirectoryPlayers(rows, { decade: 1950 })).toEqual([]);
    expect(filterDirectoryPlayers(rows, { decade: 2020, status: "active" }).every((row) => row.fromYear != null || row.id === "espn:9")).toBe(true);
  });

  it("sorts by name, years, and position, keeping missing years last", () => {
    expect(sortDirectoryPlayers(rows, "name").map((row) => row.name)[0]).toBe("A.C. Green");
    expect(sortDirectoryPlayers(rows, "fromYear").map((row) => row.id)).toEqual(["Q3", "Q1", "Q4", "Q2", "espn:9"]);
    expect(sortDirectoryPlayers(rows, "pos").map((row) => row.pos)).toEqual(["C", "PF", "PG", "SF/PF", "SG"]);
    expect(directoryYearsLabel(rows[1]!)).toBe("2003–2026");
    expect(directoryYearsLabel(rows[4]!)).toBe("");
    expect(directoryLetter("Dennis Rodman Jr.")).toBe("R");
    expect(directoryPageSlice(rows, 0, 2)).toHaveLength(2);
  });
});

describe("roster name reconciliation", () => {
  it("treats spaced initials and a missing generational suffix as the same core name", () => {
    expect(personKeys("T.J. McConnell").core).toBe(personKeys("T. J. McConnell").core);
    expect(personKeys("P.J. Washington").core).toBe("pj washington");
    expect(namesAlign("T.J. McConnell", "T. J. McConnell")).toBe(true);
    expect(namesAlign("P.J. Washington", "P. J. Washington")).toBe(true);
    expect(namesAlign("Jimmy Butler III", "Jimmy Butler")).toBe(true);
    expect(namesAlign("Mike Conley", "Mike Conley Jr.")).toBe(true);
    expect(namesAlign("Gary Trent Jr.", "Gary Trent")).toBe(true);
    expect(collegesOverlap("Marquette", "Marquette University")).toBe(true);
    expect(collegesOverlap("Ohio State", "Ohio State University")).toBe(true);
    expect(collegesOverlap("Duke", "Ohio University")).toBe(false);
  });
});

describe("nba directory data shape", () => {
  const meta = JSON.parse(readFileSync(join(dataDir, "meta.json"), "utf8")) as {
    activeCount: number;
    allTimeCount: number;
    espnRosterCount: number;
    season: string;
  };
  const active = JSON.parse(readFileSync(join(dataDir, "active.json"), "utf8")) as DirectoryPlayer[];
  const letters = readdirSync(join(dataDir, "letters")).filter((name) => name.endsWith(".json"));
  const all = letters.flatMap(
    (name) => JSON.parse(readFileSync(join(dataDir, "letters", name), "utf8")) as DirectoryPlayer[],
  );

  it("has unique ids, required fields, and a plausible active count versus ESPN", () => {
    expect(meta.season).toBe("2026-27");
    expect(active.length).toBe(meta.activeCount);
    expect(all.length).toBe(meta.allTimeCount);
    expect(active.length).toBeGreaterThanOrEqual(450);
    expect(active.length).toBeLessThanOrEqual(650);
    expect(all.length).toBeGreaterThan(4500);

    const ids = all.map((row) => row.id);
    expect(new Set(ids).size).toBe(ids.length);
    const activeIds = new Set(active.map((row) => row.id));
    expect(activeIds.size).toBe(active.length);
    for (const row of active) expect(all.some((item) => item.id === row.id)).toBe(true);

    for (const row of all) {
      expect(row.id).toMatch(/^(Q\d+|espn:\d+)$/);
      expect(row.name.trim().length).toBeGreaterThan(1);
      expect(row.status === "active" || row.status === "retired").toBe(true);
      expect(Array.isArray(row.teams)).toBe(true);
      for (const team of row.teams) expect(team).toMatch(/^[A-Z]{2,5}$/);
      if (row.fromYear != null) expect(row.fromYear).toBeGreaterThanOrEqual(1946);
      if (row.toYear != null) expect(row.toYear).toBeLessThanOrEqual(2027);
      if (row.fromYear != null && row.toYear != null) expect(row.fromYear).toBeLessThanOrEqual(row.toYear);
      expect(row.name).not.toMatch(/placeholder|lorem ipsum|coming soon|\bTBD\b/i);
    }

    const headshots = new Set(Object.keys(playerHeadshotIds));
    const normalize = (name: string) =>
      name
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[.'’]/g, "")
        .replace(/\b(jr|sr|ii|iii|iv)\b/g, "")
        .replace(/[^a-z0-9]+/g, " ")
        .trim()
        .replace(/\s+/g, " ");
    const activeKeys = active.map((row) => normalize(row.name));
    const overlap = activeKeys.filter((key) => headshots.has(key)).length;
    expect(overlap / active.length).toBeGreaterThan(0.75);
    expect(overlap / headshots.size).toBeGreaterThan(0.75);
    expect(active.length).toBe(meta.espnRosterCount);

    const byCore = new Map<string, DirectoryPlayer[]>();
    for (const row of all) {
      const key = personKeys(row.name).core;
      const list = byCore.get(key) ?? [];
      list.push(row);
      byCore.set(key, list);
    }
    for (const core of ["jimmy butler", "mike conley", "tj mcconnell", "pj washington"]) {
      const rows = byCore.get(core) ?? [];
      expect(rows.map((row) => row.status)).toEqual(["active"]);
      expect(rows[0]?.id.startsWith("espn:")).toBe(false);
    }
    const trent = byCore.get("gary trent") ?? [];
    expect(trent.map((row) => row.status).sort()).toEqual(["active", "retired"]);
    expect(trent.find((row) => row.status === "retired")?.name).toBe("Gary Trent");
  });
});
