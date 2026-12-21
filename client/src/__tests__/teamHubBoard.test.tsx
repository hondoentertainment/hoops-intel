import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TeamCalendarLinks, TeamFollowLinks, TeamHubBoard } from "../components/TeamHubBoard";
import { getGameCenterById } from "../lib/gameCenter";
import { gamePreviews } from "../lib/pulseData";

describe("TeamHubBoard", () => {
  it("links upcoming games only when a Game Center page exists", () => {
    const preview = gamePreviews.find((game) => game.gameId);
    expect(preview?.gameId).toBeTruthy();
    expect(getGameCenterById(preview!.gameId!)).toBeTruthy();
    expect(getGameCenterById("PHX-MIN-20990101")).toBeNull();

    render(
      <TeamHubBoard
        abbr="BOS"
        scheduleStatus="ready"
        resultsStatus="ready"
        recent={[]}
        upcoming={[
          {
            id: preview!.gameId!,
            date: "2026-12-20",
            opponent: preview!.awayTeam === "BOS" ? preview!.homeTeam : preview!.awayTeam,
            home: preview!.homeTeam === "BOS",
            restDays: 1,
            backToBack: false,
          },
          {
            id: "PHX-MIN-20990101",
            date: "2026-12-21",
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
    expect(rows[0]).toHaveAttribute("href", `/game/${preview!.gameId}`);
    expect(rows[1]?.tagName).toBe("DIV");
    expect(rows[1]).not.toHaveAttribute("href");
  });

  it("offers subscribe and download calendar actions with 44px targets", () => {
    render(<TeamFollowLinks abbr="MIN" fullName="Minnesota Timberwolves" />);
    const subscribe = screen.getByTestId("team-calendar-subscribe");
    const download = screen.getByTestId("team-calendar-download");
    expect(subscribe).toHaveAttribute("href", "webcal://hoopsintel.net/team/min/schedule.ics");
    expect(download).toHaveAttribute("href", "https://hoopsintel.net/team/min/schedule.ics");
    expect(subscribe).toHaveTextContent("Subscribe (.ics)");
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
});
