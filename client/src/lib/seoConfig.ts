import activePlayerItemList from "../data/nba-directory/active-itemlist.json";
import { narrative, pulseEdition } from "./pulseEditionMeta";
import { displayDateToIso, isoToDisplayDate } from "./dataTrust";
import { awardRacesItemListJsonLd, teamItemListJsonLd } from "./deskItemLists";
import { isFinalsActive, isPlayoffsActive, playoffSeries, type PlayoffRound } from "./playoffData";
import { LEAGUE_LEADERS_JSON_LD } from "./leagueLeaders";
import { isoFromYyyymmdd, parseDateQuery } from "./playerHealth";

export const SITE_ORIGIN = "https://hoopsintel.net";
export const SITE_NAME = "Hoops Intel";
export const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/og/desk.png`;

export function playerHealthOgImage(dateRaw?: string | null): string {
  const date = parseDateQuery(dateRaw ?? null);
  if (!date) return `${SITE_ORIGIN}/api/og?type=player-health`;
  return `${SITE_ORIGIN}/api/og?type=player-health&date=${isoFromYyyymmdd(date)}`;
}
export const TWITTER_SITE = "@hoopsintel";

export interface PageSeo {
  title: string;
  description: string;
  canonicalPath: string;
  ogImage?: string;
  ogType?: "website" | "article";
  noindex?: boolean;
  jsonLd?: Record<string, unknown>;
}

/** Routes with page-level useMetaTags (player, team, game center). */
const PAGE_LEVEL_SEO_PREFIXES = ["/player/", "/team/", "/game/", "/edition/"];
const PAGE_LEVEL_SEO_EXACT = new Set(["/tools/compare", "/compare-players"]);

/**
 * Self-canonical for one player profile.
 * `/players` and `/compare-players` keep their own hub canonicals.
 */
export function playerProfileCanonicalUrl(slug: string): string {
  let clean = String(slug || "").trim();
  try {
    clean = decodeURIComponent(clean);
  } catch {
    // Malformed escape sequences stay as written.
  }
  clean = (clean.replace(/^\/+/, "").split(/[?#/]/)[0] ?? "").toLowerCase();
  return `${SITE_ORIGIN}/player/${encodeURIComponent(clean)}`;
}

/** Private or thin pages — noindex in meta + robots.txt where applicable. */
export const NOINDEX_PATHS = new Set([
  "/account",
  "/creator-queue",
  "/unsubscribe",
  "/widgets/analytics",
  "/embed-stats",
  "/embed",
  "/more",
]);

const STATIC_ROUTE_SEO: Record<string, PageSeo> = {
  "/archive": {
    title: "NBA Edition Archive | Hoops Intel",
    description:
      "Browse past Hoops Intel morning editions — headlines, box scores, Pulse Index movers, and daily NBA storylines.",
    canonicalPath: "/archive",
    ogImage: `${SITE_ORIGIN}/api/og?type=archive`,
  },
  "/pulse-history": {
    title: "Pulse Index History | Hoops Intel",
    description: "Track Pulse Index™ ranking history and daily movers across the NBA season and playoffs.",
    canonicalPath: "/pulse-history",
  },
  "/playoffs": {
    title: "NBA Playoff Bracket & Series Intel | Hoops Intel",
    description: "Live playoff bracket, series context, schedules, and Hoops Intel postseason analysis.",
    canonicalPath: "/playoffs",
    ogImage: `${SITE_ORIGIN}/api/og?type=playoffs`,
  },
  "/playoff-bracket": {
    title: "NBA Playoff Bracket & Series Intel | Hoops Intel",
    description: "Live playoff bracket, series context, schedules, and Hoops Intel postseason analysis.",
    canonicalPath: "/playoffs",
  },
  "/tools": {
    title: "NBA Tools & Features | Hoops Intel",
    description:
      "Explore every Hoops Intel tool — injuries, trade value, lineups, sentiment, refs, watch guide, and more.",
    canonicalPath: "/tools",
  },
  "/tools/compare": {
    title: "Compare NBA Season Stats | Hoops Intel",
    description:
      "Compare any two current NBA players on ESPN regular-season averages, with a shareable link for the pairing.",
    canonicalPath: "/tools/compare",
    ogImage: `${SITE_ORIGIN}/api/og?type=compare`,
  },
  "/tools/playoff-picture": {
    title: "NBA Playoff Picture | Hoops Intel",
    description:
      "ESPN standings and the remaining regular-season schedule, with pinned results or a simple seeding simulation. Not a betting line.",
    canonicalPath: "/tools/playoff-picture",
    ogImage: `${SITE_ORIGIN}/api/og?type=playoff-picture`,
  },
  "/more": {
    title: "More | Hoops Intel",
    description: "Search players, teams, and editions, and open the rest of the Hoops Intel desk.",
    canonicalPath: "/more",
    noindex: true,
  },
  "/account": {
    title: "Account | Hoops Intel",
    description: "Hoops Intel account, favorites, and notification settings.",
    canonicalPath: "/account",
    noindex: true,
  },
  "/creator-queue": {
    title: "Creator Queue | Hoops Intel",
    description: "Guest Pulse submissions waiting for the Hoops Intel desk.",
    canonicalPath: "/creator-queue",
    noindex: true,
  },
  "/unsubscribe": {
    title: "Unsubscribe | Hoops Intel",
    description: "Stop Hoops Intel email updates for this address.",
    canonicalPath: "/unsubscribe",
    noindex: true,
  },
  "/injuries": {
    title: "NBA Injury Report | Hoops Intel",
    description: "Daily injury wire with status updates, return timelines, and impact on tonight's slate.",
    canonicalPath: "/injuries",
    ogImage: `${SITE_ORIGIN}/api/og?type=injuries`,
  },
  "/player-health": {
    title: "NBA Player Health Dashboard | Hoops Intel",
    description:
      "Live NBA player availability by game, team, and full active roster. Healthy counts, listed injuries, and ESPN slate health for all 30 teams.",
    canonicalPath: "/player-health",
    ogImage: `${SITE_ORIGIN}/api/og?type=player-health`,
  },
  "/standings": {
    title: "NBA Standings | Hoops Intel",
    description:
      "Complete NBA standings for all 30 teams. Wins, losses, winning percentage, games behind, streak, last 10, and home and road records from ESPN, with playoff and play-in cutoffs.",
    canonicalPath: "/standings",
    ogImage: `${SITE_ORIGIN}/api/og?type=standings`,
  },
  "/power-rankings": {
    title: "NBA Power Rankings | Hoops Intel",
    description:
      "Weekly power rankings for all 30 NBA teams from ESPN record, point differential, and last-10 form, with a desk note written from those numbers.",
    canonicalPath: "/power-rankings",
    ogImage: `${SITE_ORIGIN}/api/og?type=power-rankings`,
    jsonLd: teamItemListJsonLd("NBA Power Rankings", `${SITE_ORIGIN}/power-rankings`),
  },
  "/awards": {
    title: "MVP and Rookie of the Year Races | Hoops Intel",
    description:
      "Season-long MVP and Rookie of the Year boards ranked from ESPN counting stats, team win percentage, and roster experience.",
    canonicalPath: "/awards",
    ogImage: `${SITE_ORIGIN}/api/og?type=awards`,
    jsonLd: awardRacesItemListJsonLd(),
  },
  "/league-leaders": {
    title: "NBA League Leaders | Hoops Intel",
    description:
      "Qualified NBA per-game leaders for points, rebounds, assists, steals, and blocks, taken from ESPN's public statistics feed for the current season. The top 25 in each category are listed.",
    canonicalPath: "/league-leaders",
    ogImage: `${SITE_ORIGIN}/api/og?type=league-leaders`,
    jsonLd: LEAGUE_LEADERS_JSON_LD,
  },
  "/tonight": {
    title: "Tonight's NBA Slate | Hoops Intel",
    description: "Tonight's ESPN slate. When the league is dark, an honest empty board that points to camp intel on the desk.",
    canonicalPath: "/tonight",
    ogImage: `${SITE_ORIGIN}/api/og?type=tonight`,
  },
  "/scores": {
    title: "NBA Scores | Hoops Intel",
    description: "Tonight's ESPN slate and the desk's scoreboard. When the league is dark, an honest empty board.",
    canonicalPath: "/scores",
    ogImage: `${SITE_ORIGIN}/api/og?type=scores`,
  },
  "/pulse": {
    title: "Pulse Index | Hoops Intel",
    description: "Today's Pulse Index™ rankings and the history of daily movers across the NBA season.",
    canonicalPath: "/pulse",
  },
  "/players": {
    title: "NBA Player Directory | Hoops Intel",
    description:
      "Every active NBA player on the current ESPN roster and every all-time NBA player Wikidata records back to the league’s 1946-47 continuity. Search, filter, and jump A to Z. Active roster rows link to player pages, with live availability from ESPN.",
    canonicalPath: "/players",
    ogImage: `${SITE_ORIGIN}/api/og?type=players`,
    jsonLd: activePlayerItemList as Record<string, unknown>,
  },
  "/pick-em": {
    title: "NBA Pick 'Em | Hoops Intel",
    description:
      "Regular-season Pick 'Em: choose a straight-up winner for each game on tonight's slate, then track your season record on the Hoops Intel leaderboard.",
    canonicalPath: "/pick-em",
  },
  "/trade-value": {
    title: "NBA Trade Value Charts | Hoops Intel",
    description: "Player and pick trade value tiers with context for deadline and offseason moves.",
    canonicalPath: "/trade-value",
  },
  "/trivia": {
    title: "Hoops IQ Trivia | Hoops Intel",
    description: "Test your NBA knowledge with daily Hoops IQ trivia challenges.",
    canonicalPath: "/trivia",
  },
  "/82-0": {
    title: "The 82-0 Challenge | Hoops Intel",
    description:
      "Spin an NBA franchise and era, draft a starting five, and simulate an 82-game season. Free spin or the daily wheel — a for-fun lineup game beside the morning desk.",
    canonicalPath: "/82-0",
  },
  "/performance": {
    title: "Season Performance Tracker | Hoops Intel",
    description: "Graded straight-up record of the desk’s published game reads for the 2026–27 season, plus the 2025–26 archive.",
    canonicalPath: "/performance",
  },
  "/momentum": {
    title: "Game Momentum Intel | Hoops Intel",
    description: "Swing moments and momentum shifts from recent NBA games.",
    canonicalPath: "/momentum",
  },
  "/lineups": {
    title: "Lineup Intel | Hoops Intel",
    description: "Starting lineups, rotations, and matchup notes for tonight's NBA games.",
    canonicalPath: "/lineups",
  },
  "/trade-simulator": {
    title: "NBA Trade Simulator | Hoops Intel",
    description: "Mock trades and roster scenarios with Hoops Intel trade value context.",
    canonicalPath: "/trade-simulator",
  },
  "/clutch": {
    title: "Clutch Factor | Hoops Intel",
    description: "Clutch-time scoring, shot-making, and late-game impact across the NBA.",
    canonicalPath: "/clutch",
  },
  "/draft": {
    title: "NBA Draft Tracker | Hoops Intel",
    description: "Weekly 2026 draft board, prospect intel, and team-need notes. Frozen between weekly regenerations — not a live draft-night tracker.",
    canonicalPath: "/draft",
  },
  "/sentiment": {
    title: "NBA Sentiment Pulse | Hoops Intel",
    description: "Social and media sentiment trends around players, teams, and storylines.",
    canonicalPath: "/sentiment",
  },
  "/tactics": {
    title: "Coach Corner & Tactics | Hoops Intel",
    description: "Schematic adjustments, coaching decisions, and tactical trends in the NBA.",
    canonicalPath: "/tactics",
  },
  "/projections": {
    title: "NBA Projections | Hoops Intel",
    description: "Win projections, series odds context, and model-driven NBA outlooks.",
    canonicalPath: "/projections",
  },
  "/badges": {
    title: "Hoops Intel Badges & Streaks | Hoops Intel",
    description:
      "Streaks and badges from Pick ’Em, trivia, and daily visits to Hoops Intel. Progress stays in this browser for guests and signed-in readers.",
    canonicalPath: "/badges",
  },
  "/community-pulse": {
    title: "Community Pulse | Hoops Intel",
    description:
      "Score NBA players against the Hoops Intel Pulse read and see where your ballot splits from the desk. Votes stay in this browser.",
    canonicalPath: "/community-pulse",
  },
  "/watch-guide": {
    title: "NBA Watch Guide | Hoops Intel",
    description:
      "Rank the NBA slate by stars, rivalry, and storyline. A watch guide beside the desk — when the league is dark, it says so instead of inventing a game.",
    canonicalPath: "/watch-guide",
  },
  "/podcast-companion": {
    title: "NBA Podcast Companion | Hoops Intel",
    description:
      "Show notes from the Hoops Intel desk: an episode title, cold open, segment rundown, social clip, and thread. A companion sheet, not a live podcast.",
    canonicalPath: "/podcast-companion",
  },
  "/history": {
    title: "NBA History Engine | Hoops Intel",
    description: "Historical comparisons, precedent games, and legacy context for today's NBA.",
    canonicalPath: "/history",
  },
  "/refs": {
    title: "NBA Referee Reports | Hoops Intel",
    description: "Crew assignments, foul tendencies, and officiating context for tonight's games.",
    canonicalPath: "/refs",
  },
  "/ask": {
    title: "Ask Hoops Intel AI | Hoops Intel",
    description: "Ask questions about scores, injuries, Pulse Index, and today's NBA slate.",
    canonicalPath: "/ask",
  },
  "/compare-players": {
    title: "Compare Players — Pulse Index | Hoops Intel",
    description: "Side-by-side Pulse Index™ comparisons for NBA players.",
    canonicalPath: "/compare-players",
    ogImage: `${SITE_ORIGIN}/api/og?type=compare`,
  },
  "/pulse-methodology": {
    title: "Pulse Index Methodology | Hoops Intel",
    description: "How Hoops Intel ranks players with the Pulse Index™ — criteria, weights, and updates.",
    canonicalPath: "/pulse-methodology",
  },
  "/rivals": {
    title: "Rival Game Alerts | Hoops Intel",
    description: "Headline banners and context for grudge games and rivalry matchups.",
    canonicalPath: "/rivals",
  },
  "/my-pulse": {
    title: "My Pulse — Personalized Edition | Hoops Intel",
    description: "Your personalized Hoops Intel briefing based on favorite teams and players.",
    canonicalPath: "/my-pulse",
  },
  "/print-edition": {
    title: "Print Edition | Hoops Intel",
    description: "Clean print-friendly layout of today's Hoops Intel morning desk.",
    canonicalPath: "/print-edition",
  },
  "/widgets": {
    title: "Embeddable NBA Widgets | Hoops Intel",
    description:
      "Embed Pulse Index, score ticker, injury wire, power rankings, awards ladder, league leaders, conference standings, playoff picture, and player health widgets on your site or newsletter.",
    canonicalPath: "/widgets",
  },
  "/embed-stats": {
    title: "Publisher Embed Snapshot | Hoops Intel",
    description:
      "Public snapshot of Hoops Intel widget loads — Pulse, ticker, and injury — for sites that embed the desk. Open the widgets page to copy an embed, or see Pro.",
    canonicalPath: "/widgets",
    noindex: true,
  },
  "/widgets/analytics": {
    title: "Widget Load Timeline | Hoops Intel",
    description:
      "Day-by-day public timeline of Hoops Intel embed loads, split by Pulse, ticker, and injury. A publisher snapshot with a path back to the widgets page.",
    canonicalPath: "/widgets",
    noindex: true,
  },
  "/pro": {
    title: "Hoops Intel Pro | Hoops Intel",
    description:
      "Hoops Intel Pro is coming soon: full Pulse ranks, My Pulse alerts, an ad-free desk and early morning delivery for $5/month or $40/year.",
    canonicalPath: "/pro",
  },
  "/betting-intel": {
    title: "Betting Intel Context | Hoops Intel",
    description: "Line movement and betting context tied to Hoops Intel game and injury intel.",
    canonicalPath: "/betting-intel",
  },
  "/guest-pulse": {
    title: "Guest Pulse — Pitch the Desk | Hoops Intel",
    description:
      "Pitch a Guest Pulse takeover for the morning desk: who you would elevate and why. Read notes editors have published, then send your own.",
    canonicalPath: "/guest-pulse",
  },
  "/about": {
    title: "About Hoops Intel | Hoops Intel",
    description:
      "Hoops Intel is an independent daily NBA desk. Each morning it publishes scores, a Pulse Index, injuries, and previews. It is not the league and not a sportsbook.",
    canonicalPath: "/about",
  },
  "/methodology": {
    title: "How Hoops Intel Editions Are Made | Hoops Intel",
    description:
      "How the Pulse Index is judged and how each morning edition is produced from ESPN scoreboards, an AI draft, and validation. Hoops Intel is an editorial desk, not an official league feed.",
    canonicalPath: "/methodology",
  },
  "/privacy": {
    title: "Privacy | Hoops Intel",
    description:
      "What Hoops Intel stores when you read the desk, create an account, subscribe to the digest, or allow browser alerts, and how ESPN data is used. This page is a product description, not legal advice.",
    canonicalPath: "/privacy",
  },
  "/terms": {
    title: "Terms | Hoops Intel",
    description:
      "Ground rules for reading Hoops Intel: editorial content, no league affiliation, no betting advice, and what Pro means when checkout is open. This page is not legal advice.",
    canonicalPath: "/terms",
  },
  "/contact": {
    title: "Contact Hoops Intel | Hoops Intel",
    description:
      "Email the Hoops Intel desk. There is no contact form and no account is required to write in. Corrections, privacy questions, and terms questions go to the address on this page.",
    canonicalPath: "/contact",
  },
};

/** Indexable static paths for sitemap generation (keep in sync with STATIC_ROUTE_SEO). */
export const STATIC_SITEMAP_PATHS: string[] = [
  "/archive",
  "/pulse-history",
  "/playoffs",
  "/tools",
  "/tools/compare",
  "/tools/playoff-picture",
  "/injuries",
  "/player-health",
  "/standings",
  "/power-rankings",
  "/awards",
  "/league-leaders",
  "/tonight",
  "/scores",
  "/pulse",
  "/players",
  "/watch-guide",
  "/pick-em",
  "/trade-value",
  "/trivia",
  "/82-0",
  "/badges",
  "/performance",
  "/momentum",
  "/lineups",
  "/trade-simulator",
  "/clutch",
  "/draft",
  "/sentiment",
  "/tactics",
  "/projections",
  "/community-pulse",
  "/history",
  "/refs",
  "/ask",
  "/compare-players",
  "/pulse-methodology",
  "/rivals",
  "/my-pulse",
  "/podcast-companion",
  "/print-edition",
  "/widgets",
  "/pro",
  "/betting-intel",
  "/guest-pulse",
  "/about",
  "/methodology",
  "/privacy",
  "/terms",
  "/contact",
];

function homePageSeo(): PageSeo {
  const subtitle = pulseEdition.subtitle;
  const finalsDesk =
    isFinalsActive() ||
    pulseEdition.editionContext === "finals" ||
    (isPlayoffsActive() && playoffSeoRoundPhrase()?.startsWith("NBA Finals"));
  let title = `${SITE_NAME} — ${subtitle}`;
  if (finalsDesk) {
    title = title.length > 70 ? `NBA Finals — ${SITE_NAME}` : `NBA Finals — ${subtitle}`;
  } else if (title.length > 70) {
    title = `${SITE_NAME} — Daily NBA Intelligence`;
  }
  const description = narrative.subhead;
  const published = pulseEdition.date;
  return {
    title: title.length > 70 ? `${SITE_NAME} — Daily NBA Intelligence` : title,
    description,
    canonicalPath: "/",
    ogType: "article",
    ogImage: `${SITE_ORIGIN}/api/og?type=recap`,
    jsonLd: homeEditionJsonLd(finalsDesk ? `NBA Finals — ${narrative.headline}` : narrative.headline, description, published),
  };
}

export function editionJsonLdTimestamp(displayOrIso: string): string {
  const iso = /^\d{4}-\d{2}-\d{2}$/.test(displayOrIso) ? displayOrIso : displayDateToIso(displayOrIso);
  return iso ? `${iso}T12:00:00.000Z` : displayOrIso;
}

function homeEditionJsonLd(headline: string, description: string, published: string) {
  const stamp = editionJsonLdTimestamp(published);
  return {
    "@context": "https://schema.org",
    "@graph": [
      ...SITE_JSON_LD["@graph"],
      {
        "@type": "NewsArticle",
        headline,
        description,
        datePublished: stamp,
        dateModified: stamp,
        author: { "@id": `${SITE_ORIGIN}/#organization` },
        publisher: { "@id": `${SITE_ORIGIN}/#organization` },
        mainEntityOfPage: { "@type": "WebPage", "@id": SITE_ORIGIN },
        image: [`${SITE_ORIGIN}/api/og?type=recap`],
      },
    ],
  };
}

function printEditionSeo(): PageSeo {
  const base = STATIC_ROUTE_SEO["/print-edition"]!;
  return {
    ...base,
    ogType: "article",
    ogImage: DEFAULT_OG_IMAGE,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "NewsArticle",
      headline: narrative.headline,
      description: narrative.subhead || base.description,
      datePublished: editionJsonLdTimestamp(pulseEdition.date),
      dateModified: editionJsonLdTimestamp(pulseEdition.date),
      author: { "@type": "Organization", name: SITE_NAME, url: SITE_ORIGIN },
      publisher: { "@id": `${SITE_ORIGIN}/#organization` },
      mainEntityOfPage: `${SITE_ORIGIN}/print-edition`,
      image: [DEFAULT_OG_IMAGE],
    },
  };
}

const PLAYOFF_ROUND_ORDER: PlayoffRound[] = [
  "first-round",
  "conference-semifinals",
  "conference-finals",
  "finals",
];

const PLAYOFF_ROUND_LABEL: Record<PlayoffRound, string> = {
  "first-round": "first round",
  "conference-semifinals": "conference semifinals",
  "conference-finals": "conference finals",
  finals: "NBA Finals",
};

/** Current postseason phase for meta copy when `playoffSeries` is synced. */
export function playoffSeoRoundPhrase(): string | null {
  if (playoffSeries.length === 0) return null;
  let peak = 0;
  for (const s of playoffSeries) {
    const ix = PLAYOFF_ROUND_ORDER.indexOf(s.round);
    if (ix > peak) peak = ix;
  }
  const round = PLAYOFF_ROUND_LABEL[PLAYOFF_ROUND_ORDER[peak]!];
  const active = playoffSeries.filter((s) => s.status !== "complete").length;
  const n = playoffSeries.length;
  if (active > 0) {
    return `${round} — ${active} active series on the board`;
  }
  return `${round} — ${n} series tracked`;
}

function playoffsPageSeo(_path: "/playoffs" | "/playoff-bracket"): PageSeo {
  const canonicalPath = "/playoffs";
  const roundPhrase = playoffSeoRoundPhrase();
  const base = STATIC_ROUTE_SEO["/playoffs"]!;
  if (!roundPhrase) return { ...base, canonicalPath };

  const active = playoffSeries.filter((s) => s.status !== "complete").length;
  const description =
    active > 0
      ? `Live ${roundPhrase}: bracket, series scores, schedules, Pulse movers, and Hoops Intel postseason analysis.`
      : `${roundPhrase}: full bracket ledger, finals scores, and Hoops Intel postseason analysis.`;

  return {
    ...base,
    title: roundPhrase.startsWith("NBA Finals")
      ? "NBA Finals Bracket & Series Intel | Hoops Intel"
      : `NBA Playoffs — ${roundPhrase.split(" — ")[0]} | Hoops Intel`,
    description,
    canonicalPath,
    ogImage: `${SITE_ORIGIN}/api/og?type=playoffs`,
  };
}

function normalizePath(pathname: string): string {
  const base = pathname.split("?")[0].split("#")[0];
  if (!base || base === "/") return "/";
  return base.endsWith("/") && base.length > 1 ? base.slice(0, -1) : base;
}

export function isPageLevelSeoRoute(pathname: string): boolean {
  const path = normalizePath(pathname);
  if (PAGE_LEVEL_SEO_EXACT.has(path)) return true;
  return PAGE_LEVEL_SEO_PREFIXES.some((prefix) => path.startsWith(prefix));
}

export function resolveRouteSeo(pathname: string): PageSeo | null {
  const path = normalizePath(pathname);

  if (PAGE_LEVEL_SEO_PREFIXES.some((prefix) => path.startsWith(prefix))) return null;
  if (path.startsWith("/card/") || path.startsWith("/embed/")) {
    return {
      title: `${SITE_NAME}`,
      description: "Hoops Intel — daily NBA intelligence.",
      canonicalPath: path,
      noindex: true,
    };
  }

  if (NOINDEX_PATHS.has(path) || path.startsWith("/embed/")) {
    const base = STATIC_ROUTE_SEO[path];
    return {
      title: base?.title ?? `${SITE_NAME}`,
      description: base?.description ?? "Hoops Intel account and settings.",
      canonicalPath: base?.canonicalPath ?? path,
      noindex: true,
    };
  }

  if (path === "/") return homePageSeo();
  if (path === "/print-edition") return printEditionSeo();
  const archiveDate = /^\/archive\/(\d{4}-\d{2}-\d{2})$/.exec(path);
  if (archiveDate) {
    return {
      title: `${archiveDate[1]} edition | Hoops Intel`,
      description: "This archive date redirects to the Hoops Intel edition permalink.",
      canonicalPath: `/edition/${archiveDate[1]}`,
    };
  }
  if (path === "/playoffs") return playoffsPageSeo("/playoffs");
  if (path === "/playoff-bracket") return playoffsPageSeo("/playoff-bracket");

  const seriesMatch = /^\/playoffs\/series\/([^/]+)$/.exec(path);
  if (seriesMatch) {
    const seriesId = decodeURIComponent(seriesMatch[1]!);
    const row = playoffSeries.find((s) => s.seriesId === seriesId);
    if (row) {
      const intel = row.summary;
      return {
        title: `${row.higherTeam} vs ${row.lowerTeam} Playoff Series | Hoops Intel`,
        description: `${intel} — live scores, schedules, and series intel on Hoops Intel.`,
        canonicalPath: `/playoffs#series-card-${seriesId}`,
        ogImage: `${SITE_ORIGIN}/api/og?type=edition`,
      };
    }
  }

  const known = STATIC_ROUTE_SEO[path];
  if (known) return known;

  return {
    title: "Page Not Found | Hoops Intel",
    description: "This page is not part of Hoops Intel. Browse today's desk, tools, or the archive.",
    canonicalPath: path,
    noindex: true,
  };
}

export function gamePageMeta(input: { gameId: string; whyItMatters?: string | null; found: boolean }) {
  const gameId = input.gameId.trim();
  const canonicalUrl = `${SITE_ORIGIN}/game/${gameId}`;
  const ogImage = `${SITE_ORIGIN}/api/og?type=game&gameId=${encodeURIComponent(gameId)}`;
  const match = /^([A-Za-z]{2,3})-([A-Za-z]{2,3})-(\d{4})(\d{2})(\d{2})$/.exec(gameId);
  const away = match?.[1]?.toUpperCase() ?? "";
  const home = match?.[2]?.toUpperCase() ?? "";
  const label = match ? isoToDisplayDate(`${match[3]}-${match[4]}-${match[5]}`) : null;
  if (!input.found || !away || !home || !label) {
    const token = gameId || "unknown";
    return {
      title: `Game not on the desk (${token}) | Hoops Intel`,
      description: `Hoops Intel does not have a Game Center page for ${token}. Browse today's desk for the current slate.`,
      canonicalUrl,
      ogImage,
    };
  }
  const why = input.whyItMatters?.trim();
  return {
    title: `${away} at ${home}, ${label} | Hoops Intel`,
    description: `${away} at ${home} on ${label} (${gameId}). ${why || "Score context, injuries, and desk notes for this game."}`,
    canonicalUrl,
    ogImage,
  };
}

export function playerPageMeta(input: {
  name?: string;
  slug: string;
  found: boolean;
  rank?: number;
  keyStats?: string;
  note?: string;
  rosterLabel?: string;
  rosterDetail?: string;
  rosterActive?: boolean;
  team?: string;
  teamName?: string;
  statLine?: string;
  statDate?: string;
}) {
  const canonicalUrl = playerProfileCanonicalUrl(input.slug);
  if (!input.found || !input.name) {
    const slug = input.slug || "unknown";
    return {
      title: `Player not found (${slug}) | Hoops Intel`,
      description: `Hoops Intel does not have a profile for ${slug}. Browse the player index for Pulse and archive coverage.`,
      canonicalUrl,
    };
  }
  const teamBit = input.teamName || input.team;
  const title =
    input.rank != null
      ? `${input.name} — Pulse Index #${input.rank} | Hoops Intel`
      : teamBit
        ? `${input.name} — ${teamBit} | Hoops Intel`
        : `${input.name} | Hoops Intel`;
  let description: string;
  if (input.keyStats && input.note) {
    description = `${input.name}: ${input.keyStats} — ${input.note}`;
  } else if (input.statLine && teamBit) {
    const when = input.statDate ? ` (${input.statDate})` : "";
    description = `${input.name} of the ${teamBit}: ${input.statLine}${when}. Roster, stats, and desk coverage on Hoops Intel.`;
  } else if (teamBit) {
    description = `${input.name} of the ${teamBit}. Current roster, season stats, and Hoops Intel desk coverage.`;
  } else if (input.rosterLabel && input.rosterActive === false) {
    description = `${input.name} — ${input.rosterLabel}. ${input.rosterDetail ?? ""}`.trim();
  } else {
    description = `Archive and desk coverage for ${input.name} on Hoops Intel.`;
  }
  return {
    title,
    description,
    canonicalUrl,
    ogImage: `${SITE_ORIGIN}/api/og?player=${encodeURIComponent(input.slug)}`,
  };
}

export function toMetaTags(seo: PageSeo) {
  const canonicalUrl = `${SITE_ORIGIN}${seo.canonicalPath === "/" ? "" : seo.canonicalPath}`;
  return {
    title: seo.title,
    description: seo.description,
    ogImage: seo.ogImage ?? DEFAULT_OG_IMAGE,
    ogUrl: canonicalUrl,
    canonicalUrl,
    ogType: seo.ogType,
    noindex: seo.noindex,
    jsonLd: seo.jsonLd,
  };
}

export const SITE_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_ORIGIN}/#organization`,
      name: SITE_NAME,
      url: SITE_ORIGIN,
      logo: `${SITE_ORIGIN}/assets/logo.png`,
      sameAs: [`https://twitter.com/${TWITTER_SITE.replace("@", "")}`],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_ORIGIN}/#website`,
      name: SITE_NAME,
      url: SITE_ORIGIN,
      description:
        "Daily NBA intelligence briefing with box scores, Pulse Index rankings, injury wire, and game previews.",
      publisher: { "@id": `${SITE_ORIGIN}/#organization` },
      inLanguage: "en-US",
    },
  ],
};
