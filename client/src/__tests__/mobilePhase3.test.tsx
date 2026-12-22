import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import MobileBottomNav from "../components/MobileBottomNav";
import MobilePlayer, { type MobilePlayerEdition } from "../components/mobile/MobilePlayer";
import { playerShare } from "../lib/shareKit";
import MobileStandings from "../components/mobile/MobileStandings";
import { pulseIndex } from "../lib/pulseData";
import { playerHasEspnProfileData } from "../lib/espnRoster";
import { playerHasSubstantiveDeskCard, type PlayerProfileFrame, type RosterStatusInfo } from "../lib/playerRosterStatus";
import { zoneForSeed, type NbaStandings, type StandingRow } from "../lib/standings";
import { computeStandingsRace } from "../lib/standingsRace";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "../../..");

const EAST = ["BOS", "PHI", "DET", "ATL", "MIA", "NYK", "CLE", "TOR", "ORL", "IND", "CHA", "WAS", "BRK", "CHI", "MIL"];
const WEST = ["SAS", "LAL", "HOU", "POR", "MIN", "MEM", "GSW", "OKC", "DEN", "DAL", "PHX", "NOP", "LAC", "SAC", "UTA"];

function row(conf: StandingRow["conf"], seed: number, team: string): StandingRow {
  return {
    seed,
    team,
    name: team,
    shortName: team,
    wins: 20 - seed,
    losses: seed,
    pct: ".500",
    pctValue: 0.5,
    gb: seed === 1 ? "—" : String(seed - 1),
    gbValue: seed - 1,
    streak: seed % 2 ? "W2" : "L1",
    streakValue: seed % 2 ? 2 : -1,
    last10: "7-3",
    home: "4-2",
    away: "3-2",
    conf,
    zone: zoneForSeed(seed),
  };
}

function board(): NbaStandings {
  return {
    seasonLabel: "2026-27",
    east: EAST.map((team, index) => row("east", index + 1, team)),
    west: WEST.map((team, index) => row("west", index + 1, team)),
    fetchedAt: Date.UTC(2026, 11, 8, 18, 0),
  };
}

const LIVE: PlayerProfileFrame = {
  live: true,
  teamLabel: "Current team",
  teamValue: "SAS",
  showTeamLinks: true,
  jsonLdAffiliation: true,
  shareAsLiveCard: true,
};

const ACTIVE: RosterStatusInfo = {
  status: "active",
  label: "Active",
  detail: "On the desk.",
  indexable: true,
};

describe("mobile standings screen", () => {
  it("shows one conference at a time with cut lines and no sideways table", () => {
    render(<MobileStandings data={board()} loading={false} error={null} onRetry={() => undefined} />);
    expect(screen.getByRole("heading", { level: 1, name: "Standings" })).toBeInTheDocument();
    expect(screen.getByText("2026-27")).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "East" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("link", { name: /BOS/ })).toHaveAttribute("href", "/team/bos");
    expect(screen.queryByRole("link", { name: /SAS/ })).toBeNull();
    expect(screen.getAllByTestId("mobile-standings-row")).toHaveLength(15);
    expect(screen.getAllByTestId("mobile-standings-cut").map((row) => row.getAttribute("data-cut"))).toEqual([
      "playoff",
      "play-in",
    ]);
    expect(screen.getByText("Playoff cut · top 6")).toBeInTheDocument();
    expect(screen.getByText("Play-in cut · top 10")).toBeInTheDocument();
    expect(screen.getByText("W-L")).toBeInTheDocument();
    expect(screen.getByTestId("mobile-standings-table")).toHaveStyle({ overflowX: "hidden" });

    fireEvent.click(screen.getByRole("tab", { name: "West" }));
    expect(screen.getByRole("tab", { name: "West" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("link", { name: /Spurs/ })).toHaveAttribute("href", "/team/sas");
    expect(screen.getByText("19-1")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Celtics/ })).toBeNull();
  });

  it("shows compact cutline, magic, remaining, and SOS lines without sideways overflow", () => {
    const data = board();
    const race = computeStandingsRace(data, [{ id: "NYK-BOS-20270101", date: "2027-01-01", away: "NYK", home: "BOS" }]);
    render(<MobileStandings data={data} loading={false} error={null} onRetry={() => undefined} race={race} />);
    expect(screen.getAllByTestId("mobile-standings-race")).toHaveLength(15);
    expect(screen.getAllByTestId("mobile-standings-summary")).toHaveLength(15);
    expect(screen.getAllByText(/pre-tiebreaker/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/up on 7th|GB of 6th/).length).toBeGreaterThan(0);
    expect(screen.getByRole("link", { name: /BOS Celtics, Playoff, .+ up on 7th/ })).toHaveAttribute("href", "/team/bos");
    expect(screen.getAllByText(/Magic .+ · Elim .+ · .+ left · .+ SOS/).length).toBeGreaterThan(0);
    expect(screen.queryByText("GB6")).toBeNull();
    expect(screen.queryByText("M7")).toBeNull();
    expect(screen.queryByText("REM")).toBeNull();
    expect(screen.getByTestId("mobile-standings-table")).toHaveStyle({ overflowX: "hidden" });
  });

  it("stays empty when ESPN does not return a table", () => {
    render(<MobileStandings data={null} loading={false} error="ESPN standings error: 503" onRetry={() => undefined} />);
    expect(screen.queryByTestId("mobile-standings-row")).toBeNull();
    expect(screen.getByRole("alert")).toHaveTextContent(/unavailable/i);
    expect(screen.getByRole("alert")).toHaveTextContent(/guessed/i);
    expect(screen.queryByText("0-0")).toBeNull();
  });
});

describe("mobile standings tab bar", () => {
  it("highlights Standings instead of Scores on /standings", () => {
    const { hook } = memoryLocation({ path: "/standings", static: true });
    render(
      <Router hook={hook}>
        <MobileBottomNav />
      </Router>,
    );
    const standings = screen.getByRole("link", { name: "Standings" });
    expect(standings).toHaveAttribute("href", "/standings");
    expect(standings).toHaveAttribute("aria-current", "page");
    expect(screen.queryByRole("link", { name: "Scores" })).toBeNull();
  });
});

describe("mobile player screen", () => {
  it("stacks the header, then the Pulse card, then the counting line", () => {
    render(
      <MobilePlayer
        name="Victor Wembanyama"
        slug="victor-wembanyama"
        teams={["SAS"]}
        mentions={12}
        roster={ACTIVE}
        frame={LIVE}
        availability={null}
        pulse={{
          rank: 1,
          indexScore: 98.5,
          trend: "up",
          keyStats: "35 PTS · 14 REB · 3 BLK",
          note: "Fixture pulse note.",
        }}
        thinShell={false}
        showCompare
        lastGame={{
          away: "SAS",
          awayScore: 109,
          home: "MEM",
          homeScore: 91,
          line: "35 PTS · 14 REB · 3 BLK",
          recap: "Fixture recap.",
          href: "/game/SAS-MEM-20261208",
        }}
        editions={[] as MobilePlayerEdition[]}
        coverageEmpty={{ kicker: "Desk", title: "Unused", body: "Unused", pill: "UNUSED" }}
        liveEmpty={null}
        shareUrl="https://hoopsintel.net/player/victor-wembanyama"
        shareText="Victor Wembanyama"
        updatedLabel="December 8, 2026"
        intelUnavailable={false}
        topAwards={1}
        sharePayload={playerShare({ name: "Victor Wembanyama", slug: "victor-wembanyama", team: "SAS" })}
      />,
    );
    const header = screen.getByTestId("mobile-player-header");
    const pulse = screen.getByTestId("mobile-player-pulse");
    const stats = screen.getByTestId("mobile-player-stats");
    expect(header.compareDocumentPosition(pulse) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(pulse.compareDocumentPosition(stats) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByRole("heading", { level: 1, name: "Victor Wembanyama" })).toBeInTheDocument();
    expect(pulse).toHaveTextContent("98.5");
    expect(pulse).toHaveTextContent("Rank #1");
    expect(pulse).toHaveTextContent("Fixture pulse note.");
    expect(screen.getByRole("link", { name: "Team · SAS" })).toHaveAttribute("href", "/team/sas");
    expect(screen.getByText("Counting line")).toBeInTheDocument();
    expect(screen.getAllByText("35").length).toBeGreaterThan(0);
    expect(screen.getByRole("link", { name: "SAS 109, MEM 91" })).toHaveAttribute("href", "/game/SAS-MEM-20261208");
    expect(screen.getByRole("link", { name: /Compare Victor Wembanyama/ })).toHaveAttribute(
      "href",
      "/tools/compare?a=victor-wembanyama",
    );
    expect(screen.queryByText("Share Card")).toBeNull();
    expect(screen.getByRole("button", { name: "Share ▾" })).toBeInTheDocument();
    expect(screen.queryByTestId("player-thin-next")).toBeNull();
  });

  it("keeps slate games for a player who was not the top performer", () => {
    render(
      <MobilePlayer
        name="Devin Vassell"
        slug="devin-vassell"
        teams={["SAS"]}
        mentions={3}
        roster={ACTIVE}
        frame={LIVE}
        availability={null}
        pulse={null}
        thinShell
        showCompare={false}
        lastGame={null}
        recentGames={[
          {
            id: "SAS-MEM-20261208",
            title: "SAS 109 @ MEM 91",
            detail: "Victor Wembanyama",
            href: "/game/SAS-MEM-20261208",
          },
        ]}
        upcomingGames={[
          {
            id: "BOS-SAS-20261210",
            title: "BOS @ SAS",
            detail: "7:00 PM ET",
            href: "/game/BOS-SAS-20261210",
          },
        ]}
        editions={[]}
        coverageEmpty={{ kicker: "Desk", title: "Unused", body: "Unused", pill: "UNUSED" }}
        liveEmpty={{
          kicker: "Desk coverage",
          title: "No Pulse counting line for Devin Vassell",
          body: "Fixture.",
          pill: "NO PULSE LINE",
        }}
        shareUrl="https://hoopsintel.net/player/devin-vassell"
        shareText="Devin Vassell"
        updatedLabel="December 8, 2026"
        intelUnavailable={false}
        topAwards={0}
        sharePayload={playerShare({ name: "Devin Vassell", slug: "devin-vassell", team: "SAS" })}
      />,
    );
    expect(screen.getByRole("link", { name: /SAS 109 @ MEM 91/ })).toHaveAttribute("href", "/game/SAS-MEM-20261208");
    expect(screen.getByText("Victor Wembanyama")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /BOS @ SAS/ })).toHaveAttribute("href", "/game/BOS-SAS-20261210");
    expect(screen.queryByRole("heading", { name: "Last game" })).toBeNull();
  });

  it("does not repeat the featured last game in the related list", () => {
    render(
      <MobilePlayer
        name="Victor Wembanyama"
        slug="victor-wembanyama"
        teams={["SAS"]}
        mentions={12}
        roster={ACTIVE}
        frame={LIVE}
        availability={null}
        pulse={null}
        thinShell
        showCompare={false}
        lastGame={{
          away: "SAS",
          awayScore: 109,
          home: "MEM",
          homeScore: 91,
          href: "/game/SAS-MEM-20261208",
        }}
        recentGames={[
          {
            id: "SAS-MEM-20261208",
            title: "SAS 109 @ MEM 91",
            detail: "35 PTS",
            href: "/game/SAS-MEM-20261208",
          },
          {
            id: "BOS-ATL-20261208",
            title: "BOS 111 @ ATL 97",
            detail: "Jayson Tatum",
            href: "/game/BOS-ATL-20261208",
          },
        ]}
        editions={[]}
        coverageEmpty={{ kicker: "Desk", title: "Unused", body: "Unused", pill: "UNUSED" }}
        liveEmpty={null}
        shareUrl="https://hoopsintel.net/player/victor-wembanyama"
        shareText="Victor Wembanyama"
        updatedLabel="December 8, 2026"
        intelUnavailable={false}
        topAwards={1}
        sharePayload={playerShare({ name: "Victor Wembanyama", slug: "victor-wembanyama", team: "SAS" })}
      />,
    );
    expect(screen.getAllByRole("link", { name: /SAS 109/ })).toHaveLength(1);
    expect(screen.getByRole("link", { name: /BOS 111 @ ATL 97/ })).toHaveAttribute("href", "/game/BOS-ATL-20261208");
  });

  it("renders a thin shell without a Pulse card or invented line", () => {
    render(
      <MobilePlayer
        name="Kawhi Leonard"
        slug="kawhi-leonard"
        teams={["LAC"]}
        mentions={4}
        roster={{ status: "inactive", label: "Limited coverage", detail: "Thin archive mention only.", indexable: false }}
        frame={{
          live: true,
          teamLabel: "Current team",
          teamValue: "LAC",
          showTeamLinks: true,
          jsonLdAffiliation: true,
          shareAsLiveCard: true,
        }}
        availability={null}
        pulse={null}
        thinShell
        showCompare={false}
        lastGame={null}
        editions={[]}
        coverageEmpty={{ kicker: "Desk", title: "Unused", body: "Unused", pill: "UNUSED" }}
        liveEmpty={{
          kicker: "Desk coverage",
          title: "No Pulse counting line for Kawhi Leonard",
          body: "This player is on today's desk but does not have a Pulse Index card.",
          pill: "NO PULSE LINE",
        }}
        shareUrl="https://hoopsintel.net/player/kawhi-leonard"
        shareText="Kawhi Leonard"
        updatedLabel="December 8, 2026"
        intelUnavailable={false}
        topAwards={0}
        sharePayload={playerShare({ name: "Kawhi Leonard", slug: "kawhi-leonard", team: "LAC" })}
      />,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Kawhi Leonard" })).toBeInTheDocument();
    expect(screen.queryByTestId("mobile-player-pulse")).toBeNull();
    expect(screen.getByTestId("player-thin-state")).toBeInTheDocument();
    expect(screen.getByTestId("player-thin-next")).toBeInTheDocument();
    expect(screen.queryByText("PTS")).toBeNull();
    expect(screen.queryByRole("link", { name: "Compare Kawhi Leonard" })).toBeNull();
    expect(screen.getByRole("link", { name: "Players" })).toHaveAttribute("href", "/players");
  });
});

describe("thin player shells stay off the sitemap", () => {
  it("does not list Kawhi, VJ Edgecombe, Ja Morant, Murray, or Chris Paul without a Pulse card", () => {
    const sitemap = readFileSync(join(repoRoot, "public/sitemap.xml"), "utf8");
    for (const [slug, name] of [
      ["kawhi-leonard", "Kawhi Leonard"],
      ["vj-edgecombe", "VJ Edgecombe"],
      ["ja-morant", "Ja Morant"],
      ["jamal-murray", "Jamal Murray"],
      ["chris-paul", "Chris Paul"],
    ] as const) {
      const card = pulseIndex.find((row) => row.player === name);
      if (playerHasSubstantiveDeskCard(card)) continue;
      if (slug !== "chris-paul" && slug !== "kawhi-leonard" && slug !== "vj-edgecombe" && playerHasEspnProfileData(name)) {
        continue;
      }
      expect(sitemap, slug).not.toContain(`/player/${slug}`);
    }
  });
});

describe("phase 3 page wiring", () => {
  it("keeps the desktop trees and only swaps below 768px", () => {
    const standings = readFileSync(join(repoRoot, "client/src/pages/Standings.tsx"), "utf8");
    const player = readFileSync(join(repoRoot, "client/src/pages/Player.tsx"), "utf8");
    const css = readFileSync(join(repoRoot, "client/src/styles/index.css"), "utf8");
    expect(standings).toContain("hi-narrow-only");
    expect(standings.indexOf("<StandingsBoard")).toBeGreaterThan(standings.indexOf("hi-wide-only"));
    expect(standings).toContain("setSchedule(null)");
    expect(standings).toContain("remainingGamesForRace(schedule)");
    expect(standings).toContain("showRelated={false}");
    expect(player).toContain("<MobilePlayer");
    expect(player).toContain("profileSeoIndexable");
    expect(player).toContain('data-testid="player-thin-next"');
    expect(css).toContain("main.hi-mobile-standings");
    expect(css).toContain("main.hi-mobile-player");
    expect(css).toMatch(/@media \(max-width: 767px\)[\s\S]*main\.hi-mobile-standings/);
    expect(css).not.toMatch(/@media \(min-width: 768px\)[\s\S]{0,200}hi-mobile-standings/);
  });
});
