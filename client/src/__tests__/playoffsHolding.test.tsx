import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import { PlayoffsDesk, PlayoffsPage } from "../components/playoffs/PlayoffsPage";
import { ToastProvider } from "../contexts/ToastContext";
import { TEAM_NAMES } from "../lib/identity";
import { playoffBoardReady, playoffSeries, type PlayoffSeries } from "../lib/playoffData";
import { zoneForSeed, type ConferenceId, type NbaStandings, type StandingRow } from "../lib/standings";
import { STANDINGS_SESSION_KEY } from "../lib/standingsFeed";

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

const EAST = ["BOS", "NYK", "CLE", "MIL", "ORL", "PHI", "MIA", "IND", "ATL", "CHI", "BRK", "TOR", "DET", "CHA", "WAS"] as const;
const WEST = ["OKC", "DEN", "MIN", "DAL", "LAC", "PHX", "SAC", "NOP", "GSW", "LAL", "HOU", "MEM", "SAS", "POR", "UTA"] as const;

function recordFor(seed: number): Pick<StandingRow, "wins" | "losses" | "gb" | "gbValue" | "last10" | "streak" | "streakValue"> {
  if (seed === 11) {
    return { wins: 39, losses: 21, gb: "10", gbValue: 10, last10: "5-5", streak: "L1", streakValue: -1 };
  }
  if (seed === 12) {
    return { wins: 39, losses: 20, gb: "9.5", gbValue: 9.5, last10: "6-4", streak: "W1", streakValue: 1 };
  }
  const wins = 50 - seed;
  const losses = 10 + seed;
  return {
    wins,
    losses,
    gb: seed === 1 ? "—" : String(seed - 1),
    gbValue: seed === 1 ? 0 : seed - 1,
    last10: seed % 2 ? "7-3" : "6-4",
    streak: seed % 2 ? "W3" : "L2",
    streakValue: seed % 2 ? 3 : -2,
  };
}

function standingRow(conf: ConferenceId, seed: number, team: string): StandingRow {
  const record = recordFor(seed);
  const played = record.wins + record.losses;
  return {
    seed,
    team,
    name: TEAM_NAMES[team],
    shortName: team,
    pct: ".500",
    pctValue: played === 0 ? 0 : record.wins / played,
    home: "—",
    away: "—",
    conf,
    zone: zoneForSeed(seed),
    ...record,
  };
}

function standingsFixture(): NbaStandings {
  return {
    seasonLabel: "2025-26",
    east: EAST.map((team, index) => standingRow("east", index + 1, team)),
    west: WEST.map((team, index) => standingRow("west", index + 1, team)),
    fetchedAt: 1_700_000_000_000,
    stale: false,
  };
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function unavailableResponse(): Response {
  return jsonResponse({ error: "standings_unavailable" }, 503);
}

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
  beforeEach(() => {
    sessionStorage.removeItem(STANDINGS_SESSION_KEY);
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => unavailableResponse()),
    );
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("shows the regular-season holding state when no series or seeding is on file", async () => {
    renderDesk([]);
    const holding = screen.getByTestId("playoff-holding");
    expect(holding).toHaveStyle({ backgroundColor: "#F6F4EF", color: "#14120B" });
    const title = screen.getByRole("heading", { name: "The bracket unlocks at playoff seeding" });
    expect(title).toHaveStyle({ color: "#14120B", fontFamily: '"Source Serif 4", "Iowan Old Style", Palatino, "Palatino Linotype", serif' });
    expect(screen.getByText("No series or seeds are on file. The live board returns when the bracket is set in mid-April.")).toHaveStyle({
      color: "#686359",
    });
    expect(screen.getByTestId("playoff-holding-loading")).toBeInTheDocument();
    expect(screen.queryByTestId("playoff-seeding-board")).not.toBeInTheDocument();
    expect(screen.queryByText("LIVE BOARD")).not.toBeInTheDocument();
    expect(screen.queryByText(/0 teams/)).not.toBeInTheDocument();
    expect(screen.queryByText("0-0")).not.toBeInTheDocument();
    expect(holding).toHaveTextContent(/mid-April/);
    expect(holding).not.toHaveTextContent(/\b(May|June|20\d{2})\b/);
    expect(holding).not.toHaveTextContent(/odds/i);

    const picture = within(holding).getByRole("link", { name: /Playoff picture/ });
    const standings = within(holding).getByRole("link", { name: /Standings/ });
    const tonight = within(holding).getByRole("link", { name: /Tonight/ });
    const pulse = within(holding).getByRole("link", { name: /Pulse Index/ });
    const links = within(holding).getAllByRole("link");
    expect(links[0]).toBe(picture);
    expect(picture).toHaveAttribute("href", "/tools/playoff-picture");
    expect(picture).toHaveStyle({ minHeight: "44px", padding: "14px 16px", borderColor: "#C8102E", backgroundColor: "#C8102E", color: "#F6F4EF" });
    expect(standings).toHaveAttribute("href", "/standings");
    expect(tonight).toHaveAttribute("href", "/tonight");
    expect(pulse).toHaveAttribute("href", "/#pulse-index");
    for (const link of [standings, tonight, pulse]) {
      expect(link).toHaveStyle({ minHeight: "44px", padding: "14px 16px", borderColor: "#827C70", color: "#14120B" });
    }
    expect(within(holding).getByText("Playoffs")).toHaveStyle({ color: "#C8102E" });

    expect(await screen.findByTestId("playoff-holding-fallback")).toBeInTheDocument();
    expect(screen.queryByTestId("playoff-holding-loading")).not.toBeInTheDocument();
    expect(screen.queryByTestId("playoff-seeding-board")).not.toBeInTheDocument();
    expect(screen.queryByText("0-0")).not.toBeInTheDocument();
    expect(holding).toHaveTextContent(/mid-April/);
    expect(holding).not.toHaveTextContent(/\b(May|June|20\d{2})\b/);
    expect(screen.getByRole("button", { name: "Try standings again" })).toHaveStyle({ minHeight: "44px" });
    expect(vi.mocked(fetch).mock.calls[0]?.[0]).toBe("/api/standings");
  });

  it("renders the East and West seeding board from the standings feed", async () => {
    const fetchMock = vi.fn(async (url: string) => {
      if (url !== "/api/standings") return jsonResponse({ error: "missing" }, 404);
      return jsonResponse(standingsFixture());
    });
    vi.stubGlobal("fetch", fetchMock);
    renderDesk([]);

    const board = await screen.findByTestId("playoff-seeding-board");
    expect(board).toHaveTextContent("If the playoffs started today");
    expect(board).toHaveTextContent("2025-26 ESPN standings");
    expect(board).toHaveTextContent("1 vs 8, 2 vs 7, 3 vs 6, and 4 vs 5");
    expect(board).toHaveTextContent("The 7-seed and the 8-seed come from the Play-In");
    expect(board).not.toHaveTextContent(/odds/i);
    expect(screen.queryByText("LIVE BOARD")).not.toBeInTheDocument();
    expect(fetchMock.mock.calls[0]?.[0]).toBe("/api/standings");

    const east = within(screen.getByTestId("seeding-conference-east"));
    const first = east.getByTestId("seeding-seed-east-1");
    expect(first).toHaveTextContent("Boston Celtics");
    expect(first).toHaveTextContent("49-11");
    expect(first).toHaveTextContent("GB —");
    expect(first).toHaveTextContent("L10 7-3");
    expect(first).toHaveTextContent("W3");
    expect(first).toHaveAttribute("href", "/team/bos");

    const oneVsEight = east.getByTestId("seeding-pair-east-1-8");
    expect(oneVsEight).toHaveTextContent("1 vs 8");
    expect(oneVsEight).toHaveTextContent("The 8-seed comes from the Play-In.");
    expect(oneVsEight).not.toHaveTextContent("Indiana Pacers");

    const twoVsSeven = east.getByTestId("seeding-pair-east-2-7");
    expect(twoVsSeven).toHaveTextContent("New York Knicks");
    expect(twoVsSeven).toHaveTextContent("48-12");
    expect(twoVsSeven).toHaveTextContent("GB 1");
    expect(twoVsSeven).toHaveTextContent("L10 6-4");
    expect(twoVsSeven).toHaveTextContent("L2");
    expect(twoVsSeven).toHaveTextContent("The 7-seed comes from the Play-In.");
    expect(twoVsSeven).not.toHaveTextContent("Miami Heat");

    const threeVsSix = east.getByTestId("seeding-pair-east-3-6");
    expect(threeVsSix).toHaveTextContent("3 vs 6");
    expect(threeVsSix).toHaveTextContent("Cleveland Cavaliers");
    expect(threeVsSix).toHaveTextContent("Philadelphia 76ers");

    const fourVsFive = east.getByTestId("seeding-pair-east-4-5");
    expect(fourVsFive).toHaveTextContent("4 vs 5");
    expect(fourVsFive).toHaveTextContent("Milwaukee Bucks");
    expect(fourVsFive).toHaveTextContent("Orlando Magic");

    const sevenVsEight = east.getByTestId("seeding-playin-east-7-8");
    expect(sevenVsEight).toHaveTextContent("7 vs 8");
    expect(sevenVsEight).toHaveTextContent("Miami Heat");
    expect(sevenVsEight).toHaveTextContent("Indiana Pacers");
    expect(east.getByTestId("seeding-playin-east-9-10")).toHaveTextContent("Atlanta Hawks");
    expect(east.getByTestId("seeding-playin-east-9-10")).toHaveTextContent("Chicago Bulls");
    expect(east.getByText("7 vs 8 and 9 vs 10.")).toBeInTheDocument();

    const bubble = east.getByTestId("seeding-bubble-east");
    expect(bubble).toHaveTextContent("Brooklyn Nets");
    expect(bubble).toHaveTextContent("1 game back of the 10-seed (Chicago Bulls)");
    expect(bubble).toHaveTextContent("Toronto Raptors");
    expect(bubble).toHaveTextContent("0.5 games back of the 10-seed (Chicago Bulls)");
    expect(bubble).not.toHaveTextContent("Detroit Pistons");
    expect(east.queryByText("Washington Wizards")).not.toBeInTheDocument();

    const west = within(screen.getByTestId("seeding-conference-west"));
    const westOne = west.getByTestId("seeding-pair-west-1-8");
    expect(westOne).toHaveTextContent("Oklahoma City Thunder");
    expect(westOne).toHaveTextContent("The 8-seed comes from the Play-In.");
    expect(westOne).not.toHaveTextContent("New Orleans Pelicans");
    expect(west.getByTestId("seeding-playin-west-7-8")).toHaveTextContent("Sacramento Kings");
    expect(west.getByTestId("seeding-playin-west-7-8")).toHaveTextContent("New Orleans Pelicans");
    expect(west.getByTestId("seeding-playin-west-9-10")).toHaveTextContent("Golden State Warriors");
    expect(west.getByTestId("seeding-playin-west-9-10")).toHaveTextContent("Los Angeles Lakers");
    expect(west.getByTestId("seeding-bubble-west")).toHaveTextContent("1 game back of the 10-seed (Los Angeles Lakers)");
    expect(west.getByTestId("seeding-bubble-west")).toHaveTextContent("0.5 games back of the 10-seed (Los Angeles Lakers)");
    expect(west.queryByText("Utah Jazz")).not.toBeInTheDocument();

    const picture = within(board.parentElement ?? board).getByRole("link", { name: /Playoff picture/ });
    expect(picture).toHaveAttribute("href", "/tools/playoff-picture");
  });

  it("keeps the link list when standings recover only after a retry", async () => {
    const user = userEvent.setup();
    let calls = 0;
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        calls += 1;
        if (calls <= 2) return unavailableResponse();
        return jsonResponse(standingsFixture());
      }),
    );
    renderDesk([]);
    expect(await screen.findByTestId("playoff-holding-fallback")).toBeInTheDocument();
    expect(screen.queryByText("Boston Celtics")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Try standings again" }));
    expect(await screen.findByTestId("playoff-seeding-board")).toBeInTheDocument();
    expect(screen.queryByTestId("playoff-holding-fallback")).not.toBeInTheDocument();
    expect(screen.getByText("Boston Celtics")).toBeInTheDocument();
  });

  it("keeps the live board when series data exists", async () => {
    renderDesk([seededSeries]);
    expect(screen.getByText("LIVE BOARD")).toBeInTheDocument();
    expect(screen.queryByTestId("playoff-holding")).not.toBeInTheDocument();
    expect(screen.queryByTestId("playoff-seeding-board")).not.toBeInTheDocument();
    expect(await screen.findByText(/BOS/)).toBeInTheDocument();
    expect(screen.getByText(/NYK/)).toBeInTheDocument();
  });

  it("keeps the live board when only seeding is on file", () => {
    renderDesk([{ ...seededSeries, higherTeam: "TBD", lowerTeam: "TBD", higherSeed: 1, lowerSeed: 8, games: [] }]);
    expect(screen.getByText("LIVE BOARD")).toBeInTheDocument();
    expect(screen.queryByTestId("playoff-holding")).not.toBeInTheDocument();
    expect(screen.queryByTestId("playoff-seeding-board")).not.toBeInTheDocument();
  });

  it("follows the synced playoff ledger", async () => {
    renderAt(<PlayoffsPage />);
    if (playoffBoardReady(playoffSeries)) {
      expect(await screen.findByText("LIVE BOARD")).toBeInTheDocument();
      expect(screen.queryByTestId("playoff-holding")).not.toBeInTheDocument();
    } else {
      expect(screen.getByTestId("playoff-holding")).toBeInTheDocument();
      expect(screen.queryByText("LIVE BOARD")).not.toBeInTheDocument();
      expect(await screen.findByTestId("playoff-holding-fallback")).toBeInTheDocument();
    }
  });
});
