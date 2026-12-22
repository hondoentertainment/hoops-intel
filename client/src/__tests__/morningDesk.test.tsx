import type { ReactNode } from "react";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import Home from "../pages/Home";
import SiteHeader from "../components/SiteHeader";
import { ThemeProvider } from "../contexts/ThemeContext";
import { ToastProvider } from "../contexts/ToastContext";
import { headerMoreNavLinks, headerNavLinks } from "../lib/siteNav";
import { gameResults, narrative } from "../lib/pulseData";
import { frameHomepageHeadline } from "../lib/editorialCopy";

function renderAt(path: string, node: ReactNode) {
  const { hook } = memoryLocation({ path, static: true });
  return render(
    <ThemeProvider>
      <ToastProvider>
        <Router hook={hook}>{node}</Router>
      </ToastProvider>
    </ThemeProvider>,
  );
}

describe("morning desk homepage", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("leads with the edition headline and one last-night rail", () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 503,
        json: async () => ({ error: "standings_unavailable" }),
      }),
    );
    renderAt("/", <Home />);
    const desks = screen.getAllByRole("heading", { level: 1, name: frameHomepageHeadline(narrative.headline) });
    expect(desks.length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByText("Last night in 90 seconds")).not.toBeInTheDocument();
    expect(screen.queryByText(/does not send or save an address/)).not.toBeInTheDocument();
    expect(screen.queryByTestId("digest-signup")).not.toBeInTheDocument();
    const rails = screen.getAllByTestId("last-night-rail");
    expect(rails.length).toBeGreaterThanOrEqual(1);
    expect(within(rails[0]!).getByText(new RegExp(`Last night · ${gameResults.length}`))).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Lock tonight/ })).toBeInTheDocument();
  });

  it("exposes a labelled search field and the trimmed primary nav", async () => {
    const user = userEvent.setup();
    renderAt("/", <SiteHeader />);
    expect(screen.getByRole("button", { name: "Search teams, players, editions" })).toBeInTheDocument();
    const primary = screen.getByRole("navigation", { name: "Primary" });
    for (const link of headerNavLinks()) {
      expect(within(primary).getByRole("link", { name: link.label })).toHaveAttribute("href", link.href);
    }
    expect(within(primary).queryByRole("link", { name: "Teams" })).not.toBeInTheDocument();
    await user.click(within(primary).getByText("More"));
    for (const link of headerMoreNavLinks()) {
      expect(within(primary).getByRole("link", { name: link.label })).toHaveAttribute("href", link.href);
    }
  });
});
