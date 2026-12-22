import {
  displayDateFromYyyymmdd,
  espnScoreboardUrl,
  mergePlayerHealth,
  nbaTodayYyyymmdd,
  parseDateQuery,
  parseEspnTeams,
  PLAYER_HEALTH_CACHE_CONTROL,
  scoreboardEventCount,
  shiftYyyymmdd,
  ESPN_NBA_BASE,
  type EspnTeamRef,
  type PlayerHealthPayload,
} from "../../client/src/lib/playerHealth.js";

const ESPN_HEADERS = { Accept: "application/json" };
const ROSTER_POOL = 6;
const FETCH_MS = 12_000;
const FRESH_MS = 60_000;
const FALLBACK_DAYS = 7;

export interface PlayerHealthDeps {
  fetchImpl?: typeof fetch;
  now?: () => Date;
}

const memory = new Map<string, { at: number; body: PlayerHealthPayload }>();
const inflight = new Map<string, Promise<PlayerHealthPayload>>();

export function resetPlayerHealthProxy(): void {
  memory.clear();
  inflight.clear();
}

function json(body: unknown, status: number, cache: string): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": cache,
      "Vercel-CDN-Cache-Control": cache,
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

async function readJson(fetchImpl: typeof fetch, url: string): Promise<unknown> {
  const response = await fetchImpl(url, {
    headers: ESPN_HEADERS,
    signal: AbortSignal.timeout(FETCH_MS),
  });
  if (!response.ok) throw new Error(`ESPN request failed (${response.status})`);
  return response.json();
}

async function readJsonOrNull(fetchImpl: typeof fetch, url: string): Promise<unknown | null> {
  try {
    return await readJson(fetchImpl, url);
  } catch {
    return null;
  }
}

async function resolveSlate(
  fetchImpl: typeof fetch,
  requestedDate: string,
): Promise<{ slateDate: string; scoreboard: unknown; notice: string | null; warning?: string }> {
  const requested = await readJsonOrNull(fetchImpl, espnScoreboardUrl(requestedDate));
  if (requested && scoreboardEventCount(requested) > 0) {
    return { slateDate: requestedDate, scoreboard: requested, notice: null };
  }

  for (let offset = 1; offset <= FALLBACK_DAYS; offset += 1) {
    const nextDate = shiftYyyymmdd(requestedDate, offset);
    const next = await readJsonOrNull(fetchImpl, espnScoreboardUrl(nextDate));
    if (next && scoreboardEventCount(next) > 0) {
      return {
        slateDate: nextDate,
        scoreboard: next,
        notice: `No NBA games on ${displayDateFromYyyymmdd(requestedDate)}. Showing the next ESPN slate on ${displayDateFromYyyymmdd(nextDate)}.`,
      };
    }
  }

  return {
    slateDate: requestedDate,
    scoreboard: requested ?? { events: [] },
    notice: requested
      ? `No NBA games on ${displayDateFromYyyymmdd(requestedDate)} or the next ${FALLBACK_DAYS} days.`
      : "ESPN scoreboard is unavailable. Team and player availability still load from rosters and the injury feed.",
    warning: requested ? undefined : "Scoreboard unavailable",
  };
}

async function pullPlayerHealth(date: string, deps: PlayerHealthDeps): Promise<PlayerHealthPayload> {
  const fetchImpl = deps.fetchImpl ?? fetch;
  const now = deps.now?.() ?? new Date();
  const warnings: string[] = [];

  const [teamsDoc, injuriesDoc] = await Promise.all([
    readJsonOrNull(fetchImpl, `${ESPN_NBA_BASE}/teams`),
    readJsonOrNull(fetchImpl, `${ESPN_NBA_BASE}/injuries`),
  ]);

  const teams: EspnTeamRef[] = parseEspnTeams(teamsDoc);
  if (teams.length === 0) {
    throw new Error("ESPN team list is unavailable");
  }
  if (teams.length < 30) warnings.push(`ESPN returned ${teams.length} teams`);
  if (!injuriesDoc) warnings.push("Injury feed unavailable");

  const rosterDocs = await mapPool(teams, ROSTER_POOL, async (team) => {
    const doc = await readJsonOrNull(fetchImpl, `${ESPN_NBA_BASE}/teams/${team.id}/roster`);
    return [team.id, doc] as const;
  });
  const rosters: Record<string, unknown> = {};
  for (const [id, doc] of rosterDocs) {
    if (doc) rosters[id] = doc;
  }

  const slate = await resolveSlate(fetchImpl, date);
  if (slate.warning) warnings.push(slate.warning);

  const payload = mergePlayerHealth({
    teams,
    rosters,
    injuries: injuriesDoc ?? { injuries: [] },
    scoreboard: slate.scoreboard,
    requestedDate: date,
    slateDate: slate.slateDate,
    slateNotice: slate.notice,
    updatedAt: now.toISOString(),
    warnings,
  });

  if (payload.players.length === 0) {
    throw new Error("ESPN rosters are unavailable");
  }
  return payload;
}

function cachedPull(date: string, deps: PlayerHealthDeps): Promise<PlayerHealthPayload> {
  const pending = inflight.get(date);
  if (pending) return pending;
  const next = pullPlayerHealth(date, deps).finally(() => {
    inflight.delete(date);
  });
  inflight.set(date, next);
  return next;
}

export async function handlePlayerHealthRequest(req: Request, deps: PlayerHealthDeps = {}): Promise<Response> {
  if (req.method !== "GET") {
    return json({ error: "Method not allowed" }, 405, "no-store");
  }

  const url = new URL(req.url, "https://hoopsintel.net");
  const requested = parseDateQuery(url.searchParams.get("date")) ?? nbaTodayYyyymmdd(deps.now?.() ?? new Date());
  const cached = memory.get(requested);
  const nowMs = (deps.now?.() ?? new Date()).getTime();
  if (cached && nowMs - cached.at <= FRESH_MS) {
    return json(cached.body, 200, PLAYER_HEALTH_CACHE_CONTROL);
  }

  try {
    const body = await cachedPull(requested, deps);
    memory.set(requested, { at: nowMs, body });
    return json(body, 200, PLAYER_HEALTH_CACHE_CONTROL);
  } catch (err) {
    if (cached) {
      return json({ ...cached.body, stale: true }, 200, "public, max-age=30, s-maxage=60, stale-while-revalidate=600");
    }
    const message = err instanceof Error ? err.message : "Player health is unavailable";
    return json({ error: "player_health_unavailable", message }, 503, "private, no-store");
  }
}
