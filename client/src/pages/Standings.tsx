import ToolPageLayout from "../components/ToolPageLayout";
import EmbedThisLink from "../components/EmbedThisLink";
import StandingsBoard from "../components/StandingsBoard";
import MobileStandings from "../components/mobile/MobileStandings";
import { useStandings } from "../lib/useStandings";

export default function Standings() {
  const { data, loading, error, refresh } = useStandings();
  const meta = data
    ? `${data.seasonLabel} · all 30 teams · ESPN`
    : "All 30 teams · both conferences · ESPN";

  return (
    <ToolPageLayout
      subtitle="LEAGUE TABLE"
      title="Standings"
      sectionLabel="Conference standings"
      description="Complete NBA standings for both conferences. Wins, losses, winning percentage, games behind, streak, last 10, and home and road records come from ESPN's public standings feed."
      heroMeta={meta}
      breadcrumbs={[{ label: "Today's desk", href: "/" }, { label: "Standings" }]}
      maxWidth="full"
      shellClassName="hi-mobile-standings"
    >
      <nav aria-label="Related indexes" className="flex flex-wrap gap-x-4 gap-y-1 mb-4">
        <a href="/tools/playoff-picture" className="text-sm min-h-11 inline-flex items-center underline" style={{ color: "#C8102E" }}>
          Playoff picture
        </a>
        <a href="/league-leaders" className="text-sm min-h-11 inline-flex items-center underline" style={{ color: "#C8102E" }}>
          League leaders
        </a>
        <EmbedThisLink widget="conference-standings" />
      </nav>
      <div className="hi-narrow-only">
        <MobileStandings data={data} loading={loading} error={error} onRetry={() => void refresh()} />
      </div>
      <div className="hi-wide-only">
        <StandingsBoard data={data} loading={loading} error={error} onRetry={() => void refresh()} />
      </div>
    </ToolPageLayout>
  );
}
