import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MorningCoffeePanel } from "../components/MorningCoffee";
import { buildMorningCoffee, type MorningCoffeeModel } from "../lib/morningRecap";
import { gameResults } from "../lib/pulseData";

const MODEL: MorningCoffeeModel = buildMorningCoffee({
  date: "December 16, 2026",
  edition: "Vol. 2026 · No. 322",
  results: [
    {
      awayTeam: "SAS",
      homeTeam: "CLE",
      awayScore: 117,
      homeScore: 113,
      gameId: "SAS-CLE-20261215",
      topPerformer: "Victor Wembanyama",
      topLine: "39 PTS · 12 REB",
    },
  ],
  pulse: [
    {
      rank: 1,
      player: "Victor Wembanyama",
      team: "SAS",
      keyStats: "39 PTS · 12 REB",
      note: "A 39-point night.",
    },
  ],
  leaders: [
    {
      category: "Points",
      player: "Victor Wembanyama",
      team: "SAS",
      value: "39",
      context: "Wembanyama's slate-high 39 points.",
    },
  ],
  previews: [
    {
      awayTeam: "LAL",
      homeTeam: "MIN",
      awayRecord: "19-6",
      homeRecord: "20-7",
      time: "9:30 PM ET",
      tv: "ESPN",
      storyline: "The West's top two records meet at Target Center.",
      featured: true,
      gameId: "LAL-MIN-20261216",
    },
  ],
});

describe("morning coffee panel", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    Reflect.deleteProperty(navigator, "share");
  });

  it("shows the final, the standout line, the slate leader, and a one-line watch reason", () => {
    render(<MorningCoffeePanel model={MODEL} />);
    expect(screen.getByRole("region", { name: "Last night in 90 seconds" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /SAS 117/ })).toHaveAttribute("href", "/game/SAS-CLE-20261215");
    expect(screen.getByRole("link", { name: /39 PTS · 12 REB/ })).toHaveAttribute("href", "/player/victor-wembanyama");
    expect(screen.getByText("Wembanyama's slate-high 39 points.")).toBeInTheDocument();
    const watch = screen.getByTestId("watch-list-game");
    expect(watch).toHaveTextContent("LAL at MIN");
    expect(watch).toHaveTextContent("The West's top two records meet at Target Center.");
    expect(watch).not.toHaveTextContent(/spread|-1\.5/);
    expect(screen.getByRole("link", { name: "Full slate" })).toHaveAttribute("href", "/tonight");
  });

  it("holds the empty edition without filling in a score", () => {
    render(
      <MorningCoffeePanel
        model={buildMorningCoffee({ date: "August 1, 2026", results: [], pulse: [], leaders: [], previews: [] })}
      />,
    );
    expect(screen.getByText("No finals in this edition.")).toBeInTheDocument();
    expect(screen.getByText("No standout — this edition has no final to hang one on.")).toBeInTheDocument();
    expect(screen.getByText("This edition did not publish a slate leader.")).toBeInTheDocument();
    expect(screen.getByText("No games on tonight's slate.")).toBeInTheDocument();
  });

  it("shares with the Web Share API and copies the link when sharing is missing", async () => {
    const user = userEvent.setup();
    const share = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "share", { configurable: true, value: share });
    const { unmount } = render(<MorningCoffeePanel model={MODEL} />);
    await user.click(screen.getByTestId("recap-share"));
    expect(share).toHaveBeenCalledWith({
      title: "Last night in 90 seconds",
      text: MODEL.shareText,
      url: "https://hoopsintel.net/",
    });
    expect(MODEL.shareText).toContain("SAS 117, CLE 113");
    expect(MODEL.shareText).not.toMatch(/-1\.5|spread/);

    unmount();
    Reflect.deleteProperty(navigator, "share");
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    render(<MorningCoffeePanel model={MODEL} />);
    await user.click(screen.getByTestId("recap-share"));
    expect(writeText).toHaveBeenCalledWith("https://hoopsintel.net/");
    expect(screen.getByText("Link copied.")).toBeInTheDocument();
  });

  it("leaves the share sheet alone when the reader cancels", async () => {
    const user = userEvent.setup();
    const share = vi.fn().mockRejectedValue(new DOMException("The user aborted a request.", "AbortError"));
    const writeText = vi.fn();
    Object.defineProperty(navigator, "share", { configurable: true, value: share });
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    render(<MorningCoffeePanel model={MODEL} />);
    await user.click(screen.getByTestId("recap-share"));
    expect(writeText).not.toHaveBeenCalled();
    expect(screen.queryByText("Link copied.")).not.toBeInTheDocument();
  });

  it("gives each mounted digest field its own id", () => {
    const { container } = render(
      <>
        <MorningCoffeePanel model={MODEL} />
        <MorningCoffeePanel model={MODEL} />
      </>,
    );
    const inputs = [...container.querySelectorAll("input[type='email']")];
    const labels = [...container.querySelectorAll("label")];
    expect(inputs).toHaveLength(2);
    expect(new Set(inputs.map((input) => input.id)).size).toBe(2);
    expect(labels[0]?.getAttribute("for")).toBe(inputs[0]?.id);
    expect(labels[1]?.getAttribute("for")).toBe(inputs[1]?.id);
    expect(labels[0]?.getAttribute("for")).not.toBe(labels[1]?.getAttribute("for"));
  });

  it("does not send or store a digest address", async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const setItem = vi.spyOn(window.localStorage, "setItem");
    render(<MorningCoffeePanel model={MODEL} />);
    expect(screen.getByText("Coming soon")).toBeInTheDocument();
    expect(screen.getByText(/does not send or save an address/)).toBeInTheDocument();
    await user.type(screen.getByLabelText("Email address"), "fan@example.com");
    await user.click(screen.getByRole("button", { name: "Get the digest" }));
    expect(fetchMock).not.toHaveBeenCalled();
    expect(setItem).not.toHaveBeenCalled();
    expect(screen.getByRole("status")).toHaveTextContent("The morning digest is coming soon.");
    expect(screen.getByLabelText("Email address")).toHaveValue("");
  });

  it("renders the committed edition's finals when the desk mounts them", async () => {
    const { default: MorningCoffee } = await import("../components/MorningCoffee");
    render(<MorningCoffee />);
    expect(screen.getByRole("region", { name: "Last night in 90 seconds" })).toBeInTheDocument();
    if (gameResults.length === 0) {
      expect(screen.getByText("No finals in this edition.")).toBeInTheDocument();
      return;
    }
    const first = gameResults[0]!;
    expect(screen.getByRole("link", { name: new RegExp(`${first.awayTeam} ${first.awayScore}`) })).toHaveAttribute(
      "href",
      `/game/${first.gameId}`,
    );
  });
});
