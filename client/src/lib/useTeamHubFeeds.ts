import { useEffect, useState } from "react";
import { fetchSeasonSchedule, type SeasonSchedule } from "./seasonSchedule";
import { lastDecidedDate, teamRecentResults, teamUpcomingOutlook, type TeamRecentResult, type TeamUpcomingGame } from "./teamSchedule";
import { peekSsrSchedule, peekSsrTeamResults } from "./ssrLiveData";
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
  const seededResults = abbr ? peekSsrTeamResults(abbr) : null;
  const seededSchedule = peekSsrSchedule();
  const [scheduleStatus, setScheduleStatus] = useState<FeedStatus>(
    !abbr ? "error" : seededSchedule.status === "ready" ? "ready" : seededSchedule.status === "error" ? "error" : "loading",
  );
  const [resultsStatus, setResultsStatus] = useState<FeedStatus>(
    !abbr ? "error" : seededResults?.status === "ready" ? "ready" : seededResults?.status === "error" ? "error" : "loading",
  );
  const [schedule, setSchedule] = useState<SeasonSchedule | null>(seededSchedule.payload);
  const [results, setResults] = useState<TeamResultsPayload | null>(seededResults?.payload ?? null);

  useEffect(() => {
    if (!abbr) {
      setSchedule(null);
      setResults(null);
      setScheduleStatus("error");
      setResultsStatus("error");
      return;
    }
    let active = true;
    const seeded = peekSsrTeamResults(abbr);
    const nextSchedule = peekSsrSchedule();
    setScheduleStatus(nextSchedule.status === "ready" ? "ready" : nextSchedule.status === "error" ? "error" : "loading");
    setResultsStatus(seeded.status === "ready" ? "ready" : seeded.status === "error" ? "error" : "loading");
    setSchedule(nextSchedule.payload);
    setResults(seeded.payload);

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
        setResults((prev) => prev);
        setResultsStatus((prev) => (prev === "ready" ? "ready" : "error"));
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
