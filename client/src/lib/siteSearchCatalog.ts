import activePlayers from "../data/nba-directory/active.json";
import {
  canonicalizeTeamCode,
  playerSlug,
  TEAM_NAMES,
  TEAM_SLUG_ALIASES,
  teamName,
} from "./identity";
import { foldPlayerQuery } from "./playerQueryRank";

export interface SearchTeamRecord {
  abbr: string;
  fullName: string;
  terms: string[];
}

export interface SearchPageShortcut {
  title: string;
  href: string;
  subtitle: string;
  keywords: string[];
}

export interface SearchRosterPlayer {
  name: string;
  slug: string;
  team: string;
}

interface DirectoryRow {
  name?: string;
  teams?: string[];
  status?: string;
}

const TEAM_ALIASES: Record<string, string> = {
  BKN: "BRK",
  BK: "BRK",
  GS: "GSW",
  NO: "NOP",
  NY: "NYK",
  SA: "SAS",
  WSH: "WAS",
};

const TEAM_CITIES: Record<string, string[]> = {
  ATL: ["atlanta"],
  BOS: ["boston"],
  BRK: ["brooklyn"],
  CHA: ["charlotte"],
  CHI: ["chicago"],
  CLE: ["cleveland"],
  DAL: ["dallas"],
  DEN: ["denver"],
  DET: ["detroit"],
  GSW: ["golden state", "san francisco"],
  HOU: ["houston"],
  IND: ["indiana", "indianapolis"],
  LAC: ["los angeles", "la"],
  LAL: ["los angeles", "la"],
  MEM: ["memphis"],
  MIA: ["miami"],
  MIL: ["milwaukee"],
  MIN: ["minnesota", "minneapolis"],
  NOP: ["new orleans"],
  NYK: ["new york"],
  OKC: ["oklahoma city", "oklahoma"],
  ORL: ["orlando"],
  PHI: ["philadelphia", "philly"],
  PHX: ["phoenix"],
  POR: ["portland"],
  SAC: ["sacramento"],
  SAS: ["san antonio"],
  TOR: ["toronto"],
  UTA: ["utah", "salt lake", "salt lake city"],
  WAS: ["washington"],
};

const EXTRA_NICKNAMES: Record<string, string[]> = {
  CLE: ["cavs", "cavaliers"],
  GSW: ["dubs", "warriors"],
  MIN: ["wolves", "timberwolves", "twolves"],
  PHI: ["sixers"],
  POR: ["blazers", "trail blazers"],
};

export const SEARCH_PAGE_SHORTCUTS: SearchPageShortcut[] = [
  {
    title: "Standings",
    href: "/standings",
    subtitle: "Conference standings and playoff positioning",
    keywords: ["standings", "standing", "conference standings"],
  },
  {
    title: "Player Health",
    href: "/player-health",
    subtitle: "Injury designations across tonight's slate",
    keywords: ["player health", "health", "injury health"],
  },
  {
    title: "Tonight",
    href: "/tonight",
    subtitle: "Tonight's NBA slate",
    keywords: ["tonight", "tonight's slate", "tonights slate"],
  },
  {
    title: "Playoff Picture",
    href: "/tools/playoff-picture",
    subtitle: "Seeding, play-in, and elimination watch",
    keywords: ["playoff picture", "playoffs picture", "play-in picture"],
  },
  {
    title: "Compare",
    href: "/tools/compare",
    subtitle: "Season comparison tool",
    keywords: ["compare", "season compare", "compare teams"],
  },
  {
    title: "Power Rankings",
    href: "/power-rankings",
    subtitle: "Desk power rankings",
    keywords: ["power rankings", "rankings", "power ranking"],
  },
  {
    title: "Awards",
    href: "/awards",
    subtitle: "MVP, Rookie of the Year, and award races",
    keywords: ["awards", "award races", "award race"],
  },
  {
    title: "League Leaders",
    href: "/league-leaders",
    subtitle: "Scoring, rebounding, and assist leaders",
    keywords: ["league leaders", "leaders", "stat leaders"],
  },
  {
    title: "Widgets",
    href: "/widgets",
    subtitle: "Embeddable desk widgets",
    keywords: ["widgets", "widget", "embed widgets"],
  },
];

function uniqueTerms(values: string[]): string[] {
  const seen = new Set<string>();
  const terms: string[] = [];
  for (const value of values) {
    const folded = foldPlayerQuery(value).replace(/-/g, " ").replace(/\s+/g, " ").trim();
    if (!folded || seen.has(folded)) continue;
    seen.add(folded);
    terms.push(folded);
  }
  return terms;
}

function buildTeamRecords(): SearchTeamRecord[] {
  const nicknames = new Map<string, string[]>();
  for (const [alias, abbr] of Object.entries(TEAM_SLUG_ALIASES)) {
    const list = nicknames.get(abbr) ?? [];
    list.push(alias.replace(/-/g, " "));
    nicknames.set(abbr, list);
  }
  for (const [abbr, extras] of Object.entries(EXTRA_NICKNAMES)) {
    const list = nicknames.get(abbr) ?? [];
    list.push(...extras);
    nicknames.set(abbr, list);
  }

  const aliasesByTeam = new Map<string, string[]>();
  for (const [alias, abbr] of Object.entries(TEAM_ALIASES)) {
    const list = aliasesByTeam.get(abbr) ?? [];
    list.push(alias);
    aliasesByTeam.set(abbr, list);
  }

  return Object.keys(TEAM_NAMES).map((abbr) => {
    const fullName = teamName(abbr);
    return {
      abbr,
      fullName,
      terms: uniqueTerms([
        abbr,
        fullName,
        ...(nicknames.get(abbr) ?? []),
        ...(TEAM_CITIES[abbr] ?? []),
        ...(aliasesByTeam.get(abbr) ?? []),
      ]),
    };
  });
}

const TEAM_RECORDS = buildTeamRecords();

let rosterCache: SearchRosterPlayer[] | null = null;

export function listSearchTeams(): SearchTeamRecord[] {
  return TEAM_RECORDS;
}

export function listActiveSearchPlayers(): SearchRosterPlayer[] {
  if (rosterCache) return rosterCache;
  const bySlug = new Map<string, SearchRosterPlayer>();
  for (const row of activePlayers as DirectoryRow[]) {
    if (row.status === "retired" || typeof row.name !== "string") continue;
    const name = row.name.trim();
    const slug = playerSlug(name);
    if (!name || !slug) continue;
    const teams = Array.isArray(row.teams) ? row.teams : [];
    const team = canonicalizeTeamCode(teams[teams.length - 1] ?? "");
    bySlug.set(slug, { name, slug, team });
  }
  rosterCache = Array.from(bySlug.values()).sort((a, b) => a.name.localeCompare(b.name));
  return rosterCache;
}

function queryTokens(query: string): string[] {
  return foldPlayerQuery(query)
    .replace(/-/g, " ")
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

export function teamQueryScore(team: SearchTeamRecord, query: string): number {
  const q = foldPlayerQuery(query).replace(/-/g, " ").replace(/\s+/g, " ").trim();
  if (!q) return 0;
  if (team.terms.includes(q)) return 1000;
  if (q.length < 3) return 0;

  const tokens = queryTokens(query);
  let score = 0;
  for (const term of team.terms) {
    if (term.startsWith(q) || (q.startsWith(term) && term.length >= 3)) score = Math.max(score, 860);
    if (term.includes(q)) score = Math.max(score, 780);
    const termTokens = term.split(" ").filter(Boolean);
    if (tokens.length > 0 && tokens.every((token) => termTokens.some((part) => part === token || part.startsWith(token)))) {
      score = Math.max(score, 820);
    }
  }
  return score;
}

export function pageShortcutScore(page: SearchPageShortcut, query: string): number {
  const q = foldPlayerQuery(query).replace(/-/g, " ").replace(/\s+/g, " ").trim();
  if (!q) return 0;
  const title = foldPlayerQuery(page.title);
  if (title === q || page.keywords.some((keyword) => foldPlayerQuery(keyword) === q)) return 1000;
  if (q.length < 3) return 0;
  if (title.includes(q) || page.keywords.some((keyword) => foldPlayerQuery(keyword).includes(q))) return 820;
  if (q.includes(title) && title.length >= 4) return 760;
  return 0;
}

export function teamResultLink(abbr: string): string {
  return `/team/${abbr.toLowerCase()}`;
}
