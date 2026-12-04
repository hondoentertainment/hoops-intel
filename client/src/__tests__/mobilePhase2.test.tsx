import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import MobilePulse from "../components/mobile/MobilePulse";
import MobileGame from "../components/mobile/MobileGame";
import type { GameCenterResponse } from "../lib/gameCenter";
import { pulseBoardRows, type PulseBoardSource } from "../lib/mobileDesk";
import type { PlayerTrend } from "../lib/pulseHistory";

const ROWS: PulseBoardSource[] = [
  {
    rank: 1,
    player: "Grace Hopper",
    team: "SAS",
    teamRecord: "12-1",
    indexScore: 98.4,
    trend: "up",
    keyStats: "35 PTS · 9 REB · 6 AST",
    note: "Fixture lead note.",
  },
  {
    rank: 2,
    player: "Ada Lovelace",
    team: "POR",
    teamRecord: "10-3",
    indexScore: 91.2,
    trend: "flat",
    keyStats: "22 PTS · 8 REB · 4 AST",
    note: "Fixture second note.",
  },
];

const TRENDS: PlayerTrend[] = [
  {
    player: "Grace Hopper",
    team: "SAS",
    currentRank: 1,
    currentScore: 98.4,
    weeklyChange: -2,
    history: [
      { date: "2026-12-04", rank: 1, score: 98.4 },
      { date: "2026-12-03", rank: 3, score: 90 },
    ],
  },
];

function gameFixture(status: GameCenterResponse["status"]): GameCenterResponse {
  return {
    gameId: "AAA-BBB-20261204",
    source: status === "final" ? "pulse-result" : "preview",
    status,
    date: "December 4, 2026",
    time: status === "preview" ? "7:00 PM ET" : undefined,
    tv: status === "preview" ? "Prime Video" : undefined,
    home: { abbr: "BBB", fullName: "Home", record: "10-5", score: status === "final" ? 110 : null },
    away: { abbr: "AAA", fullName: "Away", record: "12-3", score: status === "final" ? 99 : null },
    title: "AAA at BBB",
    subtitle: status === "preview" ? "Guard matchup on the fixture" : "AAA at BBB — Final",
    whyItMatters: "The fixture storyline explains why the game is on the desk without inventing a second slate.",
    topPerformer: status === "final" ? "Grace Hopper" : undefined,
    topLine: status === "final" ? "35 PTS · 9 REB · 6 AST · +12" : undefined,
    recap: status === "final" ? "Home closed it. The box is the fixture, not a live slate." : undefined,
    betting: status === "preview" ? { spread: "AAA -3.5", openingSpread: "AAA -3.0", overUnder: "220.5" } : undefined,
    injuries: [],
    relatedPlayers: [],
    relatedTeams: ["AAA", "BBB"],
    relatedStories: [],
    insights: [],
    updatedAt: "December 4, 2026",
    meta: {
      contractVersion: 1,
      generatedAt: "December 4, 2026",
      fallbackUsed: true,
      stale: false,
      sourceLabel: "Fixture",
    },
  };
}

describe("mobile pulse screen", () => {
  it("switches Today, Movers, and History without reading the live slate", () => {
    render(
      <MobilePulse
        kicker="PULSE INDEX · DEC 4 · NO. 1"
        rows={pulseBoardRows(ROWS)}
        risers={TRENDS}
        fallers={[]}
        trends={TRENDS}
        showMyPulse={false}
        onSetMyPulse={() => undefined}
      />,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Who mattered last night" })).toBeInTheDocument();
    expect(screen.getByTestId("mobile-pulse-lead")).toHaveTextContent("Grace Hopper");
    expect(screen.getByText("98.4")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: "Movers" }));
    expect(screen.getByRole("tab", { name: "Movers" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("No drops in the recent window.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: "History" }));
    expect(screen.getByRole("tab", { name: "Rank" })).toHaveAttribute("aria-selected", "true");
    fireEvent.click(screen.getByRole("tab", { name: "Score" }));
    expect(screen.getByRole("tab", { name: "Score" })).toHaveAttribute("aria-selected", "true");
  });
});

describe("mobile game screen", () => {
  it("shows a final scoreboard and a preview line from the passed game only", () => {
    const { unmount } = render(
      <MobileGame game={gameFixture("final")} leaders={[{ name: "Grace Hopper", team: "SAS", line: "35 PTS · 9 REB · 6 AST", plusMinus: "+12", href: "/player/grace-hopper" }]} />,
    );
    expect(screen.getByTestId("mobile-game-score")).toHaveTextContent("99");
    expect(screen.getByTestId("mobile-game-score")).toHaveTextContent("110");
    expect(screen.getByRole("link", { name: "Scores" })).toHaveAttribute("href", "/scores");
    expect(screen.getByText("Grace Hopper")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: "Leaders" }));
    expect(screen.getByRole("tab", { name: "Leaders" })).toHaveAttribute("aria-selected", "true");
    fireEvent.click(screen.getByRole("tab", { name: "Pick ’Em & lines" }));
    expect(screen.getByText("No line is stored on this game.")).toBeInTheDocument();
    unmount();

    render(<MobileGame game={gameFixture("preview")} leaders={[]} />);
    expect(screen.getByText("Preview")).toBeInTheDocument();
    expect(screen.getByText("Box score posts after the final.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: "Pick ’Em & lines" }));
    expect(screen.getByText("AAA -3.5")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Make your pick" })).toHaveAttribute("href", "/pick-em");
  });
});
