import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  TeamCalendarLinks,
  TeamFollowButton,
  TeamFollowLinks,
  TeamHubBoard,
  PlayerHubHeader,
  TeamHubHeader,
  TeamNextEightStrip,
} from "../components/TeamHubBoard";
import { playerShare, teamShare } from "../lib/shareKit";
import { getGameCenterById } from "../lib/gameCenter";
import { publishedGamePreviews as gamePreviews } from "../lib/publishedGamePreviews";

// A published preview and an unknown schedule entry must remain distinct even
// on days when the real edition has no games.
vi.mock("../lib/pulseData", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../lib/pulseData")>();
  return {
    ...actual,
    gamePreviews: [{
      gameId: "NYK-BOS-20991220", awayTeam: "NYK", homeTeam: "BOS",
      awayRecord: "10-5", homeRecord: "11-4", time: "7:30 PM ET", tv: "ESPN",
      spread: "BOS -3.5", overUnder: "220.5", prediction: "BOS wins",
      featured: true, keyMatchup: "Fixture matchup", storyline: "Fixture preview",
    }],
  };
});

describe("TeamHubBoard", () => {
  it("links upcoming games only when a Game Center page exists", () => {
    const preview = gamePreviews[0]!;
    expect(getGameCenterById(preview.gameId!)).toMatchObject({ source: "preview", status: "preview" });
    expect(getGameCenterById("PHX-BOS-20991221")).toBeNull();

    render(
      <TeamHubBoard
        abbr="BOS"
        scheduleStatus="ready"
        resultsStatus="ready"
        recent={[]}
        upcoming={[
          {
            id: preview.gameId!,
            date: "2099-12-20",
            opponent: preview.awayTeam === "BOS" ? preview.homeTeam : preview.awayTeam,
            home: preview.homeTeam === "BOS",
            restDays: 1,
            backToBack: false,
          },
          {
            id: "PHX-BOS-20991221",
            date: "2099-12-21",
            opponent: "PHX",
            home: true,
            restDays: 2,
            backToBack: false,
          },
        ]}
      />,
    );

    const rows = screen.getAllByTestId("team-upcoming-game");
    expect(rows[0]?.tagName).toBe("A");
    expect(rows[0]).toHaveAttribute("href", `/game/${preview.gameId}`);
    expect(rows[1]?.tagName).toBe("DIV");
    expect(rows[1]).not.toHaveAttribute("href");
  });

  it("offers subscribe and download calendar actions with 44px targets", () => {
    render(<TeamFollowLinks abbr="MIN" fullName="Minnesota Timberwolves" />);
    const subscribe = screen.getByTestId("team-calendar-subscribe");
    const download = screen.getByTestId("team-calendar-download");
    expect(subscribe).toHaveAttribute("href", "webcal://hoopsintel.net/team/min/schedule.ics");
    expect(download).toHaveAttribute("href", "https://hoopsintel.net/team/min/schedule.ics");
    expect(subscribe).toHaveTextContent("Subscribe .ics");
    expect(download).toHaveTextContent("Download .ics");
    expect(subscribe).toHaveStyle({ minHeight: "44px" });
    expect(download).toHaveStyle({ minHeight: "44px" });
    expect(screen.getByTestId("team-rss-link")).toHaveAttribute("href", "/team/min/feed.xml");
  });

  it("shows live Home and Away splits on the hub record strip", () => {
    render(
      <TeamHubBoard
        abbr="OKC"
        scheduleStatus="ready"
        resultsStatus="ready"
        recent={[]}
        upcoming={[]}
        record={{
          record: "15-13",
          streak: "W1",
          last10: "5-5",
          homeRecord: "8-4",
          awayRecord: "7-9",
        }}
        sourceLabel="Live ESPN · updated Dec 21, 12:13 PM PST"
      />,
    );
    const strip = screen.getByTestId("team-hub-record");
    expect(strip).toHaveTextContent("15-13");
    expect(strip).toHaveTextContent("8-4");
    expect(strip).toHaveTextContent("7-9");
    expect(screen.getByTestId("team-hub-record-source")).toHaveTextContent("Live ESPN · updated");
  });

  it("keeps calendar links on the canonical team slug", () => {
    render(<TeamCalendarLinks abbr="lal" />);
    expect(screen.getByTestId("team-calendar-subscribe")).toHaveAttribute(
      "href",
      "webcal://hoopsintel.net/team/lal/schedule.ics",
    );
  });

  it("puts the next eight games above the fold with rest and back-to-back labels", () => {
    render(
      <TeamNextEightStrip
        abbr="MIN"
        scheduleStatus="ready"
        upcoming={[
          {
            id: "PHX-MIN-20261221",
            date: "2099-12-21",
            opponent: "PHX",
            home: true,
            restDays: 2,
            backToBack: false,
          },
          {
            id: "MIN-DEN-20261228",
            date: "2026-12-28",
            opponent: "DEN",
            home: false,
            restDays: 0,
            backToBack: true,
          },
        ]}
      />,
    );
    expect(screen.getByRole("heading", { name: /Next 8 games/i })).toBeInTheDocument();
    expect(screen.getByText("vs PHX")).toBeInTheDocument();
    expect(screen.getByText("2 days rest")).toBeInTheDocument();
    expect(screen.getByText("at DEN")).toBeInTheDocument();
    expect(screen.getByText("Back-to-back")).toBeInTheDocument();
    const scroller = screen.getByTestId("team-next-eight-scroller");
    expect(scroller).toHaveStyle({ overflowX: "auto" });
    expect(screen.getAllByTestId("team-next-eight-game")[0]?.parentElement).toHaveStyle({ minWidth: "118px" });
  });

  it("keeps compact next-eight cards wide enough for rest labels", () => {
    render(
      <TeamNextEightStrip
        abbr="MIN"
        compact
        scheduleStatus="ready"
        upcoming={[
          {
            id: "MIN-MIL-20261223",
            date: "2026-12-23",
            opponent: "MIL",
            home: false,
            restDays: 1,
            backToBack: false,
          },
        ]}
      />,
    );
    const card = screen.getByTestId("team-next-eight-game");
    expect(card).toHaveStyle({ width: "100%" });
    expect(card.parentElement).toHaveStyle({ width: "calc((100% - 8px) / 2)" });
    expect(screen.getByText("1 day rest")).toBeInTheDocument();
    expect(screen.getByTestId("team-next-eight-scroller")).toHaveStyle({ overflowX: "auto" });
  });

  it("keeps a single compact swipe cue on the next-eight strip", () => {
    render(
      <TeamNextEightStrip
        abbr="MIN"
        compact
        scheduleStatus="ready"
        upcoming={[
          { id: "MIN-MIL-20261223", date: "2026-12-23", opponent: "MIL", home: false, restDays: 1, backToBack: false },
          { id: "MIN-OKC-20261225", date: "2026-12-25", opponent: "OKC", home: true, restDays: 1, backToBack: false },
          { id: "MIN-GSW-20261227", date: "2026-12-27", opponent: "GSW", home: false, restDays: 1, backToBack: false },
        ]}
      />,
    );
    expect(screen.getByText("Swipe →")).toBeInTheDocument();
    expect(screen.queryByText("Swipe for the rest of the slate")).toBeNull();
  });

  it("renders one team action bar with follow, calendar, share, compare, and RSS", () => {
    render(
      <TeamHubHeader
        abbr="MIN"
        fullName="Minnesota Timberwolves"
        conferenceLabel="Western Conference"
        record="20-9"
        streak="L2"
        last10="7-3"
        sharePayload={teamShare({ abbr: "MIN", name: "Minnesota Timberwolves", record: "20-9" })}
        upcoming={[]}
        scheduleStatus="ready"
      />,
    );
    expect(screen.getByTestId("team-hub-header")).toBeInTheDocument();
    expect(screen.getByTestId("team-hub-action-bar")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Follow MIN" })).toHaveStyle({ minHeight: "44px" });
    expect(screen.getByTestId("team-calendar-subscribe")).toHaveStyle({ minHeight: "44px" });
    expect(screen.getByRole("button", { name: "Share ▾" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Season compare" })).toHaveAttribute("href", "/tools/compare");
    expect(screen.getByTestId("team-rss-link")).toHaveAttribute("href", "/team/min/feed.xml");
    fireEvent.click(screen.getByRole("button", { name: "Share ▾" }));
    expect(screen.getByRole("menuitem", { name: "Copy Reddit team snapshot" })).toBeInTheDocument();
  });

  it("collapses compact team utilities into one More menu", () => {
    render(
      <TeamHubHeader
        abbr="MIN"
        fullName="Minnesota Timberwolves"
        conferenceLabel="Western Conference"
        record="20-9"
        streak="L2"
        last10="7-3"
        sharePayload={teamShare({ abbr: "MIN", name: "Minnesota Timberwolves", record: "20-9" })}
        upcoming={[]}
        scheduleStatus="ready"
        compact
      />,
    );
    expect(screen.getByRole("button", { name: "Follow MIN" })).toHaveStyle({ minHeight: "44px" });
    expect(screen.getByRole("button", { name: "More ▾" })).toHaveStyle({ minHeight: "44px" });
    expect(screen.queryByRole("button", { name: "Share ▾" })).toBeNull();
    expect(screen.queryByText("Subscribe .ics")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "More ▾" }));
    expect(screen.getByTestId("team-calendar-subscribe")).toHaveAttribute(
      "href",
      "webcal://hoopsintel.net/team/min/schedule.ics",
    );
    expect(screen.getByRole("menuitem", { name: "Season compare" })).toHaveAttribute("href", "/tools/compare");
    expect(screen.getByTestId("team-rss-link")).toHaveAttribute("href", "/team/min/feed.xml");
    expect(screen.getByRole("menuitem", { name: "Copy Reddit team snapshot" })).toBeInTheDocument();
    expect(screen.getByRole("menu", { name: "Minnesota Timberwolves utilities" })).toHaveAttribute("data-placement");
  });

  it("keeps follow buttons in sync across the mounted mobile and desktop headers", () => {
    localStorage.clear();
    render(
      <>
        <TeamFollowButton abbr="MIN" compact />
        <TeamFollowButton abbr="MIN" />
      </>,
    );
    fireEvent.click(screen.getAllByRole("button", { name: "Follow MIN" })[0]!);
    expect(screen.getAllByRole("button", { name: "Unfollow MIN" })).toHaveLength(2);
    fireEvent.click(screen.getAllByRole("button", { name: "Unfollow MIN" })[1]!);
    expect(screen.getAllByRole("button", { name: "Follow MIN" })).toHaveLength(2);
  });
});

describe("PlayerHubHeader", () => {
  it("keeps compare, share, team hub, and player health in one action bar", () => {
    render(
      <PlayerHubHeader
        name="Anthony Edwards"
        slug="anthony-edwards"
        kicker="Player profile"
        teamLine="Minnesota Timberwolves · MIN"
        teamCode="MIN"
        availability={{
          kind: "listed",
          label: "Out",
          injury: "Knee",
          asOf: "December 20, 2026",
          source: "live",
          sourceLabel: "Live ESPN",
          healthHref: "/player-health?team=MIN",
        }}
        season={{
          pts: 27.1,
          reb: 5.4,
          ast: 4.2,
          stl: null,
          blk: null,
          to: null,
          min: null,
          fg: null,
          tp: null,
          ft: null,
          gp: null,
          pf: null,
        }}
        showCompare
        showTeamHub
        healthHref="/player-health?team=MIN"
        sharePayload={playerShare({ name: "Anthony Edwards", slug: "anthony-edwards", team: "MIN" })}
      />,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Anthony Edwards" })).toBeInTheDocument();
    expect(screen.getByTestId("player-injury-badge")).toHaveTextContent("Out");
    expect(screen.getByTestId("player-hub-season-line")).toHaveTextContent("27.1");
    expect(screen.getByTestId("player-compare-cta")).toHaveAttribute("href", "/tools/compare?a=anthony-edwards");
    expect(screen.getByRole("link", { name: "Team hub · MIN" })).toHaveAttribute("href", "/team/min");
    expect(screen.getByRole("link", { name: "Player health" })).toHaveAttribute("href", "/player-health?team=MIN");
    expect(screen.getByRole("button", { name: "Share ▾" })).toHaveStyle({ minHeight: "44px" });
    expect(screen.queryByText("Share Card")).toBeNull();
  });
});
