import { describe, expect, it } from "vitest";
import {
  compactCountingLine,
  editionBoxCoversGame,
  editionChipLabel,
  editionNumber,
  editionStandingLines,
  editionStories,
  finalScoreChips,
  finalsPagerLabel,
  gameStatusLabel,
  leadersForMatchup,
  lineFacts,
  mobileMastheadKicker,
  phoneConferenceRows,
  phoneCutLabel,
  phonePulseCard,
  pulseBoardRows,
  pulseIndexKicker,
  scoreLeaderLine,
  scoreWinner,
  shortSlateDate,
  splitRecap,
  splitStatLine,
  teamNickname,
  tonightScoreChips,
} from "../lib/mobileDesk";
import { zoneForSeed } from "../lib/standings";
import { pulseEdition } from "../lib/pulseData";

const LONG_RECAP =
  "Cooper Flagg delivered arguably the most complete rookie box score in decades on a night that ran long enough to force the desk to clip the first sentence. Dallas closed it on the road.";

/** Fixed slate. Daily edition commits must not be able to change these expectations. */
const FINALS = Array.from({ length: 11 }, (_, index) => ({
  homeTeam: "PHX",
  homeScore: index === 0 ? 109 : 120,
  awayTeam: "DAL",
  awayScore: index === 0 ? 113 : 100,
  status: "final" as const,
  topPerformer: index === 0 ? "Cooper Flagg" : "Devin Booker",
  topLine: "34 PTS · 7 REB · 8 AST · 5 STL · 4 BLK",
  recap: LONG_RECAP,
  gameId: `DAL-PHX-20261127`,
}));

const TONIGHT = [
  {
    homeTeam: "SAS",
    awayTeam: "BOS",
    time: "4:00 PM ET",
    gameId: "BOS-SAS-20261129",
  },
];

const WEST = [
  { rank: 1, team: "SAS", wins: 16, losses: 4, pct: ".800", gb: "—", streak: "W1", last10: "10-0", conf: "west" as const },
];
const EAST = [
  { rank: 1, team: "BOS", wins: 12, losses: 7, pct: ".632", gb: "—", streak: "L1", last10: "6-4", conf: "east" as const },
];

describe("mobile desk copy", () => {
  it("formats the masthead kicker from the edition date and number", () => {
    expect(editionNumber("Vol. 2026 · No. 305")).toBe("305");
    expect(mobileMastheadKicker("November 28, 2026", "Vol. 2026 · No. 305")).toBe("SAT · NOV 28 · NO. 305");
    expect(mobileMastheadKicker(pulseEdition.date, pulseEdition.edition)).toMatch(/NO\.\s*\d+/);
  });

  it("builds last-night chips and a finals pager from the edition slate", () => {
    const chips = finalScoreChips(FINALS);
    expect(chips).toHaveLength(FINALS.length);
    expect(chips[0]?.href).toBe(`/game/${FINALS[0]?.gameId}`);
    expect(chips[0]?.winner).toBe("away");
    expect(chips[1]?.winner).toBe("home");
    expect(finalsPagerLabel(FINALS)).toMatch(/Nov 27 · 11 finals/);
    const tonight = tonightScoreChips(TONIGHT);
    expect(tonight.length).toBeGreaterThan(0);
    expect(tonight[0]?.caption).toMatch(/^\d{1,2}:\d{2}$/);
    expect(tonight[0]?.caption).toBe("4:00");
  });

  it("clips edition stories to a numbered recap", () => {
    const stories = editionStories(FINALS, 3);
    expect(stories.map((story) => story.indexLabel)).toEqual(["01", "02", "03"]);
    expect(stories[0]?.meta).toMatch(/^FINAL · /);
    expect(stories[0]?.meta).toBe("FINAL · DAL 113, PHX 109");
    expect(stories[0]?.title.length).toBeLessThanOrEqual(90);
    expect(stories[0]?.title.endsWith("…")).toBe(true);
    expect(stories[0]?.href).toContain("/game/");
  });

  it("keeps pulse stat lines and standings nicknames short enough for a phone row", () => {
    expect(compactCountingLine("34 PTS · 7 REB · 8 AST · 5 STL · 4 BLK")).toBe("34 PTS · 7 REB · 8 AST");
    expect(scoreLeaderLine(FINALS[0]!)).toMatch(/Flagg/);
    expect(scoreLeaderLine(FINALS[0]!)).toBe("Flagg · 34 PTS 7 REB 8 AST");
    expect(teamNickname("SAS")).toBe("Spurs");
    expect(teamNickname("POR")).toBe("Blazers");
    const lines = editionStandingLines(WEST, EAST);
    expect(lines.filter((row) => row.conf === "west").length).toBeGreaterThan(0);
    expect(lines.filter((row) => row.conf === "east").length).toBeGreaterThan(0);
    expect(lines[0]?.record).toMatch(/^\d+-\d+$/);
    expect(lines[0]?.record).toBe("16-4");
    expect(lines[0]?.name).toBe("Spurs");
  });
});

const PULSE_FIXTURE = [
  {
    rank: 2,
    player: "Ada Lovelace",
    team: "POR",
    teamRecord: "10-3",
    indexScore: 91.2,
    trend: "down",
    keyStats: "22 PTS · 8 REB · 4 AST",
    note: "Second.",
  },
  {
    rank: 1,
    player: "Grace Hopper",
    team: "SAS",
    teamRecord: "12-1",
    indexScore: 98.4,
    trend: "up",
    keyStats: "35 PTS · 9 REB · 6 AST · 2 STL · +18",
    note: "First on the fixture slate.",
  },
];

describe("mobile pulse and game copy", () => {
  it("builds a phone pulse board from counting lines, not a hardcoded night", () => {
    expect(pulseIndexKicker("December 4, 2026", "Vol. 2026 · No. 311")).toBe("PULSE INDEX · DEC 4 · NO. 311");
    expect(pulseIndexKicker(pulseEdition.date, pulseEdition.edition)).toMatch(/^PULSE INDEX · [A-Z]{3} \d+ · NO\. \d+$/);
    const board = pulseBoardRows(PULSE_FIXTURE);
    expect(board.map((row) => row.rank)).toEqual([1, 2]);
    expect(board[0]?.stats.map((stat) => stat.label)).toEqual(["PTS", "REB", "AST", "STL"]);
    expect(board[0]?.plusMinus).toBe("+18");
    expect(board[0]?.line).toBe("35 PTS · 9 REB · 6 AST");
    expect(board[0]?.href).toContain("/player/");
    expect(board[1]?.trend).toBe("down");
    expect(splitStatLine("18 PTS off the bench").stats).toEqual([]);
  });

  it("keeps Pulse box lines on the edition final and off every other game", () => {
    const otherNight = leadersForMatchup(["SAS", "GSW"], PULSE_FIXTURE, {
      name: "Other Player",
      line: "10 PTS · 2 REB",
    });
    expect(otherNight.map((leader) => leader.name)).toEqual(["Other Player"]);
    expect(otherNight[0]?.line).toBe("10 PTS · 2 REB");
    expect(otherNight[0]?.team).toBe("");

    const sameSlate = leadersForMatchup(["SAS", "GSW"], PULSE_FIXTURE, {
      name: "Grace Hopper",
      line: "35 PTS · 9 REB · 6 AST · 2 STL · +18",
    }, true);
    expect(sameSlate.map((leader) => leader.name)).toEqual(["Grace Hopper"]);
    expect(sameSlate[0]?.plusMinus).toBe("+18");
    expect(sameSlate.some((leader) => leader.team === "POR")).toBe(false);

    const bothTeams = leadersForMatchup(["SAS", "POR"], PULSE_FIXTURE, undefined, true);
    expect(bothTeams.map((leader) => leader.name)).toEqual(["Grace Hopper", "Ada Lovelace"]);
    const preview = leadersForMatchup(["SAS", "POR"], PULSE_FIXTURE);
    expect(preview).toEqual([]);
    expect(editionBoxCoversGame("PHI-ATL-20261204", "preview", [{ gameId: "PHI-ATL-20261204" }])).toBe(false);
    expect(editionBoxCoversGame("WAS-MIA-20261203", "final", [{ gameId: "WAS-MIA-20261203" }])).toBe(true);
    expect(editionBoxCoversGame("MIA-BOS-20260401", "final", [{ gameId: "WAS-MIA-20261203" }])).toBe(false);
    expect(lineFacts({ spread: "PHI -5.0", openingSpread: "PHI -4.5", overUnder: "224.5" })).toEqual([
      { label: "Spread", value: "PHI -5.0" },
      { label: "Opened", value: "PHI -4.5" },
      { label: "Total", value: "224.5" },
    ]);
    expect(lineFacts({})).toEqual([]);
    expect(scoreWinner(85, 123)).toBe("home");
    expect(scoreWinner(null, null)).toBe("none");
    expect(gameStatusLabel("preview")).toBe("Preview");
    expect(shortSlateDate("December 4, 2026")).toMatch(/^Fri, Dec 4$/);
    expect(editionChipLabel("December 4, 2026")).toBe("Dec 4 edition");
    const recap = splitRecap("Spurs run it out. Castle scored 32. Wembanyama anchored both ends.");
    expect(recap.headline).toBe("Spurs run it out.");
    expect(recap.body).toContain("Castle scored 32.");
  });
});

const PHONE_CONF = ["SAS", "LAL", "HOU", "POR", "MIN", "MEM", "GSW", "OKC", "DEN", "DAL", "PHX", "NOP", "LAC", "SAC", "UTA"];

describe("phone standings and player cards", () => {
  it("fits a conference into seed order with playoff and play-in cuts", () => {
    const rows = phoneConferenceRows(
      PHONE_CONF.map((team, index) => ({
        seed: index + 1,
        team,
        wins: 15 - index,
        losses: index,
        gb: index === 0 ? "—" : String(index),
        last10: "8-2",
        streak: index % 2 ? "L1" : "W3",
        zone: zoneForSeed(index + 1),
      })),
    );
    expect(rows).toHaveLength(15);
    expect(rows.map((row) => row.seed)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);
    expect(rows[0]).toMatchObject({ abbr: "SAS", name: "Spurs", record: "15-0", gb: "—", last10: "8-2", streak: "W3" });
    expect(rows[3]?.name).toBe("Blazers");
    expect(rows.filter((row) => row.cutAfter === "playoff").map((row) => row.seed)).toEqual([6]);
    expect(rows.filter((row) => row.cutAfter === "play-in").map((row) => row.seed)).toEqual([10]);
    expect(phoneCutLabel("playoff")).toBe("Playoff cut");
    expect(phoneCutLabel("play-in")).toBe("Play-in cut");
    expect(rows[0]?.href).toBe("/team/sas");
  });

  it("builds a pulse card only from a substantive counting line", () => {
    expect(phonePulseCard(null)).toBeNull();
    expect(phonePulseCard({ rank: 4, indexScore: 70, keyStats: "", note: "Context only." })).toBeNull();
    expect(phonePulseCard({ rank: 4, indexScore: 70, keyStats: "10 PTS", note: "" })).toBeNull();
    const card = phonePulseCard({
      rank: 1,
      indexScore: 98.5,
      trend: "up",
      keyStats: "35 PTS · 14 REB · 1 AST · 0 STL · 3 BLK · 4 3PM",
      note: "Fixture note.",
    });
    expect(card?.score).toBe("98.5");
    expect(card?.rank).toBe(1);
    expect(card?.trend).toBe("up");
    expect(card?.stats.map((stat) => stat.label)).toEqual(["PTS", "REB", "AST", "STL", "BLK", "3PM"]);
    expect(card?.note).toBe("Fixture note.");
  });
});
