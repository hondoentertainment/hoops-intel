import { createElement, type ComponentType } from "react";

type PageModule = { default: ComponentType<Record<string, unknown>> };

const routeCache = new Map<string, PageModule>();
const inflight = new Map<string, Promise<PageModule>>();

const LOADERS: Record<string, () => Promise<PageModule>> = {
  home: () => import("./pages/Home"),
  archive: () => import("./pages/Archive"),
  edition: () => import("./pages/Edition"),
  archiveDate: () => import("./pages/ArchiveDateRedirect"),
  player: () => import("./pages/Player"),
  team: () => import("./pages/Team"),
  game: () => import("./pages/GameCenter"),
  pulseHistory: () => import("./pages/PulseHistory"),
  playoffs: () => import("./pages/PlayoffBracket"),
  playoffSeries: () => import("./pages/PlayoffSeriesRedirect"),
  pickEm: () => import("./pages/PickEm"),
  tradeValue: () => import("./pages/TradeValue"),
  injuries: () => import("./pages/InjuryReport"),
  playerHealth: () => import("./pages/PlayerHealth"),
  standings: () => import("./pages/Standings"),
  powerRankings: () => import("./pages/PowerRankings"),
  awards: () => import("./pages/AwardRaces"),
  leagueLeaders: () => import("./pages/LeagueLeaders"),
  tonight: () => import("./pages/Tonight"),
  scores: () => import("./pages/Tonight"),
  players: () => import("./pages/Players"),
  trivia: () => import("./pages/Trivia"),
  eightyTwo: () => import("./pages/EightyTwoZero"),
  card: () => import("./pages/PlayerCard"),
  performance: () => import("./pages/SeasonPerformance"),
  momentum: () => import("./pages/Momentum"),
  lineups: () => import("./pages/LineupIntel"),
  tradeSimulator: () => import("./pages/TradeSimulator"),
  clutch: () => import("./pages/ClutchFactor"),
  draft: () => import("./pages/DraftTracker"),
  sentiment: () => import("./pages/SentimentPulse"),
  tactics: () => import("./pages/CoachCorner"),
  projections: () => import("./pages/Projections"),
  badges: () => import("./pages/Badges"),
  communityPulse: () => import("./pages/CommunityPulse"),
  watchGuide: () => import("./pages/WatchGuide"),
  widgets: () => import("./pages/Widgets"),
  embedStats: () => import("./pages/EmbedPublisherStats"),
  podcast: () => import("./pages/PodcastCompanion"),
  history: () => import("./pages/HistoryEngine"),
  refs: () => import("./pages/RefReports"),
  ask: () => import("./pages/AskAI"),
  myPulse: () => import("./pages/MyPulse"),
  pro: () => import("./pages/Pro"),
  account: () => import("./pages/Account"),
  embed: () => import("./pages/Embed"),
  tools: () => import("./pages/Tools"),
  seasonCompare: () => import("./pages/SeasonCompare"),
  playoffPicture: () => import("./pages/PlayoffPicture"),
  more: () => import("./pages/More"),
  unsubscribe: () => import("./pages/Unsubscribe"),
  compare: () => import("./pages/PlayerCompare"),
  betting: () => import("./pages/BettingIntel"),
  printEdition: () => import("./pages/PrintEdition"),
  guestPulse: () => import("./pages/GuestPulse"),
  rivals: () => import("./pages/Rivals"),
  pulseMethodology: () => import("./pages/PulseMethodology"),
  widgetAnalytics: () => import("./pages/WidgetAnalytics"),
  creatorQueue: () => import("./pages/CreatorQueue"),
  notFound: () => import("./pages/NotFound"),
  about: () => import("./pages/TrustPages").then((m) => ({ default: m.AboutPage })),
  methodology: () => import("./pages/TrustPages").then((m) => ({ default: m.MethodologyPage })),
  privacy: () => import("./pages/TrustPages").then((m) => ({ default: m.PrivacyPage })),
  terms: () => import("./pages/TrustPages").then((m) => ({ default: m.TermsPage })),
  contact: () => import("./pages/TrustPages").then((m) => ({ default: m.ContactPage })),
  pulse: () => import("./pages/PulseHistory"),
};

const EXACT: Record<string, string> = {
  "/archive": "archive",
  "/pulse-history": "pulseHistory",
  "/pulse": "pulse",
  "/playoffs": "playoffs",
  "/pick-em": "pickEm",
  "/trade-value": "tradeValue",
  "/injuries": "injuries",
  "/player-health": "playerHealth",
  "/standings": "standings",
  "/power-rankings": "powerRankings",
  "/awards": "awards",
  "/league-leaders": "leagueLeaders",
  "/tonight": "tonight",
  "/scores": "scores",
  "/players": "players",
  "/trivia": "trivia",
  "/82-0": "eightyTwo",
  "/performance": "performance",
  "/momentum": "momentum",
  "/lineups": "lineups",
  "/trade-simulator": "tradeSimulator",
  "/clutch": "clutch",
  "/draft": "draft",
  "/sentiment": "sentiment",
  "/tactics": "tactics",
  "/projections": "projections",
  "/badges": "badges",
  "/community-pulse": "communityPulse",
  "/watch-guide": "watchGuide",
  "/widgets": "widgets",
  "/embed-stats": "embedStats",
  "/podcast-companion": "podcast",
  "/history": "history",
  "/refs": "refs",
  "/ask": "ask",
  "/my-pulse": "myPulse",
  "/pro": "pro",
  "/account": "account",
  "/tools": "tools",
  "/tools/compare": "seasonCompare",
  "/tools/playoff-picture": "playoffPicture",
  "/more": "more",
  "/unsubscribe": "unsubscribe",
  "/compare-players": "compare",
  "/betting-intel": "betting",
  "/print-edition": "printEdition",
  "/guest-pulse": "guestPulse",
  "/rivals": "rivals",
  "/pulse-methodology": "pulseMethodology",
  "/widgets/analytics": "widgetAnalytics",
  "/creator-queue": "creatorQueue",
  "/about": "about",
  "/methodology": "methodology",
  "/privacy": "privacy",
  "/terms": "terms",
  "/contact": "contact",
};

export function routeKey(pathname: string): string | null {
  const path = (pathname.split("?")[0] ?? "/").split("#")[0] || "/";
  const normalized = path.length > 1 && path.endsWith("/") ? path.slice(0, -1) : path;
  if (normalized === "/" || normalized === "") return "home";
  if (normalized.startsWith("/playoffs/series/")) return "playoffSeries";
  if (normalized.startsWith("/widgets/analytics")) return "widgetAnalytics";
  if (normalized.startsWith("/game/")) return "game";
  if (normalized.startsWith("/player/")) return "player";
  if (normalized.startsWith("/team/")) return "team";
  if (normalized.startsWith("/card/")) return "card";
  if (normalized.startsWith("/embed/")) return "embed";
  if (normalized.startsWith("/edition/")) return "edition";
  if (normalized.startsWith("/archive/")) return "archiveDate";
  return EXACT[normalized] ?? "notFound";
}

export function load(key: string) {
  const pending = inflight.get(key);
  if (pending) return pending;
  const loader = LOADERS[key];
  if (!loader) return load("notFound");
  const next = loader().then((mod) => {
    routeCache.set(key, mod);
    return mod;
  });
  inflight.set(key, next);
  return next;
}

/** Renders from the preload cache, or suspends until the route chunk arrives. */
export function page(key: string) {
  return function RoutePage(props: Record<string, unknown>) {
    const hit = routeCache.get(key);
    if (hit) return createElement(hit.default, props);
    throw load(key);
  };
}

export async function preloadPath(pathname: string): Promise<void> {
  const key = routeKey(pathname);
  if (!key || routeCache.has(key)) return;
  const load = LOADERS[key];
  if (!load) return;
  routeCache.set(key, await load());
}

export const Home = page("home");
export const Archive = page("archive");
export const Edition = page("edition");
export const ArchiveDateRedirect = page("archiveDate");
export const Player = page("player");
export const Team = page("team");
export const GameCenter = page("game");
export const PulseHistory = page("pulseHistory");
export const PlayoffBracket = page("playoffs");
export const PlayoffSeriesRedirect = page("playoffSeries");
export const PickEm = page("pickEm");
export const TradeValue = page("tradeValue");
export const InjuryReport = page("injuries");
export const PlayerHealth = page("playerHealth");
export const Standings = page("standings");
export const PowerRankings = page("powerRankings");
export const AwardRaces = page("awards");
export const LeagueLeaders = page("leagueLeaders");
export const Tonight = page("tonight");
export const Scores = page("scores");
export const Players = page("players");
export const Trivia = page("trivia");
export const EightyTwoZero = page("eightyTwo");
export const PlayerCard = page("card");
export const SeasonPerformance = page("performance");
export const Momentum = page("momentum");
export const LineupIntel = page("lineups");
export const TradeSimulator = page("tradeSimulator");
export const ClutchFactor = page("clutch");
export const DraftTracker = page("draft");
export const SentimentPulse = page("sentiment");
export const CoachCorner = page("tactics");
export const Projections = page("projections");
export const Badges = page("badges");
export const CommunityPulse = page("communityPulse");
export const WatchGuide = page("watchGuide");
export const Widgets = page("widgets");
export const EmbedPublisherStats = page("embedStats");
export const PodcastCompanion = page("podcast");
export const HistoryEngine = page("history");
export const RefReports = page("refs");
export const AskAI = page("ask");
export const MyPulse = page("myPulse");
export const Pro = page("pro");
export const Account = page("account");
export const Embed = page("embed");
export const Tools = page("tools");
export const SeasonCompare = page("seasonCompare");
export const PlayoffPicture = page("playoffPicture");
export const More = page("more");
export const Unsubscribe = page("unsubscribe");
export const PlayerCompare = page("compare");
export const BettingIntel = page("betting");
export const PrintEdition = page("printEdition");
export const GuestPulse = page("guestPulse");
export const Rivals = page("rivals");
export const PulseMethodology = page("pulseMethodology");
export const WidgetAnalytics = page("widgetAnalytics");
export const CreatorQueue = page("creatorQueue");
export const NotFound = page("notFound");
export const About = page("about");
export const Methodology = page("methodology");
export const Privacy = page("privacy");
export const Terms = page("terms");
export const Contact = page("contact");
export const Pulse = page("pulse");
