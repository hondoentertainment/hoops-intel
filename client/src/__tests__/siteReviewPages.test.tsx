import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Route, Router, Switch } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import type { ReactNode } from "react";
import { ToastProvider } from "../contexts/ToastContext";
import Player from "../pages/Player";
import PodcastCompanion from "../pages/PodcastCompanion";
import Team from "../pages/Team";
import Tonight from "../pages/Tonight";
import WatchGuide, { watchGuideIsCurrentSlate } from "../pages/WatchGuide";
import PickEm from "../pages/PickEm";
import { playerSlug } from "../lib/identity";
import { gamePreviews, gameResults, injuryUpdates, pulseEdition, pulseIndex } from "../lib/pulseData";
import { makeGameId } from "../lib/gameCenter";
import { findPlayerInjury } from "../lib/playerIntel";
import { playerHasSubstantiveDeskCard, profileSeoIndexable } from "../lib/playerRosterStatus";
import { getAllPlayers, slugify } from "../lib/searchUtils";
import { isoToDisplayDate } from "../lib/dataTrust";
import { getTeamIntelByAbbr } from "../lib/teamIntel";
import { watchGuideData } from "../lib/watchGuideData";

function renderAt(path: string, tree: ReactNode) {
  const { hook } = memoryLocation({ path, static: true });
  return render(
    <ToastProvider>
      <Router hook={hook}>{tree}</Router>
    </ToastProvider>,
  );
}

describe("site review pages", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
  });

  afterEach(() => {
    cleanup();
  });

  it("shows an injury-wire player's status and a profile canonical", async () => {
    const wired = injuryUpdates[0]!;
    const slug = playerSlug(wired.player);
    renderAt(
      `/player/${slug}`,
      <Switch>
        <Route path="/player/:slug" component={Player} />
      </Switch>,
    );
    expect(await screen.findByTestId("player-injury-badge")).toHaveTextContent(wired.status);
    expect(screen.getByTestId("player-availability-as-of")).toHaveTextContent(pulseEdition.date);
    await waitFor(() => {
      expect(document.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(
        `https://hoopsintel.net/player/${slug}`,
      );
      expect(document.querySelector('meta[property="og:url"]')?.getAttribute("content")).toBe(
        `https://hoopsintel.net/player/${slug}`,
      );
    });
  });

  it("labels a Pulse player missing from the injury wire as not listed", async () => {
    const wired = new Set(injuryUpdates.map((row) => playerSlug(row.player)));
    const clear = pulseIndex.find((row) => !wired.has(playerSlug(row.player)));
    expect(clear, "Pulse Index should include a player who is not on the injury wire").toBeTruthy();
    const slug = playerSlug(clear!.player);
    renderAt(
      `/player/${slug}`,
      <Switch>
        <Route path="/player/:slug" component={Player} />
      </Switch>,
    );
    expect(await screen.findByTestId("player-availability-clear")).toHaveTextContent("Healthy / no injury listed");
    expect(screen.queryByTestId("player-injury-badge")).not.toBeInTheDocument();
  });

  it("does not invent an injury for an archive profile", async () => {
    const wired = new Set(injuryUpdates.map((row) => playerSlug(row.player)));
    const onPulse = new Set(pulseIndex.map((row) => playerSlug(row.player)));
    const archive = [
      { slug: "chris-paul", name: "Chris Paul" },
      { slug: "vj-edgecombe", name: "VJ Edgecombe" },
      { slug: "kawhi-leonard", name: "Kawhi Leonard" },
    ].find((row) => !wired.has(row.slug) && !onPulse.has(row.slug));
    expect(archive, "an archive fixture should be off the wire and off the Pulse Index").toBeTruthy();
    renderAt(
      `/player/${archive!.slug}`,
      <Switch>
        <Route path="/player/:slug" component={Player} />
      </Switch>,
    );
    expect((await screen.findAllByRole("heading", { name: archive!.name })).length).toBeGreaterThan(0);
    expect(screen.queryByTestId("player-injury-badge")).not.toBeInTheDocument();
    expect(screen.queryByTestId("player-availability-clear")).not.toBeInTheDocument();
  });

  it("keeps an empty tonight honest and a posted slate on the ESPN board", () => {
    renderAt("/tonight", <Tonight />);
    if (gamePreviews.length === 0) {
      expect(screen.getByText(/Waiting on|No games on the ESPN board/)).toBeInTheDocument();
      expect(screen.queryByTestId("tonight-player-links")).not.toBeInTheDocument();
    } else {
      expect(screen.getByText(`${gamePreviews.length} games on the ESPN board`)).toBeInTheDocument();
      expect(screen.getAllByTestId("tonight-game-card")).toHaveLength(gamePreviews.length);
      expect(screen.queryByText(/until ~Oct 1/)).not.toBeInTheDocument();
      expect(screen.queryByText(/Waiting on/)).not.toBeInTheDocument();
      expect(screen.queryByText(/CAMP DESK/)).not.toBeInTheDocument();
    }
  });

  it("stamps a team page with the content date, not a live clock", async () => {
    renderAt(
      "/team/bos",
      <Switch>
        <Route path="/team/:abbr" component={Team} />
      </Switch>,
    );
    const expected = isoToDisplayDate(getTeamIntelByAbbr("BOS")?.updatedAt ?? "");
    expect(expected).toMatch(/^[A-Z][a-z]+ \d{1,2}, \d{4}$/);
    expect(await screen.findByTestId("team-last-updated")).toHaveTextContent(`Last updated: ${expected}`);
    expect(screen.getByTestId("team-last-updated").textContent).not.toMatch(/T\d{2}:/);
  });

  it("stamps a current watch guide and an outdated podcast", () => {
    renderAt("/watch-guide", <WatchGuide />);
    expect(screen.getByText(`Last updated: ${watchGuideData.displayDate}`)).toBeInTheDocument();
    expect(screen.queryByTestId("content-may-be-outdated")).not.toBeInTheDocument();
    const sameNight = watchGuideIsCurrentSlate(
      watchGuideData.generatedDate,
      watchGuideData.displayDate || watchGuideData.date,
      pulseEdition.date,
    );
    if (sameNight || watchGuideData.games.length === 0) {
      expect(screen.queryByTestId("watch-guide-slate-note")).not.toBeInTheDocument();
      if (sameNight) expect(screen.getByRole("heading", { name: "Tonight's watch guide" })).toBeInTheDocument();
    } else {
      expect(screen.getByRole("heading", { name: `Watch guide · ${watchGuideData.displayDate}` })).toBeInTheDocument();
      expect(screen.getByTestId("watch-guide-slate-note")).toHaveTextContent(watchGuideData.displayDate);
      expect(screen.getByTestId("watch-guide-slate-note").querySelector('a[href="/tonight"]')).toBeTruthy();
    }

    cleanup();
    renderAt("/podcast-companion", <PodcastCompanion />);
    expect(screen.getByTestId("content-may-be-outdated")).toHaveTextContent("May be outdated");
    expect(screen.getByTestId("content-may-be-outdated")).toHaveTextContent("2026-08-25");
  });

  it("noindexes a thin shell and keeps a substantive Pulse card indexable", async () => {
    const catalog = new Set(getAllPlayers().map((player) => slugify(player.name)));
    for (const name of ["Kawhi Leonard", "Jamal Murray", "Ja Morant"]) {
      const slug = slugify(name);
      if (!catalog.has(slug)) continue;
      const card = pulseIndex.find((row) => row.player === name);
      const substantive = playerHasSubstantiveDeskCard(card);
      const player = getAllPlayers().find((row) => slugify(row.name) === slug);
      const indexable = profileSeoIndexable(name, {
        inPulse: Boolean(card),
        hasCurrentTeam: Boolean(card || findPlayerInjury(name)),
        mentions: player?.mentions,
        substantive,
      });
      renderAt(
        `/player/${slug}`,
        <Switch>
          <Route path="/player/:slug" component={Player} />
        </Switch>,
      );
      expect((await screen.findAllByRole("heading", { name })).length).toBeGreaterThan(0);
      await waitFor(() => {
        expect(document.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe(
          indexable ? "index, follow" : "noindex, nofollow",
        );
      });
      if (!substantive) {
        expect(screen.getAllByTestId("player-thin-next").length).toBeGreaterThan(0);
      } else if (card) {
        expect(screen.queryAllByTestId("player-thin-next")).toHaveLength(0);
      }
      cleanup();
    }
  });

  it("links tonight and a team hub into Game Center", async () => {
    renderAt("/tonight", <Tonight />);
    if (gamePreviews.length === 0) {
      expect(screen.queryByTestId("tonight-desk-links")).not.toBeInTheDocument();
    } else {
      const desk = screen.getByTestId("tonight-desk-links");
      expect(desk.querySelector('a[href="/watch-guide"]')).toBeTruthy();
      expect(desk.querySelector('a[href="/lineups"]')).toBeTruthy();
      expect(desk.querySelector('a[href="/injuries"]')).toBeTruthy();
    }

    cleanup();
    const matchup = [...gamePreviews, ...gameResults].find((game) => game.awayTeam && game.homeTeam);
    if (!matchup) return;
    const href = `/game/${matchup.gameId || makeGameId(matchup.awayTeam, matchup.homeTeam, pulseEdition.date)}`;
    renderAt(
      `/team/${matchup.homeTeam.toLowerCase()}`,
      <Switch>
        <Route path="/team/:abbr" component={Team} />
      </Switch>,
    );
    const gameLinks = await screen.findAllByTestId("team-game-link");
    expect(gameLinks.some((link) => link.getAttribute("href") === href)).toBe(true);
    if (getTeamIntelByAbbr(matchup.homeTeam)?.standing) {
      expect(screen.getByRole("link", { name: "Full standings" })).toHaveAttribute("href", "/standings");
    }
  });

  it("marks the closed pick board as for fun", () => {
    renderAt("/pick-em", <PickEm />);
    expect(screen.getByTestId("for-fun-chip")).toHaveTextContent(/for fun/i);
  });
});
