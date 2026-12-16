import { parseAthleteGamelog, type PlayerFormPayload } from "../../client/src/lib/playerForm.js";

const GAMELOG = "https://site.api.espn.com/apis/common/v3/sports/basketball/nba/athletes";

export const PLAYER_FORM_CACHE_CONTROL = "public, max-age=120, s-maxage=600, stale-while-revalidate=3600";

const FRESH_MS = 120_000;

export interface PlayerFormDeps {
  fetchImpl?: typeof fetch;
  now?: () => number;
}

const cached = new Map<number, { at: number; body: PlayerFormPayload }>();

export function resetPlayerFormProxy(): void {
  cached.clear();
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

export async function handlePlayerFormRequest(req: Request, deps: PlayerFormDeps = {}): Promise<Response> {
  if (req.method !== "GET") return json({ error: "Method not allowed" }, 405);
  const id = athleteId(req);
  if (id == null) return json({ error: "player_id_required" }, 400);

  const now = deps.now?.() ?? Date.now();
  const hit = cached.get(id);
  if (hit && now - hit.at < FRESH_MS) return json(hit.body, 200, PLAYER_FORM_CACHE_CONTROL);

  const fetchImpl = deps.fetchImpl ?? fetch;
  let response: Response;
  try {
    response = await fetchImpl(`${GAMELOG}/${id}/gamelog`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(12_000),
    });
  } catch (err) {
    console.warn("[player-form]", err instanceof Error ? err.message : err);
    return json({ error: "game_log_unavailable" }, 503);
  }

  if (response.status === 404) return json({ error: "player_not_found", espnId: id }, 404);
  if (!response.ok) {
    console.warn("[player-form]", `ESPN gamelog ${response.status}`);
    return json({ error: "game_log_unavailable" }, 503);
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    return json({ error: "game_log_unavailable" }, 503);
  }

  const parsed = parseAthleteGamelog(body, id);
  cached.set(id, { at: now, body: parsed });
  return json(parsed, 200, PLAYER_FORM_CACHE_CONTROL);
}
