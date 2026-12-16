import {
  applyExperience,
  experienceCoversPlayers,
  parseAthleteStatsPage,
  parseRosterExperience,
  parseTeamIds,
  standingsWinPct,
  type AwardFeed,
  type AwardFeedHold,
  type AwardPlayerInput,
} from "../../client/src/lib/awardRaces.js";
import { STANDINGS_SOURCE_URL } from "../../client/src/lib/standings.js";

const ESPN = "https://site.api.espn.com/apis/site/v2/sports/basketball/nba";
const STATS = "https://site.api.espn.com/apis/common/v3/sports/basketball/nba/statistics/byathlete";
const ESPN_HEADERS = { Accept: "application/json" };
const FRESH_CACHE = "public, max-age=30, s-maxage=120, stale-while-revalidate=300";

export interface AwardProxyDeps {
  fetchImpl?: typeof fetch;
  now?: () => number;
}

const memory: { body: AwardFeed | null; at: number } = { body: null, at: 0 };
let inflight: Promise<AwardFeed | AwardFeedHold> | null = null;

export function resetAwardRacesProxy(): void {
  memory.body = null;
  memory.at = 0;
  inflight = null;
}

function statsUrl(page: number): string {
  const params = new URLSearchParams({
    region: "us",
    lang: "en",
    contentorigin: "espn",
    isqualified: "true",
    limit: "100",
    page: String(page),
    sort: "offensive.avgPoints:desc",
    seasontype: "2",
  });
  return `${STATS}?${params.toString()}`;
}

async function fetchJson(fetchImpl: typeof fetch, url: string): Promise<unknown> {
  const response = await fetchImpl(url, { headers: ESPN_HEADERS, signal: AbortSignal.timeout(8_000) });
  if (!response.ok) throw new Error(`ESPN ${response.status} for ${url}`);
  return response.json();
}

async function loadPlayers(fetchImpl: typeof fetch): Promise<AwardPlayerInput[]> {
  const first = await fetchJson(fetchImpl, statsUrl(1));
  const parsed = parseAthleteStatsPage(first);
  if ("error" in parsed) throw new Error(parsed.error);
  const players = [...parsed.players];
  const extra = Math.min(parsed.pages, 8) - 1;
  if (extra > 0) {
    const pages = await Promise.all(
      Array.from({ length: extra }, (_, index) => fetchJson(fetchImpl, statsUrl(index + 2))),
    );
    for (const page of pages) {
      const next = parseAthleteStatsPage(page);
      if ("error" in next) throw new Error(next.error);
      players.push(...next.players);
    }
  }
  const seen = new Set<string>();
  return players.filter((player) => {
    if (seen.has(player.id)) return false;
    seen.add(player.id);
    return true;
  });
}

async function loadExperience(fetchImpl: typeof fetch): Promise<{ map: Map<string, number>; complete: boolean }> {
  const list = await fetchJson(fetchImpl, `${ESPN}/teams?limit=50`);
  const teams = parseTeamIds(list);
  if ("error" in teams) return { map: new Map(), complete: false };
  const rosters = await Promise.all(
    teams.map(async (team) => {
      try {
        const body = await fetchJson(fetchImpl, `${ESPN}/teams/${team.id}/roster`);
        return parseRosterExperience(body);
      } catch {
        return null;
      }
    }),
  );
  const map = new Map<string, number>();
  let complete = true;
  for (const roster of rosters) {
    if (!roster) {
      complete = false;
      continue;
    }
    for (const [id, years] of roster) map.set(id, years);
  }
  return { map, complete };
}

async function load(deps: AwardProxyDeps): Promise<AwardFeed | AwardFeedHold> {
  const fetchImpl = deps.fetchImpl ?? fetch;
  const now = deps.now?.() ?? Date.now();
  const [standingsResult, playersResult, experienceResult] = await Promise.allSettled([
    fetchJson(fetchImpl, STANDINGS_SOURCE_URL),
    loadPlayers(fetchImpl),
    loadExperience(fetchImpl),
  ]);
  if (playersResult.status === "rejected") {
    const message = playersResult.reason instanceof Error ? playersResult.reason.message : "";
    const reason = message.includes("omitted a counting category")
      ? message
      : "ESPN season statistics did not load, so the award races are held.";
    return { ok: false, reason, fetchedAt: now };
  }
  let seasonLabel: string | null = null;
  let standingsReason: string | null = null;
  let winPct: Record<string, number> | null = null;
  if (standingsResult.status === "fulfilled") {
    const parsed = standingsWinPct(standingsResult.value);
    if ("error" in parsed) {
      standingsReason = parsed.error;
    } else {
      seasonLabel = parsed.seasonLabel;
      winPct = Object.fromEntries(parsed.winPct);
    }
  } else {
    standingsReason = "ESPN standings did not load, so the desk score cannot use team records.";
  }
  const experience = experienceResult.status === "fulfilled" ? experienceResult.value : { map: new Map<string, number>(), complete: false };
  const players = applyExperience(playersResult.value, experience.map);
  if (!players.length) {
    return { ok: false, reason: "ESPN season statistics did not include any qualified players.", fetchedAt: now };
  }
  return {
    ok: true,
    seasonLabel,
    fetchedAt: now,
    standingsReason,
    winPct,
    players,
    // A stats player missing from the experience map is unclassified. Publishing
    // the rookie race would drop them and can crown the wrong leader.
    rookieRosterComplete: experience.complete && experienceCoversPlayers(players),
  };
}

function json(body: AwardFeed | AwardFeedHold, status: number, cache: string): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": cache,
    },
  });
}

export async function handleAwardRacesRequest(req: Request, deps: AwardProxyDeps = {}): Promise<Response> {
  if (req.method !== "GET") {
    return json({ ok: false, reason: "Method not allowed", fetchedAt: deps.now?.() ?? Date.now() }, 405, "no-store");
  }
  const now = deps.now?.() ?? Date.now();
  if (memory.body?.ok && memory.body.rookieRosterComplete && memory.body.winPct && now - memory.at < 120_000) {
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
      const cache = body.rookieRosterComplete && body.winPct ? FRESH_CACHE : "no-store";
      return json(body, 200, cache);
    }
    return json(body, 200, "no-store");
  } catch (err) {
    console.warn("[award-races]", err instanceof Error ? err.message : err);
    return json(
      { ok: false, reason: "ESPN season statistics did not load, so the award races are held.", fetchedAt: now },
      503,
      "no-store",
    );
  }
}
