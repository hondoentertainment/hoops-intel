import { useCallback, useEffect, useRef, useState } from "react";
import type { PlayerHealthPayload } from "./playerHealth";

const REFRESH_MS = 5 * 60 * 1000;

export function usePlayerHealth(date?: string) {
  const [data, setData] = useState<PlayerHealthPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const fetchedAt = useRef(0);
  const requestId = useRef(0);
  const abortRef = useRef<AbortController | null>(null);

  const refresh = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const id = ++requestId.current;
    try {
      const query = date ? `?date=${encodeURIComponent(date)}` : "";
      const response = await fetch(`/api/player-health${query}`, { signal: controller.signal });
      const body = (await response.json()) as PlayerHealthPayload & { error?: string; message?: string };
      if (!response.ok || !body?.summary || !Array.isArray(body.players)) {
        throw new Error(body?.message || "Live player health is unavailable");
      }
      if (id !== requestId.current) return;
      fetchedAt.current = Date.now();
      setData(body);
      setError(null);
    } catch (err: unknown) {
      if (controller.signal.aborted || id !== requestId.current) return;
      setError(err instanceof Error ? err.message : "Live player health is unavailable");
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, [date]);

  useEffect(() => {
    setLoading(true);
    setError(null);
    void refresh();
    const onVisible = () => {
      if (document.visibilityState === "hidden") return;
      if (Date.now() - fetchedAt.current >= REFRESH_MS) void refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      abortRef.current?.abort();
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refresh]);

  return { data, loading, error, refresh };
}
