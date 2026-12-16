import { describe, expect, it } from "vitest";
import {
  buildMorningCoffee,
  deskSentence,
  escapeSvg,
  renderRecapCardSvg,
  standoutPerformance,
  tonightWatchList,
  topResults,
  type PreviewInput,
  type PulseInput,
  type ResultInput,
} from "../lib/morningRecap";

const FINALS: ResultInput[] = [
  {
    awayTeam: "SAS",
    homeTeam: "CLE",
    awayScore: 117,
    homeScore: 113,
    gameId: "SAS-CLE-20261215",
    topPerformer: "Victor Wembanyama",
    topLine: "39 PTS · 12 REB",
  },
  {
    awayTeam: "DEN",
    homeTeam: "POR",
    awayScore: 120,
    homeScore: 111,
    gameId: "DEN-POR-20261215",
    topPerformer: "Nikola Jokic",
    topLine: "30 PTS · 6 AST",
  },
  {
    awayTeam: "NYK",
    homeTeam: "BOS",
    awayScore: 99,
    homeScore: 101,
    gameId: "not-a-real-id",
  },
];

const PULSE: PulseInput[] = [
  {
    rank: 1,
    player: "Victor Wembanyama",
    team: "SAS",
    keyStats: "39 PTS · 12 REB · 1 AST",
    note: "Wembanyama's 39-point, 12-rebound night led the slate. The next sentence stays off the card.",
  },
];

const PREVIEWS: PreviewInput[] = [
  {
    awayTeam: "MIA",
    homeTeam: "MEM",
    awayRecord: "17-8",
    homeRecord: "18-9",
    time: "8:00 PM ET",
    tv: "Local",
    storyline: "Two hot teams meet at FedExForum.",
    featured: false,
    gameId: "MIA-MEM-20261216",
  },
  {
    awayTeam: "WAS",
    homeTeam: "BOS",
    awayRecord: "9-17",
    homeRecord: "18-8",
    time: "7:00 PM ET",
    tv: "ESPN",
    storyline: "Boston hosts Washington in the early window.",
    featured: false,
    gameId: "WAS-BOS-20261216",
  },
  {
    awayTeam: "LAL",
    homeTeam: "MIN",
    awayRecord: "19-6",
    homeRecord: "20-7",
    time: "9:30 PM ET",
    tv: "ESPN",
    storyline: "The spread opened MIN -1.5. The night's marquee pits the West's top two records against each other.",
    prediction: "MIN wins 118-114",
    spread: "MIN -1.5",
    featured: true,
    gameId: "LAL-MIN-20261216",
  } as PreviewInput,
  {
    awayTeam: "MIL",
    homeTeam: "HOU",
    time: "8:30 PM ET",
    tv: "League Pass",
    storyline: "Houston hosts Milwaukee.",
    gameId: "MIL-HOU-20261216",
  },
  {
    awayTeam: "SAC",
    homeTeam: "OKC",
    time: "8:00 PM ET",
    tv: "NBC",
    storyline: "Oklahoma City hosts Sacramento.",
    gameId: "SAC-OKC-20261216",
  },
];

describe("last night in 90 seconds", () => {
  it("keeps published finals and drops a row without a real game id or score", () => {
    const results = topResults([
      ...FINALS,
      { awayTeam: "LAL", homeTeam: "BOS", awayScore: Number.NaN, homeScore: 100, gameId: "LAL-BOS-20261215" },
      { awayTeam: "NOPE", homeTeam: "BOS", awayScore: 1, homeScore: 2, gameId: "NOPE-BOS-20261215" },
    ]);
    expect(results.map((game) => game.gameId)).toEqual(["SAS-CLE-20261215", "DEN-POR-20261215"]);
    expect(results[0]).toMatchObject({ winner: "away", awayScore: 117, homeScore: 113 });
    expect(results[1]?.winner).toBe("away");
  });

  it("uses the Pulse leader's published line when a final exists", () => {
    const standout = standoutPerformance(PULSE, FINALS, true);
    expect(standout).toMatchObject({
      player: "Victor Wembanyama",
      team: "SAS",
      line: "39 PTS · 12 REB · 1 AST",
      href: "/player/victor-wembanyama",
    });
    expect(standout?.note).toBe("Wembanyama's 39-point, 12-rebound night led the slate.");
  });

  it("falls back to the box score line and refuses a standout with no final", () => {
    expect(standoutPerformance([], FINALS, true)?.line).toBe("39 PTS · 12 REB");
    expect(standoutPerformance(PULSE, FINALS, false)).toBeNull();
  });

  it("does not invent a slate leader on an empty night", () => {
    const coffee = buildMorningCoffee({
      date: "December 16, 2026",
      edition: "Vol. 2026 · No. 322",
      results: [],
      pulse: PULSE,
      leaders: [{ category: "Points", player: "Victor Wembanyama", team: "SAS", value: "39", context: "Slate high." }],
      previews: [],
    });
    expect(coffee.results).toEqual([]);
    expect(coffee.standout).toBeNull();
    expect(coffee.stat).toBeNull();
    expect(coffee.watch).toEqual([]);
    expect(coffee.shareText).toContain("No finals in this edition");
    expect(coffee.shareText).not.toContain("39");
    expect(coffee.shareUrl).toBe("https://hoopsintel.net/");
    expect(coffee.ogPath).toBe("/api/og?type=recap");
  });
});

describe("tonight watch list", () => {
  it("puts the marquee and national windows first and skips the betting sentence", () => {
    const watch = tonightWatchList(PREVIEWS, "December 16, 2026");
    expect(watch.map((game) => game.gameId)).toEqual([
      "LAL-MIN-20261216",
      "WAS-BOS-20261216",
      "SAC-OKC-20261216",
    ]);
    expect(watch[0]).toMatchObject({
      featured: true,
      national: true,
      awayRecord: "19-6",
      homeRecord: "20-7",
      reason: "The night's marquee pits the West's top two records against each other.",
    });
    expect(watch[0]?.reason).not.toMatch(/spread|-1\.5|118-114/);
    expect(deskSentence("MIN wins 118-114 — ignore this. Boston hosts Washington.")).toBe("Boston hosts Washington.");
  });

  it("returns nothing when the slate is empty", () => {
    expect(tonightWatchList([], "December 16, 2026")).toEqual([]);
    expect(tonightWatchList(null, "")).toEqual([]);
  });

  it("caps a national-heavy slate at four", () => {
    const national = ["BOS", "NYK", "MIA", "PHI", "ORL", "CHI"].map((home, index) => ({
      awayTeam: "SAS",
      homeTeam: home,
      tv: "ESPN",
      storyline: `${home} is on national television.`,
      gameId: `SAS-${home}-20261216`,
      featured: index === 5,
    }));
    const watch = tonightWatchList(national, "December 16, 2026");
    expect(watch).toHaveLength(4);
    expect(watch[0]?.homeTeam).toBe("CHI");
  });
});

describe("recap card svg", () => {
  it("draws the published lines and escapes markup", () => {
    const model = buildMorningCoffee({
      date: "December 16, 2026",
      edition: "Vol. 2026 · No. 322",
      results: FINALS,
      pulse: [{ ...PULSE[0], player: "Victor <Wem>", keyStats: "39 PTS" }],
      leaders: [{ category: "Points", player: "Victor <Wem>", team: "SAS", value: "39", context: "Slate high." }],
      previews: PREVIEWS,
    });
    const svg = renderRecapCardSvg(model);
    expect(svg).toContain("SAS 117, CLE 113");
    expect(svg).toContain("DEN 120, POR 111");
    expect(svg).toContain("Victor &lt;Wem&gt;");
    expect(svg).not.toContain("Victor <Wem>");
    expect(svg).not.toContain("-1.5");
    expect(svg).not.toContain("<script");
    expect(escapeSvg(`a & b < c > d "e"`)).toBe("a &amp; b &lt; c &gt; d &quot;e&quot;");
  });

  it("says when the edition has no finals and no slate", () => {
    const svg = renderRecapCardSvg(
      buildMorningCoffee({ date: "July 4, 2026", results: [], previews: [], pulse: PULSE, leaders: [] }),
    );
    expect(svg).toContain("No finals in this edition.");
    expect(svg).toContain("No games on tonight's slate.");
    expect(svg).not.toContain("39");
  });
});
