// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  buildLeagueCalendarIcs,
  buildTeamCalendarIcs,
  calendarEventUrl,
  escapeIcsText,
  foldIcsLine,
  handleTeamCalendarRequest,
} from "./_lib/teamCalendar.js";
import { resetSeasonScheduleProxy } from "./_lib/seasonScheduleProxy.js";
import { resetTeamResultsProxy } from "./_lib/teamResultsProxy.js";
import { espnScheduleTargets } from "../client/src/lib/seasonSchedule.js";

// The calendar fixtures cover published and unpublished games. Keep the desk
// on the same dates as the fixtures when the daily edition rolls forward.
vi.mock("../client/src/lib/gameCenter.js", async (importOriginal) => {
  const published = new Set(["PHX-MIN-20261221", "SAC-MIA-20261220", "OKC-ATL-20261220"]);
  return {
    ...(await importOriginal<typeof import("../client/src/lib/gameCenter.js")>()),
    getGameCenterById: (id: string) => published.has(id) ? { gameId: id } : null,
  };
});

function unfold(ics: string): string {
  return ics.replace(/\r\n[ \t]/g, "");
}

function scheduleDocument(events: unknown[]) {
  return new Response(
    JSON.stringify({
      status: "success",
      season: { displayName: "2026-27" },
      events,
    }),
    { status: 200, headers: { "content-type": "application/json" } },
  );
}

const upcomingHome = {
  date: "2026-12-22T00:30:00Z",
  competitions: [
    {
      date: "2026-12-22T00:30:00Z",
      status: { type: { state: "pre", completed: false } },
      competitors: [
        { homeAway: "home", team: { abbreviation: "MIN" } },
        { homeAway: "away", team: { abbreviation: "PHX" } },
      ],
    },
  ],
};

const upcomingAway = {
  date: "2026-12-29T01:00:00Z",
  competitions: [
    {
      date: "2026-12-29T01:00:00Z",
      status: { type: { state: "pre", completed: false } },
      competitors: [
        { homeAway: "home", team: { abbreviation: "DEN" } },
        { homeAway: "away", team: { abbreviation: "MIN" } },
      ],
    },
  ],
};

const completedHome = {
  date: "2026-12-17T01:00:00Z",
  competitions: [
    {
      date: "2026-12-17T01:00:00Z",
      status: { type: { state: "post", completed: true } },
      competitors: [
        { homeAway: "home", winner: true, score: { value: 118 }, team: { abbreviation: "MIN" } },
        { homeAway: "away", winner: false, score: { value: 112 }, team: { abbreviation: "LAL" } },
      ],
    },
  ],
};

function espnFetch(eventsByTeam: Record<string, unknown[]>) {
  const targets = espnScheduleTargets();
  return async (input: RequestInfo | URL) => {
    const url = String(input);
    const slug = targets.find((target) => url.includes(`/teams/${target.slug}/schedule`));
    if (!slug) return new Response("missing", { status: 404 });
    return scheduleDocument(eventsByTeam[slug.team] ?? []);
  };
}

describe("RFC 5545 calendar formatting", () => {
  it("escapes TEXT values and folds long lines with CRLF", () => {
    expect(escapeIcsText("Final: MIN 118, LAL 112")).toBe("Final: MIN 118\\, LAL 112");
    expect(escapeIcsText("A;B\\C\nD")).toBe("A\\;B\\\\C\\nD");

    const folded = foldIcsLine(`DESCRIPTION:${"Hoops Intel schedule note ".repeat(6)}`);
    expect(folded).toContain("\r\n ");
    for (const line of folded.split("\r\n")) {
      expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
    }
  });

  it("emits CRLF all-day events for completed and upcoming team games", () => {
    const ics = buildTeamCalendarIcs(
      "MIN",
      [
        { id: "PHX-MIN-20261221", date: "2026-12-21", away: "PHX", home: "MIN" },
        { id: "MIN-DEN-20261228", date: "2026-12-28", away: "MIN", home: "DEN" },
      ],
      [{ date: "2026-12-16", opponent: "LAL", home: true, teamScore: 118, oppScore: 112, win: true }],
    );
    expect(ics).toBeTruthy();
    expect(ics!.includes("\n") && !ics!.includes("\r\n")).toBe(false);
    expect(ics!.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true);
    expect(ics!.endsWith("END:VCALENDAR\r\n")).toBe(true);

    const body = unfold(ics!);
    expect(body).toContain("DTSTART;VALUE=DATE:20261216");
    expect(body).toContain("DTEND;VALUE=DATE:20261217");
    expect(body).toContain("SUMMARY:Final: MIN 118\\, LAL 112");
    expect(body).toContain("SUMMARY:MIN vs PHX");
    expect(body).toContain("SUMMARY:MIN @ DEN");
    expect(body).toContain("UID:LAL-MIN-20261216@hoopsintel.net");
    expect(body).toContain("UID:PHX-MIN-20261221@hoopsintel.net");
    expect(body).toContain("URL:https://hoopsintel.net/team/min");
    expect(body).toContain("URL:https://hoopsintel.net/game/PHX-MIN-20261221");
    expect(body).not.toContain("URL:https://hoopsintel.net/game/LAL-MIN-20261216");
    expect(body).not.toContain("DTSTART:");
  });

  it("links Game Center only when that page exists on the current desk", () => {
    expect(calendarEventUrl("PHX-MIN-20261221", "MIN")).toBe("https://hoopsintel.net/game/PHX-MIN-20261221");
    expect(calendarEventUrl("PHX-MIN-20990101", "MIN")).toBe("https://hoopsintel.net/team/min");
    expect(calendarEventUrl("SAC-MIA-20261220", "MIA")).toBe("https://hoopsintel.net/game/SAC-MIA-20261220");
    expect(calendarEventUrl("OKC-ATL-20261220", "ATL")).toBe("https://hoopsintel.net/game/OKC-ATL-20261220");
  });

  it("builds a league-wide upcoming feed with matchup summaries", () => {
    const ics = buildLeagueCalendarIcs(
      [
        { id: "PHX-MIN-20261221", date: "2026-12-21", away: "PHX", home: "MIN" },
        { id: "MIN-DEN-20261228", date: "2026-12-28", away: "MIN", home: "DEN" },
      ],
      "2026-27",
    );
    const body = unfold(ics);
    expect(body).toContain("X-WR-CALNAME:2026-27 NBA schedule");
    expect(body).toContain("SUMMARY:PHX @ MIN");
    expect(body).toContain("SUMMARY:MIN @ DEN");
    expect(body).toContain("URL:https://hoopsintel.net/team/den");
    expect(body).not.toContain("URL:https://hoopsintel.net/game/MIN-DEN-20261228");
    expect(body).not.toContain("Final:");
    expect((body.match(/BEGIN:VEVENT/g) ?? []).length).toBe(2);
  });
});

describe("team calendar route", () => {
  beforeEach(() => {
    resetSeasonScheduleProxy();
    resetTeamResultsProxy();
  });

  it("serves a team feed with upcoming games and final scores", async () => {
    const res = await handleTeamCalendarRequest(new Request("https://hoopsintel.net/api/team-calendar?team=min"), {
      now: () => 1_700_000_000_000,
      fetchImpl: espnFetch({
        MIN: [completedHome, upcomingHome, upcomingAway],
        PHX: [upcomingHome],
        DEN: [upcomingAway],
        LAL: [completedHome],
      }),
    });
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("text/calendar; charset=utf-8");
    expect(res.headers.get("cache-control")).toContain("max-age=300");
    const body = unfold(await res.text());
    expect(body).toContain("SUMMARY:MIN vs PHX");
    expect(body).toContain("SUMMARY:MIN @ DEN");
    expect(body).toContain("SUMMARY:Final: MIN 118\\, LAL 112");
    expect(body).toContain("DTSTART;VALUE=DATE:20261221");
  });

  it("serves the league-wide upcoming schedule", async () => {
    const res = await handleTeamCalendarRequest(new Request("https://hoopsintel.net/schedule.ics"), {
      now: () => 1_700_000_000_000,
      fetchImpl: espnFetch({
        MIN: [upcomingHome, upcomingAway],
        PHX: [upcomingHome],
        DEN: [upcomingAway],
      }),
    });
    expect(res.status).toBe(200);
    const body = unfold(await res.text());
    expect(body).toContain("SUMMARY:PHX @ MIN");
    expect(body).toContain("SUMMARY:MIN @ DEN");
    expect(body).not.toContain("MIN vs PHX");
  });

  it("returns 404 for an invalid team abbreviation", async () => {
    const res = await handleTeamCalendarRequest(new Request("https://hoopsintel.net/team/xyz/schedule.ics"));
    expect(res.status).toBe(404);
    expect(await res.text()).toMatch(/not found/i);
  });
});
