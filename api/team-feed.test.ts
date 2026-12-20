// @vitest-environment node
import { describe, expect, it } from "vitest";
import { handleTeamFeedRequest } from "./_lib/teamFeed.js";

describe("team RSS route", () => {
  it("serves RSS for a canonical abbreviation", async () => {
    const res = await handleTeamFeedRequest(new Request("https://hoopsintel.net/api/team-feed?team=min"));
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("application/rss+xml");
    const body = await res.text();
    expect(body).toContain('<rss version="2.0"');
    expect(body).toContain("Minnesota Timberwolves");
  });

  it("returns 404 for an unknown team slug", async () => {
    const res = await handleTeamFeedRequest(new Request("https://hoopsintel.net/team/xyz/feed.xml"));
    expect(res.status).toBe(404);
  });
});
