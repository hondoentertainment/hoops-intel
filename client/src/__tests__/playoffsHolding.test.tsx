import { cleanup, render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import { PlayoffsDesk, PlayoffsPage } from "../components/playoffs/PlayoffsPage";
import { ToastProvider } from "../contexts/ToastContext";
import { playoffBoardReady, playoffSeries, type PlayoffSeries } from "../lib/playoffData";

vi.mock("../lib/useLiveScores", () => ({
  useLiveScores: () => ({ data: null, loading: false, error: null, refresh: async () => undefined }),
}));

const seededSeries: PlayoffSeries = {
  seriesId: "E1-BOS-NYK",
  conference: "east",
  round: "first-round",
  higherSeed: 1,
  lowerSeed: 4,
  higherTeam: "BOS",
  lowerTeam: "NYK",
  higherWins: 1,
  lowerWins: 0,
  status: "active",
  summary: "BOS leads 1-0",
  games: [
    {
      gameNumber: 1,
      date: "2026-04-19",
      homeTeam: "BOS",
      awayTeam: "NYK",
      homeScore: 108,
      awayScore: 99,
      status: "final",
    },
  ],
};

function renderAt(node: ReactNode) {
  const { hook } = memoryLocation({ path: "/playoffs", static: true });
  return render(
    <ToastProvider>
      <Router hook={hook}>{node}</Router>
    </ToastProvider>,
  );
}

function renderDesk(series: readonly PlayoffSeries[]) {
  return renderAt(<PlayoffsDesk series={series} />);
}

describe("playoffBoardReady", () => {
  it("is false when the ledger is empty", () => {
    expect(playoffBoardReady([])).toBe(false);
  });

  it("is false for TBD rows with an unpublished seed", () => {
    expect(
      playoffBoardReady([
        { ...seededSeries, higherTeam: "TBD", lowerTeam: "TBA", higherSeed: 99, lowerSeed: 0 },
      ]),
    ).toBe(false);
  });

  it("is true when a series names a team", () => {
    expect(playoffBoardReady([seededSeries])).toBe(true);
  });

  it("is true when seeds are assigned and teams are still TBD", () => {
    expect(
      playoffBoardReady([
        { ...seededSeries, higherTeam: "TBD", lowerTeam: "TBD", higherSeed: 1, lowerSeed: 8 },
      ]),
    ).toBe(true);
  });
});

describe("playoffs page states", () => {
  afterEach(() => {
    cleanup();
  });

  it("shows the regular-season holding state when no series or seeding is on file", () => {
    renderDesk([]);
    const holding = screen.getByTestId("playoff-holding");
    expect(holding).toHaveStyle({ backgroundColor: "#F6F4EF", color: "#14120B" });
    const title = screen.getByRole("heading", { name: "The bracket unlocks at playoff seeding" });
    expect(title).toHaveStyle({ color: "#14120B", fontFamily: '"Source Serif 4", "Iowan Old Style", Palatino, "Palatino Linotype", serif' });
    expect(screen.getByText("No series or seeds are on file. The live board returns when the bracket is set.")).toHaveStyle({
      color: "#686359",
    });
    expect(screen.queryByText("LIVE BOARD")).not.toBeInTheDocument();
    expect(screen.queryByText(/0 teams/)).not.toBeInTheDocument();
    expect(holding).not.toHaveTextContent(/\b(April|May|June|20\d{2})\b/);
    expect(holding).not.toHaveTextContent(/odds/i);

    const standings = within(holding).getByRole("link", { name: /Standings/ });
    const tonight = within(holding).getByRole("link", { name: /Tonight/ });
    const pulse = within(holding).getByRole("link", { name: /Pulse Index/ });
    expect(standings).toHaveAttribute("href", "/standings");
    expect(tonight).toHaveAttribute("href", "/tonight");
    expect(pulse).toHaveAttribute("href", "/#pulse-index");
    for (const link of [standings, tonight, pulse]) {
      expect(link).toHaveStyle({ minHeight: "44px", padding: "14px 16px", borderColor: "#827C70", color: "#14120B" });
    }
    expect(within(holding).getByText("Playoffs")).toHaveStyle({ color: "#C8102E" });
  });

  it("keeps the live board when series data exists", async () => {
    renderDesk([seededSeries]);
    expect(screen.getByText("LIVE BOARD")).toBeInTheDocument();
    expect(screen.queryByTestId("playoff-holding")).not.toBeInTheDocument();
    expect(await screen.findByText(/BOS/)).toBeInTheDocument();
    expect(screen.getByText(/NYK/)).toBeInTheDocument();
  });

  it("keeps the live board when only seeding is on file", () => {
    renderDesk([{ ...seededSeries, higherTeam: "TBD", lowerTeam: "TBD", higherSeed: 1, lowerSeed: 8, games: [] }]);
    expect(screen.getByText("LIVE BOARD")).toBeInTheDocument();
    expect(screen.queryByTestId("playoff-holding")).not.toBeInTheDocument();
  });

  it("follows the synced playoff ledger", async () => {
    renderAt(<PlayoffsPage />);
    if (playoffBoardReady(playoffSeries)) {
      expect(await screen.findByText("LIVE BOARD")).toBeInTheDocument();
      expect(screen.queryByTestId("playoff-holding")).not.toBeInTheDocument();
    } else {
      expect(screen.getByTestId("playoff-holding")).toBeInTheDocument();
      expect(screen.queryByText("LIVE BOARD")).not.toBeInTheDocument();
    }
  });
});
