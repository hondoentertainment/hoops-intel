import { useCallback, useEffect, useRef, useState } from "react";
import type { PlayerHealthPayload } from "./playerHealth";

const REFRESH_MS = 5 * 60 * 1000;

export function usePlayerHealth(date?: string) {
  const [data, setData] = useState<PlayerHealthPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const fetchedAt = useRef(0);
  const mounted = useRef(true);

  const refresh = useCallback(async () => {
    try {
      const query = date ? `?date=${encodeURIComponent(date)}` : "";
      const response = await fetch(`/api/player-health${query}`);
      const body = (await response.json()) as PlayerHealthPayload & { error?: string; message?: string };
      if (!response.ok || !body?.summary || !Array.isArray(body.players)) {
        throw new Error(body?.message || "Live player health is unavailable");
      }
      if (!mounted.current) return;
      fetchedAt.current = Date.now();
      setData(body);
      setError(null);
    } catch (err: unknown) {
      if (!mounted.current) return;
      setError(err instanceof Error ? err.message : "Live player health is unavailable");
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, [date]);

  useEffect(() => {
    mounted.current = true;
    setLoading(true);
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
