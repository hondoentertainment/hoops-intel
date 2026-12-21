import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Route, Router, Switch } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import { ToastProvider } from "../contexts/ToastContext";
import Team from "../pages/Team";
import { parseEspnStandings } from "../lib/standings";
import { STANDINGS_SESSION_KEY } from "../lib/standingsFeed";
import { getTeamIntelByAbbr } from "../lib/teamIntel";
import { espnStandingsPayload } from "./espnStandingsFixture";

function renderTeam(path: string) {
  const { hook } = memoryLocation({ path, static: true });
  return render(
    <ToastProvider>
      <Router hook={hook}>
        <Switch>
          <Route path="/team/:abbr" component={Team} />
        </Switch>
      </Router>
    </ToastProvider>,
  );
}

function json(body: unknown, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: () => "application/json" },
    json: async () => body,
    text: async () => JSON.stringify(body),
  };
}

describe("team hub live standings", () => {
  beforeEach(() => {
    sessionStorage.removeItem(STANDINGS_SESSION_KEY);
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    sessionStorage.removeItem(STANDINGS_SESSION_KEY);
  });

  it("overrides the edition snapshot with live ESPN records and Home/Away splits", async () => {
    const edition = getTeamIntelByAbbr("OKC")?.standing;
    expect(edition).toBeTruthy();
    const live = parseEspnStandings(espnStandingsPayload(), Date.parse("2026-12-21T20:13:00Z"));
    const liveOkc = live.west.find((row) => row.team === "OKC");
    expect(liveOkc).toBeTruthy();
    expect(`${liveOkc!.wins}-${liveOkc!.losses}`).not.toBe(`${edition!.wins}-${edition!.losses}`);

    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo) => {
        const url = String(input);
        if (url.includes("/api/standings") || url.includes("site.api.espn.com/apis/v2/sports/basketball/nba/standings")) {
          return json(live);
        }
        return json({ error: "offline" }, 503);
      }),
    );

    renderTeam("/team/okc");

    await waitFor(() => {
      expect(screen.getByTestId("team-header-record")).toHaveTextContent(`${liveOkc!.wins}-${liveOkc!.losses}`);
    });
    expect(screen.getByTestId("team-header-record")).not.toHaveTextContent(`${edition!.wins}-${edition!.losses}`);
    expect(screen.getByTestId("team-record-source")).toHaveTextContent("Live ESPN · updated");
    expect(screen.getByTestId("mobile-team-home")).toHaveTextContent(liveOkc!.home);
    expect(screen.getByTestId("mobile-team-away")).toHaveTextContent(liveOkc!.away);
    expect(screen.getByTestId("mobile-team-record-source")).toHaveTextContent("Live ESPN · updated");
    expect(within(screen.getByTestId("team-desk-take-wide")).getByText(/on live ESPN standings/)).toBeInTheDocument();
    expect(screen.queryByText(/on today's edition/)).toBeNull();
  });

  it("falls back to the edition snapshot when live ESPN standings are unavailable", async () => {
    const edition = getTeamIntelByAbbr("OKC")?.standing;
    expect(edition).toBeTruthy();

    vi.stubGlobal(
      "fetch",
      vi.fn(async () => json({ error: "standings_unavailable" }, 503)),
    );

    renderTeam("/team/okc");

    expect(await screen.findByTestId("team-header-record")).toHaveTextContent(`${edition!.wins}-${edition!.losses}`);
    await waitFor(() => {
      expect(screen.getByTestId("team-record-source")).toHaveTextContent("Edition snapshot");
    });
    expect(screen.getByTestId("mobile-team-home")).toHaveTextContent("—");
    expect(screen.getByTestId("mobile-team-away")).toHaveTextContent("—");
    expect(screen.getByTestId("mobile-team-record-source")).toHaveTextContent("Edition snapshot");
    expect(within(screen.getByTestId("team-desk-take-wide")).getByText(/on today's edition/)).toBeInTheDocument();
  });
});
