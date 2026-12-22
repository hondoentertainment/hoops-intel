import { useEffect, useMemo, useState } from "react";
import {
  fetchRestContext,
  restContextByGameId,
  type RestContextPayload,
} from "./restContext";

export function useRestContext(gameIds: readonly string[]) {
  const key = useMemo(
    () => [...new Set(gameIds.filter(Boolean))].sort().join(","),
    [gameIds],
  );
  const [data, setData] = useState<RestContextPayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!key) {
      setData({ fetchedAt: Date.now(), complete: true, games: [] });
      setError(null);
      return;
    }
    const controller = new AbortController();
    let active = true;
    fetchRestContext(key.split(","), (input, init) => fetch(input, { ...init, signal: controller.signal }))
      .then((payload) => {
        if (!active) return;
        setData(payload);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active || controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : "Rest context is unavailable");
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [key]);

  const byGameId = useMemo(() => restContextByGameId(data), [data]);
  return { data, byGameId, error };
}
