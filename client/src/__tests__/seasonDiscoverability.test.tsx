import type { ReactNode } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import SiteFooter from "../components/SiteFooter";
import MobileHomeDesk from "../components/mobile/MobileHomeDesk";
import { ThemeProvider } from "../contexts/ThemeContext";
import { ToastProvider } from "../contexts/ToastContext";
import Home from "../pages/Home";
import More from "../pages/More";
import { SEASON_DESK_LINKS, SEASON_NAV_LINKS } from "../lib/siteNav";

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

function expectSeasonLinks(root: HTMLElement, links: { label: string; href: string }[]) {
  for (const link of links) {
    const anchors = within(root).getAllByRole("link", { name: link.label });
    expect(anchors.some((anchor) => anchor.getAttribute("href") === link.href)).toBe(true);
    for (const anchor of anchors) {
      expect(anchor.tagName).toBe("A");
      expect(anchor.getAttribute("href")).toBe(link.href);
    }
  }
}

describe("season page discoverability", () => {
  it("renders the Season footer group with crawlable flagship links", () => {
    renderAt("/", <SiteFooter />);
    const footer = screen.getByRole("contentinfo");
    expect(within(footer).getByText("Season")).toBeInTheDocument();
    expectSeasonLinks(footer, SEASON_NAV_LINKS);
    for (const link of SEASON_NAV_LINKS) {
      const anchor = within(footer).getByRole("link", { name: link.label });
      expect(anchor.className).toMatch(/min-h-11/);
    }
  });

  it("lists the six season pages on /more and filters them from search", () => {
    renderAt("/more", <More />);
    const more = screen.getByTestId("mobile-more");
    expect(within(more).getByRole("heading", { name: "Season" })).toBeInTheDocument();
    expectSeasonLinks(more, SEASON_NAV_LINKS);
    const seasonSection = within(more).getByRole("heading", { name: "Season" }).closest("section");
    expect(seasonSection).toBeTruthy();
    for (const link of SEASON_NAV_LINKS) {
      const row = within(seasonSection!).getByRole("link", { name: link.label });
      expect(row.className).toMatch(/min-h-12/);
    }

    fireEvent.change(screen.getByPlaceholderText("Search players, teams, editions"), {
      target: { value: "power" },
    });
    expect(within(more).getByRole("link", { name: "Power rankings" })).toHaveAttribute("href", "/power-rankings");
    expect(within(more).queryByRole("link", { name: "Award races" })).toBeNull();
    expect(within(more).queryByRole("heading", { name: "Play" })).toBeNull();

    fireEvent.change(screen.getByPlaceholderText("Search players, teams, editions"), {
      target: { value: "season compare" },
    });
    expect(within(more).getByRole("link", { name: "Season compare" })).toHaveAttribute("href", "/tools/compare");
    expect(within(more).queryByRole("link", { name: "Power rankings" })).toBeNull();
  });

  it("puts a crawlable Season desk strip on the phone homepage", () => {
    render(<MobileHomeDesk onSetMyPulse={() => undefined} showMyPulse={false} />);
    const strip = screen.getByTestId("season-desk");
    expect(within(strip).getByText("Season desk")).toBeInTheDocument();
    expectSeasonLinks(strip, SEASON_DESK_LINKS);
    for (const link of SEASON_DESK_LINKS) {
      expect(within(strip).getByRole("link", { name: link.label }).className).toMatch(/min-h-11/);
    }
  });

  it("puts a crawlable Season desk strip on the homepage desk", () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 503,
        json: async () => ({ error: "standings_unavailable" }),
      }),
    );
    renderAt("/", <Home />);
    const strips = screen.getAllByTestId("season-desk");
    expect(strips.length).toBeGreaterThanOrEqual(1);
    for (const strip of strips) {
      expectSeasonLinks(strip, SEASON_DESK_LINKS);
    }
    const seasonFooter = screen.getAllByRole("contentinfo").find((footer) => within(footer).queryByText("Season"));
    expect(seasonFooter).toBeTruthy();
    expectSeasonLinks(seasonFooter!, SEASON_NAV_LINKS);
    vi.unstubAllGlobals();
  });
});
