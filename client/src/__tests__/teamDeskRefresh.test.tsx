import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TeamDeskView, useTeamDesk } from "../components/TeamDeskPanel";
import type { SeasonSchedule } from "../lib/seasonSchedule";
import { zoneForSeed, type StandingRow } from "../lib/standings";

const h = vi.hoisted(() => ({
  fetchSeasonSchedule: vi.fn(),
  stamp: { value: 1_000 },
}));

vi.mock("../lib/seasonSchedule", async () => {
  const actual = await vi.importActual<typeof import("../lib/seasonSchedule")>("../lib/seasonSchedule");
  return { ...actual, fetchSeasonSchedule: h.fetchSeasonSchedule };
});

vi.mock("../lib/useStandings", () => ({
  useStandings: () => ({
    data: {
      seasonLabel: "2026-27",
      east: [],
      west: [club("SAS", 22, 5, 1, "west"), club("BOS", 18, 8, 2, "east")],
      fetchedAt: h.stamp.value,
    },
    loading: false,
    error: null,
    refresh: async () => undefined,
  }),
}));

function club(team: string, wins: number, losses: number, seed: number, conf: "east" | "west"): StandingRow {
  return {
    seed,
    team,
    name: team,
    shortName: team,
    wins,
    losses,
    pct: ".500",
    pctValue: 0.5,
    gb: "—",
    gbValue: 0,
    streak: "W1",
    streakValue: 1,
    last10: "1-0",
    home: "1-0",
    away: "0-0",
    conf,
    zone: zoneForSeed(seed),
  };
}

function schedule(fetchedAt: number): SeasonSchedule {
  return {
    seasonLabel: "2026-27",
    fetchedAt,
    complete: true,
    teamsReporting: 30,
    games: [{ id: "SAS-BOS-20261220", date: "2026-12-20", away: "SAS", home: "BOS" }],
  };
}

function Probe() {
  const model = useTeamDesk({
    abbr: "SAS",
    name: "San Antonio Spurs",
    edition: null,
    injuries: [],
  });
  return <TeamDeskView model={model} testId="desk" />;
}

describe("team desk slate refresh", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    h.fetchSeasonSchedule.mockReset();
    h.stamp.value = 1_000;
  });

  it("drops the remaining slate when standings refresh and asks for a new one", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ error: "team_results_unavailable" }), { status: 503 })),
    );
    let resolveNext: (schedule: SeasonSchedule) => void = () => undefined;
    h.fetchSeasonSchedule.mockImplementation(
      () =>
        new Promise<SeasonSchedule>((resolve) => {
          resolveNext = resolve;
        }),
    );

    const view = render(<Probe />);
    await waitFor(() => expect(h.fetchSeasonSchedule).toHaveBeenCalledTimes(1));
    resolveNext(schedule(111));
    expect(await screen.findByTestId("desk-slate")).toHaveTextContent("at BOS");

    h.stamp.value = 2_000;
    view.rerender(<Probe />);

    expect(screen.queryByTestId("desk-slate")).toBeNull();
    expect(screen.getByText(/Checking standings and the remaining slate/)).toBeInTheDocument();
    await waitFor(() => expect(h.fetchSeasonSchedule).toHaveBeenCalledTimes(2));
    resolveNext(schedule(222));
    expect(await screen.findByTestId("desk-slate")).toHaveTextContent("at BOS");
  });
});
