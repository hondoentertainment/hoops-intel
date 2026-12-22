import { useCallback, useEffect, useState } from "react";
import { isLeagueLeadersPayload, type LeagueLeadersPayload } from "./leagueLeaders";

export function useLeagueLeaders() {
  const [data, setData] = useState<LeagueLeadersPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/leaders");
      const body: unknown = await response.json().catch(() => null);
      if (!response.ok || !isLeagueLeadersPayload(body)) {
        const message =
          body && typeof body === "object" && body !== null && "error" in body && typeof body.error === "string"
            ? body.error
            : "ESPN leaders are unavailable";
        setData(null);
        setError(message);
        return;
      }
      setData(body);
      setError(null);
    } catch {
      setData(null);
      setError("ESPN leaders are unavailable");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { data, loading, error, refresh };
}
