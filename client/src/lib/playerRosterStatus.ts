import { canonicalizePlayerName, playerSlug } from "./identity";
import { isPulseOnlyPlayer, playerHasEspnProfileData } from "./espnRoster";

export type RosterStatus = "active" | "inactive" | "retired" | "historical" | "prospect";

export interface RosterStatusInfo {
  status: RosterStatus;
  label: string;
  detail: string;
  indexable: boolean;
}

/** Shared chrome so thin / prospect / archive pages do not look like live NBA cards. */
export interface PlayerProfileFrame {
  live: boolean;
  teamLabel: string;
  teamValue: string;
  showTeamLinks: boolean;
  jsonLdAffiliation: boolean;
  shareAsLiveCard: boolean;
}

/** Hall-of-fame / comparison names that leak into archive `players[]` arrays. */
export const HISTORICAL_PLAYER_NAMES = [
  "Allan Houston",
  "Avery Johnson",
  "Charles Smith",
  "Clyde Drexler",
  "David Robinson",
  "Dikembe Mutombo",
  "Hakeem Olajuwon",
  "Jason Kidd",
  "John Starks",
  "Kevin Garnett",
  "Kevin McHale",
  "Kobe Bryant",
  "Larry Bird",
  "Latrell Sprewell",
  "Manu Ginobili",
  "Michael Jordan",
  "Patrick Ewing",
  "Pau Gasol",
  "Richard Jefferson",
  "Robert Horry",
  "Robert Parish",
  "Scottie Pippen",
  "Shaquille O'Neal",
  "Tim Duncan",
  "Tony Parker",
] as const;

/** Retired or inactive players that still have current-era archive coverage. */
export const RETIRED_PLAYER_NAMES = ["Chris Paul"] as const;

/** Coaches, executives, and media voices that sometimes appear in archive player lists. */
export const NON_PLAYER_NAMES = [
  "Billy Hunter",
  "Charles Barkley",
  "David Stern",
  "Gregg Popovich",
  "Tom Thibodeau",
] as const;

/**
 * Archive names that must never render as a current NBA roster card.
 * Thin draft / incoming profiles (historically VJ Edgecombe) belong here —
 * Pulse or injury-wire membership still wins and marks them active.
 */
export const PROSPECT_PLAYER_NAMES = [
  "VJ Edgecombe",
] as const;

const HISTORICAL = new Set(HISTORICAL_PLAYER_NAMES.map((n) => canonicalizePlayerName(n)));
const RETIRED = new Set(RETIRED_PLAYER_NAMES.map((n) => canonicalizePlayerName(n)));
const NON_PLAYER = new Set(NON_PLAYER_NAMES.map((n) => canonicalizePlayerName(n)));
const PROSPECT = new Set(PROSPECT_PLAYER_NAMES.map((n) => canonicalizePlayerName(n)));

export function isHistoricalPlayerName(name: string): boolean {
  return HISTORICAL.has(canonicalizePlayerName(name));
}

export function isRetiredPlayerName(name: string): boolean {
  return RETIRED.has(canonicalizePlayerName(name));
}

export function isNonPlayerName(name: string): boolean {
  return NON_PLAYER.has(canonicalizePlayerName(name));
}

export function isProspectPlayerName(name: string): boolean {
  return PROSPECT.has(canonicalizePlayerName(name));
}

export function getPlayerRosterStatus(
  name: string,
  context: { inPulse?: boolean; hasCurrentTeam?: boolean; mentions?: number } = {},
): RosterStatusInfo {
  const canonical = canonicalizePlayerName(name);
  const mentions = context.mentions ?? 0;

  if (NON_PLAYER.has(canonical)) {
    return {
      status: "historical",
      label: "Not a player profile",
      detail: "This name appears in Hoops Intel coverage as a coach, executive, or media voice, not as a current roster player.",
      indexable: false,
    };
  }

  if (HISTORICAL.has(canonical)) {
    return {
      status: "historical",
      label: "Historical",
      detail: "Hall of Fame / historical figure used as context. Not on a current NBA roster.",
      indexable: false,
    };
  }

  if (RETIRED.has(canonical)) {
    return {
      status: "retired",
      label: "Retired",
      detail: "Not on an active NBA roster. Archive coverage below is historical, not live Pulse intel.",
      indexable: mentions > 0,
    };
  }

  if (context.inPulse || context.hasCurrentTeam) {
    return {
      status: "active",
      label: "Active",
      detail: "Appears on the current Hoops Intel desk (Pulse Index, injury wire, or today's edition).",
      indexable: true,
    };
  }

  if (PROSPECT.has(canonical)) {
    return {
      status: "prospect",
      label: "Prospect archive",
      detail: "Draft / incoming profile from past editions only. Not a current NBA roster card — no live counting stats or active-team line on this page.",
      indexable: mentions >= 2,
    };
  }

  if (mentions >= 2) {
    return {
      status: "inactive",
      label: "Archive only",
      detail: "Past-edition mentions only. Not a current NBA roster or Pulse card — no live counting stats on this page.",
      indexable: true,
    };
  }

  return {
    status: "inactive",
    label: "Limited coverage",
    detail: "Thin archive mention only — not a current NBA roster card and not enough live intel for a populated player page.",
    indexable: false,
  };
}

export function isCurrentNbaRosterCard(context: {
  inPulse?: boolean;
  hasCurrentTeam?: boolean;
} = {}): boolean {
  return Boolean(context.inPulse || context.hasCurrentTeam);
}

export function playerCoverageEmptyState(
  name: string,
  roster: RosterStatusInfo,
): { kicker: string; title: string; body: string; pill: string } {
  if (roster.status === "retired") {
    return {
      kicker: "Retired",
      title: `${name} is not on an active NBA roster`,
      body: roster.detail,
      pill: "RETIRED",
    };
  }
  if (roster.status === "historical") {
    return {
      kicker: roster.label,
      title: `${name} is not a current NBA roster profile`,
      body: roster.detail,
      pill: "HISTORICAL",
    };
  }
  if (roster.status === "prospect") {
    return {
      kicker: "Prospect archive",
      title: `${name} is not a current NBA roster card`,
      body: "This is a thin archive / prospect profile. Hoops Intel is not assigning a current team, Pulse line, or live counting stats — past-edition mentions only.",
      pill: "PROSPECT",
    };
  }
  return {
    kicker: "Archive only",
    title: `No current NBA stats for ${name}`,
    body: "This page has no Pulse card and no roster line from the desk. Hoops Intel is not inventing either. An ESPN season line, when the feed has one, is labeled in the desk take.",
    pill: "ARCHIVE ONLY",
  };
}

/** Live desk card (injury wire / edition) that still has no Pulse counting line. */
export function playerLiveEmptyState(
  name: string,
  injury?: { status: string; injury: string } | null,
): { kicker: string; title: string; body: string; pill: string } {
  if (injury) {
    return {
      kicker: "Availability",
      title: `${name} is ${injury.status} — no Pulse counting line today`,
      body: `${injury.injury}. This profile stays on the desk for availability, not an empty stat shell — Hoops Intel is not inventing counting stats while there is no Pulse Index card.`,
      pill: injury.status.toUpperCase(),
    };
  }
  return {
    kicker: "Desk coverage",
    title: `No Pulse counting line for ${name}`,
    body: "This player is on today's desk but does not have a Pulse Index card. Archive mentions and injury notes (if any) are the coverage — not a blank stat panel.",
    pill: "NO PULSE LINE",
  };
}

export function playerProfileFrame(
  roster: RosterStatusInfo,
  teams: string[] = [],
): PlayerProfileFrame {
  const live = roster.status === "active";
  const teamValue = live
    ? teams.filter(Boolean).join(", ") || "—"
    : "Not on a current NBA roster";
  return {
    live,
    teamLabel: live ? "Current team" : "Current team",
    teamValue,
    showTeamLinks: live && teams.length > 0,
    jsonLdAffiliation: live && teams.length > 0,
    shareAsLiveCard: live,
  };
}

/**
 * Rich desk card: counting stats, a Pulse score, and a context blurb.
 * Archive name-drops do not qualify — those pages stay a thin state.
 */
export function playerHasSubstantiveDeskCard(
  card?: { keyStats?: string | null; note?: string | null; indexScore?: number | null } | null,
): boolean {
  if (!card) return false;
  const stats = card.keyStats?.trim() ?? "";
  const note = card.note?.trim() ?? "";
  return stats.length > 0 && note.length > 0 && typeof card.indexScore === "number" && Number.isFinite(card.indexScore);
}

/**
 * Crawl gate. Historical names stay out. Pulse-only shells (Chris Paul,
 * Kawhi Leonard, VJ Edgecombe) need a substantive Pulse card. Everyone
 * else may also qualify with an ESPN roster team and athlete id.
 */
export function profileSeoIndexable(
  name: string,
  context: { inPulse?: boolean; hasCurrentTeam?: boolean; mentions?: number; substantive?: boolean } = {},
): boolean {
  const roster = getPlayerRosterStatus(name, context);
  if (roster.status === "historical") return false;
  if (isPulseOnlyPlayer(name) || roster.status === "retired" || roster.status === "prospect") {
    return Boolean(context.substantive);
  }
  if (context.substantive) return true;
  return playerHasEspnProfileData(name);
}

/** Sitemap-quality gate: populated current-era pages, plus retired players with real archive. */
export function isIndexablePlayerProfile(
  name: string,
  context: { inPulse?: boolean; hasCurrentTeam?: boolean; mentions?: number } = {},
): boolean {
  return getPlayerRosterStatus(name, context).indexable;
}

export function indexablePlayerSlug(name: string): string {
  return playerSlug(name);
}
