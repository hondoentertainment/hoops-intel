import type { ReactNode } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import { ToastProvider } from "../contexts/ToastContext";
import PlayerCompare from "../pages/PlayerCompare";
import { pulseIndex } from "../lib/pulseData";
import { playerSlug } from "../lib/identity";

function renderAt(path: string, node: ReactNode) {
  const { hook } = memoryLocation({ path, static: true });
  return render(
    <ToastProvider>
      <Router hook={hook}>{node}</Router>
    </ToastProvider>,
  );
}

describe("PlayerCompare page", () => {
  it("defaults the two selects to the top two Pulse Index players", async () => {
    renderAt("/compare-players", <PlayerCompare />);
    const selects = screen.getAllByRole("combobox");
    expect(selects).toHaveLength(2);
    expect(selects[0]).toHaveValue("0");
    expect(selects[1]).toHaveValue("1");
    expect(screen.getAllByRole("heading", { level: 2 }).map((node) => node.textContent)).toEqual([
      pulseIndex[0]!.player,
      pulseIndex[1]!.player,
    ]);
    await waitFor(() => {
      expect(document.title).toContain(pulseIndex[0]!.player);
      expect(document.title).toContain(pulseIndex[1]!.player);
    });
    const image = document.querySelector('meta[property="og:image"]')?.getAttribute("content");
    expect(image).toBe(
      `https://hoopsintel.net/api/og?type=compare&a=${playerSlug(pulseIndex[0]!.player)}&b=${playerSlug(pulseIndex[1]!.player)}`,
    );
    expect(document.querySelector('meta[property="og:image:type"]')?.getAttribute("content")).toBe("image/png");
  });
});
