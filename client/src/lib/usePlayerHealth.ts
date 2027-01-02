import { useCallback, useEffect, useRef, useState } from "react";
import type { PlayerHealthPayload } from "./playerHealth";
import { peekSsrHealth } from "./ssrLiveData";

const REFRESH_MS = 5 * 60 * 1000;
const FRESH_MS = 60_000;
export const PLAYER_HEALTH_TIMEOUT_MS = 30_000;

const memory = new Map<string, { at: number; body: PlayerHealthPayload }>();
const inflight = new Map<string, Promise<PlayerHealthPayload>>();

function cacheKey(date?: string): string {
  return date?.trim() || "";
}

export function resetPlayerHealthCache(): void {
  memory.clear();
  inflight.clear();
}

export function peekPlayerHealthCache(date?: string): PlayerHealthPayload | null {
  return memory.get(cacheKey(date))?.body ?? null;
}

async function fetchPlayerHealth(date?: string): Promise<PlayerHealthPayload> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  // A hung request would otherwise hold the shared in-flight slot and every loading state.
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("Live player health is unavailable")), PLAYER_HEALTH_TIMEOUT_MS);
  });
  try {
    return await Promise.race([requestPlayerHealth(date), timeout]);
  } finally {
    clearTimeout(timer);
  }
}

async function requestPlayerHealth(date?: string): Promise<PlayerHealthPayload> {
  const query = date ? `?date=${encodeURIComponent(date)}` : "";
  const response = await fetch(`/api/player-health${query}`);
  const body = (await response.json()) as PlayerHealthPayload & { error?: string; message?: string };
  if (!response.ok || !body?.summary || !Array.isArray(body.players)) {
    throw new Error(body?.message || "Live player health is unavailable");
  }
  return body;
}

/** Shared in-memory loader so player, team, injury, and game desks reuse one request. */
export function loadPlayerHealth(date?: string, opts?: { force?: boolean }): Promise<PlayerHealthPayload> {
  const key = cacheKey(date);
  if (!opts?.force) {
    const cached = memory.get(key);
    if (cached && Date.now() - cached.at < FRESH_MS) return Promise.resolve(cached.body);
    const pending = inflight.get(key);
    if (pending) return pending;
  }

  const pending = fetchPlayerHealth(date)
    .then((body) => {
      memory.set(key, { at: Date.now(), body });
      return body;
    })
    .finally(() => {
      if (inflight.get(key) === pending) inflight.delete(key);
    });
  inflight.set(key, pending);
  return pending;
}

export function seedPlayerHealthCache(body: PlayerHealthPayload, date?: string): void {
  memory.set(cacheKey(date), { at: Date.now(), body });
}

export function usePlayerHealth(date?: string) {
  const seeded = peekPlayerHealthCache(date) ?? (!date ? peekSsrHealth().data : null);
  const ssr = !date ? peekSsrHealth() : null;
  const [data, setData] = useState<PlayerHealthPayload | null>(() => seeded);
  const [loading, setLoading] = useState(() => (seeded ? false : ssr ? ssr.loading : true));
  const [error, setError] = useState<string | null>(() => (seeded ? null : ssr?.error ?? null));
  const fetchedAt = useRef(seeded ? Date.now() : 0);
  const requestId = useRef(0);

  const refresh = useCallback(
    async (force = false) => {
      const id = ++requestId.current;
      try {
        const body = await loadPlayerHealth(date, { force });
        if (id !== requestId.current) return;
        fetchedAt.current = Date.now();
        setData(body);
        setError(null);
      } catch (err: unknown) {
        if (id !== requestId.current) return;
        setData((prev) => {
          if (!prev) setError(err instanceof Error ? err.message : "Live player health is unavailable");
          return prev;
        });
      } finally {
        if (id === requestId.current) setLoading(false);
      }
    },
    [date],
  );

  useEffect(() => {
    const cached = peekPlayerHealthCache(date) ?? (!date ? peekSsrHealth().data : null);
    // A previous date's games cannot stand in for an uncached date, even on error.
    setData(cached);
    setLoading(!cached && (!ssr || ssr.loading));
    setError(cached ? null : ssr?.error ?? null);
    void refresh(false);
    const onVisible = () => {
      if (document.visibilityState === "hidden") return;
      if (Date.now() - fetchedAt.current >= REFRESH_MS) void refresh(true);
    };
    document.addEventListener("visibilitychange", onVisible);
    const timer = window.setInterval(() => {
      if (document.visibilityState === "hidden") return;
      void refresh();
    }, REFRESH_MS);
    return () => {
      requestId.current += 1;
      document.removeEventListener("visibilitychange", onVisible);
      window.clearInterval(timer);
    };
  }, [date, refresh]);

  return { data, loading, error, refresh: () => refresh(true) };
}
