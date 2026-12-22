import { isPlayoffsActive } from "./playoffData";
import { isOffseasonDesk, liveWireMonthGateClosed, offseasonPrimaryHref } from "./deskMode";

export const PLAYOFFS_NAV_HREF = "/playoffs";

/** Header + mobile bottom nav label during synced postseason. */
export function playoffsNavLabel(): string {
  return isPlayoffsActive() ? "Playoffs" : "Playoffs";
}

/** Primary desk navigation — hashes resolve on home */
export interface MainNavLink {
  label: string;
  href: string;
}

/** Desktop masthead — editorial IA. Detail routes light the matching item. */
export function headerNavLinks(_date = new Date()): MainNavLink[] {
  return [
    { label: "Today", href: "/" },
    { label: "Scores", href: "/scores" },
    { label: "Standings", href: "/standings" },
    { label: "Players", href: "/players" },
    { label: "Injuries", href: "/injuries" },
    { label: "Archive", href: "/archive" },
  ];
}

/** Overflow destinations behind the masthead More menu. */
export function headerMoreNavLinks(_date = new Date()): MainNavLink[] {
  return [
    { label: "Pulse Index", href: "/pulse" },
    { label: "Tools", href: "/tools" },
    { label: "Compare", href: "/tools/compare" },
    { label: "Power rankings", href: "/power-rankings" },
    { label: "Awards", href: "/awards" },
    { label: "League leaders", href: "/league-leaders" },
    { label: "Pick 'Em", href: "/pick-em" },
    { label: "Widgets", href: "/widgets" },
    { label: "Ask", href: "/ask" },
    { label: "Playoffs", href: PLAYOFFS_NAV_HREF },
    { label: "Playoff picture", href: "/tools/playoff-picture" },
    { label: "Player health", href: "/player-health" },
    { label: "Betting intel", href: "/betting-intel" },
    { label: "Tonight", href: "/tonight" },
    { label: "My Pulse", href: "/my-pulse" },
  ];
}

/** Flagship season pages — More dropdown, footer, /more, homepage desk strip. */
export const SEASON_NAV_LINKS: MainNavLink[] = [
  { label: "Power rankings", href: "/power-rankings" },
  { label: "Award races", href: "/awards" },
  { label: "League leaders", href: "/league-leaders" },
  { label: "Playoff picture", href: "/tools/playoff-picture" },
  { label: "Season compare", href: "/tools/compare" },
  { label: "Playoffs", href: PLAYOFFS_NAV_HREF },
];

/** Compact homepage strip — Awards is the short label used on the desk. */
export const SEASON_DESK_LINKS: MainNavLink[] = [
  { label: "Power rankings", href: "/power-rankings" },
  { label: "Awards", href: "/awards" },
  { label: "League leaders", href: "/league-leaders" },
  { label: "Playoff picture", href: "/tools/playoff-picture" },
  { label: "Season compare", href: "/tools/compare" },
];

const SEASON_NAV_HREFS = new Set(SEASON_NAV_LINKS.map((link) => link.href));

/** Active state shared by the masthead and the mobile tab bar. */
export function navItemActive(href: string, pathname: string): boolean {
  const path = (pathname.split("?")[0] ?? "/").split("#")[0] || "/";
  if (href === "/") return path === "/";
  if (href === "/scores" || href === "/tonight") return path === "/scores" || path === "/tonight" || path.startsWith("/game/");
  if (href === "/players") return path === "/players" || path.startsWith("/player/");
  if (href === "/standings" || href === "/#standings") return path === "/standings" || path.startsWith("/team/");
  if (href === "/injuries") return path === "/injuries" || path.startsWith("/injuries/");
  if (href === "/pulse" || href === "/pulse-history") {
    return path === "/pulse" || path === "/pulse-history" || path.startsWith("/pulse-");
  }
  if (SEASON_NAV_HREFS.has(href) || href === "/compare-players") {
    return path === href || path.startsWith(`${href}/`);
  }
  const base = href.split("#")[0] || "/";
  if (!base || base === "/") return false;
  return path === base || path.startsWith(`${base}/`);
}

/** Full drawer navigation (mobile menu + overflow) */
export function mainNavLinks(date = new Date()): MainNavLink[] {
  const primary = headerNavLinks(date);
  const extra = [
    { label: "Pulse", href: "/pulse" },
    { label: playoffsNavLabel(), href: PLAYOFFS_NAV_HREF },
    { label: "Power rankings", href: "/power-rankings" },
    { label: "Award races", href: "/awards" },
    { label: "League leaders", href: "/league-leaders" },
    { label: "Playoff picture", href: "/tools/playoff-picture" },
    { label: "Season compare", href: "/tools/compare" },
    { label: "Watch guide", href: "/watch-guide" },
    { label: "Player health", href: "/player-health" },
    { label: "Players", href: "/players" },
    { label: "Tools", href: "/tools" },
    { label: "Pick 'Em", href: "/pick-em" },
    { label: "Widgets", href: "/widgets" },
    { label: "Ask", href: "/ask" },
    { label: "Projections", href: offseasonPrimaryHref(date) },
    { label: "Pulse compare", href: "/compare-players" },
    { label: "Performance", href: "/performance" },
    { label: "Hoops IQ", href: "/trivia" },
    { label: "Badges", href: "/badges" },
    { label: "82-0", href: "/82-0" },
    { label: "Trade sim", href: "/trade-simulator" },
    { label: "Clutch", href: "/clutch" },
    { label: "My Pulse", href: "/my-pulse" },
  ];

  return [...primary, ...extra].filter(
    (link, index, all) => all.findIndex((l) => l.href === link.href) === index,
  );
}

/** Home footer explore links — keep discoverable product routes out of crawl orphan status. */
export const TRUST_FOOTER_LINKS: MainNavLink[] = [
  { label: "About", href: "/about" },
  { label: "Methodology", href: "/methodology" },
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "Contact", href: "/contact" },
];

export const FOOTER_QUICK_LINKS: MainNavLink[] = [
  { label: "Desk", href: "/" },
  { label: "Pulse", href: "/pulse" },
  { label: "Injuries", href: "/injuries" },
  { label: "Player health", href: "/player-health" },
  { label: "Standings", href: "/standings" },
  { label: "Power rankings", href: "/power-rankings" },
  { label: "Award races", href: "/awards" },
  { label: "League leaders", href: "/league-leaders" },
  { label: "Playoff picture", href: "/tools/playoff-picture" },
  { label: "Season compare", href: "/tools/compare" },
  { label: "Playoffs", href: "/playoffs" },
  { label: "Tonight", href: "/tonight" },
  { label: "Pick 'Em", href: "/pick-em" },
  { label: "Badges", href: "/badges" },
  { label: "Archive", href: "/archive" },
  { label: "Ask", href: "/ask" },
  { label: "Tools", href: "/tools" },
  { label: "82-0", href: "/82-0" },
  { label: "Trade sim", href: "/trade-simulator" },
  { label: "Clutch", href: "/clutch" },
  { label: "My Pulse", href: "/my-pulse" },
  { label: "Watch guide", href: "/watch-guide" },
  { label: "Players", href: "/players" },
  { label: "How Pulse works", href: "/pulse-methodology" },
  { label: "RSS", href: "/feed.xml" },
];

/** Sticky in-page section jumps on today's desk */
export function deskSectionLinks(date = new Date()): MainNavLink[] {
  if (isOffseasonDesk(date)) {
    return [
      { label: "Briefing", href: "#today-desk" },
      { label: "Camp", href: "#camp-intel" },
      { label: "Pulse", href: "#pulse-index" },
      { label: "Standings", href: "#standings" },
    ];
  }
  return [
    { label: "Briefing", href: "#today-desk" },
    { label: "Scores", href: "#scores" },
    { label: "Pulse", href: "#pulse-index" },
    { label: "Injuries", href: "#injuries" },
    { label: "Tonight", href: "#tonight" },
    { label: "Standings", href: "#standings" },
  ];
}

export function mobileBottomNavLinks(_date = new Date()): MainNavLink[] {
  return [
    { label: "Today", href: "/" },
    { label: "Scores", href: "/scores" },
    { label: "Pulse", href: "/pulse" },
    { label: "Pick 'Em", href: "/pick-em" },
    { label: "More", href: "/more" },
  ];
}

/** @deprecated Prefer headerNavLinks() — snapshot at module load for older imports. */
export const HEADER_NAV_LINKS: MainNavLink[] = headerNavLinks();
/** @deprecated Prefer mainNavLinks() */
export const MAIN_NAV_LINKS: MainNavLink[] = mainNavLinks();
/** @deprecated Prefer deskSectionLinks() */
export const DESK_SECTION_LINKS: MainNavLink[] = deskSectionLinks();
/** @deprecated Prefer mobileBottomNavLinks() */
export const MOBILE_BOTTOM_NAV_LINKS: MainNavLink[] = mobileBottomNavLinks();

/** All feature routes — Tools directory */
export type ToolCategory = "play" | "desk" | "analysis" | "community" | "postseason" | "publishing";

export const TOOL_CATEGORY_ORDER: ToolCategory[] = [
  "play",
  "desk",
  "analysis",
  "community",
  "postseason",
  "publishing",
];

export const TOOL_CATEGORY_LABELS: Record<ToolCategory, string> = {
  play: "Play & compete",
  desk: "Daily desk",
  analysis: "Labs & analysis",
  community: "Companion",
  postseason: "Playoffs & health",
  publishing: "Account & publish",
};

/** Homepage + /tools featured rail — keep these off sitemap-only status. */
export const DESK_RAIL_HREFS = [
  "/82-0",
  "/clutch",
  "/draft",
  "/pick-em",
  "/badges",
  "/trade-simulator",
] as const;

/** Novelty routes — labeled in page chrome so they are not read as the daily desk. */
export const FOR_FUN_PATHS = ["/82-0", "/pick-em", "/badges", "/trivia", "/trade-simulator"] as const;

export function isForFunRoute(pathname: string): boolean {
  const path = pathname.split("?")[0]?.split("#")[0] ?? "";
  const normalized = path.length > 1 && path.endsWith("/") ? path.slice(0, -1) : path || "/";
  return (FOR_FUN_PATHS as readonly string[]).includes(normalized);
}

export interface ToolLink {
  label: string;
  href: string;
  description: string;
  category: ToolCategory;
  /** Hide from the public /tools grid (admin, opt-out, internals). */
  hideFromDirectory?: boolean;
}

export const TOOLS_DIRECTORY: ToolLink[] = [
  { label: "Desk", href: "/", description: "Daily briefing and Pulse Index. During July–September camp, an empty slate points at camp intel.", category: "desk" },
  { label: "Tonight", href: "/tonight", description: "Tonight's ESPN slate — empty when the league is dark, with a pointer to the desk", category: "desk" },
  { label: "Standings", href: "/standings", description: "Full NBA standings for all 30 teams, both conferences, from ESPN", category: "desk" },
  { label: "Power rankings", href: "/power-rankings", description: "All 30 teams, ranked from ESPN record, point differential, and last 10", category: "desk" },
  { label: "Award races", href: "/awards", description: "MVP and Rookie of the Year boards from ESPN season stats and roster experience", category: "desk" },
  { label: "Betting intel", href: "/betting-intel", description: "Line movement and market context for tonight's slate", category: "desk" },
  { label: "Players", href: "/players", description: "Active ESPN rosters and the all-time NBA directory back to 1946", category: "desk" },
  { label: "Archive", href: "/archive", description: "Past morning editions", category: "desk" },
  { label: "Pulse history", href: "/pulse-history", description: "Ranking history", category: "desk" },
  { label: "My Pulse", href: "/my-pulse", description: "Personalized edition", category: "desk" },
  { label: "Print edition", href: "/print-edition", description: "Clean PDF / print sheet", category: "desk" },
  { label: "Playoffs", href: "/playoffs", description: "Bracket and series board", category: "postseason" },
  { label: "Picks", href: "/pick-em", description: "Regular-season Pick 'Em — straight-up winners when ESPN posts a slate", category: "play" },
  { label: "Injuries", href: "/injuries", description: "Last-known injury report", category: "postseason" },
  { label: "Player health", href: "/player-health", description: "Live availability by game, team, and active roster", category: "postseason" },
  { label: "Rival alerts", href: "/rivals", description: "Headline banners for grudge games", category: "postseason" },
  { label: "Performance", href: "/performance", description: "Graded desk straight-up record", category: "analysis" },
  { label: "Momentum", href: "/momentum", description: "Game momentum swings", category: "analysis" },
  { label: "Lineups", href: "/lineups", description: "Lineup intel", category: "analysis" },
  { label: "Trade value", href: "/trade-value", description: "Trade value charts", category: "analysis" },
  { label: "Trade simulator", href: "/trade-simulator", description: "Mock trades", category: "analysis" },
  { label: "Clutch", href: "/clutch", description: "Clutch factor", category: "analysis" },
  { label: "Draft", href: "/draft", description: "Draft tracker", category: "analysis" },
  { label: "Sentiment", href: "/sentiment", description: "Sentiment pulse", category: "analysis" },
  { label: "Tactics", href: "/tactics", description: "Coach corner", category: "analysis" },
  { label: "Projections", href: "/projections", description: "Projections", category: "analysis" },
  { label: "Badges", href: "/badges", description: "Achievement badges", category: "play" },
  { label: "History engine", href: "/history", description: "Historical lookups", category: "analysis" },
  { label: "Ref reports", href: "/refs", description: "Crew tendencies", category: "analysis" },
  { label: "Ask Hoops Intel", href: "/ask", description: "Full-page assistant", category: "analysis" },
  { label: "Player compare", href: "/compare-players", description: "Pulse Index side-by-side", category: "analysis" },
  { label: "Season compare", href: "/tools/compare", description: "ESPN regular-season averages, two players", category: "analysis" },
  { label: "Playoff picture", href: "/tools/playoff-picture", description: "Standings, remaining games, and seeding shares", category: "analysis" },
  { label: "Pulse methodology", href: "/pulse-methodology", description: "How Pulse rankings are judged", category: "analysis" },
  { label: "82-0 Challenge", href: "/82-0", description: "Spin eras, draft a five, chase the perfect season", category: "play" },
  { label: "Community pulse", href: "/community-pulse", description: "Community trends", category: "community" },
  { label: "Watch guide", href: "/watch-guide", description: "What to watch", category: "community" },
  { label: "Podcast companion", href: "/podcast-companion", description: "Show notes mode", category: "community" },
  { label: "Guest Pulse pitch", href: "/guest-pulse", description: "Submit a takeover idea", category: "community" },
  { label: "Widgets", href: "/widgets", description: "Embeddable widgets", category: "publishing" },
  {
    label: "Embed analytics",
    href: "/embed-stats",
    description: "Public snapshot of embed loads, with a CSV export for publishers",
    category: "publishing",
    hideFromDirectory: true,
  },
  {
    label: "Widget load timeline",
    href: "/widgets/analytics",
    description: "Public day-by-day embed loads — Pulse, ticker, and injury",
    category: "publishing",
    hideFromDirectory: true,
  },
  {
    label: "Guest Pulse queue",
    href: "/creator-queue",
    description: "Moderate Guest Pulse submissions (admin secret)",
    category: "publishing",
    hideFromDirectory: true,
  },
  { label: "Account", href: "/account", description: "Profile, Pro billing, shortcuts", category: "publishing" },
  { label: "Hoops Intel Pro", href: "/pro", description: "Pro tier", category: "publishing" },
  { label: "Hoops IQ (Trivia)", href: "/trivia", description: "IQ challenges", category: "play" },
  {
    label: "Unsubscribe digest",
    href: "/unsubscribe",
    description: "Email opt-out page",
    category: "publishing",
    hideFromDirectory: true,
  },
];

/** Publisher / embed surfaces — linked from /tools and /pro (noindex, not in sitemap). */
export const DISTRIBUTION_TOOL_HREFS = ["/widgets", "/embed-stats", "/widgets/analytics"] as const;

export function distributionTools() {
  return DISTRIBUTION_TOOL_HREFS.map((href) => TOOLS_DIRECTORY.find((t) => t.href === href)).filter(
    (t): t is ToolLink => Boolean(t),
  );
}

export function publicToolsDirectory(date = new Date()) {
  return TOOLS_DIRECTORY.filter((t) => !t.hideFromDirectory).map((tool) => {
    if (tool.href === "/" && !liveWireMonthGateClosed(date)) {
      return {
        ...tool,
        description: "Daily briefing and Pulse Index. An empty ESPN slate stays empty.",
      };
    }
    return tool;
  });
}

export function deskRailTools() {
  return DESK_RAIL_HREFS.map((href) => TOOLS_DIRECTORY.find((t) => t.href === href)).filter(
    (t): t is ToolLink => Boolean(t),
  );
}

/** Related tools in the same category (excluding current route). */
export function relatedToolsForHref(href: string, limit = 4) {
  const path = href.split("#")[0] || href;
  const current = TOOLS_DIRECTORY.find((t) => t.href === path || path.startsWith(`${t.href}/`));
  const category = current?.category ?? "analysis";
  return publicToolsDirectory()
    .filter((t) => t.href !== path && t.category === category)
    .slice(0, limit);
}
