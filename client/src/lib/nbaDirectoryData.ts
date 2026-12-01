import activeJson from "../data/nba-directory/active.json";
import metaJson from "../data/nba-directory/meta.json";
import type { DirectoryPlayer } from "./nbaDirectory";

export interface DirectoryMeta {
  generatedAt: string;
  season: string;
  activeCount: number;
  allTimeCount: number;
  espnRosterCount: number;
  espnMatched: number;
  espnOnly: number;
  wikidataPlayers: number;
  sources: { name: string; url: string; license: string; what: string }[];
  regen: string;
}

export const nbaDirectoryMeta = metaJson as DirectoryMeta;
export const activeDirectoryPlayers = activeJson as DirectoryPlayer[];

const letterLoaders = import.meta.glob("../data/nba-directory/letters/*.json");

let allTimePromise: Promise<DirectoryPlayer[]> | null = null;

export function loadAllTimePlayers(): Promise<DirectoryPlayer[]> {
  allTimePromise ??= (async () => {
    const mods = await Promise.all(Object.values(letterLoaders).map((load) => load()));
    const rows = mods.flatMap((mod) => {
      const data = mod as { default?: DirectoryPlayer[] };
      return data.default ?? (mod as DirectoryPlayer[]);
    });
    rows.sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
    return rows;
  })();
  return allTimePromise;
}
