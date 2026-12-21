import { useCallback, useEffect, useRef, useState } from "react";
import { fetchStandings } from "./espnApi";
import { peekSsrStandings } from "./ssrLiveData";
import type { NbaStandings } from "./standings";

const REFRESH_MS = 5 * 60 * 1000;

export function useStandings() {
  const ssr = peekSsrStandings();
  const [data, setData] = useState<NbaStandings | null>(() => ssr.data);
  const [loading, setLoading] = useState(() => (ssr.data ? false : ssr.loading));
  const [error, setError] = useState<string | null>(() => (ssr.data ? null : ssr.error));
  const fetchedAt = useRef(ssr.data ? Date.now() : 0);
  const mounted = useRef(true);

  const refresh = useCallback(async () => {
    try {
      const next = await fetchStandings();
      if (!mounted.current) return;
      // Cadence follows the local clock. A stale table's fetchedAt is hours
      // old and would otherwise refetch on every tab focus during an outage.
      fetchedAt.current = Date.now();
      setData(next);
      setError(null);
    } catch (err: unknown) {
      if (!mounted.current) return;
      const message = err instanceof Error ? err.message : "Live standings are unavailable";
      setError(message);
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    void refresh();
    const onVisible = () => {
      if (!mounted.current || document.visibilityState === "hidden") return;
      if (Date.now() - fetchedAt.current >= REFRESH_MS) void refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      mounted.current = false;
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refresh]);

  return { data, loading, error, refresh };
}
