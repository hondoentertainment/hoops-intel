import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import Momentum from "../pages/Momentum";
import { ThemeProvider } from "../contexts/ThemeContext";
import { ToastProvider } from "../contexts/ToastContext";
import { verifiedMomentumView } from "../lib/momentumIntegrity";
import type { MomentumData } from "../lib/momentumData";

const fixture = vi.hoisted(() => ({ data: {} as Record<string, unknown>, desk: [] as unknown[] }));

vi.mock("../lib/momentumData", () => ({ momentumData: fixture.data }));
vi.mock("../lib/pulseData", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../lib/pulseData")>()),
  gameResults: fixture.desk,
}));

const fixtureDesk = [
  {
    awayTeam: "MIN",
    homeTeam: "DEN",
    awayScore: 113,
    homeScore: 101,
    status: "final",
    gameId: "MIN-DEN-20261228",
    topPerformer: "Rudy Gobert",
    topLine: "",
    recap: "",
  },
];

function setDesk(rows: unknown[]) {
  fixture.desk.splice(0, fixture.desk.length, ...rows);
}

function setMomentum(data: MomentumData) {
  setDesk(fixtureDesk);
  for (const key of Object.keys(fixture.data)) delete fixture.data[key];
  Object.assign(fixture.data, data);
}

function renderPage() {
  const { hook } = memoryLocation({ path: "/momentum", static: true });
  render(
    <ThemeProvider>
      <ToastProvider>
        <Router hook={hook}>
          <Momentum />
        </Router>
      </ToastProvider>
    </ThemeProvider>,
  );
}

afterEach(() => {
  cleanup();
});

describe("Momentum page", () => {
  it("shows desk-verified games", () => {
    setMomentum({
      generatedDate: "2026-12-29",
      date: "December 28, 2026",
      gameOfTheNight: "MIN-DEN-20261228",
      topClutchPerformer: null,
      games: [
        {
          gameId: "MIN-DEN-20261228",
          teams: { home: "DEN", away: "MIN" },
          finalScore: { home: 101, away: 113 },
          swings: [],
          clutchPlays: [],
          narrative: "Minnesota closed the road win.",
        },
      ],
    });
    renderPage();
    expect(screen.queryByTestId("momentum-unavailable")).not.toBeInTheDocument();
    expect(screen.getByText("1 games analyzed")).toBeInTheDocument();
    expect(screen.getByText("113")).toBeInTheDocument();
  });

  it("hides a stale slate and says when analysis last ran", () => {
    setMomentum({
      generatedDate: "2026-12-28",
      date: "December 27, 2026",
      gameOfTheNight: "MIN-GSW-20261227",
      topClutchPerformer: { player: "Stephen Curry", team: "GSW", clutchRating: 97, description: "Stale." },
      games: [
        {
          gameId: "MIN-GSW-20261227",
          teams: { home: "GSW", away: "MIN" },
          finalScore: { home: 105, away: 104 },
          swings: [],
          clutchPlays: [],
          narrative: "Stale night.",
        },
      ],
    });
    renderPage();
    expect(screen.getByTestId("momentum-unavailable")).toHaveTextContent("Momentum unavailable for this slate.");
    expect(screen.getByTestId("momentum-last-processed")).toHaveTextContent("Last processed: December 27, 2026");
    expect(screen.getByText("0 games analyzed")).toBeInTheDocument();
    expect(screen.queryByText("GAME OF THE NIGHT")).not.toBeInTheDocument();
    expect(screen.queryByText("TOP CLUTCH PERFORMER")).not.toBeInTheDocument();
    expect(screen.queryByText("104")).not.toBeInTheDocument();
  });

  it("renders the committed slate without errors", async () => {
    const actual = await vi.importActual<typeof import("../lib/momentumData")>("../lib/momentumData");
    const pulse = await vi.importActual<typeof import("../lib/pulseData")>("../lib/pulseData");
    setMomentum(actual.momentumData);
    setDesk(pulse.gameResults);
    renderPage();
    const view = verifiedMomentumView(actual.momentumData, pulse.gameResults);
    expect(screen.getByText(`${view.games.length} games analyzed`)).toBeInTheDocument();
  });
});
