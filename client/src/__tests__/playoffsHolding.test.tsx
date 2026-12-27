import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import { StrictMode, type ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import { PlayoffsDesk, PlayoffsPage } from "../components/playoffs/PlayoffsPage";
import { ThemeProvider } from "../contexts/ThemeContext";
import { ToastProvider } from "../contexts/ToastContext";
import { TEAM_NAMES } from "../lib/identity";
import { playoffBoardReady, playoffSeries, type PlayoffSeries } from "../lib/playoffData";
import {
  PLAYOFF_PREVIEW_LOCK_COPY,
  PLAYOFF_PREVIEW_TITLE,
  editionPlayoffPreview,
  recordLabel,
  rowBySeed,
} from "../lib/playoffPreview";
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

function prerenderHoldingHtml(): string {
  return renderToString(
    <ThemeProvider>
      <ToastProvider>
        <Router ssrPath="/playoffs">
          <PlayoffsDesk series={[]} />
        </Router>
      </ToastProvider>
    </ThemeProvider>,
  );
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
    vi.restoreAllMocks();
  });

  it("prerenders projected seeds and Play-In games from the edition snapshot", () => {
    const html = prerenderHoldingHtml();
    const snapshot = editionPlayoffPreview();
    const eastLeader = rowBySeed(snapshot.east, 1)!;
    const westLeader = rowBySeed(snapshot.west, 1)!;
    expect(html).not.toContain("Loading conference standings");
    expect(html).toContain(PLAYOFF_PREVIEW_TITLE);
    expect(html).toContain("Official series lock in mid-April");
    expect(html).toContain(eastLeader.name);
    expect(html).toContain(westLeader.name);
    expect(html).toContain("Projected");
    expect(html).toContain("1 vs 8");
    expect(html).toContain("7 vs 8");
    expect(html).toContain("9 vs 10");
    expect(html).toContain("See current playoff picture");
    expect(html).toContain('href="/tools/playoff-picture"');
    expect(html).toContain('href="/standings"');
    expect(html).toContain(`href="/team/${eastLeader.team.toLowerCase()}"`);
    expect(html).toContain('data-testid="playoff-holding"');
    expect(html).toContain('data-testid="seeding-playin-east-7-8"');
    expect(html).toContain('data-testid="seeding-playin-west-9-10"');
  });

  it("shows the snapshot preview immediately and keeps it when live standings fail", async () => {
    const snapshot = editionPlayoffPreview();
    const eastLeader = rowBySeed(snapshot.east, 1)!;
    renderDesk([]);
    const holding = screen.getByTestId("playoff-holding");
    expect(holding).toHaveStyle({ backgroundColor: "#F6F4EF", color: "#14120B" });
    expect(screen.getByRole("heading", { name: PLAYOFF_PREVIEW_TITLE })).toBeInTheDocument();
    expect(screen.getByText(PLAYOFF_PREVIEW_LOCK_COPY)).toBeInTheDocument();
    expect(screen.queryByText("Loading conference standings…")).not.toBeInTheDocument();
    expect(screen.queryByTestId("playoff-holding-loading")).not.toBeInTheDocument();
    expect(screen.getByTestId("playoff-seeding-board")).toBeInTheDocument();
    expect(screen.getByTestId("seeding-leader-team-east")).toHaveTextContent(eastLeader.name);
    expect(screen.getByTestId("seeding-leader-team-east")).toHaveTextContent(recordLabel(eastLeader));
    expect(screen.getByTestId("seeding-pair-east-1-8")).toHaveTextContent("Projected");
    expect(screen.getByTestId("seeding-playin-east-7-8")).toHaveTextContent("7 vs 8");
    expect(screen.getByTestId("seeding-playin-east-9-10")).toHaveTextContent("9 vs 10");
    expect(screen.getByTestId("seeding-cutlines-east")).toHaveTextContent("Playoff cutline");
    expect(screen.getByTestId("seeding-cutlines-east")).toHaveTextContent("Play-In cutline");
    expect(screen.queryByText("LIVE BOARD")).not.toBeInTheDocument();
    expect(holding).not.toHaveTextContent(/odds/i);

    const picture = within(holding).getByRole("link", { name: "See current playoff picture →" });
    const standings = within(holding).getByRole("link", { name: "Standings" });
    expect(picture).toHaveAttribute("href", "/tools/playoff-picture");
    expect(standings).toHaveAttribute("href", "/standings");
    expect(screen.getByTestId("seeding-seed-east-1")).toHaveAttribute("href", `/team/${rowBySeed(snapshot.east, 1)!.team.toLowerCase()}`);

    await waitFor(() => expect(vi.mocked(fetch).mock.calls[0]?.[0]).toBe("/api/standings"));
    expect(screen.getByTestId("seeding-leader-team-east")).toHaveTextContent(eastLeader.name);
    expect(screen.queryByText("Conference standings are unavailable. No records were filled in.")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Try standings again" })).not.toBeInTheDocument();
  });

  it("keeps the edition snapshot when the standings feed returns a stale table", async () => {
    const snapshot = editionPlayoffPreview();
    const eastLeader = rowBySeed(snapshot.east, 1)!;
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (url !== "/api/standings") return jsonResponse({ error: "missing" }, 404);
        return jsonResponse({ ...standingsFixture(), stale: true });
      }),
    );
    renderDesk([]);
    expect(screen.getByTestId("seeding-leader-team-east")).toHaveTextContent(recordLabel(eastLeader));
    await waitFor(() => expect(vi.mocked(fetch).mock.calls[0]?.[0]).toBe("/api/standings"));
    expect(screen.getByTestId("seeding-leader-team-east")).toHaveTextContent(eastLeader.name);
    expect(screen.getByTestId("seeding-leader-team-east")).toHaveTextContent(recordLabel(eastLeader));
    expect(screen.getByTestId("playoff-seeding-board")).not.toHaveTextContent("Live ESPN");
    expect(screen.getByTestId("playoff-seeding-board")).not.toHaveTextContent("49-11");
  });

  it("refreshes live standings when the tab becomes visible after five minutes", async () => {
    let now = 1_700_000_000_000;
    vi.spyOn(Date, "now").mockImplementation(() => now);
    const fetchMock = vi.fn(async (url: string) => {
      if (url !== "/api/standings") return jsonResponse({ error: "missing" }, 404);
      return jsonResponse(standingsFixture());
    });
    vi.stubGlobal("fetch", fetchMock);
    renderDesk([]);
    await waitFor(() => expect(screen.getByTestId("seeding-leader-team-east")).toHaveTextContent("49-11"));
    const callsAfterMount = fetchMock.mock.calls.length;
    now += 5 * 60 * 1000;
    document.dispatchEvent(new Event("visibilitychange"));
    await waitFor(() => expect(fetchMock.mock.calls.length).toBeGreaterThan(callsAfterMount));
  });

  it("does not start a second standings refresh while the first is still in flight", async () => {
    let release: ((value: Response) => void) | undefined;
    const fetchMock = vi.fn((url: string) => {
      if (url !== "/api/standings") return Promise.resolve(jsonResponse({ error: "missing" }, 404));
      return new Promise<Response>((resolve) => {
        release = resolve;
      });
    });
    vi.stubGlobal("fetch", fetchMock);
    renderDesk([]);
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    document.dispatchEvent(new Event("visibilitychange"));
    expect(fetchMock.mock.calls.filter((call) => call[0] === "/api/standings")).toHaveLength(1);
    release?.(jsonResponse(standingsFixture()));
    await waitFor(() => expect(screen.getByTestId("seeding-leader-team-east")).toHaveTextContent("49-11"));
  });

  it("still hydrates live standings after a Strict Mode remount", async () => {
    const fetchMock = vi.fn(async (url: string) => {
      if (url !== "/api/standings") return jsonResponse({ error: "missing" }, 404);
      return jsonResponse(standingsFixture());
    });
    vi.stubGlobal("fetch", fetchMock);
    const { hook } = memoryLocation({ path: "/playoffs", static: true });
    render(
      <StrictMode>
        <ToastProvider>
          <Router hook={hook}>
            <PlayoffsDesk series={[]} />
          </Router>
        </ToastProvider>
      </StrictMode>,
    );
    await waitFor(() => expect(screen.getByTestId("seeding-leader-team-east")).toHaveTextContent("49-11"));
  });

  it("hydrates the East and West preview from the live standings feed", async () => {
    const fetchMock = vi.fn(async (url: string) => {
      if (url !== "/api/standings") return jsonResponse({ error: "missing" }, 404);
      return jsonResponse(standingsFixture());
    });
    vi.stubGlobal("fetch", fetchMock);
    renderDesk([]);

    expect(screen.queryByText("Loading conference standings…")).not.toBeInTheDocument();
    await waitFor(() => expect(screen.getByTestId("seeding-leader-team-east")).toHaveTextContent("49-11"));

    const board = screen.getByTestId("playoff-seeding-board");
    expect(board).toHaveTextContent("2025-26");
    expect(board).not.toHaveTextContent(/odds/i);
    expect(screen.queryByText("LIVE BOARD")).not.toBeInTheDocument();
    expect(fetchMock.mock.calls[0]?.[0]).toBe("/api/standings");

    const east = within(screen.getByTestId("seeding-conference-east"));
    const first = east.getByTestId("seeding-seed-east-1");
    expect(first).toHaveTextContent("Boston Celtics");
    expect(first).toHaveTextContent("49-11");
    expect(first).toHaveTextContent("GB —");
    expect(first).toHaveAttribute("href", "/team/bos");

    const oneVsEight = east.getByTestId("seeding-pair-east-1-8");
    expect(oneVsEight).toHaveTextContent("Projected");
    expect(oneVsEight).toHaveTextContent("1 vs 8");
    expect(oneVsEight).toHaveTextContent("Boston Celtics");
    expect(oneVsEight).toHaveTextContent("Indiana Pacers");

    const twoVsSeven = east.getByTestId("seeding-pair-east-2-7");
    expect(twoVsSeven).toHaveTextContent("New York Knicks");
    expect(twoVsSeven).toHaveTextContent("Miami Heat");

    const threeVsSix = east.getByTestId("seeding-pair-east-3-6");
    expect(threeVsSix).toHaveTextContent("3 vs 6");
    expect(threeVsSix).toHaveTextContent("Cleveland Cavaliers");
    expect(threeVsSix).toHaveTextContent("Philadelphia 76ers");

    const fourVsFive = east.getByTestId("seeding-pair-east-4-5");
    expect(fourVsFive).toHaveTextContent("Milwaukee Bucks");
    expect(fourVsFive).toHaveTextContent("Orlando Magic");

    expect(east.getByTestId("seeding-playin-east-7-8")).toHaveTextContent("Miami Heat");
    expect(east.getByTestId("seeding-playin-east-7-8")).toHaveTextContent("Indiana Pacers");
    expect(east.getByTestId("seeding-playin-east-9-10")).toHaveTextContent("Atlanta Hawks");
    expect(east.getByTestId("seeding-playin-east-9-10")).toHaveTextContent("Chicago Bulls");
    expect(east.getByTestId("seeding-cutlines-east")).toHaveTextContent("Philadelphia 76ers");
    expect(east.getByTestId("seeding-cutlines-east")).toHaveTextContent("Chicago Bulls");

    const west = within(screen.getByTestId("seeding-conference-west"));
    expect(west.getByTestId("seeding-pair-west-1-8")).toHaveTextContent("Oklahoma City Thunder");
    expect(west.getByTestId("seeding-pair-west-1-8")).toHaveTextContent("New Orleans Pelicans");
    expect(west.getByTestId("seeding-playin-west-7-8")).toHaveTextContent("Sacramento Kings");
    expect(west.getByTestId("seeding-playin-west-7-8")).toHaveTextContent("New Orleans Pelicans");
    expect(west.getByTestId("seeding-playin-west-9-10")).toHaveTextContent("Golden State Warriors");
    expect(west.getByTestId("seeding-playin-west-9-10")).toHaveTextContent("Los Angeles Lakers");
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
      expect(screen.getByTestId("playoff-seeding-board")).toBeInTheDocument();
      expect(screen.queryByText("Loading conference standings…")).not.toBeInTheDocument();
    }
  });
});
