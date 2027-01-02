import type { ReactNode } from "react";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import { ToastProvider } from "../contexts/ToastContext";
import CommunityPulse from "../pages/CommunityPulse";
import LineupIntel from "../pages/LineupIntel";
import TradeValue from "../pages/TradeValue";
import { westStandings } from "../lib/pulseData";
import { weeklyCadence } from "../lib/weeklyCadence";
import { weeklyPageChrome } from "../lib/weeklySnapshot";
import { lineupData } from "../lib/lineupData";
import { tradeValueData } from "../lib/tradeValueData";
import { communityPulseData } from "../lib/communityPulseView";
import { espnStandingsPayload, jsonResponse } from "./espnStandingsFixture";

const editionSas = westStandings.find((row) => row.team === "SAS");
const editionSasRecord = editionSas ? `${editionSas.wins}-${editionSas.losses}` : "";
const lineupCadence = weeklyCadence(lineupData.generatedDate);
const tradeCadence = weeklyCadence(tradeValueData.generatedDate);
const communityCadence = weeklyCadence(communityPulseData.generatedDate);

function renderPage(path: string, node: ReactNode) {
  const { hook } = memoryLocation({ path, static: true });
  return render(
    <ToastProvider>
      <Router hook={hook}>{node}</Router>
    </ToastProvider>,
  );
}

function liveBoard() {
  const payload = espnStandingsPayload();
  const setRecord = (abbr: string, wins: number, losses: number) => {
    for (const conf of payload.children) {
      for (const entry of conf.standings.entries) {
        if (entry.team.abbreviation !== abbr) continue;
        const winsStat = entry.stats.find((stat) => stat.name === "wins");
        const lossesStat = entry.stats.find((stat) => stat.name === "losses");
        if (winsStat) {
          winsStat.value = wins;
          winsStat.displayValue = String(wins);
        }
        if (lossesStat) {
          lossesStat.value = losses;
          lossesStat.displayValue = String(losses);
        }
      }
    }
  };
  setRecord("SA", 23, 6);
  setRecord("BOS", 20, 8);
  setRecord("HOU", 21, 7);
  setRecord("CLE", 5, 24);
  return payload;
}

describe("lineups and trade value hydrate live W-L records", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("shows live standings records on lineup cards", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (String(url).includes("/api/standings")) return jsonResponse(liveBoard());
        return jsonResponse({ error: "missing" }, 404);
      }),
    );
    renderPage("/lineups", <LineupIntel />);
    await waitFor(() => {
      expect(screen.getByText("23-6")).toBeInTheDocument();
    });
    expect(screen.getByText("20-8")).toBeInTheDocument();
    expect(screen.getByText("21-7")).toBeInTheDocument();
    expect(screen.getByText("5-24")).toBeInTheDocument();
    expect(screen.queryByText("24-6")).not.toBeInTheDocument();
    expect(screen.queryByText("21-8")).not.toBeInTheDocument();
    expect(screen.queryByText("19-9")).not.toBeInTheDocument();
    expect(screen.queryByText("12-17")).not.toBeInTheDocument();
  });

  it("falls back to the daily edition records when live standings are unavailable", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    renderPage("/lineups", <LineupIntel />);
    expect(await screen.findByText(editionSasRecord)).toBeInTheDocument();
    expect(screen.queryByText("24-6")).not.toBeInTheDocument();
    expect(screen.getByTestId("weekly-cadence")).toHaveTextContent(lineupCadence!.snapshotLabel);
    expect(screen.getByTestId("weekly-next-update")).toHaveTextContent(lineupCadence!.nextUpdateLabel);
    expect(screen.getByText(lineupData.weekLabel)).toBeInTheDocument();
  });

  it("shows live records on trade-value cards and keeps the weekly copy when standings fail", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (String(url).includes("/api/standings")) return jsonResponse(liveBoard());
        return jsonResponse({ error: "missing" }, 404);
      }),
    );
    renderPage("/trade-value", <TradeValue />);
    await waitFor(() => {
      expect(screen.getByText(/SAS 23-6/)).toBeInTheDocument();
    });
    expect(screen.getByText(new RegExp(`NBA's best team at 23-6`))).toBeInTheDocument();
    const tradeChrome = weeklyPageChrome(tradeValueData.generatedDate, tradeValueData.weekLabel);
    expect(screen.getByText(new RegExp(`Updated ${tradeChrome.updatedDate}`))).toBeInTheDocument();
    expect(screen.getByText(tradeChrome.weekLabel)).toBeInTheDocument();
    expect(screen.queryByText(/December 28, 2027/)).not.toBeInTheDocument();
    expect(screen.queryByText(/December 28–3, 2027/)).not.toBeInTheDocument();

    cleanup();
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    renderPage("/trade-value", <TradeValue />);
    expect(await screen.findByText(new RegExp(`NBA's best team at ${editionSasRecord}`))).toBeInTheDocument();
    expect(screen.getByTestId("weekly-next-update")).toHaveTextContent(tradeCadence!.nextUpdateLabel);
    expect(screen.getByText(new RegExp(`Updated ${weeklyPageChrome(tradeValueData.generatedDate, tradeValueData.weekLabel).updatedDate}`))).toBeInTheDocument();
  });

  it("hydrates the community pulse narrative from daily standings and badges the weekly snapshot", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    renderPage("/community-pulse", <CommunityPulse />);
    expect(await screen.findByTestId("weekly-narrative")).toHaveTextContent(editionSasRecord);
    expect(screen.getByTestId("weekly-narrative")).not.toHaveTextContent("24-6");
    expect(screen.getByTestId("weekly-snapshot-label")).toHaveTextContent(communityCadence!.snapshotLabel);
    expect(screen.getByTestId("weekly-next-update")).toHaveTextContent(communityCadence!.nextUpdateLabel);
    expect(screen.getByTestId("weekly-live-record")).toHaveTextContent(`Live SAS ${editionSasRecord}`);
    expect(screen.getByText(new RegExp(communityPulseData.weekLabel))).toBeInTheDocument();
    expect(screen.queryByText(/December 28–3, 2027/)).not.toBeInTheDocument();
  });
});
