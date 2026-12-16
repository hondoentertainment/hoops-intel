// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";
import { handleSeasonScheduleRequest, resetSeasonScheduleProxy } from "./_lib/seasonScheduleProxy.js";
import { espnScheduleTargets } from "../client/src/lib/seasonSchedule.js";

function document(events: unknown[]) {
  return new Response(
    JSON.stringify({
      status: "success",
      season: { displayName: "2026-27" },
      events,
    }),
    { status: 200, headers: { "content-type": "application/json" } },
  );
}

const future = {
  date: "2026-12-17T00:30:00Z",
  competitions: [
    {
      date: "2026-12-17T00:30:00Z",
      status: { type: { state: "pre", completed: false } },
      competitors: [
        { homeAway: "home", team: { abbreviation: "TOR" } },
        { homeAway: "away", team: { abbreviation: "SA" } },
      ],
    },
  ],
};

describe("handleSeasonScheduleRequest", () => {
  beforeEach(() => {
    resetSeasonScheduleProxy();
  });

  it("keeps one copy of each remaining game after all 30 schedules load", async () => {
    const targets = espnScheduleTargets();
    let calls = 0;
    const res = await handleSeasonScheduleRequest(new Request("https://hoopsintel.net/api/season-schedule"), {
      now: () => 1_700_000_000_000,
      fetchImpl: async (input) => {
        calls += 1;
        const url = String(input);
        const slug = targets.find((target) => url.includes(`/teams/${target.slug}/schedule`));
        if (!slug) return new Response("missing", { status: 404 });
        return document(slug.team === "SAS" || slug.team === "TOR" ? [future] : []);
      },
    });
    expect(res.status).toBe(200);
    expect(calls).toBe(30);
    const body = await res.json();
    expect(body.complete).toBe(true);
    expect(body.teamsReporting).toBe(30);
    expect(body.seasonLabel).toBe("2026-27");
    expect(body.games).toEqual([{ id: "SAS-TOR-20261216", date: "2026-12-16", away: "SAS", home: "TOR" }]);
  });

  it("withholds games when a schedule is missing", async () => {
    const res = await handleSeasonScheduleRequest(new Request("https://hoopsintel.net/api/season-schedule"), {
      now: () => 1_700_000_000_000,
      fetchImpl: async (input) => {
        const url = String(input);
        if (url.includes("/teams/sa/")) return new Response("down", { status: 503 });
        return document([]);
      },
    });
    expect(res.status).toBe(503);
    const body = await res.json();
    expect(body.complete).toBe(false);
    expect(body.games).toEqual([]);
    expect(body.teamsReporting).toBe(29);
  });
});
