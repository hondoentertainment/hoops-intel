// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";
import { handleTeamResultsRequest, resetTeamResultsProxy } from "./_lib/teamResultsProxy.js";

function event(partial: Record<string, unknown>) {
  return { competitions: [partial] };
}

describe("handleTeamResultsRequest", () => {
  beforeEach(() => resetTeamResultsProxy());

  it("keeps decided games, normalizes SA, and drops the Cup final and games still to play", async () => {
    const res = await handleTeamResultsRequest(new Request("https://hoopsintel.net/api/team-results?team=sa"), {
      now: () => 50,
      fetchImpl: async (input) => {
        expect(String(input)).toContain("/sa/schedule?seasontype=2");
        return new Response(
          JSON.stringify({
            status: "success",
            season: { displayName: "2026-27" },
            events: [
              event({
                date: "2026-10-22T00:00:00Z",
                status: { type: { state: "post", completed: true } },
                competitors: [
                  { homeAway: "home", winner: false, score: { value: 104 }, team: { abbreviation: "SA" } },
                  { homeAway: "away", winner: true, score: { value: 116 }, team: { abbreviation: "OKC" } },
                ],
              }),
              event({
                date: "2026-12-17T00:00:00Z",
                status: { type: { state: "pre", completed: false } },
                competitors: [
                  { homeAway: "home", team: { abbreviation: "TOR" } },
                  { homeAway: "away", team: { abbreviation: "SA" } },
                ],
              }),
              event({
                date: "2026-12-18T00:00:00Z",
                type: { abbreviation: "CC", id: "39" },
                status: { type: { state: "post", completed: true } },
                competitors: [
                  { homeAway: "home", winner: true, score: "90", team: { abbreviation: "SA" } },
                  { homeAway: "away", winner: false, score: "80", team: { abbreviation: "NY" } },
                ],
              }),
              event({
                date: "2026-11-02T00:00:00Z",
                status: { type: { state: "post", completed: true } },
                competitors: [
                  { homeAway: "away", winner: false, score: { displayValue: "100" }, team: { abbreviation: "SA" } },
                  { homeAway: "home", winner: true, score: { value: 120 }, team: { abbreviation: "LAL" } },
                ],
              }),
            ],
          }),
          { status: 200 },
        );
      },
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.team).toBe("SAS");
    expect(body.seasonLabel).toBe("2026-27");
    expect(body.games).toEqual([
      { date: "2026-10-21", opponent: "OKC", home: true, teamScore: 104, oppScore: 116, win: false },
      { date: "2026-11-01", opponent: "LAL", home: false, teamScore: 100, oppScore: 120, win: false },
    ]);
  });

  it("does not invent a record when the schedule is missing", async () => {
    const missing = await handleTeamResultsRequest(new Request("https://hoopsintel.net/api/team-results"));
    expect(missing.status).toBe(400);
    const down = await handleTeamResultsRequest(new Request("https://hoopsintel.net/api/team-results?team=SAS"), {
      fetchImpl: async () => new Response("nope", { status: 503 }),
    });
    expect(down.status).toBe(503);
    const body = await down.json();
    expect(body.games).toEqual([]);
    expect(body.error).toBe("team_results_unavailable");
  });
});
