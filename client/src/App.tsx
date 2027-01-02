import { Suspense, useEffect, useState } from "react";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import { Route, Switch, useLocation } from "wouter";
import { ThemeProvider } from "./contexts/ThemeContext";
import { ToastProvider } from "./contexts/ToastContext";
import AskHoopsIntel from "./components/AskHoopsIntel";
import MobileBottomNav from "./components/MobileBottomNav";
import SkipToContent from "./components/SkipToContent";
import BackToTop from "./components/BackToTop";
import PwaInstallPrompt from "./components/PwaInstallPrompt";
import KeyboardShortcutsHelp from "./components/KeyboardShortcutsHelp";
import RouteSeo from "./components/RouteSeo";
import EditionFallbackBanner from "./components/EditionFallbackBanner";
import RouteErrorBoundary from "./components/RouteErrorBoundary";
import SpaNavigator from "./components/SpaNavigator";
import { incrementVisitCount } from "./lib/visitCount";
import { syncEngagementBadges } from "./lib/badgeChecks";
import { useMobileTabbarFoldClear } from "./hooks/useMobileTabbarFoldClear";

import {
  About,
  Account,
  Archive,
  ArchiveDateRedirect,
  AskAI,
  Badges,
  BettingIntel,
  ClutchFactor,
  CoachCorner,
  CommunityPulse,
  Contact,
  CreatorQueue,
  DraftTracker,
  EightyTwoZero,
  Edition,
  Embed,
  EmbedPublisherStats,
  GameCenter,
  GuestPulse,
  HistoryEngine,
  Home,
  InjuryReport,
  PlayerHealth,
  LeagueLeaders,
  LineupIntel,
  Methodology,
  Momentum,
  More,
  MyPulse,
  NotFound,
  PickEm,
  Player,
  PlayerCard,
  PlayerCompare,
  Players,
  PlayoffBracket,
  PlayoffSeriesRedirect,
  PodcastCompanion,
  PrintEdition,
  Privacy,
  Pro,
  Projections,
  PulseHistory,
  PulseMethodology,
  RefReports,
  Rivals,
  Scores,
  SeasonPerformance,
  SentimentPulse,
  Standings,
  PowerRankings,
  AwardRaces,
  Team,
  Terms,
  Tonight,
  Tools,
  SeasonCompare,
  PlayoffPicture,
  TradeSimulator,
  TradeValue,
  Trivia,
  Unsubscribe,
  WatchGuide,
  WidgetAnalytics,
  Widgets,
} from "./routePreload";

function ProductAnalytics() {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    if (!import.meta.env.PROD) return;
    // vite preview serves index.html for /_vercel/*, which throws in the console
    // and flakes the visual-smoke spec. The packages run on the real deployment.
    const host = window.location.hostname;
    if (host === "localhost" || host === "127.0.0.1" || host === "0.0.0.0" || host.endsWith(".local")) return;
    setEnabled(true);
  }, []);
  if (!enabled) return null;
  return (
    <>
      <Analytics />
      <SpeedInsights />
    </>
  );
}

function pageLoaderLabel(path: string): string {
  if (path === "/scores") return "Loading scores";
  if (path === "/pulse" || path.startsWith("/pulse-history")) return "Loading Pulse Index";
  if (path.startsWith("/pick-em") || path === "/picks") return "Loading picks";
  if (path.startsWith("/playoffs")) return "Loading playoffs";
  if (path.startsWith("/ask")) return "Loading Ask Hoops Intel";
  if (path.startsWith("/injuries")) return "Loading injury report";
  if (path.startsWith("/player-health")) return "Loading player health";
  if (path.startsWith("/standings")) return "Loading standings";
  if (path.startsWith("/power-rankings")) return "Loading power rankings";
  if (path.startsWith("/awards")) return "Loading award races";
  if (path.startsWith("/playoff-picture") || path.startsWith("/tools/playoff-picture")) return "Loading playoff picture";
  if (path.startsWith("/league-leaders")) return "Loading league leaders";
  if (path.startsWith("/tonight")) return "Loading tonight's slate";
  if (path.startsWith("/players") || path.startsWith("/player/")) return "Loading players";
  if (path.startsWith("/edition/") || path.startsWith("/archive")) return "Loading edition";
  if (path.startsWith("/my-pulse")) return "Loading My Pulse";
  if (path.startsWith("/pro")) return "Loading Pro";
  if (path.startsWith("/about")) return "Loading about";
  if (path.startsWith("/methodology")) return "Loading methodology";
  if (path.startsWith("/privacy")) return "Loading privacy";
  if (path.startsWith("/terms")) return "Loading terms";
  if (path.startsWith("/contact")) return "Loading contact";
  if (path.startsWith("/tools")) return "Loading tools";
  return "Loading page";
}

function RedirectTo({ href }: { href: string }) {
  const [, setLocation] = useLocation();
  useEffect(() => {
    setLocation(href);
  }, [href, setLocation]);
  return <PageLoader />;
}

function PageLoader() {
  const [location] = useLocation();
  return (
    <div className="flex items-center justify-center min-h-[50vh] px-4" role="status" aria-live="polite">
      <div className="w-full max-w-md space-y-4">
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded border-2 border-t-transparent animate-spin shrink-0"
            style={{ borderColor: "var(--hi-accent-text,#146a8c)", borderTopColor: "transparent" }}
            aria-hidden
          />
          <div className="text-sm font-medium" style={{ color: "var(--hi-muted,#5c5c58)" }}>
            {pageLoaderLabel(location)}…
          </div>
        </div>
        <div className="space-y-2" aria-hidden>
          <div className="h-3 rounded bg-white/10 animate-pulse" />
          <div className="h-3 rounded bg-white/10 animate-pulse w-4/5" />
          <div className="h-24 rounded-lg bg-white/5 animate-pulse mt-4" />
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [location] = useLocation();

  useEffect(() => {
    incrementVisitCount();
    syncEngagementBadges();
  }, []);

  const chromeless = location.startsWith("/embed/");
  useMobileTabbarFoldClear(location, chromeless);

  return (
    <ThemeProvider switchable={true}>
      <ToastProvider>
      <RouteSeo />
      <SpaNavigator />
      <SkipToContent />
      <ProductAnalytics />
      <div
        className={`min-h-screen hi-app-shell${chromeless ? " hi-app-shell--chromeless" : ""}`}
        style={{
          background: "var(--hi-bg-page, #f7f7f5)",
          color: "var(--hi-shell-text, #5c5c58)",
        }}
      >
        <div className="hi-app-scroll">
        {chromeless ? null : <EditionFallbackBanner />}
        {chromeless ? null : <PwaInstallPrompt />}
        <RouteErrorBoundary resetKey={location}>
        <Suspense fallback={<PageLoader />}>
          <Switch>
            <Route path="/" component={Home} />
            <Route path="/scores" component={Scores} />
            <Route path="/pulse" component={PulseHistory} />
            <Route path="/archive" component={Archive} />
            <Route path="/archive/:date" component={ArchiveDateRedirect} />
            <Route path="/edition/:date" component={Edition} />
            <Route path="/game/:gameId" component={GameCenter} />
            <Route path="/player/:slug" component={Player} />
            <Route path="/team/:abbr" component={Team} />
            <Route path="/pulse-history" component={PulseHistory} />
            <Route path="/playoffs" component={PlayoffBracket} />
            <Route path="/playoffs/series/:seriesId" component={PlayoffSeriesRedirect} />
            <Route path="/picks">
              <RedirectTo href="/pick-em" />
            </Route>
            <Route path="/pick-em" component={PickEm} />
            <Route path="/trade-value" component={TradeValue} />
            <Route path="/injuries" component={InjuryReport} />
            <Route path="/player-health" component={PlayerHealth} />
            <Route path="/standings" component={Standings} />
            <Route path="/power-rankings" component={PowerRankings} />
            <Route path="/awards" component={AwardRaces} />
            <Route path="/league-leaders" component={LeagueLeaders} />
            <Route path="/leaders">
              <RedirectTo href="/league-leaders" />
            </Route>
            <Route path="/tonight" component={Tonight} />
            <Route path="/players" component={Players} />
            <Route path="/card/:player" component={PlayerCard} />
            <Route path="/trivia" component={Trivia} />
            <Route path="/82-0" component={EightyTwoZero} />
            <Route path="/performance" component={SeasonPerformance} />
            <Route path="/momentum" component={Momentum} />
            <Route path="/lineups" component={LineupIntel} />
            <Route path="/trade-simulator" component={TradeSimulator} />
            <Route path="/clutch" component={ClutchFactor} />
            <Route path="/draft" component={DraftTracker} />
            <Route path="/sentiment" component={SentimentPulse} />
            <Route path="/tactics" component={CoachCorner} />
            <Route path="/projections" component={Projections} />
            <Route path="/badges" component={Badges} />
            <Route path="/community-pulse" component={CommunityPulse} />
            <Route path="/watch-guide" component={WatchGuide} />
            <Route path="/widgets" component={Widgets} />
            <Route path="/widgets/analytics" component={WidgetAnalytics} />
            <Route path="/embed-stats" component={EmbedPublisherStats} />
            <Route path="/podcast-companion" component={PodcastCompanion} />
            <Route path="/history" component={HistoryEngine} />
            <Route path="/refs" component={RefReports} />
            <Route path="/ask" component={AskAI} />
            <Route path="/my-pulse" component={MyPulse} />
            <Route path="/pro" component={Pro} />
            <Route path="/account" component={Account} />
            <Route path="/tools/compare" component={SeasonCompare} />
            <Route path="/tools/playoff-picture" component={PlayoffPicture} />
            <Route path="/tools" component={Tools} />
            <Route path="/more" component={More} />
            <Route path="/embed/:id" component={Embed} />
            <Route path="/unsubscribe" component={Unsubscribe} />
            <Route path="/compare-players" component={PlayerCompare} />
            <Route path="/betting-intel" component={BettingIntel} />
            <Route path="/print-edition" component={PrintEdition} />
            <Route path="/guest-pulse" component={GuestPulse} />
            <Route path="/pulse-methodology" component={PulseMethodology} />
            <Route path="/rivals" component={Rivals} />
            <Route path="/creator-queue" component={CreatorQueue} />
            <Route path="/about" component={About} />
            <Route path="/methodology" component={Methodology} />
            <Route path="/privacy" component={Privacy} />
            <Route path="/terms" component={Terms} />
            <Route path="/contact" component={Contact} />
            <Route>
              <NotFound />
            </Route>
          </Switch>
        </Suspense>
        </RouteErrorBoundary>
        </div>
        {chromeless ? null : <AskHoopsIntel />}
        {chromeless ? null : <MobileBottomNav />}
        {chromeless ? null : <BackToTop />}
        {chromeless ? null : <KeyboardShortcutsHelp />}
      </div>
      </ToastProvider>
    </ThemeProvider>
  );
}
