import EditorialShell from "../components/EditorialShell";
import SiteFooter from "../components/SiteFooter";
import { AskInFlowCta } from "../components/AskHoopsIntel";
import { FinalScoreLink, TonightGamesEntry } from "../components/enhanced/EnhancedDesk";
import { PageHero } from "../components/enhanced/EnhancedUi";
import MobileScores from "../components/mobile/MobileScores";
import { tonightGameLinks } from "../lib/enhancedDesk";
import { finalsPagerLabel } from "../lib/mobileDesk";
import { gamePreviews, gameResults, pulseEdition } from "../lib/pulseData";
import { useStandings } from "../lib/useStandings";

export default function Scores() {
  const standings = useStandings();
  const tonight = tonightGameLinks(gamePreviews, pulseEdition.date);

  return (
    <EditorialShell header={{ subtitle: "SCORES" }} padded={false} footer={false} askInFlow={false}>
      <div className="hi-narrow-only">
        <MobileScores
          finalsFirst
          standings={standings.data}
          standingsError={standings.error}
          onRetry={() => void standings.refresh()}
        />
      </div>
      <div className="hi-wide-only">
        <div className="desk-page-main desk-page-stack">
          <PageHero
            kicker="NBA · ESPN"
            title="Scores"
            description={finalsPagerLabel()}
            action="Standings →"
            actionHref="/standings"
          />
          {gameResults.length > 0 ? (
            <ul aria-label="Final scores" className="grid md:grid-cols-2 xl:grid-cols-3 gap-3 list-none">
              {gameResults.map((game) => (
                <li
                  key={game.gameId}
                  className="min-w-0 rounded-xl border"
                  style={{ background: "var(--hi-surface,#fff)", borderColor: "var(--hi-control-border,#827C70)" }}
                >
                  <FinalScoreLink game={game} />
                </li>
              ))}
            </ul>
          ) : (
            <p>No finals on this slate.</p>
          )}
          <TonightGamesEntry games={tonight} />
          <AskInFlowCta />
        </div>
        <SiteFooter />
      </div>
    </EditorialShell>
  );
}
