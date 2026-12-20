import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import { ToastProvider } from "../contexts/ToastContext";
import PowerRankingsWidget from "../components/widgets/PowerRankingsWidget";
import AwardsLadderWidget from "../components/widgets/AwardsLadderWidget";
import LeagueLeadersWidget from "../components/widgets/LeagueLeadersWidget";
import ConferenceStandingsWidget from "../components/widgets/ConferenceStandingsWidget";
import PlayoffPictureWidget from "../components/widgets/PlayoffPictureWidget";
import EmbedThisLink from "../components/EmbedThisLink";
import Embed from "../pages/Embed";
import Widgets from "../pages/Widgets";
import { parseEspnStandings } from "../lib/standings";
import { espnStandingsPayload, jsonResponse } from "./espnStandingsFixture";
import { parseEspnPowerStandings } from "../lib/powerRankings";

const EAST = ["BOS", "PHI", "DET", "ATL", "MIA", "NY", "CLE", "TOR", "ORL", "IND", "CHA", "WSH", "BKN", "CHI", "MIL"];
const WEST = ["SA", "LAL", "HOU", "POR", "MIN", "MEM", "GS", "OKC", "DEN", "DAL", "PHX", "NO", "LAC", "SAC", "UTAH"];

function powerRaw() {
  const conference = (name: string, abbrs: string[]) => ({
    name,
    abbreviation: name.startsWith("Eastern") ? "East" : "West",
    standings: {
      entries: abbrs.map((abbr, index) => ({
        team: { abbreviation: abbr, displayName: abbr },
        stats: [
          { name: "wins", value: 24 - index },
          { name: "losses", value: 6 + index },
          { name: "differential", value: 9 - index },
          { name: "Last Ten Games", displayValue: index < 5 ? "8-2" : "4-6" },
          { name: "streak", displayValue: "W1" },
        ],
      })),
    },
  });
  return { season: { displayName: "2026-27" }, children: [conference("Eastern Conference", EAST), conference("Western Conference", WEST)] };
}

function awardFeed() {
  return {
    ok: true as const,
    seasonLabel: "2026-27",
    fetchedAt: 1,
    standingsReason: null,
    winPct: { SAS: 0.8, LAL: 0.55, BOS: 0.7 },
    rookieRosterComplete: true,
    players: [
      { id: "1", name: "Ada Star", team: "SAS", games: 22, ppg: 30, rpg: 8, apg: 7, spg: 1.1, bpg: 0.4, tov: 3, experienceYears: 6 },
      { id: "2", name: "Rim Guard", team: "BOS", games: 22, ppg: 14, rpg: 12, apg: 2, spg: 1.0, bpg: 2.8, tov: 2, experienceYears: 5 },
      { id: "3", name: "New Wing", team: "LAL", games: 20, ppg: 18, rpg: 5, apg: 4, spg: 1.2, bpg: 0.5, tov: 2, experienceYears: 0 },
    ],
  };
}

function leadersPayload() {
  return {
    seasonLabel: "2026-27",
    seasonType: "Regular Season",
    qualified: true as const,
    source: "ESPN" as const,
    fetchedAt: 1,
    categories: [
      {
        id: "points",
        label: "Points per game",
        leaders: [{ rank: 1, name: "Ada Star", team: "SAS", value: "30.1", games: "22" }],
      },
      {
        id: "rebounds",
        label: "Rebounds per game",
        leaders: [{ rank: 1, name: "Rim Guard", team: "BOS", value: "12.0", games: "22" }],
      },
      {
        id: "assists",
        label: "Assists per game",
        leaders: [{ rank: 1, name: "Ada Star", team: "SAS", value: "7.2", games: "22" }],
      },
      {
        id: "steals",
        label: "Steals per game",
        leaders: [{ rank: 1, name: "New Wing", team: "LAL", value: "1.8", games: "20" }],
      },
      {
        id: "blocks",
        label: "Blocks per game",
        leaders: [{ rank: 1, name: "Rim Guard", team: "BOS", value: "2.8", games: "22" }],
      },
    ],
  };
}

function renderAt(path: string, node: ReactNode) {
  const { hook } = memoryLocation({ path, static: true });
  return render(
    <ToastProvider>
      <Router hook={hook}>{node}</Router>
    </ToastProvider>,
  );
}

describe("season embed widgets", () => {
  beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("renders live power rankings from the ESPN desk feed", async () => {
    const parsed = parseEspnPowerStandings(powerRaw());
    if (!parsed.ok) throw new Error(parsed.reason);
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ ok: true, seasonLabel: parsed.seasonLabel, fetchedAt: 1, teams: parsed.teams }),
      }),
    );
    render(<PowerRankingsWidget theme="light" size="medium" />);
    expect(await screen.findByText("Top 10")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(10);
    expect(screen.getByRole("link", { name: "Powered by Hoops Intel" })).toHaveAttribute(
      "href",
      "https://hoopsintel.net/power-rankings",
    );
    await userEvent.click(screen.getByRole("button", { name: "5" }));
    expect(screen.getByText("Top 5")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(5);
  });

  it("still renders power rankings when the iframe cannot read localStorage", async () => {
    const parsed = parseEspnPowerStandings(powerRaw());
    if (!parsed.ok) throw new Error(parsed.reason);
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ ok: true, seasonLabel: parsed.seasonLabel, fetchedAt: 1, teams: parsed.teams }),
      }),
    );
    const descriptor = Object.getOwnPropertyDescriptor(window, "localStorage");
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      get() {
        throw new DOMException("The operation is insecure.", "SecurityError");
      },
    });
    try {
      render(<PowerRankingsWidget theme="light" size="medium" />);
      expect(await screen.findByText("Top 10")).toBeInTheDocument();
      expect(screen.getAllByRole("listitem")).toHaveLength(10);
    } finally {
      if (descriptor) Object.defineProperty(window, "localStorage", descriptor);
    }
  });

  it("switches the awards ladder among MVP, ROY, and DPOY from the same ESPN feed", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => awardFeed(),
      }),
    );
    render(<AwardsLadderWidget theme="light" size="medium" />);
    expect(await screen.findByText("Ada Star")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "ROY" }));
    expect(await screen.findByText("New Wing")).toBeInTheDocument();
    expect(screen.queryByText("Ada Star")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "DPOY" }));
    expect(await screen.findByText("Rim Guard")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Powered by Hoops Intel" })).toHaveAttribute("href", "https://hoopsintel.net/awards");
  });

  it("lets a reader pick a league-leader category from the ESPN payload", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => leadersPayload(),
      }),
    );
    render(<LeagueLeadersWidget theme="light" size="medium" />);
    expect(await screen.findByText("30.1")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "RPG" }));
    expect(await screen.findByText("12.0")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Powered by Hoops Intel" })).toHaveAttribute(
      "href",
      "https://hoopsintel.net/league-leaders",
    );
  });

  it("shows conference standings and the playoff picture from ESPN seeds", async () => {
    const board = parseEspnStandings(espnStandingsPayload(), 1);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(espnStandingsPayload())));
    const { unmount } = render(<ConferenceStandingsWidget theme="light" size="large" conference="east" />);
    expect(await screen.findByText("Eastern Conference")).toBeInTheDocument();
    expect(screen.getByText(board.east[0]?.shortName || board.east[0]?.name || "")).toBeInTheDocument();
    expect(screen.queryByText("Western Conference")).not.toBeInTheDocument();
    unmount();

    render(<PlayoffPictureWidget theme="light" size="large" />);
    expect(await screen.findByRole("heading", { name: "East" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "West" })).toBeInTheDocument();
    expect(screen.getAllByText("Play-In")).toHaveLength(2);
    expect(screen.getByRole("link", { name: "Powered by Hoops Intel" })).toHaveAttribute(
      "href",
      "https://hoopsintel.net/tools/playoff-picture",
    );
  });

  it("holds a season card when ESPN does not return a board", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ ok: false, reason: "ESPN standings omitted point differential, so the weekly board is held.", fetchedAt: 1 }),
      }),
    );
    render(<PowerRankingsWidget theme="light" size="small" />);
    expect(await screen.findByRole("status")).toHaveTextContent(/point differential/);
    expect(screen.queryByRole("listitem")).not.toBeInTheDocument();
  });
});

describe("embed routes and widgets page", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        disconnect() {}
      },
    );
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("renders a season widget on the chrome-less embed route", async () => {
    const parsed = parseEspnPowerStandings(powerRaw());
    if (!parsed.ok) throw new Error(parsed.reason);
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation(async (input: RequestInfo) => {
        const url = String(input);
        if (url.includes("/api/embed-analytics")) return { ok: true, json: async () => ({ ok: true }) };
        return {
          ok: true,
          json: async () => ({ ok: true, seasonLabel: parsed.seasonLabel, fetchedAt: 1, teams: parsed.teams }),
        };
      }),
    );
    window.history.replaceState({}, "", "/embed/power-rankings?theme=light&size=medium&count=5");
    renderAt("/embed/power-rankings", <Embed />);
    expect(await screen.findByText("Top 5")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Powered by Hoops Intel" })).toHaveLength(1);
  });

  it("preselects a widget from the widgets query string and keeps copyable snippets", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ counts: {} }),
      }),
    );
    window.history.replaceState({}, "", "/widgets?widget=power-rankings");
    renderAt("/widgets?widget=power-rankings", <Widgets />);
    expect(await screen.findByRole("heading", { name: "Power Rankings Widget" })).toBeInTheDocument();
    expect(document.getElementById("widget-power-rankings")).toHaveStyle({ border: "2px solid #C8102E" });
    const snippets = screen.getAllByText(/data-hoops-intel="power-rankings"/);
    expect(snippets.length).toBeGreaterThan(0);
    expect(screen.getAllByText(/href="https:\/\/hoopsintel.net\/power-rankings"/).length).toBeGreaterThan(0);
  });

  it("points Embed this at the matching widgets preview", () => {
    render(<EmbedThisLink widget="awards-ladder" />);
    expect(screen.getByRole("link", { name: "Embed this" })).toHaveAttribute("href", "/widgets?widget=awards-ladder");
  });
});
