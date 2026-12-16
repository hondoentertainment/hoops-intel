import { parseAthleteOverview, type SeasonStatPayload } from "../../client/src/lib/playerSeasonStats.js";

const OVERVIEW = "https://site.api.espn.com/apis/common/v3/sports/basketball/nba/athletes";

export const PLAYER_SEASON_CACHE_CONTROL = "public, max-age=120, s-maxage=600, stale-while-revalidate=3600";

export interface PlayerSeasonDeps {
  fetchImpl?: typeof fetch;
}

function json(body: unknown, status: number, cache = "no-store"): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": cache,
    },
  });
}

function athleteId(req: Request): number | null {
  const id = Number(new URL(req.url).searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0 || id > 99_999_999) return null;
  return id;
}

export async function handlePlayerSeasonRequest(req: Request, deps: PlayerSeasonDeps = {}): Promise<Response> {
  if (req.method !== "GET") return json({ error: "Method not allowed" }, 405);
  const id = athleteId(req);
  if (id == null) return json({ error: "player_id_required" }, 400);

  const fetchImpl = deps.fetchImpl ?? fetch;
  let response: Response;
  try {
    response = await fetchImpl(`${OVERVIEW}/${id}/overview`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(12_000),
    });
  } catch (err) {
    console.warn("[player-season]", err instanceof Error ? err.message : err);
    return json({ error: "season_stats_unavailable" }, 503);
  }

  if (response.status === 404) return json({ error: "player_not_found", espnId: id }, 404);
  if (!response.ok) {
    console.warn("[player-season]", `ESPN overview ${response.status}`);
    return json({ error: "season_stats_unavailable" }, 503);
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    return json({ error: "season_stats_unavailable" }, 503);
  }

  const parsed: SeasonStatPayload = parseAthleteOverview(body, id);
  return json(parsed, 200, PLAYER_SEASON_CACHE_CONTROL);
}
