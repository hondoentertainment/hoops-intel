import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import { ToastProvider } from "../contexts/ToastContext";
import Archive from "../pages/Archive";
import { archiveEditions } from "../lib/archiveData";
import { archiveMonthKey } from "../lib/archiveSearch";

function renderArchive() {
  const { hook } = memoryLocation({ path: "/archive", static: true });
  return render(
    <ToastProvider>
      <Router hook={hook}>
        <Archive />
      </Router>
    </ToastProvider>,
  );
}

describe("archive month dropdown", () => {
  afterEach(() => {
    cleanup();
  });

  it("lists human-readable months and filters May editions", async () => {
    const user = userEvent.setup();
    renderArchive();
    const select = screen.getByLabelText("Filter by month");
    const labels = [...select.querySelectorAll("option")].map((option) => option.textContent);
    expect(labels).toContain("All months");
    expect(labels).toContain("Dec 2026");
    expect(labels).toContain("May 2026");
    expect(labels.some((label) => label?.includes("May 24"))).toBe(false);
    expect(labels).not.toContain("2026-12");

    await user.selectOptions(select, "2026-05");
    const mayCount = archiveEditions.filter((edition) => archiveMonthKey(edition) === "2026-05").length;
    expect(screen.getByText(new RegExp(`${mayCount} edition`))).toBeInTheDocument();
  });
});
