import { fireEvent, render, screen } from "@testing-library/react";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import { describe, expect, it } from "vitest";
import MobileScores from "../components/mobile/MobileScores";
import MobileHomeDesk from "../components/mobile/MobileHomeDesk";
import { gameResults, narrative } from "../lib/pulseData";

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
    if (gameResults.length === 0) {
      expect(screen.getByText("No finals on this slate.")).toBeInTheDocument();
    } else {
      expect(screen.getAllByText("FINAL").length).toBeGreaterThan(0);
    }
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
  it("leads with the edition headline and a scoreboard", () => {
    render(<MobileHomeDesk onSetMyPulse={() => undefined} showMyPulse={false} />);
    expect(screen.getByRole("heading", { level: 1, name: narrative.headline })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "All scores" })).toHaveAttribute("href", "/tonight");
    expect(screen.getByRole("tab", { name: /Last night/ })).toHaveAttribute("aria-selected", "true");
    fireEvent.click(screen.getByRole("tab", { name: /Tonight/ }));
    expect(screen.getByRole("tab", { name: /Tonight/ })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("link", { name: "Read the brief" })).toHaveAttribute("href", "#mobile-edition");
  });
});
