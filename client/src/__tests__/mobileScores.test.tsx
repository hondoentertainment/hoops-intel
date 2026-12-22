import { fireEvent, render, screen } from "@testing-library/react";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import { describe, expect, it, vi } from "vitest";
import MobileScores from "../components/mobile/MobileScores";
import MobileHomeDesk from "../components/mobile/MobileHomeDesk";
import { narrative } from "../lib/pulseData";
import { frameHomepageHeadline } from "../lib/editorialCopy";

vi.mock("../lib/pulseData", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../lib/pulseData")>();
  return {
    ...actual,
    gameResults: [
      {
        homeTeam: "PHX",
        homeScore: 109,
        awayTeam: "DAL",
        awayScore: 113,
        status: "final" as const,
        topPerformer: "Cooper Flagg",
        topLine: "34 PTS · 7 REB · 8 AST",
        recap: "Dallas closed it on the road.",
        gameId: "DAL-PHX-20261127",
      },
    ],
  };
});

function renderScores(path = "/tonight", standingsError: string | null = null) {
  const { hook } = memoryLocation({ path });
  return render(
    <Router hook={hook}>
      <MobileScores standings={null} standingsError={standingsError} onRetry={() => undefined} />
    </Router>,
  );
}

describe("mobile scores", () => {
  it("lists finals and switches to the standings table", () => {
    renderScores();
    expect(screen.getByRole("heading", { name: "Scores" })).toBeInTheDocument();
    expect(screen.getByText(/Source: ESPN/)).toBeInTheDocument();
    expect(screen.getByTestId("mobile-tonight-slate")).toBeInTheDocument();
    expect(screen.getAllByText("FINAL")).toHaveLength(1);
    expect(screen.getByText("DAL")).toBeInTheDocument();
    expect(screen.getByText("PHX")).toBeInTheDocument();
    expect(screen.getByText(/Nov 27 · 1 final/)).toBeInTheDocument();
    expect(screen.queryByText("No finals on this slate.")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: "Standings" }));
    expect(screen.getByTestId("mobile-scores-standings")).toBeInTheDocument();
    expect(screen.getAllByTestId("mobile-standings-row").length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole("tab", { name: "East" }));
    expect(screen.getByText("PHI")).toBeInTheDocument();
  });

  it("keeps the edition table when the live feed is delayed", () => {
    renderScores("/tonight?view=standings", "ESPN standings error: 503");
    expect(screen.getByText(/Feed delayed/)).toBeInTheDocument();
    expect(screen.getAllByTestId("mobile-standings-row").length).toBeGreaterThan(0);
  });
});

describe("mobile home", () => {
  it("leads with the edition headline, then last night and tonight", () => {
    render(<MobileHomeDesk onSetMyPulse={() => undefined} showMyPulse={false} />);
    const heading = screen.getByRole("heading", { level: 1, name: frameHomepageHeadline(narrative.headline) });
    const lastNight = screen.getByRole("heading", { name: /Last night/ });
    const tonight = screen.getByRole("heading", { name: /Tonight · \d+/ });
    expect(heading.compareDocumentPosition(lastNight) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(lastNight.compareDocumentPosition(tonight) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByRole("link", { name: "All scores →" })).toHaveAttribute("href", "/scores");
    expect(screen.getByRole("link", { name: "Read the brief" })).toHaveAttribute("href", "#mobile-edition");
    expect(screen.queryByRole("tab", { name: /Last night/ })).not.toBeInTheDocument();
    expect(screen.queryByText("Last night in 90 seconds")).not.toBeInTheDocument();
    expect(screen.queryByText("Coming soon")).not.toBeInTheDocument();
  });
});
