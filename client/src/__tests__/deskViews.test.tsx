import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PlayerDeskView } from "../components/PlayerDeskPanel";
import { TeamDeskView } from "../components/TeamDeskPanel";
import { buildPlayerDeskModel } from "../lib/playerDeskTake";
import { buildTeamDeskModel } from "../lib/teamDesk";
import type { PlayerGameLine } from "../lib/playerForm";

describe("desk views", () => {
  it("shows the player chart as text as well as a drawing", () => {
    const games: PlayerGameLine[] = [1, 2, 3, 4].map((day) => ({
      date: `2026-12-0${day}`,
      opponent: "BOS",
      home: false,
      result: "W",
      pts: 20 + day,
      reb: 8,
      ast: 4,
    }));
    const model = buildPlayerDeskModel({
      name: "Jayson Tatum",
      pulse: { rank: 4, trend: "stable", keyStats: "27 PTS", note: "A steady night." },
      injury: null,
      formStatus: "ready",
      games,
      formSeasonLabel: "2026-27",
      seasonStatus: "ready",
      season: {
        pts: 27,
        reb: 8,
        ast: 4,
        stl: null,
        blk: null,
        to: null,
        min: null,
        fg: null,
        tp: null,
        ft: null,
        gp: 20,
        pf: null,
      },
      seasonLabel: "2026-27",
    });
    render(<PlayerDeskView model={model} testId="player-desk-take-wide" />);
    expect(screen.getByRole("heading", { name: "Desk take" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /points/i })).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Season" })).toBeInTheDocument();
    expect(screen.getByText("Game")).toBeInTheDocument();
    expect(screen.getByText("Season average")).toBeInTheDocument();
    const summary = screen.getByText(/Game log/);
    expect(summary).toHaveStyle({ minHeight: "44px" });
    expect(screen.getByTestId("player-desk-take-wide").textContent).not.toMatch(/odds|moneyline|wager/i);
  });

  it("shows an empty injury wire and a 44px picture link", () => {
    const model = buildTeamDeskModel({
      name: "San Antonio Spurs",
      abbr: "SAS",
      edition: { wins: 22, losses: 5, rank: 1, conf: "west", streak: "W5", last10: "9-1" },
      arcStatus: "loading",
      arcGames: [],
      arcSeasonLabel: null,
      slateStatus: "loading",
      boardStatus: "loading",
      difficulty: null,
      picture: null,
      injuries: [],
    });
    render(<TeamDeskView model={model} testId="team-desk-take-phone" />);
    expect(screen.getByRole("heading", { name: "Injury wire" })).toBeInTheDocument();
    expect(screen.getByText(/does not list anyone/)).toBeInTheDocument();
    expect(screen.getByText(/Checking standings and the remaining slate/)).toBeInTheDocument();
    expect(screen.queryByRole("img")).toBeNull();
  });
});
