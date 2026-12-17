import { parseEspnPowerStandings, type PowerFeed } from "../../client/src/lib/powerRankings.js";
import { STANDINGS_SOURCE_URL } from "../../client/src/lib/standings.js";

const ESPN_HEADERS = { Accept: "application/json" };
const FRESH_CACHE = "public, max-age=30, s-maxage=60, stale-while-revalidate=300";

export interface PowerProxyDeps {
  fetchImpl?: typeof fetch;
  now?: () => number;
}

const memory: { body: PowerFeed | null; at: number } = { body: null, at: 0 };
let inflight: Promise<PowerFeed> | null = null;

export function resetPowerRankingsProxy(): void {
  memory.body = null;
  memory.at = 0;
  inflight = null;
}

async function load(deps: PowerProxyDeps): Promise<PowerFeed> {
  const fetchImpl = deps.fetchImpl ?? fetch;
  const now = deps.now?.() ?? Date.now();
  const response = await fetchImpl(STANDINGS_SOURCE_URL, {
    headers: ESPN_HEADERS,
    signal: AbortSignal.timeout(8_000),
  });
  if (!response.ok) {
    return { ok: false, reason: "ESPN standings did not respond, so this week's board is held.", fetchedAt: now };
  }
  const parsed = parseEspnPowerStandings(await response.json());
  if (!parsed.ok) return { ok: false, reason: parsed.reason, fetchedAt: now };
  return { ok: true, seasonLabel: parsed.seasonLabel, fetchedAt: now, teams: parsed.teams };
}

function json(body: PowerFeed, status: number, cache: string): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": cache,
    },
  });
}

export async function handlePowerRankingsRequest(req: Request, deps: PowerProxyDeps = {}): Promise<Response> {
  if (req.method !== "GET") {
    return json({ ok: false, reason: "Method not allowed", fetchedAt: deps.now?.() ?? Date.now() }, 405, "no-store");
  }
  const now = deps.now?.() ?? Date.now();
  if (memory.body?.ok && now - memory.at < 60_000) {
    return json(memory.body, 200, FRESH_CACHE);
  }
  try {
    if (!inflight) {
      inflight = load(deps).finally(() => {
        inflight = null;
      });
    }
    const body = await inflight;
    if (body.ok) {
      memory.body = body;
      memory.at = now;
      return json(body, 200, FRESH_CACHE);
    }
    return json(body, 200, "no-store");
  } catch (err) {
    console.warn("[power-rankings]", err instanceof Error ? err.message : err);
    return json(
      { ok: false, reason: "ESPN standings did not respond, so this week's board is held.", fetchedAt: now },
      503,
      "no-store",
    );
  }
}
