import { beforeEach, describe, expect, it } from "vitest";
import {
  addCalendarDays,
  applyTriviaAnswer,
  calendarDaysBetween,
  emptyTriviaStreak,
  formatTriviaDate,
  loadTriviaResult,
  loadTriviaStreak,
  repairTriviaHistory,
  saveTriviaResult,
  saveTriviaStreak,
  mergeTriviaHistories,
  rebuildTriviaStreakFromHistory,
  triviaAccuracy,
  triviaShareText,
  triviaStatusCopy,
  triviaWeek,
} from "../lib/triviaStreak";

describe("trivia streak", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("starts at zero when nothing is stored", () => {
    expect(loadTriviaStreak()).toEqual(emptyTriviaStreak());
    expect(loadTriviaResult("2026-12-16")).toBeNull();
  });

  it("round-trips streak and today's result", () => {
    const streak = applyTriviaAnswer(emptyTriviaStreak(), "2026-12-16", true);
    saveTriviaStreak(streak);
    saveTriviaResult({ date: "2026-12-16", selectedIndex: 2, correct: true });

    expect(loadTriviaStreak().streak).toBe(1);
    expect(loadTriviaResult("2026-12-16")?.selectedIndex).toBe(2);
    expect(loadTriviaResult("2026-12-15")).toBeNull();
  });

  it("ignores corrupt storage", () => {
    localStorage.setItem("hoops-iq-streak", "not-json");
    localStorage.setItem("hoops-iq-result", "{");
    expect(loadTriviaStreak().streak).toBe(0);
    expect(loadTriviaResult("2026-12-16")).toBeNull();
  });

  it("keeps a legacy streak object that has no history", () => {
    localStorage.setItem("hoops-iq-streak", JSON.stringify({
      lastDate: "2026-12-15",
      streak: 4,
      totalCorrect: 4,
      totalAnswered: 4,
    }));
    const loaded = loadTriviaStreak();
    expect(loaded.streak).toBe(4);
    expect(loaded.longest).toBe(4);
    expect(loaded.history).toEqual([]);
  });

  it("starts a streak at 1 for the first correct answer and 0 for a miss", () => {
    expect(applyTriviaAnswer(emptyTriviaStreak(), "2026-12-16", true).streak).toBe(1);
    expect(applyTriviaAnswer(emptyTriviaStreak(), "2026-12-16", false).streak).toBe(0);
  });

  it("extends the streak only on the next calendar day", () => {
    const dayOne = applyTriviaAnswer(emptyTriviaStreak(), "2026-12-15", true);
    const dayTwo = applyTriviaAnswer(dayOne, "2026-12-16", true);
    expect(calendarDaysBetween("2026-12-15", "2026-12-16")).toBe(1);
    expect(dayTwo.streak).toBe(2);
    expect(dayTwo.longest).toBe(2);
    expect(dayTwo.totalCorrect).toBe(2);
  });

  it("resets to 1 after a skipped day when the new answer is correct", () => {
    const prior = { ...emptyTriviaStreak(), lastDate: "2026-12-12", streak: 5, longest: 5, totalCorrect: 5, totalAnswered: 5 };
    const next = applyTriviaAnswer(prior, "2026-12-16", true);
    expect(next.streak).toBe(1);
    expect(next.longest).toBe(5);
  });

  it("resets to 0 on a wrong answer", () => {
    const prior = applyTriviaAnswer(emptyTriviaStreak(), "2026-12-15", true);
    const next = applyTriviaAnswer(prior, "2026-12-16", false);
    expect(next.streak).toBe(0);
    expect(next.totalAnswered).toBe(2);
    expect(next.totalCorrect).toBe(1);
  });

  it("does not count the same question twice", () => {
    const once = applyTriviaAnswer(emptyTriviaStreak(), "2026-12-16", true);
    const twice = applyTriviaAnswer(once, "2026-12-16", true);
    expect(twice).toEqual(once);
  });

  it("ignores a date older than the last answer", () => {
    const current = applyTriviaAnswer(emptyTriviaStreak(), "2026-12-16", true);
    const older = applyTriviaAnswer(current, "2026-12-15", false);
    expect(older).toEqual(current);
  });

  it("repairs history from today's saved result without changing totals", () => {
    const legacy = {
      ...emptyTriviaStreak(),
      lastDate: "2026-12-16",
      streak: 3,
      longest: 3,
      totalCorrect: 3,
      totalAnswered: 3,
    };
    const repaired = repairTriviaHistory(legacy, { date: "2026-12-16", selectedIndex: 1, correct: true });
    expect(repaired.totalAnswered).toBe(3);
    expect(repaired.history).toEqual([{ date: "2026-12-16", correct: true, selectedIndex: 1 }]);
  });

  it("marks the week from recorded answers and leaves unknown days blank", () => {
    const streak = applyTriviaAnswer(emptyTriviaStreak(), "2026-12-16", false);
    const week = triviaWeek("2026-12-16", streak.history);
    expect(week).toHaveLength(7);
    expect(week[6]).toMatchObject({ date: "2026-12-16", state: "wrong" });
    expect(week[5]?.state).toBe("blank");
    expect(triviaWeek("2026-12-16", []).at(-1)?.state).toBe("open");
  });

  it("formats the share line and accuracy", () => {
    expect(formatTriviaDate("2026-03-24")).toBe("Mar 24");
    expect(triviaShareText("Dec 16", true, 4)).toBe("Hoops IQ · Dec 16 · Correct · 4-day streak · hoopsintel.net/trivia");
    expect(triviaShareText("Dec 16", false, 0)).toBe("Hoops IQ · Dec 16 · Wrong · hoopsintel.net/trivia");
    expect(triviaAccuracy(7, 10)).toBe(70);
    expect(triviaAccuracy(0, 0)).toBeNull();
  });

  it("rebuilds the current streak from dated history", () => {
    const rebuilt = rebuildTriviaStreakFromHistory([
      { date: "2026-12-14", correct: true },
      { date: "2026-12-15", correct: true },
      { date: "2026-12-16", correct: true },
    ]);
    expect(rebuilt.streak).toBe(3);
    expect(rebuilt.longest).toBe(3);
    expect(rebuilt.lastDate).toBe("2026-12-16");
    expect(rebuilt.totalAnswered).toBe(3);
  });

  it("resets a rebuilt streak after a missed calendar day", () => {
    const rebuilt = rebuildTriviaStreakFromHistory([
      { date: "2026-12-14", correct: true },
      { date: "2026-12-16", correct: true },
    ]);
    expect(rebuilt.streak).toBe(1);
    expect(rebuilt.longest).toBe(1);
  });
});

describe("trivia history merge", () => {
  it("keeps a local streak when the account has no answers yet", () => {
    const local = applyTriviaAnswer(
      applyTriviaAnswer(emptyTriviaStreak(), "2026-12-15", true),
      "2026-12-16",
      true,
    );
    const merged = mergeTriviaHistories(local, []);
    expect(merged.streak).toBe(2);
    expect(merged.history.map((entry) => entry.date)).toEqual(["2026-12-15", "2026-12-16"]);
  });

  it("restores a remote streak onto an empty device", () => {
    const merged = mergeTriviaHistories(emptyTriviaStreak(), [
      { date: "2026-12-15", selectedIndex: 1, correct: true },
      { date: "2026-12-16", selectedIndex: 3, correct: true },
    ]);
    expect(merged.streak).toBe(2);
    expect(merged.totalCorrect).toBe(2);
    expect(merged.history[1]).toMatchObject({ date: "2026-12-16", selectedIndex: 3, correct: true });
  });

  it("unions complementary days so a split streak stays intact", () => {
    const local = applyTriviaAnswer(emptyTriviaStreak(), "2026-12-15", true);
    const merged = mergeTriviaHistories(local, [
      { date: "2026-12-16", selectedIndex: 0, correct: true },
    ]);
    expect(merged.streak).toBe(2);
    expect(merged.lastDate).toBe("2026-12-16");
    expect(merged.history).toHaveLength(2);
  });

  it("does not drop a legacy local streak that has no stored history", () => {
    const legacy = {
      ...emptyTriviaStreak(),
      lastDate: "2026-12-16",
      streak: 4,
      longest: 4,
      totalCorrect: 4,
      totalAnswered: 4,
    };
    expect(mergeTriviaHistories(legacy, []).streak).toBe(4);
    const extended = mergeTriviaHistories(legacy, [
      { date: "2026-12-17", selectedIndex: 2, correct: true },
    ]);
    expect(extended.streak).toBe(5);
    expect(extended.longest).toBe(5);
  });

  it("replays more than 120 account answers before capping stored history", () => {
    const remote = [];
    let date = "2026-07-01";
    for (let i = 0; i < 150; i += 1) {
      remote.push({ date, selectedIndex: 1, correct: true });
      const next = addCalendarDays(date, 1);
      if (!next) throw new Error("expected a valid next date");
      date = next;
    }
    const merged = mergeTriviaHistories(emptyTriviaStreak(), remote);
    expect(merged.totalAnswered).toBe(150);
    expect(merged.totalCorrect).toBe(150);
    expect(merged.streak).toBe(150);
    expect(merged.longest).toBe(150);
    expect(merged.history).toHaveLength(120);
    expect(merged.lastDate).toBe(remote[149]?.date);
  });

  it("lets the account row win when both sides locked the same date", () => {
    const local = applyTriviaAnswer(emptyTriviaStreak(), "2026-12-16", true, 1);
    const merged = mergeTriviaHistories(local, [
      { date: "2026-12-16", selectedIndex: 3, correct: false },
    ]);
    expect(merged.history).toEqual([{ date: "2026-12-16", correct: false, selectedIndex: 3 }]);
    expect(merged.streak).toBe(0);
    expect(merged.longest).toBe(1);
  });

  it("uses honest sync copy for guest, synced, and signed-in fallback states", () => {
    expect(triviaStatusCopy("guest").showAccountLink).toBe(true);
    expect(triviaStatusCopy("guest").body).toContain("saves on this device");
    expect(triviaStatusCopy("guest").body).toContain("Sign in to sync it across devices");
    expect(triviaStatusCopy("synced").body).toContain("synced to your Hoops Intel account");
    expect(triviaStatusCopy("signed-in-local").body).toContain("saves on this device");
    expect(triviaStatusCopy("signed-in-local").body).not.toContain("synced to your Hoops Intel account");
    expect(triviaStatusCopy("guest").body).not.toMatch(/trivia table|database/i);
  });
});
