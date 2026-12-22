import { beforeEach, describe, expect, it } from "vitest";
import {
  applyTriviaAnswer,
  calendarDaysBetween,
  emptyTriviaStreak,
  formatTriviaDate,
  loadTriviaResult,
  loadTriviaStreak,
  repairTriviaHistory,
  saveTriviaResult,
  saveTriviaStreak,
  triviaAccuracy,
  triviaShareText,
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
    expect(repaired.history).toEqual([{ date: "2026-12-16", correct: true }]);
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
});
