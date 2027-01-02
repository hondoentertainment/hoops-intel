/**
 * Single source of truth for public route monitoring + sitemap static paths.
 * Keep `STATIC_SITEMAP_PATHS` in client/src/lib/seoConfig.ts aligned — CI verifies via verify-route-manifest.mjs.
 */

/** Nightly production smoke + site-review-agent fetch list */
export const SITE_REVIEW_PATHS = [
  "/",
  "/tools",
  "/archive",
  "/playoffs",
  "/injuries",
  "/player-health",
  "/standings",
  "/tonight",
  "/players",
  "/performance",
  "/pulse-history",
  "/my-pulse",
  "/print-edition",
  "/momentum",
  "/lineups",
  "/trade-value",
  "/ask",
  "/betting-intel",
  "/community-pulse",
  "/widgets",
  "/widgets/analytics",
  "/embed-stats",
  "/account",
  "/pro",
  "/trivia",
  "/82-0",
  "/pick-em",
  "/badges",
  "/trade-simulator",
  "/clutch",
  "/draft",
  "/sentiment",
  "/tactics",
  "/projections",
  "/rivals",
  "/compare-players",
  "/tools/compare",
  "/tools/playoff-picture",
  "/refs",
  "/watch-guide",
  "/podcast-companion",
  "/history",
  "/guest-pulse",
  "/pulse-methodology",
  "/about",
  "/methodology",
  "/privacy",
  "/terms",
  "/contact",
  "/sitemap.xml",
];

/** Static tool paths written to sitemap.xml (excludes /, /archive, /pulse-history).
 * /playoffs is written with those hubs so the route stays listed with no series on file.
 * /account stays off: robots.txt Disallow plus a noindex account hub.
 * Thin player shells (no Pulse card) are omitted by generate-sitemap, not this list. */
export const SITEMAP_STATIC_ROUTES = [
  // Daily desk — crawl above interactive tools
  { loc: "/injuries", priority: "0.85", changefreq: "daily" },
  { loc: "/player-health", priority: "0.85", changefreq: "daily" },
  { loc: "/standings", priority: "0.85", changefreq: "daily" },
  { loc: "/power-rankings", priority: "0.8", changefreq: "weekly" },
  { loc: "/awards", priority: "0.8", changefreq: "daily" },
  { loc: "/league-leaders", priority: "0.85", changefreq: "daily" },
  { loc: "/tonight", priority: "0.85", changefreq: "daily" },
  { loc: "/scores", priority: "0.85", changefreq: "daily" },
  { loc: "/pulse", priority: "0.8", changefreq: "daily" },
  { loc: "/players", priority: "0.65", changefreq: "daily" },
  { loc: "/betting-intel", priority: "0.7", changefreq: "daily" },
  { loc: "/watch-guide", priority: "0.65", changefreq: "daily" },
  { loc: "/momentum", priority: "0.65", changefreq: "daily" },
  { loc: "/my-pulse", priority: "0.6", changefreq: "daily" },
  { loc: "/print-edition", priority: "0.6", changefreq: "daily" },
  { loc: "/podcast-companion", priority: "0.6", changefreq: "weekly" },
  { loc: "/pick-em", priority: "0.65", changefreq: "daily" },
  { loc: "/widgets", priority: "0.6", changefreq: "daily" },
  { loc: "/pro", priority: "0.7", changefreq: "weekly" },
  // Analysis / content
  { loc: "/lineups", priority: "0.6", changefreq: "weekly" },
  { loc: "/clutch", priority: "0.6", changefreq: "weekly" },
  { loc: "/draft", priority: "0.6", changefreq: "weekly" },
  { loc: "/sentiment", priority: "0.6", changefreq: "weekly" },
  { loc: "/tactics", priority: "0.6", changefreq: "weekly" },
  { loc: "/projections", priority: "0.6", changefreq: "weekly" },
  { loc: "/history", priority: "0.6", changefreq: "weekly" },
  { loc: "/refs", priority: "0.6", changefreq: "weekly" },
  { loc: "/rivals", priority: "0.6", changefreq: "weekly" },
  { loc: "/community-pulse", priority: "0.6", changefreq: "weekly" },
  { loc: "/guest-pulse", priority: "0.55", changefreq: "weekly" },
  { loc: "/pulse-methodology", priority: "0.55", changefreq: "monthly" },
  { loc: "/about", priority: "0.4", changefreq: "monthly" },
  { loc: "/methodology", priority: "0.4", changefreq: "monthly" },
  { loc: "/privacy", priority: "0.3", changefreq: "yearly" },
  { loc: "/terms", priority: "0.3", changefreq: "yearly" },
  { loc: "/contact", priority: "0.3", changefreq: "yearly" },
  // Interactive tools — below daily desk so crawl budget is not flattened
  { loc: "/tools", priority: "0.55", changefreq: "weekly" },
  { loc: "/trade-value", priority: "0.55", changefreq: "weekly" },
  { loc: "/performance", priority: "0.55", changefreq: "weekly" },
  { loc: "/ask", priority: "0.55", changefreq: "weekly" },
  { loc: "/compare-players", priority: "0.55", changefreq: "weekly" },
  { loc: "/tools/compare", priority: "0.55", changefreq: "weekly" },
  { loc: "/tools/playoff-picture", priority: "0.55", changefreq: "weekly" },
  { loc: "/trade-simulator", priority: "0.5", changefreq: "weekly" },
  { loc: "/trivia", priority: "0.5", changefreq: "weekly" },
  { loc: "/82-0", priority: "0.5", changefreq: "weekly" },
  { loc: "/badges", priority: "0.5", changefreq: "weekly" },
];

/** Monitored routes that must not be submitted to crawlers. */
export const SITEMAP_PRIVATE_PATHS = ["/account", "/creator-queue", "/unsubscribe"];

/**
 * Routes whose meta robots is noindex. They must not appear in sitemap.xml.
 * /widgets/analytics and /embed-stats are publisher dashboards with no indexable content.
 */
export const SITEMAP_NOINDEX_PATHS = [
  "/account",
  "/creator-queue",
  "/unsubscribe",
  "/widgets/analytics",
  "/embed-stats",
  "/embed",
  "/more",
];

export const SITEMAP_PLAYER_META = { priority: "0.5", changefreq: "weekly" };
/** Pulse Index or today's injury wire — existing daily desk signals, not a handmade celebrity list. */
export const SITEMAP_PLAYER_DESK_META = { priority: "0.65", changefreq: "daily" };
// Threshold (do not invent another ranking): Pulse Index or injury-wire membership.
// inPulse || onInjuryWire → daily 0.65; everyone else → weekly 0.5.
export const SITEMAP_TEAM_META = { priority: "0.6", changefreq: "weekly" };
export const SITEMAP_GAME_META = { priority: "0.55", changefreq: "daily" };
/** Default series sitemap meta; generate-sitemap.mjs bumps during active playoffs. */
export const SITEMAP_SERIES_META = { priority: "0.85", changefreq: "daily" };
export const SITEMAP_PLAYOFFS_HUB_META = { priority: "0.9", changefreq: "daily" };
export const SITEMAP_PLAYOFFS_HUB_OFFSEASON_META = { priority: "0.7", changefreq: "daily" };

/** Paths that must appear in seoConfig STATIC_SITEMAP_PATHS (core + static tool routes). */
export const SEO_CONFIG_SITEMAP_PATHS = [
  "/archive",
  "/pulse-history",
  "/playoffs",
  ...SITEMAP_STATIC_ROUTES.map((r) => r.loc),
];
