import { useEffect, useState } from "react";
import ToolPageLayout from "../components/ToolPageLayout";
import { syncEngagementBadges } from "../lib/badgeChecks";
import { triviaQuestion } from "../lib/pulseData";
import {
  applyTriviaAnswer,
  formatTriviaDate,
  loadTriviaResult,
  loadTriviaStreak,
  repairTriviaHistory,
  saveTriviaResult,
  saveTriviaStreak,
  triviaAccuracy,
  triviaShareText,
  triviaWeek,
  type TriviaStreak,
  type TriviaWeekState,
} from "../lib/triviaStreak";

const OPTION_LABELS = ["A", "B", "C", "D"];
const ink = "var(--hi-text,#14120B)";
const muted = "var(--hi-muted,#686359)";
const border = "var(--hi-control-border,#827C70)";
const display = "var(--hi-font-display)";
const brand = "var(--hi-brand,#C8102E)";
const focusRing =
  "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--hi-focus,#1D4E89)]";

function weekMark(state: TriviaWeekState): { short: string; label: string } {
  if (state === "correct") return { short: "Hit", label: "Correct" };
  if (state === "wrong") return { short: "Miss", label: "Wrong" };
  if (state === "open") return { short: "Open", label: "Not answered" };
  return { short: "—", label: "No answer stored" };
}

export default function Trivia() {
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [streak, setStreak] = useState<TriviaStreak>({
    lastDate: "",
    streak: 0,
    longest: 0,
    totalCorrect: 0,
    totalAnswered: 0,
    history: [],
  });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const saved = repairTriviaHistory(loadTriviaStreak(), loadTriviaResult(triviaQuestion.id));
    setStreak(saved);
    const savedResult = loadTriviaResult(triviaQuestion.id);
    if (savedResult) {
      setSelected(savedResult.selectedIndex);
      setRevealed(true);
    }
  }, []);

  const isCorrect = selected !== null && selected === triviaQuestion.correctIndex;
  const accuracy = triviaAccuracy(streak.totalCorrect, streak.totalAnswered);
  const week = triviaWeek(triviaQuestion.id, streak.history);
  const difficulty = triviaQuestion.difficulty.charAt(0).toUpperCase() + triviaQuestion.difficulty.slice(1);

  function handleSelect(idx: number) {
    if (revealed) return;
    const correct = idx === triviaQuestion.correctIndex;
    const updated = applyTriviaAnswer(loadTriviaStreak(), triviaQuestion.id, correct);
    saveTriviaStreak(updated);
    saveTriviaResult({ date: triviaQuestion.id, selectedIndex: idx, correct });
    syncEngagementBadges();
    setStreak(updated);
    setSelected(idx);
    setRevealed(true);
  }

  function handleShare() {
    const text = triviaShareText(formatTriviaDate(triviaQuestion.id), isCorrect, streak.streak);
    const done = () => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => undefined);
    }
  }

  return (
    <ToolPageLayout
      subtitle="HOOPS IQ"
      sectionLabel="Hoops IQ"
      title="Daily Trivia"
      description={`${formatTriviaDate(triviaQuestion.id)} · ${difficulty} difficulty`}
      maxWidth="lg"
    >
      <section data-testid="trivia-streak" aria-labelledby="trivia-streak-title" style={{ marginBottom: 20 }}>
        <p style={{ margin: 0, fontSize: 12, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: brand }}>
          Daily habit
        </p>
        <h2
          id="trivia-streak-title"
          style={{ margin: "6px 0 0", fontFamily: display, fontSize: 28, lineHeight: "32px", fontWeight: 650, color: ink }}
        >
          {streak.streak > 0 ? `${streak.streak}-day streak` : "Start today’s streak"}
        </h2>
        <p style={{ margin: "8px 0 0", maxWidth: 640, fontSize: 15, lineHeight: "22px", color: muted }}>
          A correct answer on the next calendar day extends the streak. A wrong answer or a skipped day resets it.
          This streak stays in this browser. Hoops Intel accounts exist, but there is no trivia table, so signing in does not move it.
        </p>
        <dl
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            gap: 8,
            margin: "16px 0 0",
          }}
        >
          <Stat label="Streak" value={String(streak.streak)} />
          <Stat label="Longest" value={String(streak.longest)} />
          <Stat label="Accuracy" value={accuracy === null ? "—" : `${accuracy}%`} />
        </dl>
        <ol
          aria-label="Last seven days"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
            gap: 6,
            margin: "12px 0 0",
            padding: 0,
            listStyle: "none",
          }}
        >
          {week.map((cell) => {
            const mark = weekMark(cell.state);
            return (
            <li
              key={cell.date}
              aria-label={`${cell.weekday} ${mark.label}`}
              style={{
                minWidth: 0,
                minHeight: 44,
                padding: "6px 2px",
                borderRadius: 12,
                border: `1px solid ${border}`,
                background: cell.state === "correct" ? "var(--hi-brand-soft,#F8E6E8)" : "var(--hi-surface,#fff)",
                textAlign: "center",
                overflow: "hidden",
              }}
            >
              <span style={{ display: "block", fontSize: 11, color: muted }}>{cell.weekday}</span>
              <span style={{ display: "block", fontSize: 12, fontWeight: 700, color: ink }}>{mark.short}</span>
            </li>
            );
          })}
        </ol>
        {streak.totalAnswered === 0 ? (
          <p style={{ margin: "12px 0 0", fontSize: 14, lineHeight: "20px", color: ink }}>
            No answers on this device yet. Today’s question is {formatTriviaDate(triviaQuestion.id)}.
          </p>
        ) : (
          <p style={{ margin: "12px 0 0", fontSize: 14, color: muted }}>
            {streak.totalCorrect} correct out of {streak.totalAnswered} on this device.
          </p>
        )}
      </section>

      <section
        style={{
          padding: 16,
          borderRadius: 16,
          border: `1px solid ${border}`,
          background: "var(--hi-surface,#fff)",
        }}
      >
        <p style={{ margin: 0, fontFamily: display, fontSize: 22, lineHeight: "28px", fontWeight: 650, color: ink }}>
          {triviaQuestion.question}
        </p>
        <div style={{ display: "grid", gap: 8, marginTop: 16 }}>
          {triviaQuestion.options.map((option, idx) => {
            const isSelected = selected === idx;
            const isCorrectOption = idx === triviaQuestion.correctIndex;
            let buttonBorder = border;
            let background = "var(--hi-surface,#fff)";
            if (revealed && isCorrectOption) {
              buttonBorder = "var(--hi-success,#1B7A45)";
              background = "#E5F4EC";
            } else if (revealed && isSelected) {
              buttonBorder = brand;
              background = "var(--hi-brand-soft,#F8E6E8)";
            }
            return (
              <button
                key={option}
                type="button"
                className={focusRing}
                onClick={() => handleSelect(idx)}
                disabled={revealed}
                aria-pressed={isSelected}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  width: "100%",
                  minHeight: 44,
                  padding: "10px 14px",
                  textAlign: "left",
                  borderRadius: 12,
                  border: `1px solid ${buttonBorder}`,
                  background,
                  color: ink,
                  fontSize: 16,
                  cursor: revealed ? "default" : "pointer",
                }}
              >
                <span style={{ fontWeight: 700, color: brand }}>{OPTION_LABELS[idx]}</span>
                <span style={{ flex: 1 }}>{option}</span>
                {revealed && isCorrectOption ? <span>Correct</span> : null}
                {revealed && isSelected && !isCorrectOption ? <span>Your pick</span> : null}
              </button>
            );
          })}
        </div>
      </section>

      {revealed ? (
        <div role="status" style={{ marginTop: 16 }}>
          <p style={{ margin: 0, fontFamily: display, fontSize: 22, color: ink }}>
            {isCorrect ? "Correct." : "Not quite."}
            {streak.streak > 1 && isCorrect ? ` ${streak.streak}-day streak.` : ""}
          </p>
          <p style={{ margin: "8px 0 0", fontSize: 15, lineHeight: "22px", color: ink }}>{triviaQuestion.explanation}</p>
          <button type="button" className={focusRing} onClick={handleShare} style={{
            marginTop: 12,
            minHeight: 44,
            padding: "0 16px",
            borderRadius: 999,
            border: `1px solid ${brand}`,
            background: copied ? "var(--hi-surface,#fff)" : brand,
            color: copied ? brand : "#fff",
            fontSize: 15,
            fontWeight: 700,
          }}>
            {copied ? "Copied" : "Share result"}
          </button>
        </div>
      ) : (
        <p style={{ margin: "12px 0 0", fontSize: 14, color: muted }}>One answer. It locks for this question.</p>
      )}
    </ToolPageLayout>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div
      style={{
        minHeight: 44,
        padding: "8px 10px",
        borderRadius: 12,
        border: `1px solid ${border}`,
        background: "var(--hi-canvas-card,#fff)",
      }}
    >
      <dt style={{ fontSize: 12, color: muted }}>{label}</dt>
      <dd style={{ margin: 0, fontFamily: display, fontSize: 22, lineHeight: "26px", color: ink }}>{value}</dd>
    </div>
  );
}
