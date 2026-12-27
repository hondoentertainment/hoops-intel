import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  parseEditionStandings,
  syncCommunityPulseRecords,
  syncLineupRecords,
} from "../lib/weekly-standings.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");

describe("weekly standings sync", () => {
  it("reads the daily edition W-L snapshot from pulseData", () => {
    const pulse = readFileSync(join(ROOT, "client/src/lib/pulseData.ts"), "utf8");
    const records = parseEditionStandings(pulse);
    expect(records.get("SAS")).toMatch(/^\d{1,2}-\d{1,2}$/);
    expect(records.get("BOS")).toMatch(/^\d{1,2}-\d{1,2}$/);
  });

  it("rewrites structured weekly records to the daily snapshot", () => {
    const records = new Map([["SAS", "27-6"], ["MIA", "20-12"]]);
    const pulse = syncCommunityPulseRecords(
      `team: "SAS",
      teamFull: "San Antonio Spurs",
      record: "24-6",`,
      records,
    );
    expect(pulse).toContain('record: "27-6"');
    expect(pulse).not.toContain('record: "24-6"');

    const lineups = syncLineupRecords(
      `team: "SAS",
    teamRecord: "24-6",`,
      records,
    );
    expect(lineups).toContain('teamRecord: "27-6"');
  });
});
