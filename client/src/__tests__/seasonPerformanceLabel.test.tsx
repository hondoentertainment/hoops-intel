import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import { ToastProvider } from "../contexts/ToastContext";
import { pulseEdition } from "../lib/pulseEditionMeta";
import { seasonPerformanceLedger } from "../lib/seasonPerformanceLedger";
import {
  PERFORMANCE_ARCHIVE_NOTE,
  PERFORMANCE_ARCHIVE_THROUGH_ISO,
  dateLabelReadsAsCurrent,
  performanceArchiveCopy,
  performanceDateLabel,
  performanceSnapshotIsStale,
} from "../lib/seasonPerformanceLabel";
import { performancePageModel } from "../lib/seasonPerformanceStats";
import SeasonPerformance, { monthlyData } from "../pages/SeasonPerformance";

const srcDir = dirname(fileURLToPath(import.meta.url));

const ARCHIVED_MONTHS = [
  { month: "October", correct: 42, total: 58, ats: 30, atsTotal: 58, featuredCorrect: 8, featuredTotal: 10 },
  { month: "November", correct: 89, total: 128, ats: 65, atsTotal: 128, featuredCorrect: 18, featuredTotal: 24 },
  { month: "December", correct: 94, total: 136, ats: 71, atsTotal: 136, featuredCorrect: 19, featuredTotal: 26 },
  { month: "January", correct: 98, total: 142, ats: 74, atsTotal: 142, featuredCorrect: 21, featuredTotal: 28 },
  { month: "February", correct: 82, total: 118, ats: 63, atsTotal: 118, featuredCorrect: 16, featuredTotal: 22 },
  { month: "March", correct: 72, total: 101, ats: 55, atsTotal: 101, featuredCorrect: 14, featuredTotal: 19 },
];

describe("season performance date label", () => {
  it("keeps the March snapshot and the 477-206 record", () => {
    expect(monthlyData).toEqual(ARCHIVED_MONTHS);
    const correct = monthlyData.reduce((sum, row) => sum + row.correct, 0);
    const total = monthlyData.reduce((sum, row) => sum + row.total, 0);
    expect(correct).toBe(477);
    expect(total - correct).toBe(206);
    expect(((correct / total) * 100).toFixed(1)).toBe("69.8");
  });

  it("does not let a stale cutoff wear a current Updated stamp", () => {
    expect(performanceSnapshotIsStale(PERFORMANCE_ARCHIVE_THROUGH_ISO, pulseEdition.date)).toBe(true);
    expect(pulseEdition.date).not.toBe("March 24, 2026");

    const copy = performanceArchiveCopy(pulseEdition.date);
    expect(copy.stale).toBe(true);
    expect(copy.label).toBe("2025–26 season · final through Mar 24, 2026");
    expect(dateLabelReadsAsCurrent(copy.label)).toBe(false);
    expect(copy.label).not.toContain(pulseEdition.date);
    expect(dateLabelReadsAsCurrent(copy.note)).toBe(false);
    expect(copy.note).toBe(PERFORMANCE_ARCHIVE_NOTE);
    expect(copy.note).toMatch(/Prior season/);
    expect(copy.note).not.toMatch(/hasn't started/);

    expect(dateLabelReadsAsCurrent("Updated March 24, 2026")).toBe(true);
    expect(dateLabelReadsAsCurrent(`Updated ${pulseEdition.date}`)).toBe(true);
    expect(dateLabelReadsAsCurrent(`Last updated: ${pulseEdition.date}`)).toBe(true);
  });

  it("uses Updated only when the graded cutoff is the current edition", () => {
    const current = performanceArchiveCopy("March 24, 2026");
    expect(current.stale).toBe(false);
    expect(current.label).toBe("Updated March 24, 2026");
    expect(current.note).toBe("");
    expect(dateLabelReadsAsCurrent(current.label)).toBe(true);

    expect(performanceDateLabel("2026-12-02", "December 2, 2026")).toBe("Updated December 2, 2026");
    expect(performanceSnapshotIsStale("2026-03-24", "not a date")).toBe(true);
    expect(performanceDateLabel("2026-03-24", "not a date")).toBe("2025–26 season · final through Mar 24, 2026");
  });

  it("renders an archival date label while the desk edition is later", () => {
    const { hook } = memoryLocation({ path: "/performance", static: true });
    const { container } = render(
      <ToastProvider>
        <Router hook={hook}>
          <SeasonPerformance />
        </Router>
      </ToastProvider>,
    );
    const live = performancePageModel(seasonPerformanceLedger);
    const lede = container.querySelector(".hi-lede");
    expect(lede).not.toBeNull();
    expect(live.mode).toBe("live");
    expect(lede).toHaveTextContent(live.lede);
    expect(lede).toHaveTextContent("2026–27 season · through");
    expect(dateLabelReadsAsCurrent(lede?.textContent ?? "")).toBe(false);
    expect(container.textContent).not.toMatch(/hasn't started/);
    expect(container.textContent).not.toMatch(/Updated March 24, 2026/);
    expect(container.textContent).not.toMatch(new RegExp(`Updated ${pulseEdition.date}`));

    const archiveLabel = container.querySelector("[data-testid='performance-archive-label']");
    expect(archiveLabel).toHaveTextContent("2025–26 season · final through Mar 24, 2026");
    const note = container.querySelector("[data-testid='performance-archive-note']");
    expect(note).toHaveTextContent(PERFORMANCE_ARCHIVE_NOTE);
    expect(dateLabelReadsAsCurrent(note?.textContent ?? "")).toBe(false);
    expect(container.textContent).toContain(live.summary?.throughDisplay ?? "");
    expect(container.textContent).toContain(`${live.summary?.straightUp.total} graded`);

    expect(container.textContent).toContain("477-206");
    expect(container.textContent).toContain("69.8% accuracy");
    expect(container.textContent).toContain("72/101");
    expect(container.textContent).toContain("42/58");
    const best = monthlyData.reduce((lead, row) => {
      const rate = row.total === 0 ? 0 : row.correct / row.total;
      const leadRate = lead.total === 0 ? 0 : lead.correct / lead.total;
      return rate > leadRate ? row : lead;
    }, monthlyData[0]!);
    const bestPct = ((best.correct / best.total) * 100).toFixed(1);
    expect(container.textContent).toContain(`${best.month} — ${bestPct}% (${best.correct}/${best.total})`);
    expect(container.textContent).not.toContain("January — 69.0% (98/142)");
  });

  it("does not hardcode a current-looking Updated date on the page", () => {
    const src = readFileSync(join(srcDir, "../pages/SeasonPerformance.tsx"), "utf8");
    expect(src).not.toMatch(/Updated March 24, 2026/);
    expect(src).not.toMatch(/hasn't started/);
    expect(src).toContain("performanceArchiveCopy(pulseEdition.date)");
    expect(src).toContain("description={live.lede}");
    expect(src).not.toContain("seasonPerformancePending");
  });
});
