import { archiveEditions } from "./archiveData";
import { clutchData } from "./clutchData";
import { ratablePlayers } from "./communityRatablePlayers";
import { canonicalizePlayerName, playerSlug } from "./identity";
import { lineupData } from "./lineupData";
import { DIRECTORY_PAGE_SIZE } from "./nbaDirectory";
import { activeDirectoryPlayers } from "./nbaDirectoryData";
import {
  fantasyAlerts,
  gamePreviews,
  gameResults,
  injuryUpdates,
  pulseIndex,
  rookieWatch,
  statLeaders,
} from "./pulseData";
import { playerHasSubstantiveIndexData } from "./espnRoster";
import { playerHasSubstantiveDeskCard } from "./playerRosterStatus";
import { sentimentData } from "./sentimentData";
import { tradeValueData } from "./tradeValueData";
import { getAllPlayers } from "./searchUtils";
import { tonightPlayerLinks } from "./tonightPlayerLinks";

function addName(target: Set<string>, name: string | undefined | null) {
  const canonical = canonicalizePlayerName(String(name ?? "").trim());
  if (canonical) target.add(canonical);
}

/** Names the current desk actually links to `/player/:slug`. Directory pagination is client-only. */
export function linkedPlayerNames(): string[] {
  const names = new Set<string>();

  for (const row of pulseIndex as Array<{ player: string }>) addName(names, row.player);
  for (const row of injuryUpdates as Array<{ player: string }>) addName(names, row.player);
  for (const row of statLeaders as Array<{ player: string }>) addName(names, row.player);
  for (const row of fantasyAlerts as Array<{ player: string }>) addName(names, row.player);
  for (const row of rookieWatch as Array<{ player: string }>) addName(names, row.player);
  for (const row of gameResults as Array<{ topPerformer?: string }>) addName(names, row.topPerformer);
  for (const row of tradeValueData.players) addName(names, row.player);
  for (const row of clutchData.players) addName(names, row.player);
  addName(names, clutchData.clutchKing.player);
  addName(names, clutchData.worstInClutch.player);
  for (const row of ratablePlayers) addName(names, row.player);
  for (const row of sentimentData.playerSentiments ?? []) addName(names, row.player);

  for (const team of lineupData.teams) {
    for (const unit of [team.bestUnit, team.deathLineup, team.worstUnit, team.rookieLineup, team.newLookLineup]) {
      for (const name of unit?.players ?? []) addName(names, name);
    }
  }
  for (const unit of lineupData.leagueWideBest) {
    for (const name of unit.players) addName(names, name);
  }

  for (const game of gamePreviews as Array<{ awayTeam: string; homeTeam: string; keyMatchup?: string; storyline?: string }>) {
    for (const link of tonightPlayerLinks(game)) addName(names, link.name);
  }

  for (const row of activeDirectoryPlayers.slice(0, DIRECTORY_PAGE_SIZE)) addName(names, row.name);

  const mentioned = new Set(getAllPlayers().map((player) => canonicalizePlayerName(player.name)));
  for (const edition of archiveEditions.slice(0, 3)) {
    addName(names, edition.topPlayer);
    for (const name of edition.players ?? []) {
      if (mentioned.has(canonicalizePlayerName(name))) addName(names, name);
    }
  }

  return [...names];
}

export function linkedPlayerSlugs(): string[] {
  return [...new Set(linkedPlayerNames().map((name) => playerSlug(name)).filter(Boolean))];
}

export function linkedPlayersForPrerender(): string[] {
  const pulseByName = new Map(
    (pulseIndex as Array<{ player: string; keyStats?: string; note?: string; indexScore?: number }>).map((row) => [
      canonicalizePlayerName(row.player),
      row,
    ]),
  );
  const slugs = new Set<string>();
  const candidates = new Set([...linkedPlayerNames(), ...getAllPlayers().map((player) => player.name)]);
  for (const name of candidates) {
    const slug = playerSlug(name);
    if (!slug) continue;
    const card = pulseByName.get(canonicalizePlayerName(name));
    const substantive = playerHasSubstantiveDeskCard(card);
    if (playerHasSubstantiveIndexData(name, { substantive }) || substantive) slugs.add(slug);
  }
  return [...slugs];
}
