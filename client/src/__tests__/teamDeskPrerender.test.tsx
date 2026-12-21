import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TeamDeskView, useTeamDesk } from "../components/TeamDeskPanel";
import { emptySsrLiveSnapshot, setSsrLiveSnapshot } from "../lib/ssrLiveData";
import type { SeasonSchedule } from "../lib/seasonSchedule";
import { zoneForSeed, type NbaStandings, type StandingRow } from "../lib/standings";

const EAST = ["BOS", "PHI", "DET", "ATL", "MIA", "NYK", "CLE", "TOR", "ORL", "IND", "CHA", "WAS", "BRK", "CHI", "MIL"];
const WEST = ["SAS", "LAL", "HOU", "POR", "MIN", "MEM", "GSW", "OKC", "DEN", "DAL", "PHX", "NOP", "LAC", "SAC", "UTA"];

function row(conf: StandingRow["conf"], seed: number, team: string): StandingRow {
  return {
    seed,
    team,
    name: team,
    shortName: team,
    wins: 20 - seed,
    losses: seed,
    pct: ".500",
    pctValue: 0.5,
    gb: seed === 1 ? "—" : String(seed - 1),
    gbValue: seed - 1,
    streak: "W1",
    streakValue: 1,
    last10: "7-3",
    home: "4-2",
    away: "3-2",
    conf,
    zone: zoneForSeed(seed),
  };
}

function board(): NbaStandings {
  return {
    seasonLabel: "2026-27",
    east: EAST.map((team, index) => row("east", index + 1, team)),
    west: WEST.map((team, index) => row("west", index + 1, team)),
    fetchedAt: Date.UTC(2026, 11, 21, 12, 0),
  };
}

const SCHEDULE: SeasonSchedule = {
  seasonLabel: "2026-27",
  fetchedAt: Date.UTC(2026, 11, 21, 12, 0),
  complete: true,
  teamsReporting: 30,
  games: [{ id: "SAS-BOS-20261222", date: "2026-12-22", away: "SAS", home: "BOS" }],
};

function Probe() {
  const model = useTeamDesk({
    abbr: "SAS",
    name: "San Antonio Spurs",
    edition: { wins: 19, losses: 1, rank: 1, conf: "west", streak: "W1", last10: "7-3" },
    injuries: [],
  });
  return <TeamDeskView model={model} testId="desk" />;
}

describe("team desk prerender snapshot", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("resolves standings and the remaining slate on first paint", () => {
    setSsrLiveSnapshot({
      ...emptySsrLiveSnapshot(),
      standings: board(),
      standingsAttempted: true,
      standingsFailed: false,
      schedule: SCHEDULE,
      scheduleAttempted: true,
      scheduleFailed: false,
      teamResults: {
        SAS: {
          team: "SAS",
          seasonLabel: "2026-27",
          games: [{ date: "2026-12-19", opponent: "MIN", home: true, teamScore: 110, oppScore: 100, win: true }],
        },
      },
    });
    vi.stubGlobal(
      "fetch",
      vi.fn(() => new Promise(() => undefined)),
    );
    render(<Probe />);
    expect(screen.queryByText(/Checking standings and the remaining slate/)).toBeNull();
    expect(screen.queryByText(/Checking the ESPN schedule for the season arc/)).toBeNull();
    expect(screen.getByTestId("desk-slate")).toHaveTextContent("at BOS");
    expect(screen.getByText(/1 decided regular-season game/)).toBeInTheDocument();
  });

  it("drops the seeded slate when live standings advance past the build", async () => {
    const seeded = board();
    setSsrLiveSnapshot({
      ...emptySsrLiveSnapshot(),
      standings: seeded,
      standingsAttempted: true,
      standingsFailed: false,
      schedule: SCHEDULE,
      scheduleAttempted: true,
      scheduleFailed: false,
      teamResults: {
        SAS: {
          team: "SAS",
          seasonLabel: "2026-27",
          games: [{ date: "2026-12-19", opponent: "MIN", home: true, teamScore: 110, oppScore: 100, win: true }],
        },
      },
    });
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes("/api/standings")) {
          return new Response(JSON.stringify({ ...seeded, fetchedAt: seeded.fetchedAt + 60_000 }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          });
        }
        return new Promise(() => undefined);
      }),
    );
    render(<Probe />);
    expect(screen.getByTestId("desk-slate")).toHaveTextContent("at BOS");
    await waitFor(() => {
      expect(screen.queryByTestId("desk-slate")).toBeNull();
      expect(screen.getByText(/Checking standings and the remaining slate/)).toBeInTheDocument();
    });
  });

  it("uses the unavailable copy when the build-time board pull failed", () => {
    setSsrLiveSnapshot({
      ...emptySsrLiveSnapshot(),
      standingsAttempted: true,
      standingsFailed: true,
      scheduleAttempted: true,
      scheduleFailed: true,
      teamResultsFailed: { SAS: true },
    });
    vi.stubGlobal(
      "fetch",
      vi.fn(() => new Promise(() => undefined)),
    );
    render(<Probe />);
    expect(screen.queryByText(/Checking standings and the remaining slate/)).toBeNull();
    expect(screen.getByText(/not averaging opponents/)).toBeInTheDocument();
  });
});
