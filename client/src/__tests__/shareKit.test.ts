import { describe, expect, it } from "vitest";
import type { RaceCandidate } from "../lib/awardRaces";
import type { GameStory } from "../lib/gameNarrative";
import type { LeaderBoard } from "../lib/leagueLeaders";
import type { PlayoffSeries } from "../lib/playoffData";
import type { SeedShare } from "../lib/playoffPicture";
import type { PowerRankRow } from "../lib/powerRankings";
import {
  awardsShare,
  canonicalShareUrl,
  classifyOgPayload,
  escapeMarkdownCell,
  formatRedditShare,
  formatXShare,
  gameStoryShare,
  isPngBytes,
  leagueLeadersShare,
  playoffPictureShare,
  playoffSeriesShare,
  playerHealthShare,
  playerShare,
  powerRankingsShare,
  standingsShare,
  teamShare,
  redditAttribution,
  shareFilename,
  xWeightedLength,
} from "../lib/shareKit";

const powerRow = (overrides: Partial<PowerRankRow> = {}): PowerRankRow => ({
  team: "BOS",
  name: "Boston Celtics",
  conf: "east",
  wins: 24,
  losses: 6,
  margin: 9.2,
  last10: "8-2",
  last10Wins: 8,
  last10Games: 10,
  streak: "W3",
  rank: 1,
  winPct: 0.8,
  formPct: 0.8,
  marginNorm: 1,
  score: 0.9,
  ...overrides,
});

const raceRow = (overrides: Partial<RaceCandidate> = {}): RaceCandidate => ({
  id: "1",
  name: "Shai Gilgeous-Alexander",
  team: "OKC",
  games: 28,
  ppg: 32.1,
  rpg: 5.4,
  apg: 6.2,
  spg: 1.8,
  bpg: 0.9,
  tov: 2.4,
  winPct: 0.75,
  box: 42,
  score: 52.5,
  rank: 1,
  line: "32.1 PPG, 5.4 RPG, 6.2 APG",
  ...overrides,
});

describe("share kit formatters", () => {
  it("escapes pipes, slashes, and line breaks in markdown cells", () => {
    expect(escapeMarkdownCell("A | B")).toBe("A \\| B");
    expect(escapeMarkdownCell("line\nbreak")).toBe("line break");
    expect(escapeMarkdownCell("  spaced   out  ")).toBe("spaced out");
  });

  it("builds a Reddit table from live power-ranking rows and ends with attribution", () => {
    const payload = powerRankingsShare(
      [
        powerRow(),
        powerRow({ rank: 2, team: "NYK", name: "New York Knicks | East", wins: 22, losses: 8, margin: 6.1, last10: "7-3", streak: "W1" }),
      ],
      "2026-27",
    );
    const markdown = formatRedditShare(payload);
    expect(markdown).toContain("| Rank | Team | Record | Diff | Last 10 | Streak |");
    expect(markdown).toContain("| 1 | Boston Celtics | 24-6 | +9.2 | 8-2 | W3 |");
    expect(markdown).toContain("New York Knicks \\| East");
    expect(markdown.trimEnd().endsWith("Source: [Hoops Intel](https://hoopsintel.net/power-rankings)")).toBe(true);
    expect(redditAttribution("/power-rankings")).toBe("Source: [Hoops Intel](https://hoopsintel.net/power-rankings)");
    expect(payload.ogPath).toBe("/api/og?type=power-rankings");
  });

  it("keeps X copy under the character budget and counts the URL as 23", () => {
    const payload = powerRankingsShare(
      Array.from({ length: 12 }, (_, index) =>
        powerRow({
          rank: index + 1,
          team: "BOS",
          name: `Club ${index + 1}`,
          wins: 20 - index,
          losses: 10 + index,
        }),
      ),
    );
    const text = formatXShare(payload);
    expect(text).toContain("https://hoopsintel.net/power-rankings");
    expect(xWeightedLength(text)).toBeLessThanOrEqual(280);
    expect(text.split("\n")[0]).toMatch(/power rankings/i);
    expect(text).toMatch(/^1\. BOS/m);
  });

  it("formats award, picture, series, leaders, and game-story payloads from real shapes", () => {
    const awards = formatRedditShare(
      awardsShare({
        mvp: [raceRow()],
        rookie: [raceRow({ name: "Cooper Flagg", team: "DAL", line: "18.4 PPG, 6.1 RPG, 3.8 APG", score: 31.2 })],
        seasonLabel: "2026-27",
      }),
    );
    expect(awards).toContain("MVP race");
    expect(awards).toContain("Shai Gilgeous-Alexander");
    expect(awards).toContain("Cooper Flagg");
    expect(awards).toContain("https://hoopsintel.net/awards");
    expect(awardsShare({ mvp: [raceRow()], rookie: [], seasonLabel: "2026-27" }).ogPath).toBe("/api/og?type=awards");

    const share = (team: string, playoff: number): SeedShare => ({
      team,
      name: team,
      conf: "east",
      wins: 20,
      losses: 10,
      meanWins: 48.2,
      modalSeed: 2,
      zone: "playoff",
      playoff,
      playIn: 0.1,
      out: 0.05,
    });
    const picture = formatRedditShare(playoffPictureShare({ east: [share("BOS", 0.91)], west: [{ ...share("OKC", 0.88), conf: "west" }], seasonLabel: "2026-27" }));
    expect(picture).toContain("| Team | Record | Seed | Top 6 | Play-in | Out | Avg wins |");
    expect(picture).toContain("91%");
    expect(picture).toContain("https://hoopsintel.net/tools/playoff-picture");
    const pinned = playoffPictureShare({
      east: [share("BOS", 0.97)],
      west: [{ ...share("OKC", 0.88), conf: "west" }],
      seasonLabel: "2026-27",
      team: "BOS",
      pins: { "BOS-NYK-20261221": "BOS" },
      games: [{ id: "BOS-NYK-20261221", date: "2026-12-21", away: "NYK", home: "BOS" }],
    });
    const pinnedMarkdown = formatRedditShare(pinned);
    expect(pinnedMarkdown).toContain("1 pinned");
    expect(pinnedMarkdown).toContain("| BOS | NYK at BOS |");
    expect(pinnedMarkdown).toContain("https://hoopsintel.net/tools/playoff-picture?team=BOS&pin=BOS-NYK-20261221%3ABOS");
    expect(formatXShare(pinned)).toContain("Pinned: BOS wins over NYK");
    expect(formatXShare(pinned)).toContain("pin=BOS-NYK-20261221%3ABOS");

    const series: PlayoffSeries = {
      seriesId: "E1-BOS-NYK",
      conference: "east",
      round: "first-round",
      higherSeed: 1,
      lowerSeed: 8,
      higherTeam: "BOS",
      lowerTeam: "NYK",
      higherWins: 2,
      lowerWins: 1,
      status: "active",
      summary: "BOS leads 2-1",
      games: [],
    };
    expect(formatRedditShare(playoffSeriesShare([series]))).toContain("BOS 2-1 NYK");

    const leaders: LeaderBoard[] = [
      {
        id: "points",
        label: "Points per game",
        leaders: [{ rank: 1, name: "Luka Doncic", team: "LAL", value: "33.1", games: "27" }],
      },
    ];
    const leaderMarkdown = formatRedditShare(leagueLeadersShare({ categories: leaders, seasonLabel: "2026-27", selected: "points" }));
    expect(leaderMarkdown).toContain("Luka Doncic");
    expect(leaderMarkdown).toContain("https://hoopsintel.net/league-leaders");

    const story: GameStory = {
      basis: "plays",
      away: "SAS",
      home: "CLE",
      through: "Q4 0:12",
      scored: true,
      limitation: null,
      leadChanges: 1,
      leadNote: null,
      leadChangeMoments: [{ when: "Q4 2:11", leader: "SAS", score: "SAS 108, CLE 107", text: "Wembanyama dunk" }],
      largestLeadNote: "SAS led by 9.",
      runs: [
        {
          team: "SAS",
          points: 9,
          kind: "run",
          startWhen: "Q4 4:02",
          endWhen: "Q4 2:11",
          fromScore: "SAS 99, CLE 107",
          toScore: "SAS 108, CLE 107",
          playTexts: ["Dunk"],
          note: "SAS had a 9-point run",
        },
      ],
      runsNote: null,
      unscoredNote: null,
      swingNote: "The last lead change came in the fourth.",
      winProbability: null,
      margin: null,
      quarters: [{ label: "Q1", away: 28, home: 24 }],
      quarterSource: "espn",
      quarterMarginNote: null,
      quarterCaveat: null,
      periodNotes: [],
    };
    const gameMarkdown = formatRedditShare(gameStoryShare(story, "SAS-CLE-20261219"));
    expect(gameMarkdown).toContain("| Quarter | SAS | CLE |");
    expect(gameMarkdown).toContain("| SAS | 9 | Q4 4:02–Q4 2:11 | SAS 99, CLE 107 → SAS 108, CLE 107 |");
    expect(gameMarkdown).toContain("Wembanyama dunk");
    expect(gameMarkdown).toContain("https://hoopsintel.net/game/SAS-CLE-20261219");
    expect(formatXShare(gameStoryShare(story, "SAS-CLE-20261219"))).toContain("https://hoopsintel.net/game/SAS-CLE-20261219");
  });

  it("builds a team snapshot that points at the team OG card", () => {
    const payload = teamShare({
      abbr: "MIN",
      name: "Minnesota Timberwolves",
      record: "18-10",
      seed: "West #4",
      recent: [{ date: "2026-12-18", opponent: "LAL", home: true, teamScore: 118, oppScore: 121, win: false }],
      upcoming: [{ date: "2026-12-21", opponent: "DEN", home: false, restLabel: "1 day rest" }],
    });
    expect(payload.ogPath).toBe("/api/og?type=team&team=MIN");
    expect(payload.route).toBe("/team/min");
    expect(formatRedditShare(payload)).toContain("Minnesota Timberwolves");
    expect(formatRedditShare(payload)).toContain("| 2026-12-18 | vs LAL | 118-121 | L |");
  });

  it("classifies PNG magic bytes and SVG fallbacks, and builds clean filenames", () => {
    const png = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0]);
    expect(isPngBytes(png)).toBe(true);
    expect(classifyOgPayload("image/png", png)).toBe("png");
    expect(classifyOgPayload("image/svg+xml", new TextEncoder().encode("<svg></svg>"), "<svg></svg>")).toBe("svg");
    expect(classifyOgPayload("text/html", new TextEncoder().encode("<html></html>"), "<html></html>")).toBe("other");
    expect(shareFilename("Power Rankings")).toBe("hoops-intel-power-rankings.png");
    expect(canonicalShareUrl("playoffs/")).toBe("https://hoopsintel.net/playoffs");
    expect(canonicalShareUrl("/tools/playoff-picture?team=BOS&pin=abc")).toBe(
      "https://hoopsintel.net/tools/playoff-picture?team=BOS&pin=abc",
    );
  });

  it("builds a player-health Reddit table and X slate summary from live counts", () => {
    const payload = playerHealthShare({
      updatedAt: "2026-12-20T18:00:00.000Z",
      requestedDate: "20261220",
      slateDate: "20261220",
      slateNotice: null,
      warnings: [],
      summary: {
        totalActive: 4,
        healthy: 2,
        listed: 2,
        out: 1,
        dayToDay: 1,
        statusCounts: { Healthy: 2, Out: 1, "Day-to-Day": 1 },
        injuryTypeCounts: { Knee: 1, Ankle: 1 },
      },
      teams: [],
      players: [],
      games: [
        {
          id: "ATL-BOS-20261220",
          espnId: "401",
          status: "7:00 PM ET",
          tipoff: "2026-12-20T20:00:00.000Z",
          broadcast: "ESPN",
          away: {
            abbr: "ATL",
            name: "Atlanta Hawks",
            conference: "East",
            healthyCount: 1,
            injuredCount: 1,
            outCount: 1,
            dtdCount: 0,
            listedPlayers: [
              {
                id: "101",
                name: "Trae Young",
                slug: "trae-young",
                teamAbbr: "ATL",
                teamName: "Atlanta Hawks",
                conference: "East",
                position: "G",
                status: "Out",
                injuryType: "Knee",
                shortComment: "Young is out.",
                returnDate: "2026-12-28",
              },
            ],
            healthyPlayers: [],
          },
          home: {
            abbr: "BOS",
            name: "Boston Celtics",
            conference: "East",
            healthyCount: 1,
            injuredCount: 1,
            outCount: 0,
            dtdCount: 1,
            listedPlayers: [
              {
                id: "202",
                name: "Jayson Tatum",
                slug: "jayson-tatum",
                teamAbbr: "BOS",
                teamName: "Boston Celtics",
                conference: "East",
                position: "F",
                status: "Day-to-Day",
                injuryType: "Ankle",
                shortComment: "Tatum is questionable.",
                returnDate: "2026-12-21",
              },
            ],
            healthyPlayers: [],
          },
        },
      ],
    });
    const markdown = formatRedditShare(payload);
    expect(markdown).toContain("| Game | Team | Out | Day-to-Day | Listed | Healthy |");
    expect(markdown).toContain("| ATL @ BOS | ATL | 1 | 0 | 1 | 1 |");
    expect(markdown).toContain("| Trae Young | ATL | Out | Knee |");
    expect(markdown).toContain("https://hoopsintel.net/player-health?date=2026-12-20&view=games");
    expect(payload.ogPath).toBe("/api/og?type=player-health&date=2026-12-20");
    const tweet = formatXShare(payload);
    expect(tweet).toContain("4 active · 2 listed · 1 out · 1 day-to-day");
    expect(tweet).toContain("ATL @ BOS: ATL 1 out/0 DTD, BOS 0 out/1 DTD");
    expect(xWeightedLength(tweet)).toBeLessThanOrEqual(280);
  });

  it("builds a standings Reddit table with cutlines and an X race snapshot", async () => {
    const { parseEspnStandings } = await import("../lib/standings");
    const { espnStandingsPayload } = await import("./espnStandingsFixture");
    const { computeStandingsRace } = await import("../lib/standingsRace");
    const standings = parseEspnStandings(espnStandingsPayload(), 1);
    const race = computeStandingsRace(standings, [
      { id: "NYK-BOS-20270101", date: "2027-01-01", away: "NYK", home: "BOS" },
    ]);
    const payload = standingsShare(standings, race);
    const markdown = formatRedditShare(payload);
    expect(payload.ogPath).toBe("/api/og?type=standings");
    expect(payload.route).toBe("/standings");
    expect(markdown).toContain("| Seed | Team | Record | GB | Cut | M7 | M11 | E6 | E10 | REM | SOS |");
    expect(markdown).toContain("GB6");
    expect(markdown).toContain("https://hoopsintel.net/standings");
    const tweet = formatXShare(payload);
    expect(tweet).toContain("play-in cutlines");
    expect(tweet).toContain("East:");
    expect(tweet).toContain("West:");
    expect(tweet).not.toMatch(/\b([A-Z]{2,3}) \1\b/);
    expect(xWeightedLength(tweet)).toBeLessThanOrEqual(280);
  });

  it("builds a player Reddit card with the player OG path", () => {
    const payload = playerShare({
      name: "Anthony Edwards",
      slug: "anthony-edwards",
      team: "MIN",
      availability: "Out · Knee",
      season: {
        pts: 33.3,
        reb: 4.8,
        ast: 3.5,
        stl: null,
        blk: null,
        to: null,
        min: null,
        fg: null,
        tp: null,
        ft: null,
        gp: 4,
        pf: null,
      },
      seasonLabel: "2026-27",
      games: [{ date: "2026-10-26", opponent: "CLE", home: false, result: "L", pts: 47, reb: 4, ast: 4 }],
    });
    expect(payload.ogPath).toBe("/api/og?type=player&player=anthony-edwards");
    expect(payload.route).toBe("/player/anthony-edwards");
    const markdown = formatRedditShare(payload);
    expect(markdown).toContain("Anthony Edwards");
    expect(markdown).toContain("Out · Knee");
    expect(markdown).toContain("33.3");
    expect(markdown).toContain("2026-10-26");
  });
});
