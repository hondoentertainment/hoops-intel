import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderToString } from "react-dom/server";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import type { ComponentType, ReactNode } from "react";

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

async function loadDesk(configured: boolean) {
  vi.resetModules();
  vi.stubEnv("VITE_SUPABASE_URL", configured ? "https://example.supabase.co" : "");
  vi.stubEnv("VITE_SUPABASE_ANON_KEY", configured ? "test-anon-key" : "");
  const [{ default: Account }, { ThemeProvider }, { ToastProvider }] = await Promise.all([
    import("../pages/Account"),
    import("../contexts/ThemeContext"),
    import("../contexts/ToastContext"),
  ]);

  function wrap(node: ReactNode, path = "/account") {
    const { hook } = memoryLocation({ path, static: true });
    return (
      <ThemeProvider>
        <ToastProvider>
          <Router hook={hook}>{node}</Router>
        </ToastProvider>
      </ThemeProvider>
    );
  }

  function ssrHtml() {
    return renderToString(
      <ThemeProvider>
        <ToastProvider>
          <Router ssrPath="/account">
            <Account />
          </Router>
        </ToastProvider>
      </ThemeProvider>,
    );
  }

  return { Account: Account as ComponentType, wrap, ssrHtml };
}

describe("Account desk gate", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.resetModules();
    localStorage.clear();
  });

  it("SSR HTML shows the coming-soon fallback instead of a loading desk", async () => {
    const { ssrHtml } = await loadDesk(false);
    const html = ssrHtml();
    expect(html).toContain("Accounts are coming soon");
    expect(html).toMatch(/Sign-in isn(?:'|&#x27;)t open yet, and nothing is lost\./);
    expect(html).toContain('href="/my-pulse"');
    expect(html).toContain('href="/pulse"');
    expect(html).toContain('href="/pick-em"');
    expect(html).not.toContain("Loading your desk");
  });

  it("shows the coming-soon state when client auth is not configured", async () => {
    stubOpsFetch(() => new Promise(() => {}));
    const { Account, wrap } = await loadDesk(false);
    render(wrap(<Account />));

    expect(await screen.findByRole("heading", { name: "Accounts are coming soon" })).toBeInTheDocument();
    expect(screen.getAllByText("Sign-in isn't open yet, and nothing is lost.").length).toBeGreaterThan(0);
    expect(screen.getByTestId("account-coming-soon")).toHaveTextContent("still work without an account");
    const fallback = screen.getByTestId("account-coming-soon");
    expect(fallback.querySelector('a[href="/my-pulse"]')).toHaveTextContent("My Pulse favorites");
    expect(fallback.querySelector('a[href="/pulse"]')).toHaveTextContent("Pulse Index");
    expect(fallback.querySelector('a[href="/pick-em"]')).toHaveTextContent("Pick 'Em");
    expect(screen.queryByRole("heading", { name: "Loading your desk" })).toBeNull();
    expect(screen.queryByRole("heading", { name: "Sign in to manage your desk" })).toBeNull();
  });

  it("shows a sign-in prompt when auth is configured, the server is ready, and nobody is signed in", async () => {
    stubOpsFetch(() =>
      jsonResponse({
        supabase: { serverReady: true },
        stripe: { checkoutReady: false },
      }),
    );
    const { Account, wrap } = await loadDesk(true);
    render(wrap(<Account />));

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "Sign in to manage your desk" })).toBeInTheDocument();
    });
    expect(screen.getByTestId("guest-notice")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sign in" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Loading your desk" })).toBeNull();
    expect(screen.queryByTestId("account-coming-soon")).toBeNull();
  });

  it("shows the sign-in prompt when a stored session is rejected", async () => {
    localStorage.setItem("hoops-intel-auth-token", "expired-token");
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes("/api/ops-readiness")) {
          return jsonResponse({ supabase: { serverReady: true }, stripe: { checkoutReady: false } });
        }
        if (url.includes("/auth/v1/user")) {
          return jsonResponse({ message: "invalid" }, 401);
        }
        return jsonResponse([]);
      }),
    );
    const { Account, wrap } = await loadDesk(true);
    render(wrap(<Account />));

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "Sign in to manage your desk" })).toBeInTheDocument();
    });
    expect(screen.queryByTestId("account-coming-soon")).toBeNull();
    expect(screen.queryByRole("heading", { name: "Loading your desk" })).toBeNull();
  });

  it("falls back to coming soon when the readiness check fails", async () => {
    stubOpsFetch(() => Promise.reject(new Error("offline")));
    const { Account, wrap } = await loadDesk(true);
    render(wrap(<Account />));

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "Accounts are coming soon" })).toBeInTheDocument();
    });
    expect(screen.getByTestId("account-coming-soon")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Loading your desk" })).toBeNull();
    expect(screen.queryByRole("heading", { name: "Sign in to manage your desk" })).toBeNull();
  });

  it("keeps a signed-in desk when readiness is slow and the session lookup still succeeds", async () => {
    localStorage.setItem("hoops-intel-auth-token", "live-token");
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes("/api/ops-readiness")) {
          await new Promise((resolve) => setTimeout(resolve, 1800));
          return jsonResponse({ supabase: { serverReady: true }, stripe: { checkoutReady: false } });
        }
        if (url.includes("/auth/v1/user")) {
          await new Promise((resolve) => setTimeout(resolve, 1200));
          return jsonResponse({
            id: "user-1",
            email: "desk@hoopsintel.net",
            created_at: "2026-01-01",
          });
        }
        return jsonResponse([]);
      }),
    );
    const { Account, wrap } = await loadDesk(true);
    render(wrap(<Account />));

    await waitFor(
      () => {
        expect(screen.getByRole("heading", { name: "Settings & billing" })).toBeInTheDocument();
      },
      { timeout: 4000 },
    );
    expect(screen.getByText("desk@hoopsintel.net")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Sign in to manage your desk" })).toBeNull();
    expect(screen.queryByRole("heading", { name: "Loading your desk" })).toBeNull();
  });

  it("falls back after a hung readiness check times out", async () => {
    vi.useFakeTimers();
    stubOpsFetch((_url, init) => {
      return new Promise((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () => {
          reject(Object.assign(new Error("Aborted"), { name: "AbortError" }));
        });
      });
    });
    const { Account, wrap } = await loadDesk(true);
    render(wrap(<Account />));

    expect(screen.getByRole("heading", { name: "Accounts are coming soon" })).toBeInTheDocument();
    await vi.advanceTimersByTimeAsync(2500);
    expect(screen.getByRole("heading", { name: "Accounts are coming soon" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Loading your desk" })).toBeNull();
  });
});
