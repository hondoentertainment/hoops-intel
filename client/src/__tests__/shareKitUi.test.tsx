import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import ShareKit from "../components/ShareKit";
import { copyShareText, powerRankingsShare } from "../lib/shareKit";
import type { PowerRankRow } from "../lib/powerRankings";

vi.mock("../lib/shareKit", async () => {
  const actual = await vi.importActual<typeof import("../lib/shareKit")>("../lib/shareKit");
  return { ...actual, copyShareText: vi.fn(actual.copyShareText) };
});

const row: PowerRankRow = {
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
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("ShareKit", () => {
  it("copies the Reddit table and announces Copied through aria-live", async () => {
    vi.mocked(copyShareText).mockResolvedValue(true);
    const user = userEvent.setup();
    render(<ShareKit payload={powerRankingsShare([row], "2026-27")} />);

    const kit = screen.getByTestId("share-kit");
    expect(kit).toHaveStyle({ background: "#F6F4EF" });
    const reddit = screen.getByRole("button", { name: "Copy Reddit table" });
    expect(reddit).toHaveStyle({ minHeight: "44px" });
    await user.click(reddit);

    await waitFor(() => expect(copyShareText).toHaveBeenCalled());
    const copied = String(vi.mocked(copyShareText).mock.calls[0]?.[0] ?? "");
    expect(copied).toContain("| 1 | Boston Celtics | 24-6 | +9.2 | 8-2 | W3 |");
    expect(copied).toContain("Source: [Hoops Intel](https://hoopsintel.net/power-rankings)");
    expect(screen.getByRole("button", { name: "Copied!" })).toBeTruthy();
    expect(screen.getByRole("status")).toHaveAttribute("aria-live", "polite");
    expect(screen.getByRole("status")).toHaveTextContent("Copied!");
  });

  it("copies an X-ready list with the canonical URL", async () => {
    vi.mocked(copyShareText).mockResolvedValue(true);
    const user = userEvent.setup();
    render(<ShareKit payload={powerRankingsShare([row], "2026-27")} />);
    await user.click(screen.getByRole("button", { name: "Copy for X" }));
    await waitFor(() => expect(copyShareText).toHaveBeenCalled());
    const copied = String(vi.mocked(copyShareText).mock.calls[0]?.[0] ?? "");
    expect(copied).toContain("1. BOS 24-6");
    expect(copied).toContain("https://hoopsintel.net/power-rankings");
    expect(screen.getByRole("status")).toHaveTextContent("Copied!");
  });

  it("downloads a PNG and falls back when the OG endpoint returns SVG", async () => {
    const png = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3, 4]);
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/api/og")) {
        return new Response("<svg xmlns='http://www.w3.org/2000/svg'></svg>", {
          status: 200,
          headers: { "content-type": "image/svg+xml" },
        });
      }
      return new Response(png, { status: 200, headers: { "content-type": "image/png" } });
    });
    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("URL", {
      ...URL,
      createObjectURL: vi.fn(() => "blob:share"),
      revokeObjectURL: vi.fn(),
    });
    const click = vi.fn();
    const originalCreate = document.createElement.bind(document);
    vi.spyOn(document, "createElement").mockImplementation((tag: string) => {
      const el = originalCreate(tag);
      if (tag === "a") {
        Object.defineProperty(el, "click", { value: click });
      }
      if (tag === "canvas") {
        Object.defineProperty(el, "getContext", {
          value: () => ({
            fillStyle: "",
            fillRect: vi.fn(),
            drawImage: vi.fn(),
          }),
        });
        Object.defineProperty(el, "toBlob", {
          value: (cb: (blob: Blob | null) => void) => cb(new Blob([png], { type: "image/png" })),
        });
      }
      return el;
    });
    vi.stubGlobal(
      "Image",
      class {
        onload: (() => void) | null = null;
        onerror: (() => void) | null = null;
        naturalWidth = 1200;
        naturalHeight = 630;
        decoding = "async";
        set src(_value: string) {
          queueMicrotask(() => this.onload?.());
        }
      },
    );

    const user = userEvent.setup();
    render(<ShareKit payload={powerRankingsShare([row], "2026-27")} />);
    await user.click(screen.getByRole("button", { name: "Download PNG" }));
    await waitFor(() => expect(click).toHaveBeenCalled());
    expect(screen.getByRole("button", { name: "Downloaded!" })).toBeTruthy();
    expect(screen.getByRole("status")).toHaveTextContent("Downloaded!");
  });

  it("opens a share menu from the hub action bar without a standalone card", async () => {
    vi.mocked(copyShareText).mockResolvedValue(true);
    const user = userEvent.setup();
    render(<ShareKit payload={powerRankingsShare([row], "2026-27")} variant="menu" heading="Share this board" />);
    expect(screen.queryByRole("heading", { name: "Share this board" })).toBeNull();
    const trigger = screen.getByRole("button", { name: "Share ▾" });
    expect(trigger).toHaveStyle({ minHeight: "44px" });
    await user.click(trigger);
    expect(screen.getByRole("menu", { name: "Share this board" })).toBeInTheDocument();
    await user.click(screen.getByRole("menuitem", { name: "Copy for X" }));
    await waitFor(() => expect(copyShareText).toHaveBeenCalled());
    expect(screen.getByRole("status")).toHaveTextContent("Copied!");
  });
});
