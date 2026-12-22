import type { ReactNode } from "react";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import { ToastProvider } from "../contexts/ToastContext";
import { parseEspnPowerStandings } from "../lib/powerRankings";
import AwardRaces from "../pages/AwardRaces";
import PowerRankings from "../pages/PowerRankings";

function renderAt(path: string, node: ReactNode) {
  const { hook } = memoryLocation({ path, static: true });
  return render(
    <ToastProvider>
      <Router hook={hook}>{node}</Router>
    </ToastProvider>,
  );
}

const EAST = ["BOS", "PHI", "DET", "ATL", "MIA", "NY", "CLE", "TOR", "ORL", "IND", "CHA", "WSH", "BKN", "CHI", "MIL"];
const WEST = ["SA", "LAL", "HOU", "POR", "MIN", "MEM", "GS", "OKC", "DEN", "DAL", "PHX", "NO", "LAC", "SAC", "UTAH"];

function powerFeed() {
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
  return {
    ok: true as const,
    seasonLabel: "2026-27",
    fetchedAt: Date.parse("2026-12-16T20:00:00Z"),
    teams: null,
    raw: { season: { displayName: "2026-27" }, children: [conference("Eastern Conference", EAST), conference("Western Conference", WEST)] },
  };
}

describe("rankings pages", () => {
  it("shows a holding state when ESPN withholds the power board", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ ok: false, reason: "ESPN standings omitted point differential, so the weekly board is held.", fetchedAt: 1 }),
      }),
    );
    renderAt("/power-rankings", <PowerRankings />);
    expect(await screen.findByRole("heading", { name: "No ranking until the table is complete" })).toBeTruthy();
    expect(screen.getByText("ESPN standings omitted point differential, so the weekly board is held.")).toBeTruthy();
    expect(screen.queryByRole("list", { name: "Power rankings" })).toBeNull();
    vi.unstubAllGlobals();
  });

  it("ranks all 30 teams and withholds movement until a prior week is stored", async () => {
    const parsed = parseEspnPowerStandings(powerFeed().raw);
    if (!parsed.ok) throw new Error(parsed.reason);
    localStorage.clear();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ ok: true, seasonLabel: parsed.seasonLabel, fetchedAt: Date.parse("2026-12-16T20:00:00Z"), teams: parsed.teams }),
      }),
    );
    renderAt("/power-rankings", <PowerRankings />);
    const board = await screen.findByRole("list", { name: "Power rankings" });
    expect(within(board).getAllByRole("listitem")).toHaveLength(30);
    expect(screen.getByText(/No earlier week is stored on this desk yet/i)).toBeTruthy();
    expect(within(board).getByText(/is No\. 1 at/)).toBeTruthy();
    expect(screen.getByTestId("share-kit")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Copy Reddit table" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Embed this" })).toHaveAttribute("href", "/widgets?widget=power-rankings");
    vi.unstubAllGlobals();
  });

  it("shows a holding state when season statistics do not load", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ ok: false, reason: "ESPN season statistics did not load, so the award races are held.", fetchedAt: 1 }),
      }),
    );
    renderAt("/awards", <AwardRaces />);
    expect(await screen.findByRole("heading", { name: "The races are waiting on ESPN" })).toBeTruthy();
    expect(screen.getByText(/season statistics did not load/i)).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "MVP race" })).toBeNull();
    vi.unstubAllGlobals();
  });
});
