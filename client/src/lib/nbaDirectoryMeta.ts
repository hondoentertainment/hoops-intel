import metaJson from "../data/nba-directory/meta.json";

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
