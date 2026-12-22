import {
  ESPN_STATISTICS_URL,
  LEADER_QUERIES,
  byAthleteUrl,
  parseLeaderBoard,
  parseSeasonStamp,
  type LeaderBoard,
  type LeagueLeadersPayload,
} from "../../client/src/lib/leagueLeaders.js";

const ESPN_HEADERS = { Accept: "application/json" };

export interface LeadersProxyDeps {
  fetchImpl?: typeof fetch;
  now?: () => number;
}

async function readJson(fetchImpl: typeof fetch, url: string): Promise<unknown> {
  const response = await fetchImpl(url, { headers: ESPN_HEADERS });
  if (!response.ok) throw new Error(`ESPN leaders request failed (${response.status})`);
  return response.json();
}

export async function pullEspnLeaders(deps: LeadersProxyDeps = {}): Promise<LeagueLeadersPayload> {
  const fetchImpl = deps.fetchImpl ?? fetch;
  const now = deps.now?.() ?? Date.now();
  const season = parseSeasonStamp(await readJson(fetchImpl, ESPN_STATISTICS_URL));
  if (!season) throw new Error("ESPN did not label the current season");

  const boards = await Promise.all(
    LEADER_QUERIES.map(async (query): Promise<LeaderBoard | null> => {
      try {
        const payload = await readJson(fetchImpl, byAthleteUrl(season.year, season.type, query.sort));
        const leaders = parseLeaderBoard(payload, query);
        if (leaders.length === 0) return null;
        return { id: query.id, label: query.label, leaders };
      } catch {
        return null;
      }
    }),
  );

  const categories = boards.filter((board): board is LeaderBoard => board !== null);
  if (categories.length === 0) throw new Error("ESPN returned no qualified leaders");

  return {
    seasonLabel: season.label,
    seasonType: season.typeName,
    qualified: true,
    source: "ESPN",
    fetchedAt: now,
    categories,
  };
}

function json(body: unknown, status: number, cache: string): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": cache,
    },
  });
}

export async function handleLeadersRequest(req: Request, deps: LeadersProxyDeps = {}): Promise<Response> {
  if (req.method !== "GET") {
    return json({ error: "Method not allowed" }, 405, "no-store");
  }
  try {
    const payload = await pullEspnLeaders(deps);
    return json(payload, 200, "public, max-age=60, s-maxage=300, stale-while-revalidate=3600");
  } catch (err) {
    const message = err instanceof Error ? err.message : "ESPN leaders are unavailable";
    return json({ error: message }, 503, "private, no-store");
  }
}
