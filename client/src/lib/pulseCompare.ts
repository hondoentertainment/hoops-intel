import { matchesPlayerQuery } from "./playerToolLinks";

export type PulseComparePlayer = { player: string };

export type PulseComparePreset = { label: string; a: string; b: string };

export const PULSE_COMPARE_PRESETS: PulseComparePreset[] = [
  { label: "Brunson vs Mitchell", a: "Jalen Brunson", b: "Donovan Mitchell" },
  { label: "Wemby vs SGA", a: "Victor Wembanyama", b: "Shai Gilgeous-Alexander" },
  { label: "Mobley vs Towns", a: "Evan Mobley", b: "Karl-Anthony Towns" },
];

export function pulseIndexForName(players: readonly PulseComparePlayer[], name: string): number {
  return players.findIndex((row) => row.player === name);
}

export function pulseIndexForQuery(players: readonly PulseComparePlayer[], query: string): number {
  if (!query) return -1;
  return players.findIndex((row) => matchesPlayerQuery(query, row.player));
}

function otherIndex(count: number, taken: number): number {
  if (count <= 1) return 0;
  if (taken === 0) return 1;
  return 0;
}

/** Default Pulse compare: #1 vs #2. Query params override, and B never duplicates A. */
export function defaultPulseCompareIndexes(
  players: readonly PulseComparePlayer[],
  queryA = "",
  queryB = "",
): { aIdx: number; bIdx: number } {
  if (players.length === 0) return { aIdx: 0, bIdx: 0 };
  const fromA = pulseIndexForQuery(players, queryA);
  const fromB = pulseIndexForQuery(players, queryB);
  const aIdx = fromA >= 0 ? fromA : 0;
  let bIdx = fromB >= 0 ? fromB : otherIndex(players.length, aIdx);
  if (bIdx === aIdx) bIdx = otherIndex(players.length, aIdx);
  return { aIdx, bIdx };
}

/** Hide a preset only when one of its players is missing from today's Pulse Index. */
export function availablePulseComparePresets(
  players: readonly PulseComparePlayer[],
  presets: readonly PulseComparePreset[] = PULSE_COMPARE_PRESETS,
): PulseComparePreset[] {
  return presets.filter((preset) => pulseIndexForName(players, preset.a) >= 0 && pulseIndexForName(players, preset.b) >= 0);
}
