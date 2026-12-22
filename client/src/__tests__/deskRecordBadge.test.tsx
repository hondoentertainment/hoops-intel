import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { DeskCallRecord, DeskRecordBadge, DeskRecordBadgeView } from "../components/DeskRecordBadge";
import {
  deskRecordBadgeModel,
  indexDeskRecord,
  recordLine,
  straightUpSide,
  type DeskRecordIndex,
} from "../lib/deskRecordBadge";
import { seasonPerformanceLedger } from "../lib/seasonPerformanceLedger";
import {
  formatSplit,
  gradeDeskRow,
  gradeLedger,
  summarizeGrades,
  type DeskGradeRow,
  type GradedRead,
} from "../lib/seasonPerformanceStats";

const WAGERING = /spread|ATS|odds|wager|moneyline|cover|betting/i;

function graded(partial: Partial<DeskGradeRow> & Pick<DeskGradeRow, "read" | "homeScore" | "awayScore">): GradedRead {
  const row = gradeDeskRow({
    gameId: "BOS-NYK-20261101",
    date: "2026-11-01",
    homeTeam: "NYK",
    awayTeam: "BOS",
    spread: null,
    featured: false,
    season: "regular",
    ...partial,
  });
  if (!row) throw new Error("fixture did not grade");
  return row;
}

const emptyIndex: DeskRecordIndex = { season: null, featured: null, calling: new Map() };

describe("desk record badge", () => {
  afterEach(() => cleanup());

  it("hides the badge when no regular-season grade is stored", () => {
    expect(recordLine(0, 0)).toBeNull();
    expect(recordLine(2, 1)).toBeNull();
    expect(deskRecordBadgeModel(emptyIndex, { picked: "BOS", featured: true })).toBeNull();
    expect(deskRecordBadgeModel(indexDeskRecord([]), { picked: "BOS", featured: true })).toBeNull();

    const preseason = graded({
      gameId: "BOS-NYK-20261004",
      date: "2026-10-04",
      read: "BOS wins",
      homeScore: 90,
      awayScore: 110,
      featured: true,
      season: "preseason",
    });
    expect(deskRecordBadgeModel(indexDeskRecord([preseason]), { picked: "BOS", featured: true })).toBeNull();
  });

  it("states the regular-season straight-up line and skips a split the call does not have", () => {
    const grades = [
      graded({ gameId: "BOS-NYK-20261101", read: "BOS wins", homeScore: 90, awayScore: 100, featured: true }),
      graded({
        gameId: "BOS-MIA-20261102",
        date: "2026-11-02",
        homeTeam: "MIA",
        read: "BOS wins",
        homeScore: 110,
        awayScore: 100,
        featured: false,
      }),
      graded({
        gameId: "LAL-DEN-20261103",
        date: "2026-11-03",
        homeTeam: "DEN",
        awayTeam: "LAL",
        read: "DEN wins",
        homeScore: 120,
        awayScore: 99,
        featured: true,
      }),
    ];
    const index = indexDeskRecord(grades);
    const season = deskRecordBadgeModel(index, { picked: null, featured: false });
    expect(season?.text).toBe("Desk is 2-1 straight up this season");
    expect(season?.featured).toBeNull();
    expect(season?.calling).toBeNull();
    expect(season?.href).toBe("/performance");

    const featured = deskRecordBadgeModel(index, { picked: "BOS", featured: true });
    expect(featured?.text).toBe("Desk is 2-1 straight up this season · Featured picks 2-0 · Calling BOS 1-1");

    const plain = deskRecordBadgeModel(index, { picked: "DEN", featured: false });
    expect(plain?.text).toBe("Desk is 2-1 straight up this season · Calling DEN 1-0");
    expect(plain?.text).not.toMatch(/Featured/);

    const unknown = deskRecordBadgeModel(index, { picked: "SAS", featured: false });
    expect(unknown?.text).toBe("Desk is 2-1 straight up this season");
    expect(unknown?.calling).toBeNull();
    expect(season?.text).not.toMatch(WAGERING);
  });

  it("accepts a straight-up side only when that team is in the game", () => {
    expect(straightUpSide("BOS wins 112-108 — depth", "NYK", "BOS")).toBe("BOS");
    expect(straightUpSide("LAL wins", "NYK", "BOS")).toBeNull();
    expect(straightUpSide("Boston wins", "NYK", "BOS")).toBeNull();
    expect(straightUpSide("BOS -4.5", "NYK", "BOS")).toBeNull();
    expect(straightUpSide("", "NYK", "BOS")).toBeNull();
  });

  it("matches the committed ledger and never prints a line the grades do not support", () => {
    const grades = gradeLedger(seasonPerformanceLedger);
    const summary = summarizeGrades(grades, "regular");
    const index = indexDeskRecord(grades);
    const model = deskRecordBadgeModel(index, { picked: null, featured: false });
    expect(summary.straightUp.total).toBeGreaterThan(0);
    expect(model?.season.correct).toBe(summary.straightUp.correct);
    expect(model?.season.total).toBe(summary.straightUp.total);
    expect(model?.text).toBe(`Desk is ${formatSplit(summary.straightUp)} straight up this season`);
    expect(model?.text).not.toMatch(WAGERING);

    const featuredCall = deskRecordBadgeModel(index, { picked: "MIN", featured: true });
    if (summary.featured.total > 0) {
      expect(featuredCall?.text).toContain(`Featured picks ${formatSplit(summary.featured)}`);
    } else {
      expect(featuredCall?.text).not.toContain("Featured picks");
    }
    const min = index.calling.get("MIN");
    if (min) expect(featuredCall?.text).toContain(`Calling MIN ${min.line}`);
    else expect(featuredCall?.text).not.toContain("Calling MIN");

    const preseason = summarizeGrades(grades, "preseason");
    if (preseason.straightUp.total > 0) {
      expect(model?.season.total).not.toBe(summary.straightUp.total + preseason.straightUp.total);
    }
  });

  it("renders a performance link and nothing when the model is missing", () => {
    const { container } = render(<DeskRecordBadgeView model={null} />);
    expect(container).toBeEmptyDOMElement();

    render(<DeskRecordBadge />);
    const link = screen.getByTestId("desk-record-badge");
    expect(link).toHaveAttribute("href", "/performance");
    expect(link).toHaveTextContent(/Desk is \d+-\d+ straight up this season/);
    expect(link).not.toHaveTextContent(WAGERING);
    expect(link).toHaveStyle({ minHeight: "44px" });
  });

  it("shows the call beside the record and stays quiet when the read is not a side", () => {
    const missing = render(
      <DeskCallRecord prediction="Boston wins big" homeTeam="BOS" awayTeam="NYK" />,
    );
    expect(missing.queryByTestId("desk-call")).toBeNull();
    missing.unmount();

    const wrongSide = render(
      <DeskCallRecord prediction="LAL wins 110-100" homeTeam="BOS" awayTeam="NYK" />,
    );
    expect(wrongSide.queryByTestId("desk-call")).toBeNull();
    wrongSide.unmount();

    render(
      <DeskCallRecord prediction="BOS wins 112-108 — depth" homeTeam="NYK" awayTeam="BOS" featured />,
    );
    expect(screen.getByText("Desk call · BOS wins")).toBeInTheDocument();
    expect(screen.getByTestId("desk-record-badge")).toHaveAttribute("href", "/performance");
    expect(screen.queryByText(/112-108/)).not.toBeInTheDocument();
  });
});
