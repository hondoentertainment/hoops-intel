import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const RECORD = /^\d{1,2}-\d{1,2}$/;

export function parseEditionStandings(pulseFile) {
  const records = new Map();
  const block = (name) => {
    const match = pulseFile.match(new RegExp(`export const ${name} = (\\[[\\s\\S]*?\\]);`));
    return match?.[1] ?? "";
  };
  for (const source of [block("eastStandings"), block("westStandings"), block("standings")]) {
    for (const row of source.matchAll(/team:\s*"([A-Z]{2,3})"\s*,\s*wins:\s*(\d+)\s*,\s*losses:\s*(\d+)/g)) {
      records.set(row[1], `${row[2]}-${row[3]}`);
    }
  }
  return records;
}

export function readEditionStandings(root = ROOT) {
  try {
    return parseEditionStandings(readFileSync(join(root, "client/src/lib/pulseData.ts"), "utf8"));
  } catch {
    return new Map();
  }
}

export function standingsPromptBlock(records = readEditionStandings()) {
  if (!records.size) return "(daily standings snapshot unavailable)";
  return [...records.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([team, record]) => `${team} ${record}`)
    .join("\n");
}

export function syncCommunityPulseRecords(source, records = readEditionStandings()) {
  let next = source;
  for (const [team, record] of records) {
    if (!RECORD.test(record)) continue;
    const pattern = new RegExp(
      `(team:\\s*"${team}",\\s*teamFull:\\s*"[^"]+",\\s*record:\\s*")([^"]+)(")`,
    );
    next = next.replace(pattern, `$1${record}$3`);
  }
  return next;
}

export function syncLineupRecords(source, records = readEditionStandings()) {
  let next = source;
  for (const [team, record] of records) {
    if (!RECORD.test(record)) continue;
    const pattern = new RegExp(`(team:\\s*"${team}",\\s*teamRecord:\\s*")([^"]+)(")`);
    next = next.replace(pattern, `$1${record}$3`);
  }
  return next;
}
