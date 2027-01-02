import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import Momentum from "../pages/Momentum";
import { ThemeProvider } from "../contexts/ThemeContext";
import { ToastProvider } from "../contexts/ToastContext";

afterEach(() => {
  cleanup();
});

describe("Momentum page", () => {
  it("shows only desk-verified games or the honest unavailable state", () => {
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

    expect(screen.queryByText("MIN-GSW")).not.toBeInTheDocument();
    const unavailable = screen.queryByTestId("momentum-unavailable");
    if (unavailable) {
      expect(unavailable).toHaveTextContent("Momentum unavailable for this slate.");
      expect(screen.getByText("0 games analyzed")).toBeInTheDocument();
      expect(screen.getByTestId("momentum-last-processed")).toHaveTextContent(/Last processed:/);
      expect(screen.queryByText("GAME OF THE NIGHT")).not.toBeInTheDocument();
      expect(screen.queryByText("TOP CLUTCH PERFORMER")).not.toBeInTheDocument();
    } else {
      expect(screen.getByText(/games analyzed/)).toBeInTheDocument();
      expect(screen.getAllByText("SAS").length).toBeGreaterThan(0);
      expect(screen.getByText("6 games analyzed")).toBeInTheDocument();
      expect(screen.queryByText("MIA")).not.toBeInTheDocument();
      expect(screen.queryByText("OKC")).not.toBeInTheDocument();
    }
  });
});
