import { useEffect, useMemo, useState } from "react";
import ToolPageLayout from "../components/ToolPageLayout";
import EmbedThisLink from "../components/EmbedThisLink";
import StandingsBoard from "../components/StandingsBoard";
import MobileStandings from "../components/mobile/MobileStandings";
import ShareKit from "../components/ShareKit";
import { fetchSeasonSchedule, type SeasonSchedule } from "../lib/seasonSchedule";
import { standingsShare } from "../lib/shareKit";
import { computeStandingsRace, remainingGamesForRace } from "../lib/standingsRace";
import { useStandings } from "../lib/useStandings";

export default function Standings() {
  const { data, loading, error, refresh } = useStandings();
  const [schedule, setSchedule] = useState<SeasonSchedule | null>(null);
  const standingsStamp = data?.fetchedAt ?? 0;

  useEffect(() => {
    if (!standingsStamp) {
      setSchedule(null);
      return;
    }
    let active = true;
    // Drop the previous slate before the new one arrives. A fresh standings
    // table already includes games that finished while this tab was hidden.
    setSchedule(null);
    fetchSeasonSchedule()
      .then((next) => {
        if (active) setSchedule(next);
      })
      .catch(() => {
        if (active) setSchedule(null);
      });
    return () => {
      active = false;
    };
  }, [standingsStamp]);

  const race = useMemo(
    () => (data ? computeStandingsRace(data, remainingGamesForRace(schedule)) : null),
    [data, schedule],
  );
  const sharePayload = data ? standingsShare(data, race) : null;
  const meta = data
    ? `${data.seasonLabel} · all 30 teams · ESPN · updated ${new Date(data.fetchedAt).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short" })}`
    : "All 30 teams · both conferences · ESPN";

  return (
    <ToolPageLayout
      subtitle="LEAGUE TABLE"
      title="Standings"
      sectionLabel="Conference standings"
      description="Live ESPN records and play-in cutlines for both conferences."
      heroMeta={meta}
      breadcrumbs={[{ label: "Today's desk", href: "/" }, { label: "Standings" }]}
      maxWidth="full"
      showRelated={false}
      shellClassName="hi-mobile-standings hi-standings-fold"
    >
      <div className="hi-narrow-only">
        <MobileStandings data={data} loading={loading} error={error} onRetry={() => void refresh()} race={race} />
      </div>
      <div className="hi-wide-only">
        <StandingsBoard data={data} loading={loading} error={error} onRetry={() => void refresh()} race={race} />
      </div>
      <div className="hi-wide-only">
        <nav aria-label="Related indexes" className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-4">
          <a href="/tools/playoff-picture" className="text-sm min-h-11 inline-flex items-center underline" style={{ color: "#C8102E" }}>
            Playoff picture
          </a>
          <a href="/league-leaders" className="text-sm min-h-11 inline-flex items-center underline" style={{ color: "#C8102E" }}>
            League leaders
          </a>
          <EmbedThisLink widget="conference-standings" />
        </nav>
      </div>
      {sharePayload ? (
        <div className="px-4 md:px-0">
          <ShareKit
            payload={sharePayload}
            heading="Share these standings"
            redditLabel="Copy Reddit standings table"
          />
        </div>
      ) : null}
    </ToolPageLayout>
  );
}
