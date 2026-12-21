import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import { ToastProvider } from "../contexts/ToastContext";
import Players from "../pages/Players";
import type { PlayerHealthPayload, PlayerHealthPlayer } from "../lib/playerHealth";
import { resetPlayerHealthCache } from "../lib/usePlayerHealth";

function player(
  partial: Partial<PlayerHealthPlayer> & Pick<PlayerHealthPlayer, "id" | "name" | "slug" | "teamAbbr" | "status">,
): PlayerHealthPlayer {
  return {
    teamName: partial.teamAbbr,
    conference: "East",
    position: "G",
    injuryType: null,
    shortComment: null,
    returnDate: null,
    ...partial,
  };
}

const PAYLOAD: PlayerHealthPayload = {
  updatedAt: "2026-12-20T18:00:00.000Z",
  requestedDate: "20261220",
  slateDate: "20261220",
  slateNotice: null,
  warnings: [],
  summary: {
    totalActive: 3,
    healthy: 1,
    listed: 2,
    out: 1,
    dayToDay: 1,
    statusCounts: { Healthy: 1, Out: 1, "Day-to-Day": 1 },
    injuryTypeCounts: { Achilles: 1, Ankle: 1 },
  },
  teams: [],
  games: [],
  players: [
    player({
      id: "4397183",
      name: "Aaron Wiggins",
      slug: "aaron-wiggins",
      teamAbbr: "ATL",
      status: "Out",
      injuryType: "Achilles",
      shortComment: "Wiggins is out.",
    }),
    player({
      id: "5160992",
      name: "Alex Sarr",
      slug: "alex-sarr",
      teamAbbr: "WAS",
      status: "Healthy",
    }),
    player({
      id: "4397475",
      name: "AJ Green",
      slug: "aj-green",
      teamAbbr: "MIL",
      status: "Day-to-Day",
      injuryType: "Ankle",
      shortComment: "Green is day-to-day.",
    }),
  ],
};

function renderPage() {
  const { hook } = memoryLocation({ path: "/players", static: true });
  return render(
    <ToastProvider>
      <Router hook={hook}>
        <Players />
      </Router>
    </ToastProvider>,
  );
}

describe("Players directory page", () => {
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

  it("links alias roster names and shows live availability pills", async () => {
    renderPage();
    const wiggins = await screen.findByRole("link", { name: "Aaron Wiggins" });
    expect(wiggins).toHaveAttribute("href", "/player/aaron-wiggins");
    expect(screen.getByRole("link", { name: "Alexandre Sarr" })).toHaveAttribute("href", "/player/alex-sarr");
    expect(screen.getByRole("link", { name: "A.J. Green" })).toHaveAttribute("href", "/player/aj-green");

    const table = screen.getByRole("table");
    expect(await within(table).findByText("Out")).toBeInTheDocument();
    expect(within(table).getByText("Healthy")).toBeInTheDocument();
    expect(within(table).getByText("Day-to-Day")).toBeInTheDocument();
    expect(within(table).getByText(/Achilles/)).toBeInTheDocument();
  });

  it("does not label players Healthy when the injury feed is incomplete", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          ...PAYLOAD,
          warnings: ["Injury feed unavailable"],
          players: PAYLOAD.players.map((row) => ({
            ...row,
            status: "Healthy",
            injuryType: null,
            shortComment: null,
          })),
        }),
      }),
    );
    renderPage();
    expect(await screen.findByText(/Injury feed unavailable/)).toBeInTheDocument();
    const table = screen.getByRole("table");
    expect(within(table).queryByText("Healthy")).toBeNull();
    expect(within(table).getAllByText("Unavailable").length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole("button", { name: "Healthy" }));
    expect(screen.getByText("No matches")).toBeInTheDocument();
  });

  it("filters the active directory by live availability", async () => {
    renderPage();
    await screen.findByRole("link", { name: "Aaron Wiggins" });
    fireEvent.click(screen.getByRole("button", { name: "Out" }));
    expect(screen.getByRole("link", { name: "Aaron Wiggins" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Alexandre Sarr" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Healthy" }));
    expect(screen.getByRole("link", { name: "Alexandre Sarr" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Aaron Wiggins" })).toBeNull();
  });
});
