import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import { ToastProvider } from "../contexts/ToastContext";
import RouteSeo from "../components/RouteSeo";
import PlayerHealth from "../pages/PlayerHealth";
import { nbaTodayYyyymmdd, shiftYyyymmdd, type PlayerHealthPayload, type PlayerHealthPlayer } from "../lib/playerHealth";
import { resetPlayerHealthCache } from "../lib/usePlayerHealth";

// The generated Game Center catalog changes daily. Keep the page's link cases deterministic.
vi.mock("../lib/gameCenter", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../lib/gameCenter")>()),
  getGameCenterById: (id: string) => id === "WAS-BRK-20261220" ? { gameId: id } : null,
}));

function player(partial: Partial<PlayerHealthPlayer> & Pick<PlayerHealthPlayer, "id" | "name" | "teamAbbr" | "status">): PlayerHealthPlayer {
  return {
    slug: partial.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    teamName: partial.teamAbbr === "BOS" ? "Boston Celtics" : "Atlanta Hawks",
    conference: partial.teamAbbr === "BOS" ? "East" : "East",
    position: "G",
    injuryType: null,
    shortComment: null,
    returnDate: null,
    ...partial,
  };
}

const trae = player({
  id: "101",
  name: "Trae Young",
  teamAbbr: "ATL",
  status: "Out",
  injuryType: "Knee",
  shortComment: "Young is out.",
  returnDate: "2026-12-28",
});
const dyson = player({ id: "102", name: "Dyson Daniels", teamAbbr: "ATL", status: "Healthy" });
const tatum = player({
  id: "202",
  name: "Jayson Tatum",
  teamAbbr: "BOS",
  status: "Day-to-Day",
  injuryType: "Ankle",
  shortComment: "Tatum is questionable.",
  returnDate: "2026-12-21",
});
const brown = player({ id: "203", name: "Jaylen Brown", teamAbbr: "BOS", status: "Healthy" });

const PAYLOAD: PlayerHealthPayload = {
  updatedAt: "2026-12-20T18:00:00.000Z",
  requestedDate: "20261220",
  slateDate: "20261220",
  slateNotice: null,
  warnings: [],
  summary: {
    totalActive: 4,
    healthy: 2,
    listed: 2,
    out: 1,
    dayToDay: 1,
    statusCounts: { Healthy: 2, Out: 1, "Day-to-Day": 1 },
    injuryTypeCounts: { Knee: 1, Ankle: 1 },
  },
  teams: [
    {
      abbr: "ATL",
      name: "Atlanta Hawks",
      conference: "East",
      availabilityPct: 50,
      healthyCount: 1,
      injuredCount: 1,
      outCount: 1,
      dtdCount: 0,
      activeCount: 2,
    },
    {
      abbr: "BOS",
      name: "Boston Celtics",
      conference: "East",
      availabilityPct: 50,
      healthyCount: 1,
      injuredCount: 1,
      outCount: 0,
      dtdCount: 1,
      activeCount: 2,
    },
  ],
  players: [trae, tatum, dyson, brown],
  games: [
    {
      id: "ATL-BOS-20261220",
      espnId: "401",
      status: "7:00 PM ET",
      tipoff: "2026-12-20T20:00:00.000Z",
      broadcast: "ESPN",
      away: {
        abbr: "ATL",
        name: "Atlanta Hawks",
        conference: "East",
        healthyCount: 1,
        injuredCount: 1,
        outCount: 1,
        dtdCount: 0,
        listedPlayers: [trae],
        healthyPlayers: [dyson],
      },
      home: {
        abbr: "BOS",
        name: "Boston Celtics",
        conference: "East",
        healthyCount: 1,
        injuredCount: 1,
        outCount: 0,
        dtdCount: 1,
        listedPlayers: [tatum],
        healthyPlayers: [brown],
      },
    },
  ],
};

function renderPage(path = "/player-health") {
  window.history.replaceState({}, "", path);
  const { hook } = memoryLocation({ path, static: true });
  return render(
    <ToastProvider>
      <Router hook={hook}>
        <RouteSeo />
        <PlayerHealth />
      </Router>
    </ToastProvider>,
  );
}

describe("PlayerHealth page", () => {
  beforeEach(() => {
    resetPlayerHealthCache();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => PAYLOAD,
      }),
    );
  });

  afterEach(() => {
    cleanup();
    resetPlayerHealthCache();
    vi.unstubAllGlobals();
  });

  it("opens the By Game view when both team and game query params are present", async () => {
    renderPage("/player-health?team=BOS&game=ATL-BOS-20261220");
    expect(await screen.findByTestId("player-health-by-game")).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "By Game" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("ATL @ BOS")).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledWith("/api/player-health?date=20261220");
    expect(screen.getByLabelText("Date")).toHaveValue("2026-12-20");
    window.history.replaceState({}, "", "/player-health");
  });

  it("opens a dated Game Center link and releases its matchup when All Games is selected", async () => {
    const game = PAYLOAD.games[0]!;
    const other = {
      ...game,
      id: "WAS-BRK-20261220",
      away: { ...game.away, abbr: "WAS" },
      home: { ...game.home, abbr: "BRK" },
    };
    vi.mocked(fetch).mockResolvedValue(new Response(JSON.stringify({ ...PAYLOAD, games: [game, other] })));
    renderPage("/player-health?game=was-bkn-20261220");
    expect(await screen.findByText("WAS @ BRK")).toBeInTheDocument();
    expect(screen.queryByText("ATL @ BOS")).toBeNull();
    expect(fetch).toHaveBeenCalledWith("/api/player-health?date=20261220");
    fireEvent.click(screen.getByRole("button", { name: "All Games" }));
    expect(screen.getByText("ATL @ BOS")).toBeInTheDocument();
    expect(screen.getByText("WAS @ BRK")).toBeInTheDocument();
    const params = new URLSearchParams(window.location.search);
    expect(params.has("game")).toBe(false);
    expect(params.get("date")).toBe("20261220");
  });

  it("honors an explicit date over an incompatible game filter", async () => {
    renderPage("/player-health?date=2026-12-20&game=PHX-MIN-20261221");
    expect(await screen.findByText("ATL @ BOS")).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledWith("/api/player-health?date=20261220");
  });

  it("drops the pinned game on a date change and never shows yesterday's cards after a failed request", async () => {
    renderPage("/player-health?game=ATL-BOS-20261220");
    expect(await screen.findByText("ATL @ BOS")).toBeInTheDocument();
    vi.mocked(fetch).mockRejectedValueOnce(new Error("Slate unavailable"));
    fireEvent.change(screen.getByLabelText("Date"), { target: { value: "2026-12-21" } });
    expect(await screen.findByText("Slate unavailable")).toBeInTheDocument();
    expect(screen.queryByText("ATL @ BOS")).toBeNull();
    expect(fetch).toHaveBeenCalledWith("/api/player-health?date=20261221");
    expect(new URLSearchParams(window.location.search).has("game")).toBe(false);
    fireEvent.change(screen.getByLabelText("Date"), { target: { value: "2026-12-20" } });
    expect(await screen.findByText("ATL @ BOS")).toBeInTheDocument();
  });

  it("defaults to the By Game view with listed players and game links", async () => {
    renderPage();
    expect(await screen.findByTestId("player-health-by-game")).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "By Game" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("Active Players")).toBeInTheDocument();
    expect(screen.getByText("ATL @ BOS")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "ATL" })).toHaveAttribute("href", "/team/atl");
    expect(screen.getByRole("link", { name: "ATL" })).toHaveClass("hi-team-chip");
    expect(screen.getByRole("link", { name: "BOS" })).toHaveClass("hi-team-chip");
    expect(screen.getByRole("link", { name: "Trae Young" })).toHaveAttribute("href", "/player/trae-young");
    expect(screen.getByTestId("share-kit")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Copy Reddit table" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Embed this" })).toHaveAttribute("href", "/widgets?widget=player-health");
    expect(screen.queryByRole("link", { name: "Game Center" })).toBeNull();
    expect(screen.getByRole("link", { name: "Tonight's slate" })).toHaveAttribute("href", "/tonight");
    expect(screen.getByText("Out")).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("button", { name: /Show 1 healthy players/ })[0]!);
    expect(screen.getByRole("link", { name: "Dyson Daniels" })).toHaveAttribute("href", "/player/dyson-daniels");
  });

  it("filters the By Game view to key injuries and search", async () => {
    renderPage();
    await screen.findByTestId("player-health-by-game");
    fireEvent.change(screen.getByPlaceholderText("Search team or player"), { target: { value: "Tatum" } });
    expect(screen.getByText("ATL @ BOS")).toBeInTheDocument();
    fireEvent.change(screen.getByPlaceholderText("Search team or player"), { target: { value: "Lakers" } });
    expect(screen.getByText("No games match this filter.")).toBeInTheDocument();
  });

  it("renders the By Team view with conference filters and availability bars", async () => {
    renderPage();
    await screen.findByTestId("player-health-by-game");
    fireEvent.click(screen.getByRole("tab", { name: "By Team" }));
    const teamView = await screen.findByTestId("player-health-by-team");
    expect(within(teamView).getByText("Atlanta Hawks")).toBeInTheDocument();
    fireEvent.click(within(teamView).getByRole("button", { name: "West" }));
    expect(within(teamView).queryByText("Atlanta Hawks")).toBeNull();
    fireEvent.click(within(teamView).getByRole("button", { name: "East" }));
    fireEvent.click(within(teamView).getByRole("button", { name: /Atlanta Hawks/ }));
    fireEvent.click(within(teamView).getByRole("button", { name: "Open ATL roster" }));
    expect(await screen.findByTestId("player-health-players")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Trae Young" })).toBeInTheDocument();
  });

  it("searches and filters the All Active Players directory", async () => {
    renderPage();
    await screen.findByTestId("player-health-by-game");
    fireEvent.click(screen.getByRole("tab", { name: "All Active Players" }));
    const directory = await screen.findByTestId("player-health-players");
    const names = within(directory)
      .getAllByRole("link")
      .map((link) => link.textContent)
      .filter((name) => name === "Trae Young" || name === "Dyson Daniels" || name === "Jayson Tatum" || name === "Jaylen Brown");
    expect(names[0]).toBe("Jayson Tatum");
    fireEvent.click(within(directory).getByRole("button", { name: "Healthy" }));
    expect(within(directory).queryByRole("link", { name: "Trae Young" })).toBeNull();
    expect(within(directory).getByRole("link", { name: "Jaylen Brown" })).toBeInTheDocument();
    fireEvent.click(within(directory).getByRole("button", { name: "All" }));
    fireEvent.change(within(directory).getByPlaceholderText("Search by name or injury"), { target: { value: "Knee" } });
    expect(within(directory).getByRole("link", { name: "Trae Young" })).toBeInTheDocument();
    expect(within(directory).queryByRole("link", { name: "Jayson Tatum" })).toBeNull();
  });

  it("links Game Center only when the generated desk has that game", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          ...PAYLOAD,
          games: [{ ...PAYLOAD.games[0]!, id: "WAS-BRK-20261220", away: { ...PAYLOAD.games[0]!.away, abbr: "WAS" }, home: { ...PAYLOAD.games[0]!.home, abbr: "BRK" } }],
        }),
      }),
    );
    renderPage();
    expect(await screen.findByRole("link", { name: "Game Center" })).toHaveAttribute("href", "/game/WAS-BRK-20261220");
  });

  it("surfaces incomplete ESPN warnings above the KPI strip", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ ...PAYLOAD, warnings: ["Injury feed unavailable"] }),
      }),
    );
    renderPage();
    expect(await screen.findByTestId("player-health-warnings")).toHaveTextContent("Injury feed unavailable");
  });

  it("ignores a slower response after the selected date changes", async () => {
    let resolveTomorrow: ((value: unknown) => void) | undefined;
    const today = nbaTodayYyyymmdd();
    const tomorrow = shiftYyyymmdd(today, 1);
    const todayPayload = { ...PAYLOAD, requestedDate: today, slateDate: today };
    const tomorrowPayload = {
      ...PAYLOAD,
      requestedDate: tomorrow,
      slateDate: tomorrow,
      games: [
        {
          ...PAYLOAD.games[0]!,
          id: `NYK-BOS-${tomorrow}`,
          away: { ...PAYLOAD.games[0]!.away, abbr: "NYK", name: "New York Knicks" },
        },
      ],
    };
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation((url: string) => {
        if (String(url).includes(`date=${tomorrow}`)) {
          return new Promise((resolve) => {
            resolveTomorrow = resolve;
          });
        }
        return Promise.resolve({ ok: true, json: async () => todayPayload });
      }),
    );
    renderPage(`/player-health?date=${today}`);
    expect(await screen.findByText("ATL @ BOS")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Tomorrow" }));
    expect(screen.queryByText("ATL @ BOS")).toBeNull();
    fireEvent.click(await screen.findByRole("button", { name: "Today" }));
    expect(await screen.findByText("ATL @ BOS")).toBeInTheDocument();
    resolveTomorrow?.({ ok: true, json: async () => tomorrowPayload });
    await Promise.resolve();
    expect(screen.getByText("ATL @ BOS")).toBeInTheDocument();
    expect(screen.queryByText("NYK @ BOS")).toBeNull();
  });

  it("opens the tab named in view= and keeps date plus view in the URL", async () => {
    renderPage("/player-health?date=20261220&view=teams");
    expect(await screen.findByTestId("player-health-by-team")).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "By Team" })).toHaveAttribute("aria-selected", "true");
    fireEvent.click(screen.getByRole("tab", { name: "All Active Players" }));
    expect(await screen.findByTestId("player-health-players")).toBeInTheDocument();
    expect(window.location.search).toContain("view=players");
    expect(window.location.search).toContain("date=20261220");
    fireEvent.click(screen.getByRole("tab", { name: "By Game" }));
    expect(await screen.findByTestId("player-health-by-game")).toBeInTheDocument();
    expect(window.location.search).toContain("view=games");
  });

  it("points dated player-health pages at the matching OG card", async () => {
    renderPage("/player-health?date=2026-12-25&view=games");
    await screen.findByTestId("player-health-page");
    expect(document.querySelector('meta[property="og:image"]')?.getAttribute("content")).toBe(
      "https://hoopsintel.net/api/og?type=player-health&date=2026-12-25",
    );
  });
});
