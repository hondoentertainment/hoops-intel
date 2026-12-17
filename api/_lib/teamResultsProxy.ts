import { TEAM_NAMES } from "../../client/src/lib/identity.js";
import { espnTeamSlug, normalizeTeam } from "../../client/src/lib/teamColors.js";
import { parseTeamSchedule, type TeamResultsPayload } from "../../client/src/lib/teamResults.js";

const SCHEDULE = "https://site.api.espn.com/apis/site/v2/sports/basketball/nba/teams";
const FRESH_MS = 60_000;

export const TEAM_RESULTS_CACHE_CONTROL = "public, max-age=30, s-maxage=60, stale-while-revalidate=300";

export interface TeamResultsDeps {
  fetchImpl?: typeof fetch;
  now?: () => number;
}

const cached = new Map<string, { at: number; body: TeamResultsPayload }>();

export function resetTeamResultsProxy(): void {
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

function teamCode(req: Request): string | null {
  const code = normalizeTeam(new URL(req.url).searchParams.get("team") ?? "");
  return TEAM_NAMES[code] ? code : null;
}

export async function handleTeamResultsRequest(req: Request, deps: TeamResultsDeps = {}): Promise<Response> {
  if (req.method !== "GET") return json({ error: "Method not allowed" }, 405);
  const team = teamCode(req);
  const slug = team ? espnTeamSlug(team) : null;
  if (!team || !slug) return json({ error: "team_required" }, 400);

  const now = deps.now?.() ?? Date.now();
  const hit = cached.get(team);
  if (hit && now - hit.at < FRESH_MS) return json(hit.body, 200, TEAM_RESULTS_CACHE_CONTROL);

  const fetchImpl = deps.fetchImpl ?? fetch;
  let response: Response;
  try {
    response = await fetchImpl(`${SCHEDULE}/${slug}/schedule?seasontype=2`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(12_000),
    });
  } catch (err) {
    console.warn("[team-results]", err instanceof Error ? err.message : err);
    return json({ error: "team_results_unavailable", team, seasonLabel: null, games: [] }, 503);
  }

  if (!response.ok) {
    console.warn("[team-results]", `ESPN schedule ${response.status}`);
    return json({ error: "team_results_unavailable", team, seasonLabel: null, games: [] }, 503);
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    return json({ error: "team_results_unavailable", team, seasonLabel: null, games: [] }, 503);
  }

  const parsed = parseTeamSchedule(body, team);
  if (!parsed) return json({ error: "team_results_unavailable", team, seasonLabel: null, games: [] }, 503);
  cached.set(team, { at: now, body: parsed });
  return json(parsed, 200, TEAM_RESULTS_CACHE_CONTROL);
}
