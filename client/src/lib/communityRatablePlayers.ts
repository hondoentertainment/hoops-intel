// Top 20 ratable players for the Community Pulse voting section.
//
// This list intentionally lives in its own file (separate from
// `communityPulseData.ts`) because `communityPulseData.ts` is rewritten
// end-to-end every week by `generate-community-pulse.mjs`. Keeping the
// ratable-player list here means a prompt regression on the weekly
// generator can no longer drop the export and break CommunityPulse.tsx
// at build time (which is what happened on 2026-04-20).
//
// Team labels resolve from the ESPN active-roster directory so a trade
// cannot leave a stale abbreviation on /community-pulse.

import { activeDirectoryPlayers } from "./nbaDirectoryData";
import { normalizeDirectoryText } from "./nbaDirectory";
import { canonicalizeTeamCode } from "./identity";

export interface RatablePlayer {
  player: string;
  team: string;
}

/** 2026–27 clubs used only when the active-roster directory has no row. */
export const RATABLE_TEAM_FALLBACKS: Record<string, string> = {
  "Shai Gilgeous-Alexander": "OKC",
  "Luka Doncic": "LAL",
  "Victor Wembanyama": "SAS",
  "Jayson Tatum": "BOS",
  "Nikola Jokic": "DEN",
  "Jalen Johnson": "ATL",
  "Cade Cunningham": "DET",
  "Julius Randle": "BRK",
  "LaMelo Ball": "MIN",
  "Brandon Ingram": "LAC",
  "Anthony Edwards": "MIN",
  "Devin Booker": "PHX",
  "Kevin Durant": "HOU",
  "Jalen Brunson": "NYK",
  "Evan Mobley": "CLE",
  "Trae Young": "WAS",
  "Kawhi Leonard": "TOR",
  "Cooper Flagg": "DAL",
  "Anthony Davis": "WAS",
  "Jamal Murray": "DEN",
};

const RATABLE_PLAYER_NAMES = Object.keys(RATABLE_TEAM_FALLBACKS);

const rosterByName = new Map(
  activeDirectoryPlayers.map((row) => [normalizeDirectoryText(row.name), row]),
);

export function currentTeamFromActiveRoster(player: string): string {
  const row = rosterByName.get(normalizeDirectoryText(player));
  const last = row?.teams?.[row.teams.length - 1] ?? "";
  return last ? canonicalizeTeamCode(last) : "";
}

export function resolveRatableTeam(player: string, fallback = RATABLE_TEAM_FALLBACKS[player] ?? ""): string {
  return currentTeamFromActiveRoster(player) || canonicalizeTeamCode(fallback);
}

export const ratablePlayers: RatablePlayer[] = RATABLE_PLAYER_NAMES.map((player) => ({
  player,
  team: resolveRatableTeam(player),
}));
