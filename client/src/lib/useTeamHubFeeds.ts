import { useEffect, useState } from "react";
import { fetchSeasonSchedule, type SeasonSchedule } from "./seasonSchedule";
import { lastDecidedDate, teamRecentResults, teamUpcomingOutlook, type TeamRecentResult, type TeamUpcomingGame } from "./teamSchedule";
import { readTeamResults, type TeamResultsPayload } from "./teamResults";

export type FeedStatus = "loading" | "ready" | "error";

export interface TeamHubFeeds {
  scheduleStatus: FeedStatus;
  resultsStatus: FeedStatus;
  upcoming: TeamUpcomingGame[];
  recent: TeamRecentResult[];
  seasonLabel: string;
}

export function useTeamHubFeeds(abbr: string): TeamHubFeeds {
  const [scheduleStatus, setScheduleStatus] = useState<FeedStatus>(abbr ? "loading" : "error");
  const [resultsStatus, setResultsStatus] = useState<FeedStatus>(abbr ? "loading" : "error");
  const [schedule, setSchedule] = useState<SeasonSchedule | null>(null);
  const [results, setResults] = useState<TeamResultsPayload | null>(null);

  useEffect(() => {
    if (!abbr) {
      setSchedule(null);
      setResults(null);
      setScheduleStatus("error");
      setResultsStatus("error");
      return;
    }
    let active = true;
    setScheduleStatus("loading");
    setResultsStatus("loading");
    setSchedule(null);
    setResults(null);

    fetchSeasonSchedule()
      .then((payload) => {
        if (!active) return;
        setSchedule(payload);
        setScheduleStatus(payload.complete ? "ready" : "error");
      })
      .catch(() => {
        if (!active) return;
        setSchedule(null);
        setScheduleStatus("error");
      });

    fetch(`/api/team-results?team=${encodeURIComponent(abbr)}`, { headers: { Accept: "application/json" } })
      .then(async (res) => {
        const data: unknown = await res.json().catch(() => null);
        if (!res.ok) throw new Error("team results unavailable");
        const parsed = readTeamResults(data);
        if (!parsed || parsed.team !== abbr) throw new Error("team results unreadable");
        return parsed;
      })
      .then((payload) => {
        if (!active) return;
        setResults(payload);
        setResultsStatus("ready");
      })
      .catch(() => {
        if (!active) return;
        setResults(null);
        setResultsStatus("error");
      });

    return () => {
      active = false;
    };
  }, [abbr]);

  const recent = results ? teamRecentResults(results.games) : [];
  const upcoming =
    schedule && schedule.complete
      ? teamUpcomingOutlook({
          team: abbr,
          remaining: schedule.games,
          lastPlayed: results ? lastDecidedDate(results.games) : null,
        })
      : [];

  return {
    scheduleStatus,
    resultsStatus,
    upcoming,
    recent,
    seasonLabel: schedule?.seasonLabel || results?.seasonLabel || "",
  };
}
