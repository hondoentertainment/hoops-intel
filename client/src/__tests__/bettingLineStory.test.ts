import { describe, expect, it } from "vitest";
import {
  summarizeLineMovementEducation,
  slateLineMovementSummary,
  slateLineHonestyNotice,
  uniformSlateDelta,
  slateHeldAtMorningSnapshot,
  compactBettingStatusLine,
  compactBettingDisclaimer,
} from "../lib/bettingLineStory";
import { lineMovementRows } from "../lib/lineMovementData";
import { slateHasExternalQuotes } from "../lib/oddsBooks";
import { gamePreviews } from "../lib/pulseData";

describe("bettingLineStory", () => {
  it("mentions flip when opener fav differs", () => {
    const lines = summarizeLineMovementEducation({
      homeTeam: "BOS",
      awayTeam: "PHI",
      spread: "BOS -4",
      overUnder: "220",
      prediction: "",
      openingSpread: "PHI -2",
    });
    expect(lines.some((l) => /flip/i.test(l))).toBe(true);
  });

  it("explains a preseason total without naming an API key or a postseason whistle", () => {
    const lines = summarizeLineMovementEducation(
      {
        homeTeam: "DEN",
        awayTeam: "UTA",
        spread: "DEN -7.5",
        overUnder: "219.5",
      },
      "preseason",
    );
    const text = lines.join(" ");
    expect(text).toMatch(/preseason minutes/i);
    expect(text).not.toMatch(/ODDS_API_KEY/);
    expect(text).not.toMatch(/postseason whistle/i);
  });

  it("keeps series foul language on a playoff total", () => {
    const lines = summarizeLineMovementEducation(
      { homeTeam: "BOS", awayTeam: "NYK", spread: "BOS -3", overUnder: "214.5" },
      "playoffs",
    );
    expect(lines.join(" ")).toMatch(/series is underway/i);
  });

  it("counts slate movement rows", () => {
    const summary = slateLineMovementSummary(
      [
        { homeTeam: "BOS", awayTeam: "PHI", spread: "BOS -4", openingSpread: "PHI -2" },
        { homeTeam: "LAL", awayTeam: "OKC", spread: "OKC -3", openingSpread: "OKC -3" },
      ],
      () => undefined,
    );
    expect(summary.comparable).toBe(2);
    expect(summary.moved).toBe(1);
  });

  it("stays quiet when real mixed movement is on the board", () => {
    const summary = slateLineMovementSummary(
      [
        { homeTeam: "BOS", awayTeam: "PHI", spread: "BOS -4.5", openingSpread: "BOS -3.5" },
        { homeTeam: "LAL", awayTeam: "OKC", spread: "OKC -3", openingSpread: "OKC -3" },
        { homeTeam: "NYK", awayTeam: "CLE", spread: "NYK -1.5", openingSpread: "NYK -2.5" },
      ],
      () => undefined,
    );
    expect(summary.moved).toBe(2);
    expect(uniformSlateDelta(summary.rows)).toBeNull();
    expect(slateHeldAtMorningSnapshot(summary.rows)).toBe(false);
    expect(slateLineHonestyNotice(summary.rows, { hasExternalQuotes: false })).toBeNull();
  });

  it("flags zero movement when every line is still at the morning snapshot", () => {
    const summary = slateLineMovementSummary(
      [
        { homeTeam: "BOS", awayTeam: "PHI", spread: "BOS -4", openingSpread: "BOS -4" },
        { homeTeam: "LAL", awayTeam: "OKC", spread: "OKC -3", openingSpread: "OKC -3" },
      ],
      () => undefined,
    );
    expect(summary.moved).toBe(0);
    expect(slateHeldAtMorningSnapshot(summary.rows)).toBe(true);
    const notice = slateLineHonestyNotice(summary.rows, { hasExternalQuotes: false });
    expect(notice?.kind).toBe("zero-movement");
    expect(notice?.body).toMatch(/morning snapshot/i);
    expect(notice?.body).not.toMatch(/best bet|take the over|sharp money/i);
  });

  it("flags a uniform delta when no sportsbook quotes are on file", () => {
    const summary = slateLineMovementSummary(
      [
        { homeTeam: "LAL", awayTeam: "IND", spread: "LAL -6.5", openingSpread: "LAL -6.0" },
        { homeTeam: "SAS", awayTeam: "MIL", spread: "SAS -11.5", openingSpread: "SAS -11.0" },
        { homeTeam: "MIN", awayTeam: "PHX", spread: "MIN -4.5", openingSpread: "MIN -4.0" },
      ],
      () => undefined,
    );
    expect(uniformSlateDelta(summary.rows)).toBe(-0.5);
    const notice = slateLineHonestyNotice(summary.rows, { hasExternalQuotes: false });
    expect(notice?.kind).toBe("uniform-delta");
    expect(notice?.body).toMatch(/0\.5/);
    expect(notice?.body).toMatch(/no sportsbook quotes/i);
    expect(slateLineHonestyNotice(summary.rows, { hasExternalQuotes: true })).toBeNull();
  });

  it("surfaces the honesty notice for today's committed slate when quotes are absent", () => {
    if (lineMovementRows.length < 2) return;
    const rows = lineMovementRows.map((row) => ({
      matchup: `${row.awayTeam} @ ${row.homeTeam}`,
      opener: row.openingSpread,
      closer: row.closingSpread,
      current: row.closingSpread,
      moved: row.openingSpread.replace(/\s+/g, " ").trim() !== row.closingSpread.replace(/\s+/g, " ").trim(),
    }));
    const hasExternalQuotes = slateHasExternalQuotes(gamePreviews);
    const notice = slateLineHonestyNotice(rows, { hasExternalQuotes });
    if (!hasExternalQuotes && (uniformSlateDelta(rows) !== null || slateHeldAtMorningSnapshot(rows))) {
      expect(notice).not.toBeNull();
    }
  });

  it("builds a compact slate status line that still names the helpline", () => {
    const line = compactBettingStatusLine({
      honestyTitle: "Morning snapshot held",
      moved: 0,
      comparable: 10,
      aligned: 10,
      slateComparable: 10,
    });
    expect(line).toContain("Morning snapshot held");
    expect(line).toContain("0/10 moved");
    expect(line).toContain("Desk aligned 10/10");
    expect(line).toContain(compactBettingDisclaimer());
    expect(compactBettingDisclaimer()).toContain("1-800-GAMBLER");
  });
});
