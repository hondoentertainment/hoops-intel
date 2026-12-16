import {
  dedupeRemainingGames,
  espnScheduleTargets,
  remainingGamesFromTeamSchedule,
  scheduleDocumentOk,
  seasonLabelFromSchedule,
  type SeasonSchedule,
} from "../../client/src/lib/seasonSchedule.js";

const SCHEDULE = "https://site.api.espn.com/apis/site/v2/sports/basketball/nba/teams";
const FRESH_MS = 15 * 60 * 1000;
const POOL = 4;

export const SEASON_SCHEDULE_CACHE_CONTROL =
  "public, max-age=60, s-maxage=300, stale-while-revalidate=1800";

export interface SeasonScheduleDeps {
  fetchImpl?: typeof fetch;
  now?: () => number;
}

let cached: { at: number; body: SeasonSchedule } | null = null;
let inflight: Promise<SeasonSchedule> | null = null;

export function resetSeasonScheduleProxy(): void {
  cached = null;
  inflight = null;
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

async function pullSchedules(deps: SeasonScheduleDeps): Promise<SeasonSchedule> {
  const fetchImpl = deps.fetchImpl ?? fetch;
  const targets = espnScheduleTargets();
  const documents = await mapPool(targets, POOL, async (target) => {
    try {
      const response = await fetchImpl(`${SCHEDULE}/${target.slug}/schedule?seasontype=2`, {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(12_000),
      });
      if (!response.ok) return null;
      const body: unknown = await response.json();
      return scheduleDocumentOk(body) ? body : null;
    } catch {
      return null;
    }
  });

  const ok = documents.filter((doc) => doc != null);
  const seasonLabel = ok.map(seasonLabelFromSchedule).find((label) => label) ?? "NBA";
  const complete = ok.length === targets.length && targets.length === 30;
  return {
    seasonLabel,
    fetchedAt: deps.now?.() ?? Date.now(),
    complete,
    teamsReporting: ok.length,
    games: complete ? dedupeRemainingGames(ok.flatMap((doc) => remainingGamesFromTeamSchedule(doc))) : [],
  };
}

async function load(deps: SeasonScheduleDeps): Promise<SeasonSchedule> {
  const now = deps.now?.() ?? Date.now();
  if (cached && now - cached.at < FRESH_MS) return cached.body;
  if (!inflight) {
    inflight = pullSchedules(deps)
      .then((body) => {
        if (body.complete) cached = { at: deps.now?.() ?? Date.now(), body };
        return body;
      })
      .finally(() => {
        inflight = null;
      });
  }
  return inflight;
}

export async function handleSeasonScheduleRequest(req: Request, deps: SeasonScheduleDeps = {}): Promise<Response> {
  if (req.method !== "GET") return json({ error: "Method not allowed" }, 405);
  try {
    const body = await load(deps);
    if (!body.complete) {
      return json(
        {
          error: "schedule_unavailable",
          seasonLabel: body.seasonLabel,
          fetchedAt: body.fetchedAt,
          complete: false,
          teamsReporting: body.teamsReporting,
          games: [],
        },
        503,
      );
    }
    return json(body, 200, SEASON_SCHEDULE_CACHE_CONTROL);
  } catch (err) {
    console.warn("[season-schedule]", err instanceof Error ? err.message : err);
    return json({ error: "schedule_unavailable", complete: false, teamsReporting: 0, games: [] }, 503);
  }
}
