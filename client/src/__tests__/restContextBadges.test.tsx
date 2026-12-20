import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import RestContextBadges from "../components/RestContextBadges";
import type { MatchupRestContext } from "../lib/restContext";
import type { PlayerHealthPayload } from "../lib/playerHealth";

const context: MatchupRestContext = {
  gameId: "OKC-ATL-20261220",
  date: "2026-12-20",
  away: { abbr: "OKC", restDays: 2, restLabel: "2d", denseFlags: [] },
  home: { abbr: "ATL", restDays: 0, restLabel: "0d", denseFlags: ["B2B"] },
  restEdge: "OKC +2d rest",
  seasonSeries: "OKC leads 1-0",
  seasonSeriesAwayWins: 1,
  seasonSeriesHomeWins: 0,
};

const health = {
  teams: [
    { abbr: "OKC", name: "Thunder", conference: "West", availabilityPct: 90, healthyCount: 14, injuredCount: 2, outCount: 1, dtdCount: 1, activeCount: 16 },
    { abbr: "ATL", name: "Hawks", conference: "East", availabilityPct: 88, healthyCount: 13, injuredCount: 3, outCount: 2, dtdCount: 1, activeCount: 16 },
  ],
} as PlayerHealthPayload;

describe("RestContextBadges", () => {
  afterEach(() => cleanup());

  it("renders rest, series, and linked availability counts", () => {
    render(<RestContextBadges context={context} health={health} />);
    expect(screen.getByText("OKC 2d")).toBeInTheDocument();
    expect(screen.getByText("ATL 0d")).toBeInTheDocument();
    expect(screen.getByText("ATL B2B")).toBeInTheDocument();
    expect(screen.getByText("OKC +2d rest")).toBeInTheDocument();
    expect(screen.getByText("OKC leads 1-0")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "OKC 1 Out · 1 DTD" })).toHaveAttribute("href", "/player-health");
    expect(screen.getByRole("link", { name: "ATL 2 Out · 1 DTD" })).toHaveAttribute("href", "/player-health");
  });

  it("still renders availability when schedule context is missing", () => {
    render(<RestContextBadges context={null} health={health} away="OKC" home="ATL" />);
    expect(screen.queryByText("OKC 2d")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "OKC 1 Out · 1 DTD" })).toHaveAttribute("href", "/player-health");
    expect(screen.getByRole("link", { name: "ATL 2 Out · 1 DTD" })).toHaveAttribute("href", "/player-health");
  });
});
