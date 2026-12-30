import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderToString } from "react-dom/server";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import type { ReactNode } from "react";
import Pro from "../pages/Pro";
import MobilePro from "../components/mobile/MobilePro";
import { ThemeProvider } from "../contexts/ThemeContext";
import { ToastProvider } from "../contexts/ToastContext";

const authState = vi.hoisted(() => ({ configured: false }));

vi.mock("../lib/supabaseClient", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../lib/supabaseClient")>();
  return {
    ...actual,
    get isSupabaseConfigured() {
      return authState.configured;
    },
  };
});

function wrap(node: ReactNode, path = "/pro") {
  const { hook } = memoryLocation({ path, static: true });
  return (
    <ThemeProvider>
      <ToastProvider>
        <Router hook={hook}>{node}</Router>
      </ToastProvider>
    </ThemeProvider>
  );
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function stubOpsFetch(handler: (url: string, init?: RequestInit) => Promise<Response> | Response) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.includes("/api/ops-readiness")) return handler(url, init);
      return jsonResponse([]);
    }),
  );
}

const PULSE_CTA = "Explore the free Pulse Index";

describe("Pro checkout first paint", () => {
  afterEach(() => {
    cleanup();
    authState.configured = false;
    vi.unstubAllGlobals();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("SSR HTML shows $5/month and $40/year on desktop and mobile with no checking copy", () => {
    const html = renderToString(
      <ThemeProvider>
        <ToastProvider>
          <Router ssrPath="/pro">
            <Pro />
          </Router>
        </ToastProvider>
      </ThemeProvider>,
    );
    expect(html).not.toContain("Checking checkout");
    expect(html).toContain("$5/month");
    expect(html).toContain("$40/year");
    expect(html).toContain("Hoops Intel Pro is coming soon");
    expect(html).toContain("Checkout is not open yet");
    expect(html).toContain("Checkout isn’t open yet");
    expect(html).toContain('data-testid="desktop-pro"');
    expect(html).toContain('data-testid="mobile-pro"');
    expect(html).toContain('data-testid="pro-plan-cards"');
    expect(html).toContain('data-testid="pro-checkout-unavailable"');
    expect(html).toContain(PULSE_CTA);
    expect(html).toContain('href="/pulse"');
    expect(html).not.toContain("Billing is handled by Stripe");
    expect(html).not.toContain("Stripe keys");
    expect(html).not.toContain("CHECKOUT NOT OPEN YET");
  });

  it("renders prices and Pulse Index links before ops-readiness resolves", () => {
    stubOpsFetch(() => new Promise(() => {}));
    render(wrap(<Pro />));

    expect(screen.queryByText(/Checking checkout/)).toBeNull();

    const desktop = screen.getByTestId("desktop-pro");
    expect(within(desktop).getByText("$5/month")).toBeInTheDocument();
    expect(within(desktop).getByText("$40/year")).toBeInTheDocument();
    expect(within(desktop).getByTestId("pro-checkout-unavailable")).toHaveTextContent(
      "Hoops Intel Pro is coming soon",
    );
    const pulseLinks = within(desktop).getAllByRole("link", { name: PULSE_CTA });
    expect(pulseLinks.length).toBeGreaterThanOrEqual(2);
    for (const link of pulseLinks) {
      expect(link).toHaveAttribute("href", "/pulse");
      expect(link).not.toHaveAttribute("aria-disabled", "true");
    }
    expect(within(desktop).queryByRole("button", { name: "CHECKOUT NOT OPEN YET" })).toBeNull();
    expect(within(desktop).getByTestId("pro-plan-checkout-note")).toHaveTextContent(/nothing is charged/);
    expect(desktop).not.toHaveTextContent("Billing is handled by Stripe");
    expect(desktop).toHaveTextContent("Billing by Stripe when checkout opens");

    const mobile = screen.getByTestId("mobile-pro");
    expect(within(mobile).getByText("$5/month")).toBeInTheDocument();
    expect(within(mobile).getByText("$40/year")).toBeInTheDocument();
    const mobileCta = within(mobile).getByRole("link", { name: PULSE_CTA });
    expect(mobileCta).toHaveAttribute("href", "/pulse");
    expect(within(mobile).getByText(/nothing is charged/)).toBeInTheDocument();
    expect(mobile).not.toHaveTextContent("Billing is handled by Stripe");
  });

  it("upgrades plan cards to live checkout CTAs when stripe.checkoutReady is true", async () => {
    stubOpsFetch(() => jsonResponse({ stripe: { checkoutReady: true, webhookReady: true } }));
    render(wrap(<Pro />));

    const desktop = screen.getByTestId("desktop-pro");
    await waitFor(() => {
      expect(within(desktop).getByRole("button", { name: "GO PRO MONTH" })).toBeEnabled();
    });
    expect(within(desktop).getByRole("button", { name: "GO PRO YEAR" })).toBeEnabled();
    expect(within(desktop).getByRole("button", { name: "GO PRO YEAR" })).toHaveClass("hi-pill-primary");
    expect(within(desktop).getByRole("button", { name: "GO PRO MONTH" })).toHaveClass("hi-pill");
    expect(within(desktop).queryByTestId("pro-checkout-unavailable")).toBeNull();
    expect(within(desktop).getByText("$5/month")).toBeInTheDocument();
    expect(within(desktop).getByText("$40/year")).toBeInTheDocument();

    const mobile = screen.getByTestId("mobile-pro");
    expect(within(mobile).getByRole("button", { name: "Go Pro yearly" })).toBeEnabled();
    expect(within(mobile).queryByText(/nothing is charged/)).toBeNull();
  });

  it("keeps Create an account CTAs when client auth is configured and checkout is not", async () => {
    authState.configured = true;
    stubOpsFetch(() =>
      jsonResponse({
        stripe: { checkoutReady: false, webhookReady: false },
        supabase: { serverReady: true },
      }),
    );
    render(wrap(<Pro />));

    const desktop = screen.getByTestId("desktop-pro");
    await waitFor(() => {
      expect(within(desktop).getAllByRole("link", { name: "Create an account" }).length).toBeGreaterThanOrEqual(2);
    });
    expect(within(desktop).queryByRole("link", { name: PULSE_CTA })).toBeNull();

    const mobile = screen.getByTestId("mobile-pro");
    expect(within(mobile).getByRole("button", { name: "Create an account" })).toBeEnabled();
  });

  it("refreshes closed-checkout account labels after a local session appears", async () => {
    authState.configured = true;
    stubOpsFetch(() => jsonResponse({ stripe: { checkoutReady: false, webhookReady: false } }));
    render(wrap(<Pro />));

    const desktop = screen.getByTestId("desktop-pro");
    await waitFor(() => {
      expect(within(desktop).getAllByRole("link", { name: "Create an account" }).length).toBeGreaterThanOrEqual(2);
    });

    localStorage.setItem("hoops-intel-auth-token", "session-token");
    window.dispatchEvent(new Event("hoops-intel-auth-change"));

    await waitFor(() => {
      expect(within(desktop).getAllByRole("link", { name: "Go to account" }).length).toBeGreaterThanOrEqual(2);
    });
    expect(within(screen.getByTestId("mobile-pro")).getByRole("button", { name: "Go to account" })).toBeEnabled();
  });

  it("keeps Pulse Index links when server auth is ready but the client cannot sign in", async () => {
    stubOpsFetch(() =>
      jsonResponse({
        stripe: { checkoutReady: false, webhookReady: false },
        supabase: { serverReady: true },
      }),
    );
    render(wrap(<Pro />));

    await waitFor(() => {
      expect(screen.getByTestId("pro-checkout-unavailable")).toBeInTheDocument();
    });
    expect(screen.getAllByRole("link", { name: PULSE_CTA }).length).toBeGreaterThanOrEqual(2);
    expect(screen.queryByRole("link", { name: "Create an account" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Create an account" })).toBeNull();
  });

  it("keeps the coming-soon fallback when ops-readiness fails", async () => {
    stubOpsFetch(() => Promise.reject(new Error("offline")));
    render(wrap(<Pro />));

    await waitFor(() => {
      expect(screen.getByTestId("pro-checkout-unavailable")).toBeInTheDocument();
    });
    expect(screen.queryByText(/Checking checkout/)).toBeNull();
    expect(screen.getByTestId("desktop-pro")).toHaveTextContent("$5/month");
    expect(screen.getByTestId("desktop-pro")).toHaveTextContent("$40/year");
    expect(screen.getByTestId("mobile-pro")).toHaveTextContent("$5/month");
    expect(screen.queryByRole("button", { name: "GO PRO MONTH" })).toBeNull();
    expect(screen.getAllByRole("link", { name: PULSE_CTA }).length).toBeGreaterThanOrEqual(2);
  });

  it("aborts a hung ops-readiness fetch after 2 seconds and keeps the fallback", async () => {
    vi.useFakeTimers();
    let captured: AbortSignal | undefined;
    stubOpsFetch((_url, init) => {
      captured = init?.signal;
      return new Promise((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () => {
          reject(Object.assign(new Error("Aborted"), { name: "AbortError" }));
        });
      });
    });

    render(wrap(<Pro />));
    expect(screen.queryByText(/Checking checkout/)).toBeNull();
    expect(screen.getByTestId("desktop-pro")).toHaveTextContent("$5/month");
    expect(captured?.aborted).toBe(false);

    await vi.advanceTimersByTimeAsync(1999);
    expect(captured?.aborted).toBe(false);

    await vi.advanceTimersByTimeAsync(1);
    expect(captured?.aborted).toBe(true);
    expect(screen.getByTestId("pro-checkout-unavailable")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "GO PRO MONTH" })).toBeNull();
    expect(screen.getByTestId("mobile-pro")).toHaveTextContent(PULSE_CTA);
  });

  it("upgrades the phone paywall CTA only after checkoutReady is true", () => {
    const { rerender } = render(
      <MobilePro
        features={[{ title: "Ad-free desk" }]}
        annualPrice="$40"
        monthlyPrice="$5"
        checkoutReady={false}
        accountsReady={false}
        isPro={false}
        planLabel=""
        renewsLabel=""
        signedIn={false}
        error=""
        portalError=""
        checkoutLoading={null}
        portalLoading={false}
        onCheckout={() => {}}
        onPortal={() => {}}
        onSignIn={() => {}}
      />,
    );
    expect(screen.queryByText(/Checking checkout/)).toBeNull();
    expect(screen.getByText("$5/month")).toBeInTheDocument();
    expect(screen.getByText("$40/year")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: PULSE_CTA })).toHaveAttribute("href", "/pulse");

    rerender(
      <MobilePro
        features={[{ title: "Ad-free desk" }]}
        annualPrice="$40"
        monthlyPrice="$5"
        checkoutReady
        accountsReady={false}
        isPro={false}
        planLabel=""
        renewsLabel=""
        signedIn={false}
        error=""
        portalError=""
        checkoutLoading={null}
        portalLoading={false}
        onCheckout={() => {}}
        onPortal={() => {}}
        onSignIn={() => {}}
      />,
    );
    expect(screen.getByRole("button", { name: "Go Pro yearly" })).toBeEnabled();
  });
});
