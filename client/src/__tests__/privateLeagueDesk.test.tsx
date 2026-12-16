import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import PrivateLeagueDesk from "../components/PrivateLeagueDesk";
import { encodeSlip, slipShareText } from "../lib/privateLeague";
import type { PickWinLoss } from "../lib/pickEmEngagement";

const localRecord: PickWinLoss = { wins: 0, losses: 0, streak: 0, source: "local" };

describe("PrivateLeagueDesk", () => {
  beforeEach(() => {
    localStorage.clear();
    Object.assign(navigator, {
      clipboard: { writeText: vi.fn().mockResolvedValue(undefined) },
    });
  });

  it("starts a league and shows an empty friends board", () => {
    render(<PrivateLeagueDesk record={localRecord} asOf="2026-12-16" />);
    expect(screen.getByText(/no friends-league table/i)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("League name"), { target: { value: "Tuesday desk" } });
    fireEvent.change(screen.getByLabelText("Your name"), { target: { value: "Ada" } });
    fireEvent.click(screen.getByRole("button", { name: "Start league" }));
    expect(screen.getByRole("heading", { name: "Tuesday desk" })).toBeInTheDocument();
    expect(screen.getByTestId("friends-league-empty")).toHaveTextContent(/Just you so far/);
    expect(screen.getByText("Ada")).toBeInTheDocument();
    expect(screen.getByText("0–0")).toBeInTheDocument();
  });

  it("adds a pasted slip and rejects junk", () => {
    render(<PrivateLeagueDesk record={localRecord} asOf="2026-12-16" />);
    fireEvent.change(screen.getByLabelText("League name"), { target: { value: "Desk" } });
    fireEvent.change(screen.getByLabelText("Your name"), { target: { value: "Ada" } });
    fireEvent.click(screen.getByRole("button", { name: "Start league" }));

    const slip = encodeSlip({ name: "Bea", wins: 3, losses: 1, streak: 2, asOf: "2026-12-16" });
    fireEvent.change(screen.getByLabelText("Friend slip"), { target: { value: slip } });
    fireEvent.click(screen.getByRole("button", { name: "Add to board" }));
    expect(screen.getByText("Bea")).toBeInTheDocument();
    expect(screen.getByText("3–1")).toBeInTheDocument();
    expect(screen.getByText("75%")).toBeInTheDocument();

    const shared = slipShareText(
      { name: "Cy", wins: 1, losses: 1, streak: 0, asOf: "2026-12-16" },
      encodeSlip({ name: "Cy", wins: 1, losses: 1, streak: 0, asOf: "2026-12-16" }),
    );
    fireEvent.change(screen.getByLabelText("Friend slip"), { target: { value: shared } });
    fireEvent.click(screen.getByRole("button", { name: "Add to board" }));
    expect(screen.getByText("Cy")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Friend slip"), { target: { value: "not a slip" } });
    fireEvent.click(screen.getByRole("button", { name: "Add to board" }));
    expect(screen.getByRole("alert")).toHaveTextContent(/not a Hoops Intel record/i);
  });
});
