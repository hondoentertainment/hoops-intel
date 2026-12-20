import { fireEvent, render, renderHook, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { GameNarrativeView, useGameNarrative } from "../components/GameNarrative";
import { buildGameStory, type GameStoryResult } from "../lib/gameNarrative";
import MobileGame from "../components/mobile/MobileGame";
import type { GameCenterResponse } from "../lib/gameCenter";

function storyWithLongRun() {
  const texts = ["Layup", "Jumper", "Free throw 1 of 2", "Free throw 2 of 2", "Three point jumper"];
  const scores = [2, 4, 5, 6, 9];
  return buildGameStory({
    away: "SAS",
    home: "CLE",
    winProbFieldPresent: true,
    winProbReadable: true,
    periods: [{ period: 1, away: 9, home: 0 }],
    plays: scores.map((awayScore, index) => ({
      id: String(index + 1),
      sequence: index + 1,
      period: 1,
      clock: `1${index}:00`,
      text: texts[index] ?? "",
      awayScore,
      homeScore: 0,
      homeWinPct: 0.4 - index * 0.05,
      tiePct: 0,
    })),
  })!;
}

describe("GameNarrativeView", () => {
  it("shows an upcoming state with no chart and no percentage", () => {
    render(<GameNarrativeView state={{ phase: "upcoming", away: "LAL", home: "MIN", time: "9:30 PM ET" }} />);
    const story = screen.getByTestId("game-story");
    expect(story).toHaveTextContent("Tip is 9:30 PM ET.");
    expect(story).toHaveTextContent("Nothing is charted before a play is posted.");
    expect(story).not.toHaveTextContent("%");
    expect(screen.queryByTestId("game-story-win-chart")).not.toBeInTheDocument();
    expect(screen.queryByTestId("game-story-margin-chart")).not.toBeInTheDocument();
  });

  it("shows the run, the win-probability line, and a 44px control for the rest of the plays", () => {
    const story = storyWithLongRun();
    render(<GameNarrativeView state={{ phase: "ready", status: "final", story }} />);
    expect(screen.getByRole("heading", { name: "How the game turned" })).toBeInTheDocument();
    expect(screen.getByText("Final")).toBeInTheDocument();
    expect(screen.getByTestId("game-story-win-chart")).toBeInTheDocument();
    expect(screen.getByTestId("game-story-run")).toHaveTextContent("SAS had a 9-point run");
    expect(screen.getByText("Layup")).toBeInTheDocument();
    expect(screen.queryByText("Three point jumper")).not.toBeInTheDocument();
    const button = screen.getByRole("button", { name: "Show all 5 scoring plays" });
    expect(button.className).toContain("min-h-11");
    fireEvent.click(button);
    expect(screen.getByText("Three point jumper")).toBeInTheDocument();
    expect(screen.getByText(/does not calculate a win probability of its own/)).toBeInTheDocument();
    expect(screen.getByTestId("game-story").textContent ?? "").not.toMatch(/odds|spread|wager/i);
  });

  it("offers the share kit on a ready turning-point card when a game id is present", () => {
    const story = storyWithLongRun();
    render(<GameNarrativeView state={{ phase: "ready", status: "final", story }} gameId="SAS-CLE-20261219" />);
    expect(screen.getByTestId("share-kit")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Share how this game turned" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Copy Reddit table" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Copy for X" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Download PNG" })).toBeInTheDocument();
  });

  it("shows the quarter-score limitation when play-by-play is missing", () => {
    const story = buildGameStory({
      away: "SAS",
      home: "CLE",
      winProbFieldPresent: false,
      periods: [
        { period: 1, away: 20, home: 30 },
        { period: 2, away: 30, home: 10 },
      ],
      plays: [],
    })!;
    render(<GameNarrativeView state={{ phase: "ready", status: "final", story }} />);
    expect(screen.getByText(/These notes use the quarter scores only/)).toBeInTheDocument();
    expect(screen.getByTestId("game-story-quarters")).toHaveTextContent("Q2");
    expect(screen.queryByTestId("game-story-win-chart")).not.toBeInTheDocument();
    expect(screen.queryByTestId("game-story-margin-chart")).not.toBeInTheDocument();
  });

  it("marks a live game and says the figures update", () => {
    const story = storyWithLongRun();
    render(<GameNarrativeView state={{ phase: "ready", status: "live", story }} />);
    expect(screen.getByText("Live")).toBeInTheDocument();
    expect(screen.getByText(/Figures update from ESPN while this page is open/)).toBeInTheDocument();
  });

  it("shows the holding copy when ESPN has no feed", () => {
    render(<GameNarrativeView state={{ phase: "holding", message: "ESPN has not posted plays or quarter scores yet." }} />);
    expect(screen.getByTestId("game-story-holding")).toHaveTextContent("has not posted plays");
  });
});

describe("useGameNarrative", () => {
  it("does not load a preview", () => {
    const load = vi.fn();
    const { result } = renderHook(() => useGameNarrative({
      gameId: "LAL-MIN-20261216",
      status: "preview",
      away: "LAL",
      home: "MIN",
      time: "9:30 PM ET",
    }, load));
    expect(result.current.phase).toBe("upcoming");
    expect(load).not.toHaveBeenCalled();
  });

  it("loads a final and keeps the story", async () => {
    const story = storyWithLongRun();
    const load = vi.fn(async (): Promise<GameStoryResult> => ({ kind: "story", story }));
    const { result } = renderHook(() => useGameNarrative({
      gameId: "SAS-CLE-20261215",
      status: "final",
      away: "SAS",
      home: "CLE",
    }, load));
    await waitFor(() => expect(result.current.phase).toBe("ready"));
    expect(load).toHaveBeenCalled();
    if (result.current.phase !== "ready") return;
    expect(result.current.story.runs[0]?.points).toBe(9);
  });
});

describe("mobile game story slot", () => {
  it("renders the story on the recap tab when the page passes one", () => {
    const game = {
      gameId: "SAS-CLE-20261215",
      source: "pulse-result",
      status: "final",
      date: "December 15, 2026",
      home: { abbr: "CLE", score: 113 },
      away: { abbr: "SAS", score: 117 },
      title: "SAS at CLE — Final",
      subtitle: "Final",
      whyItMatters: "The recap stays the recap.",
      injuries: [],
      relatedPlayers: [],
      relatedTeams: ["SAS", "CLE"],
      relatedStories: [],
      insights: [],
      updatedAt: "December 16, 2026",
      meta: { contractVersion: 1, generatedAt: "December 16, 2026", fallbackUsed: true, stale: false, sourceLabel: "Fixture" },
    } satisfies GameCenterResponse;
    render(
      <MobileGame
        game={game}
        leaders={[]}
        narrative={{ phase: "upcoming", away: "SAS", home: "CLE", time: "7:00 PM ET" }}
      />,
    );
    expect(screen.getByTestId("game-story")).toHaveTextContent("Nothing is charted before a play is posted.");
    expect(screen.getByRole("tab", { name: "Recap" })).toBeInTheDocument();
  });
});
