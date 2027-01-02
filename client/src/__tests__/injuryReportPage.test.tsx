import { act, cleanup, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Router } from "wouter";
import InjuryReport from "../pages/InjuryReport";
import { ThemeProvider } from "../contexts/ThemeContext";
import { ToastProvider } from "../contexts/ToastContext";
import type { PlayerHealthPayload } from "../lib/playerHealth";
import { emptySsrLiveSnapshot, resetSsrLiveSnapshot, setSsrLiveSnapshot } from "../lib/ssrLiveData";
import { PLAYER_HEALTH_TIMEOUT_MS, resetPlayerHealthCache } from "../lib/usePlayerHealth";

const health: PlayerHealthPayload = {
  updatedAt: "2026-12-21T18:25:00.000Z",
  requestedDate: "20261221",
  slateDate: "20261221",
  slateNotice: null,
  games: [],
  summary: {
    totalActive: 1,
    healthy: 0,
    listed: 1,
    out: 1,
    dayToDay: 0,
    statusCounts: { Out: 1 },
    injuryTypeCounts: { Knee: 1 },
  },
  teams: [],
  players: [
    {
      id: "4594268",
      name: "Anthony Edwards",
      slug: "anthony-edwards",
      teamAbbr: "MIN",
      teamName: "Minnesota Timberwolves",
      conference: "West",
      position: "G",
      status: "Out",
      injuryType: "Knee",
      shortComment: "Knee procedure.",
      returnDate: "2026-12-21",
    },
  ],
  warnings: [],
};

function tree() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <Router ssrPath="/injuries">
          <InjuryReport />
        </Router>
      </ToastProvider>
    </ThemeProvider>
  );
}

beforeEach(() => {
  resetPlayerHealthCache();
  resetSsrLiveSnapshot();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  resetPlayerHealthCache();
  resetSsrLiveSnapshot();
});

describe("Injury report page", () => {
  it("prerenders the baked live list without a loading placeholder", () => {
    setSsrLiveSnapshot({ ...emptySsrLiveSnapshot(), health, healthAttempted: true });
    const html = renderToString(tree());
    expect(html).toContain("Live ESPN · 1 listed");
    expect(html).toContain("Updated Dec 21, 1:25 PM ET");
    expect(html).not.toContain("Checking live ESPN availability");
  });

  it("prerenders the morning-wire fallback when the build-time fetch failed", () => {
    setSsrLiveSnapshot({ ...emptySsrLiveSnapshot(), healthAttempted: true, healthFailed: true });
    const html = renderToString(tree());
    expect(html).toContain('data-testid="injuries-morning-wire-note"');
    expect(html).not.toContain("Checking live ESPN availability");
  });

  it("replaces the loading placeholder once live data arrives", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => health }));
    render(tree());
    expect(await screen.findByText(/Live ESPN · 1 listed/)).toBeInTheDocument();
    expect(screen.queryByText(/Checking live ESPN availability/)).not.toBeInTheDocument();
  });

  it("falls back to the morning wire when the live request hangs", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("fetch", vi.fn(() => new Promise(() => {})));
    render(tree());
    expect(screen.getByText(/Checking live ESPN availability/)).toBeInTheDocument();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(PLAYER_HEALTH_TIMEOUT_MS);
    });
    expect(screen.queryByText(/Checking live ESPN availability/)).not.toBeInTheDocument();
    expect(screen.getByTestId("injuries-morning-wire-note")).toBeInTheDocument();
  });
});
