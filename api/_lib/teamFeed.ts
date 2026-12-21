import { buildTeamRssXml } from "../../client/src/lib/teamRss.js";
import { resolveTeamAbbr } from "../../client/src/lib/identity.js";

export const TEAM_FEED_CACHE_CONTROL = "public, max-age=300, s-maxage=3600";

function xml(body: string, status: number, cache = "no-store"): Response {
  return new Response(body, {
    status,
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": cache,
    },
  });
}

export function teamFromFeedRequest(req: Request): string | null {
  const url = new URL(req.url);
  const query = url.searchParams.get("team") || url.searchParams.get("abbr") || "";
  if (query) return resolveTeamAbbr(query);
  const path = url.pathname.replace(/\/+$/, "");
  const match = /^\/team\/([^/]+)\/feed\.xml$/i.exec(path);
  return match ? resolveTeamAbbr(decodeURIComponent(match[1] ?? "")) : null;
}

export async function handleTeamFeedRequest(req: Request): Promise<Response> {
  if (req.method !== "GET" && req.method !== "HEAD") {
    return xml("Method not allowed", 405);
  }
  const team = teamFromFeedRequest(req);
  if (!team) return xml("Team feed not found", 404);
  const body = buildTeamRssXml(team);
  if (!body) return xml("Team feed not found", 404);
  if (req.method === "HEAD") {
    return new Response(null, {
      status: 200,
      headers: {
        "Content-Type": "application/rss+xml; charset=utf-8",
        "Cache-Control": TEAM_FEED_CACHE_CONTROL,
      },
    });
  }
  return xml(body, 200, TEAM_FEED_CACHE_CONTROL);
}
