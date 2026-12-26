// Global search utility — searches across current edition + archive
import {
  pulseIndex,
  gameResults,
  injuryUpdates,
  gamePreviews,
  pulseEdition,
  narrative,
} from "./pulseData.js";
import { archiveEditions } from "./archiveData.js";
import { makeGameId } from "./gameCenter.js";
import { canonicalizePlayerName, canonicalizeTeamCode, playerSlug, slugifyName, TEAM_NAMES, teamName } from "./identity.js";
import { playoffSeries } from "./playoffData.js";
import { getPlayerRosterStatus } from "./playerRosterStatus.js";
import { playerQueryScore } from "./playerQueryRank.js";
import { espnCurrentTeam } from "./espnRoster.js";
import { archiveEditionIso, editionPermalinkPath, isEditionDate, liveEditionIso } from "./editionPermalinks.js";
import {
  listActiveSearchPlayers,
  listSearchTeams,
  pageShortcutScore,
  SEARCH_PAGE_SHORTCUTS,
  teamQueryScore,
  teamResultLink,
} from "./siteSearchCatalog.js";

export interface SearchResult {
  type: "player" | "team" | "game" | "story" | "injury" | "page";
  title: string;
  subtitle: string;
  link?: string;
  date?: string;
}

function archiveEditionLink(edition: { id: string; date?: string; displayDate?: string }): string | undefined {
  const iso = archiveEditionIso(edition) ?? (isEditionDate(edition.id) ? edition.id : null);
  return iso ? editionPermalinkPath(iso) : undefined;
}

export function globalSearch(query: string, limit = 20): SearchResult[] {
  if (!query.trim() || query.length < 2) return [];
  const q = query.toLowerCase().trim();
  const results: SearchResult[] = [];

  // Pulse cards and archive/prospect profiles. Name rank beats stat-line noise.
  // Subtitles for archive names stay a coverage label — no invented counting line.
  const playerHits: Array<SearchResult & { score: number }> = [];
  const pulseNames = new Set((pulseIndex as Array<{ player: string }>).map((p) => canonicalizePlayerName(p.player)));

  for (const p of pulseIndex as any[]) {
    const score = playerQueryScore(
      { name: p.player, teams: [p.team], keyStats: p.keyStats, label: "Active" },
      q,
    );
    if (score < 400) continue;
    playerHits.push({
      score,
      type: "player",
      title: p.player,
      subtitle: `${p.team} · ${p.keyStats}`,
      link: `/player/${playerSlug(p.player)}`,
      date: pulseEdition.date,
    });
  }

  for (const player of getAllPlayers()) {
    if (pulseNames.has(canonicalizePlayerName(player.name))) continue;
    const roster = getPlayerRosterStatus(player.name, { mentions: player.mentions });
    if (!roster.indexable) continue;
    const score = playerQueryScore(
      { name: player.name, teams: player.teams, label: roster.label },
      q,
    );
    if (score < 400) continue;
    playerHits.push({
      score,
      type: "player",
      title: player.name,
      subtitle: `${roster.label} · ${player.mentions} archive mention${player.mentions === 1 ? "" : "s"}`,
      link: `/player/${playerSlug(player.name)}`,
    });
  }

  const seenPlayers = new Set(playerHits.map((hit) => playerSlug(hit.title)));
  for (const player of listActiveSearchPlayers()) {
    if (seenPlayers.has(player.slug) || pulseNames.has(canonicalizePlayerName(player.name))) continue;
    const score = playerQueryScore(
      { name: player.name, teams: player.team ? [player.team] : [], label: "Active roster" },
      q,
    );
    if (score < 400) continue;
    seenPlayers.add(player.slug);
    playerHits.push({
      score,
      type: "player",
      title: player.name,
      subtitle: player.team ? `${player.team} · Active roster` : "Active roster",
      link: `/player/${player.slug}`,
    });
  }

  playerHits.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
  for (const hit of playerHits.slice(0, 6)) {
    results.push({
      type: hit.type,
      title: hit.title,
      subtitle: hit.subtitle,
      link: hit.link,
      date: hit.date,
    });
  }

  const teamHits = listSearchTeams()
    .map((team) => ({ team, score: teamQueryScore(team, query) }))
    .filter((row) => row.score >= 760)
    .sort((a, b) => b.score - a.score || a.team.fullName.localeCompare(b.team.fullName));
  for (const { team } of teamHits) {
    results.push({
      type: "team",
      title: team.fullName,
      subtitle: `${team.abbr} · Team desk`,
      link: teamResultLink(team.abbr),
    });
  }

  const pageHits = SEARCH_PAGE_SHORTCUTS
    .map((page) => ({ page, score: pageShortcutScore(page, query) }))
    .filter((row) => row.score >= 760)
    .sort((a, b) => b.score - a.score || a.page.title.localeCompare(b.page.title));
  for (const { page } of pageHits) {
    results.push({
      type: "page",
      title: page.title,
      subtitle: page.subtitle,
      link: page.href,
    });
  }

  // Search current game results
  for (const g of gameResults as any[]) {
    const haystack = `${g.homeTeam} ${g.awayTeam} ${g.topPerformer} ${g.recap}`.toLowerCase();
    if (haystack.includes(q)) {
      results.push({
        type: "game",
        title: `${g.awayTeam} ${g.awayScore} @ ${g.homeTeam} ${g.homeScore}`,
        subtitle: `${g.topPerformer}: ${g.topLine}`,
        link: `/game/${g.gameId || makeGameId(g.awayTeam, g.homeTeam, pulseEdition.date)}`,
        date: pulseEdition.date,
      });
    }
  }

  // Search injuries
  for (const inj of injuryUpdates as any[]) {
    if (
      inj.player.toLowerCase().includes(q) ||
      inj.team.toLowerCase().includes(q)
    ) {
      results.push({
        type: "injury",
        title: `${inj.player} (${inj.team})`,
        subtitle: `${inj.status.toUpperCase()} — ${inj.injury}`,
        link: `/player/${slugify(inj.player)}`,
        date: pulseEdition.date,
      });
    }
  }

  // Search tonight's previews
  for (const gp of gamePreviews as any[]) {
    const haystack = `${gp.homeTeam} ${gp.awayTeam} ${gp.storyline} ${gp.keyMatchup}`.toLowerCase();
    if (haystack.includes(q)) {
      results.push({
        type: "game",
        title: `${gp.awayTeam} @ ${gp.homeTeam} — ${gp.time}`,
        subtitle: gp.keyMatchup,
        link: `/game/${gp.gameId || makeGameId(gp.awayTeam, gp.homeTeam, pulseEdition.date)}`,
        date: "Tonight",
      });
    }
  }

  // Search synced playoff games
  for (const series of playoffSeries) {
    for (const game of series.games) {
      const haystack = `${game.homeTeam} ${game.awayTeam} ${game.topPerformer || ""} ${series.summary}`.toLowerCase();
      if (haystack.includes(q)) {
        results.push({
          type: "game",
          title: `${game.awayTeam} @ ${game.homeTeam} — ${series.summary}`,
          subtitle: game.topLine || `${series.round.replace(/-/g, " ")} · Game ${game.gameNumber}`,
          link: `/game/${makeGameId(game.awayTeam, game.homeTeam, game.date)}`,
          date: game.date,
        });
      }
    }
  }

  // Search narrative
  if (narrative.headline.toLowerCase().includes(q) ||
      narrative.body.some((p: string) => p.toLowerCase().includes(q))) {
    const iso = liveEditionIso();
    results.push({
      type: "story",
      title: narrative.headline,
      subtitle: pulseEdition.edition,
      link: iso ? editionPermalinkPath(iso) : "/",
      date: pulseEdition.date,
    });
  }

  // Search archive
  for (const ed of archiveEditions) {
    const haystack = [
      ed.id,
      ed.date,
      ed.displayDate,
      ed.edition,
      ed.headline,
      ed.subheadline,
      ed.topStory,
      ed.topPlayer,
      ...(ed.tags || []),
      ...(ed.players || []),
      ...((ed as { keyPlayers?: string[] }).keyPlayers || []),
      ...(ed.teams || []),
    ]
      .join(" ")
      .toLowerCase();
    if (haystack.includes(q)) {
      const displayDate = ed.displayDate || ed.date;
      const gamesCount = ed.gamesCount ?? (ed as { gamesPlayed?: number }).gamesPlayed;
      results.push({
        type: "story",
        title: ed.headline || ed.subheadline || ed.edition || "Archive story",
        subtitle: gamesCount != null ? `${displayDate} · ${gamesCount} games` : String(displayDate || "Archive edition"),
        link: archiveEditionLink(ed),
        date: displayDate,
      });
    }
  }

  const rank = (result: SearchResult): number => {
    if (result.type === "page") return 0;
    if (result.type === "team") return 1;
    if (result.type === "player") return 2;
    if (result.type === "game") return 3;
    if (result.type === "injury") return 4;
    return 5;
  };

  // Deduplicate by title, then keep desk shortcuts and teams ahead of archive noise.
  const seen = new Set<string>();
  return results
    .filter((r) => {
      const key = r.link ? `${r.type}:${r.link}:${r.title}` : `${r.type}:${r.title}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => rank(a) - rank(b))
    .slice(0, limit);
}

export function slugify(name: string): string {
  return playerSlug(name);
}

// Collect all unique players and teams from archive + current edition.
// Key by slug so "Porziņģis" and "Porzingis" are one profile. Two rows with
// the same slug collide as React keys and a filtered list keeps a stale card.
let allPlayersCache: { name: string; teams: string[]; mentions: number }[] | null = null;

export function getAllPlayers(): { name: string; teams: string[]; mentions: number }[] {
  if (allPlayersCache) return allPlayersCache;
  const playerMap = new Map<string, { name: string; teams: Set<string>; mentions: number }>();

  const addPlayer = (name: string, team?: string) => {
    const slug = playerSlug(name);
    if (!slug) return;
    const display = canonicalizePlayerName(name);
    const entry = playerMap.get(slug) || { name: display, teams: new Set<string>(), mentions: 0 };
    if (hasCombiningMarks(entry.name) && !hasCombiningMarks(display)) entry.name = display;
    if (team) entry.teams.add(canonicalizeTeamCode(team));
    entry.mentions++;
    playerMap.set(slug, entry);
  };

  // Current edition
  for (const p of pulseIndex as any[]) addPlayer(p.player, p.team);
  for (const g of gameResults as any[]) addPlayer(g.topPerformer);
  for (const inj of injuryUpdates as any[]) addPlayer(inj.player, inj.team);

  // Archive. Older editions store names only in keyPlayers — index those
  // once when the modern players[] row does not already count them.
  for (const ed of archiveEditions) {
    const row = ed as typeof ed & { keyPlayers?: string[] };
    if (row.topPlayer) addPlayer(row.topPlayer);
    for (const p of row.players || []) addPlayer(p);
    const already = new Set(
      [row.topPlayer, ...(row.players || [])]
        .filter((name): name is string => Boolean(name))
        .map((name) => playerSlug(name)),
    );
    for (const p of row.keyPlayers || []) {
      if (!already.has(playerSlug(p))) addPlayer(p);
    }
  }

  allPlayersCache = Array.from(playerMap.values())
    .map((data) => {
      const teams = Array.from(data.teams);
      const roster = getPlayerRosterStatus(data.name, { mentions: data.mentions });
      const espnTeam = roster.status === "prospect" || roster.status === "retired" || roster.status === "historical"
        ? ""
        : espnCurrentTeam(data.name);
      if (espnTeam && !teams.includes(espnTeam)) teams.push(espnTeam);
      return {
        name: data.name,
        teams,
        mentions: data.mentions,
      };
    })
    .sort((a, b) => b.mentions - a.mentions);
  return allPlayersCache;
}

function hasCombiningMarks(value: string): boolean {
  const folded = value.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return folded !== value.normalize("NFD");
}

export function getAllTeams(): { abbr: string; fullName: string; mentions: number }[] {
  const teamMap = new Map<string, { fullName: string; mentions: number }>();
  for (const abbr of Object.keys(TEAM_NAMES)) {
    teamMap.set(abbr, { fullName: teamName(abbr), mentions: 0 });
  }

  for (const ed of archiveEditions) {
    const teams = ed.teams || [];
    for (let i = 0; i < teams.length; i += 2) {
      const abbr = canonicalizeTeamCode(teams[i]);
      if (abbr && abbr.length === 3 && teamMap.has(abbr)) {
        const entry = teamMap.get(abbr)!;
        entry.mentions++;
        teamMap.set(abbr, entry);
      }
    }
  }

  return Array.from(teamMap.entries())
    .map(([abbr, data]) => ({ abbr, fullName: data.fullName, mentions: data.mentions }))
    .sort((a, b) => b.mentions - a.mentions || a.abbr.localeCompare(b.abbr));
}

export { canonicalizePlayerName, canonicalizeTeamCode, playerSlug, slugifyName };
