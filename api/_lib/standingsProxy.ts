import {
  FRESH_CACHE_CONTROL,
  FRESH_CDN_CACHE_CONTROL,
  isCompleteStandings,
  pullEspnStandings,
  STALE_CACHE_CONTROL,
  STANDINGS_STALE_MAX_MS,
  type StandingsFeedDeps,
} from "../../client/src/lib/standingsFeed.js";
import type { NbaStandings } from "../../client/src/lib/standings.js";

const memory: { board: NbaStandings | null } = { board: null };
let inflight: Promise<NbaStandings> | null = null;

export function resetStandingsProxy(): void {
  memory.board = null;
  inflight = null;
}

function fetchEspnShared(deps: StandingsFeedDeps): Promise<NbaStandings> {
  if (!inflight) {
    inflight = pullEspnStandings(deps).finally(() => {
      inflight = null;
    });
  }
  return inflight;
}

async function loadFreshOrStale(deps: StandingsFeedDeps): Promise<{ board: NbaStandings; stale: boolean }> {
  try {
    const board = await fetchEspnShared(deps);
    if (!isCompleteStandings(board)) {
      throw new Error("ESPN standings payload was incomplete");
    }
    memory.board = { ...board, stale: false };
    return { board: memory.board, stale: false };
  } catch (err) {
    const now = deps.now?.() ?? Date.now();
    const maxAge = deps.maxAgeMs ?? STANDINGS_STALE_MAX_MS;
    const cached = memory.board;
    if (cached && isCompleteStandings(cached) && now - cached.fetchedAt <= maxAge) {
      return { board: { ...cached, stale: true }, stale: true };
    }
    throw err;
  }
}

function jsonResponse(body: unknown, status: number, cacheControl: string, cdnCacheControl: string, source: string): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": cacheControl,
      "Vercel-CDN-Cache-Control": cdnCacheControl,
      "X-Hoops-Standings": source,
    },
  });
}

/**
 * Fresh 30-team tables are the only responses the CDN may store.
 * A later ESPN miss returns 503 with the last complete table and
 * `private, no-store`, so that miss does not replace the cached fresh copy.
 * Clients still render the body. The CDN can serve its own copy via stale-if-error.
 */
export async function handleStandingsRequest(req: Request, deps: StandingsFeedDeps = {}): Promise<Response> {
  if (req.method !== "GET") {
    return jsonResponse({ error: "Method not allowed" }, 405, "no-store", "no-store", "miss");
  }

  try {
    const resolved = await loadFreshOrStale(deps);
    if (!isCompleteStandings(resolved.board)) {
      throw new Error("ESPN standings payload was incomplete");
    }
    if (resolved.stale) {
      return jsonResponse({ ...resolved.board, stale: true }, 503, STALE_CACHE_CONTROL, "no-store", "stale");
    }
    return jsonResponse(
      { ...resolved.board, stale: false },
      200,
      FRESH_CACHE_CONTROL,
      FRESH_CDN_CACHE_CONTROL,
      "fresh",
    );
  } catch (err) {
    console.warn("[standings]", err instanceof Error ? err.message : err);
    return jsonResponse({ error: "standings_unavailable" }, 503, "no-store", "no-store", "miss");
  }
}
