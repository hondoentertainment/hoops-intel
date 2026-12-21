import { gamePreviews, gameResults, pulseIndex } from "./pulseData";
import { getGameCenterById, sportsEventJsonLd } from "./gameCenter";
import { TEAM_NAMES, canonicalizeTeamCode, playerSlug, resolveTeamAbbr } from "./identity";
import { findPlayerBySlug, findPlayerInjury } from "./playerIntel";
import {
  getPlayerRosterStatus,
  isProspectPlayerName,
  isRetiredPlayerName,
  playerHasSubstantiveDeskCard,
  profileSeoIndexable,
} from "./playerRosterStatus";
import { espnCurrentTeam } from "./espnRoster";
import { latestPlayerStatLine } from "./playerStatLine";
import { linkedPlayersForPrerender } from "./linkedPlayers";
import {
  editionCanonicalUrl,
  editionNewsArticleJsonLd,
  editionOgImageUrl,
  editionPageDescription,
  editionPageTitle,
  editionsForDate,
  isEditionDate,
  liveEditionIso,
  uniqueEditionDatesNewestFirst,
} from "./editionPermalinks";
import { pulseComparePageSeo, seasonComparePageSeo } from "./compareSeo";
import {
  DEFAULT_OG_IMAGE,
  gamePageMeta,
  playerPageMeta,
  playerProfileCanonicalUrl,
  playerHealthOgImage,
  resolveRouteSeo,
  toMetaTags,
  type PageSeo,
} from "./seoConfig";

export interface PrerenderHead {
  title: string;
  description: string;
  canonicalUrl: string;
  ogImage: string;
  ogType: "website" | "article";
  noindex: boolean;
  jsonLd?: Record<string, unknown>;
  rssUrl?: string;
  rssTitle?: string;
}

function fromPageSeo(seo: PageSeo): PrerenderHead {
  const tags = toMetaTags(seo);
  return {
    title: tags.title,
    description: tags.description,
    canonicalUrl: tags.canonicalUrl,
    ogImage: tags.ogImage,
    ogType: tags.ogType ?? "website",
    noindex: Boolean(tags.noindex),
    jsonLd: tags.jsonLd,
  };
}

function playerTeams(player: { name: string; teams: string[] }): string[] {
  const teams = [...player.teams];
  if (isProspectPlayerName(player.name) || isRetiredPlayerName(player.name)) return teams;
  const espnTeam = espnCurrentTeam(player.name);
  if (espnTeam && !teams.includes(espnTeam)) teams.push(espnTeam);
  return teams;
}

function playerHead(slug: string): PrerenderHead {
  const player = findPlayerBySlug(slug);
  const currentPulse = player ? pulseIndex.find((row) => row.player === player.name) : undefined;
  const currentInjury = player ? findPlayerInjury(player.name) : null;
  const teams = player ? playerTeams(player) : [];
  const espnTeam =
    player && !isProspectPlayerName(player.name) && !isRetiredPlayerName(player.name)
      ? espnCurrentTeam(player.name)
      : "";
  const rosterContext = {
    inPulse: Boolean(currentPulse),
    hasCurrentTeam: Boolean(currentPulse || currentInjury || espnTeam),
    mentions: player?.mentions,
  };
  const substantive = playerHasSubstantiveDeskCard(currentPulse);
  const roster = player ? getPlayerRosterStatus(player.name, rosterContext) : null;
  const indexable = player ? profileSeoIndexable(player.name, { ...rosterContext, substantive }) : false;
  const recent = player ? latestPlayerStatLine(player.name) : null;
  const teamCode = espnTeam || teams[teams.length - 1] || currentPulse?.team || "";
  const teamName = teamCode ? TEAM_NAMES[canonicalizeTeamCode(teamCode)] || teamCode : "";
  const meta = playerPageMeta({
    name: player?.name,
    slug,
    found: Boolean(player),
    rank: currentPulse?.rank,
    keyStats: currentPulse?.keyStats,
    note: currentPulse?.note,
    rosterLabel: roster?.label,
    rosterDetail: roster?.detail,
    rosterActive: roster ? roster.status === "active" : undefined,
    team: teamCode,
    teamName,
    statLine: recent?.line,
    statDate: recent?.date,
  });
  const canonicalUrl = playerProfileCanonicalUrl(slug);
  const affiliationTeams = roster?.status === "active" && teams.length ? teams : espnTeam ? [espnTeam] : [];
  return {
    title: meta.title,
    description: meta.description,
    canonicalUrl,
    ogImage: player ? `https://hoopsintel.net/api/og?player=${encodeURIComponent(slug)}` : DEFAULT_OG_IMAGE,
    ogType: "website",
    noindex: !indexable,
    jsonLd: player
      ? {
          "@context": "https://schema.org",
          "@type": "Person",
          name: player.name,
          description:
            currentPulse?.note ||
            (recent?.line && teamName
              ? `${player.name} of the ${teamName}: ${recent.line}`
              : teamName
                ? `${player.name} of the ${teamName}.`
                : `Hoops Intel desk coverage for ${player.name}.`),
          url: canonicalUrl,
          ...(affiliationTeams.length
            ? {
                affiliation: affiliationTeams.map((team) => ({
                  "@type": "SportsTeam",
                  name: TEAM_NAMES[canonicalizeTeamCode(team)] || team,
                })),
              }
            : {}),
        }
      : undefined,
  };
}

function teamHead(raw: string): PrerenderHead {
  const abbr = resolveTeamAbbr(raw) ?? "";
  const fullName = abbr ? TEAM_NAMES[abbr] : undefined;
  const canonicalUrl = fullName ? `https://hoopsintel.net/team/${abbr.toLowerCase()}` : "https://hoopsintel.net/team";
  return {
    title: fullName ? `${fullName} Team Intel | Hoops Intel` : "Team Not Found | Hoops Intel",
    description: fullName
      ? `${fullName} scores, injuries, playoff context, Pulse Index players, and archive storylines on Hoops Intel.`
      : "This team profile is not available on Hoops Intel.",
    canonicalUrl,
    ogImage: fullName ? `https://hoopsintel.net/api/og?type=team&team=${abbr}` : DEFAULT_OG_IMAGE,
    ogType: "website",
    noindex: !fullName,
    rssUrl: fullName ? `https://hoopsintel.net/team/${abbr.toLowerCase()}/feed.xml` : undefined,
    rssTitle: fullName ? `${fullName} on Hoops Intel` : undefined,
    jsonLd: fullName
      ? {
          "@context": "https://schema.org",
          "@type": "SportsTeam",
          name: fullName,
          sport: "Basketball",
          url: canonicalUrl,
        }
      : undefined,
  };
}

function gameHead(gameId: string): PrerenderHead {
  const game = getGameCenterById(gameId);
  const meta = gamePageMeta({ gameId, whyItMatters: game?.whyItMatters, found: Boolean(game) });
  const jsonLd = game ? sportsEventJsonLd(game) ?? undefined : undefined;
  return {
    title: meta.title,
    description: meta.description,
    canonicalUrl: meta.canonicalUrl,
    ogImage: meta.ogImage,
    ogType: "website",
    noindex: !game,
    jsonLd,
  };
}

/** Head tags for one pathname, from the same builders the pages use. */
export function headForRoute(pathname: string): PrerenderHead {
  const raw = pathname.split("#")[0] || "/";
  const queryIndex = raw.indexOf("?");
  const path = (queryIndex >= 0 ? raw.slice(0, queryIndex) : raw) || "/";
  const search = queryIndex >= 0 ? raw.slice(queryIndex) : "";
  const normalized = path.length > 1 && path.endsWith("/") ? path.slice(0, -1) : path || "/";
  if (normalized === "/tools/compare") return fromPageSeo(seasonComparePageSeo(search));
  if (normalized === "/compare-players") return fromPageSeo(pulseComparePageSeo(search));
  const player = /^\/player\/([^/]+)$/i.exec(normalized);
  if (player) {
    let slug = player[1] ?? "";
    try {
      slug = decodeURIComponent(slug);
    } catch {
      // Keep the raw segment.
    }
    return playerHead(slug.toLowerCase());
  }
  const team = /^\/team\/([^/]+)$/i.exec(normalized);
  if (team) return teamHead(team[1] ?? "");
  const edition = /^\/edition\/([^/]+)$/i.exec(normalized);
  if (edition) {
    const iso = edition[1] ?? "";
    const editions = isEditionDate(iso) ? editionsForDate(iso) : [];
    const found = editions.length > 0 || liveEditionIso() === iso;
    return {
      title: found ? editionPageTitle(iso, editions) : "Edition not found | Hoops Intel",
      description: found
        ? editionPageDescription(iso, editions)
        : "That date is not in the Hoops Intel archive. Browse published morning editions.",
      canonicalUrl: found ? editionCanonicalUrl(iso) : `https://hoopsintel.net/edition/${iso}`,
      ogImage: found && isEditionDate(iso) ? editionOgImageUrl(iso) : DEFAULT_OG_IMAGE,
      ogType: "article",
      noindex: !found,
      jsonLd: found ? editionNewsArticleJsonLd(iso, editions) : undefined,
    };
  }
  const archiveDate = /^\/archive\/([^/]+)$/i.exec(normalized);
  if (archiveDate) {
    const iso = archiveDate[1] ?? "";
    const found = isEditionDate(iso) && editionsForDate(iso).length > 0;
    return {
      title: found ? editionPageTitle(iso, editionsForDate(iso)) : "Edition not found | Hoops Intel",
      description: found
        ? editionPageDescription(iso, editionsForDate(iso))
        : "That date is not in the Hoops Intel archive. Browse published morning editions.",
      canonicalUrl: found ? editionCanonicalUrl(iso) : "https://hoopsintel.net/archive",
      ogImage: found && isEditionDate(iso) ? editionOgImageUrl(iso) : DEFAULT_OG_IMAGE,
      ogType: "article",
      noindex: !found,
      jsonLd: found ? editionNewsArticleJsonLd(iso, editionsForDate(iso)) : undefined,
    };
  }
  const game = /^\/game\/([^/]+)$/i.exec(normalized);
  if (game) {
    let gameId = game[1] ?? "";
    try {
      gameId = decodeURIComponent(gameId);
    } catch {
      // Keep the raw segment.
    }
    return gameHead(gameId);
  }
  const seo = resolveRouteSeo(normalized);
  if (seo) {
    const head = fromPageSeo(seo);
    if (normalized === "/player-health") {
      const date = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search).get("date");
      if (date) head.ogImage = playerHealthOgImage(date);
    }
    return head;
  }
  return fromPageSeo({
    title: "Page Not Found | Hoops Intel",
    description: "This page is not part of Hoops Intel.",
    canonicalPath: normalized,
    noindex: true,
  });
}

/** Linked profiles with real desk or ESPN data, every franchise page, and this edition's games. */
export function dynamicPrerenderPaths(): string[] {
  const paths = new Set<string>();
  for (const slug of linkedPlayersForPrerender()) paths.add(`/player/${slug}`);
  for (const row of pulseIndex) {
    const slug = playerSlug(row.player);
    if (slug) paths.add(`/player/${slug}`);
  }
  for (const abbr of Object.keys(TEAM_NAMES)) paths.add(`/team/${abbr.toLowerCase()}`);
  for (const game of [...gameResults, ...gamePreviews]) {
    if (game.gameId) paths.add(`/game/${game.gameId}`);
  }
  for (const iso of uniqueEditionDatesNewestFirst()) {
    paths.add(`/edition/${iso}`);
  }
  return [...paths];
}
