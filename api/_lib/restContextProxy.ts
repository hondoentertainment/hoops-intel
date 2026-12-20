import { espnTeamSlug } from "../../client/src/lib/teamColors.js";
import {
  buildRestContextPayload,
  parseGameId,
  parseTeamRestLog,
  type RestGameRef,
  type TeamRestLog,
} from "../../client/src/lib/restContext.js";

const SCHEDULE = "https://site.api.espn.com/apis/site/v2/sports/basketball/nba/teams";
const FRESH_MS = 60_000;
const POOL = 4;
const MAX_GAMES = 40;

export const REST_CONTEXT_CACHE_CONTROL = "public, max-age=30, s-maxage=60, stale-while-revalidate=300";

export interface RestContextDeps {
  fetchImpl?: typeof fetch;
  now?: () => number;
}

const teamCache = new Map<string, { at: number; log: TeamRestLog }>();

export function resetRestContextProxy(): void {
  teamCache.clear();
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

async function mapPool<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let cursor = 0;
  const worker = async () => {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      out[index] = await fn(items[index]!);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, () => worker()));
  return out;
}

function gamesFromRequest(req: Request): RestGameRef[] | null {
  const url = new URL(req.url);
  const rawGames = url.searchParams.get("games");
  const refs: RestGameRef[] = [];
  if (rawGames) {
    for (const part of rawGames.split(",")) {
      const parsed = parseGameId(part);
      if (!parsed) return null;
      refs.push(parsed);
    }
  } else {
    const away = url.searchParams.get("away");
    const home = url.searchParams.get("home");
    const date = url.searchParams.get("date");
    if (away && home && date && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
      const stamp = date.replace(/-/g, "");
      const parsed = parseGameId(`${away}-${home}-${stamp}`);
      if (!parsed) return null;
      refs.push(parsed);
    }
  }
  if (refs.length === 0 || refs.length > MAX_GAMES) return null;
  const unique = new Map<string, RestGameRef>();
  for (const ref of refs) unique.set(ref.gameId, ref);
  return [...unique.values()];
}

async function loadTeamLog(
  team: string,
  deps: RestContextDeps,
  now: number,
): Promise<TeamRestLog | null> {
  const hit = teamCache.get(team);
  if (hit && now - hit.at < FRESH_MS) return hit.log;
  const slug = espnTeamSlug(team);
  if (!slug) return null;
  const fetchImpl = deps.fetchImpl ?? fetch;
  try {
    const response = await fetchImpl(`${SCHEDULE}/${slug}/schedule?seasontype=2`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(12_000),
    });
    if (!response.ok) return null;
    const body: unknown = await response.json();
    const log = parseTeamRestLog(body, team);
    if (!log) return null;
    teamCache.set(team, { at: now, log });
    return log;
  } catch (err) {
    console.warn("[rest-context]", err instanceof Error ? err.message : err);
    return null;
  }
}

export async function handleRestContextRequest(req: Request, deps: RestContextDeps = {}): Promise<Response> {
  if (req.method !== "GET") return json({ error: "Method not allowed" }, 405);
  const games = gamesFromRequest(req);
  if (!games) return json({ error: "games_required" }, 400);

  const now = deps.now?.() ?? Date.now();
  const teams = [...new Set(games.flatMap((game) => [game.away, game.home]))];
  const logs = new Map<string, TeamRestLog>();
  const loaded = await mapPool(teams, POOL, async (team) => ({ team, log: await loadTeamLog(team, deps, now) }));
  for (const row of loaded) {
    if (row.log) logs.set(row.team, row.log);
  }
  const complete = logs.size === teams.length;
  const payload = buildRestContextPayload(games, logs, now, complete);
  if (!complete) {
    return json({ error: "rest_context_unavailable", ...payload }, 503);
  }
  return json(payload, 200, REST_CONTEXT_CACHE_CONTROL);
}
