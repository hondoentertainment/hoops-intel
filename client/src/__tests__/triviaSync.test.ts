import { beforeEach, describe, expect, it, vi } from "vitest";

vi.stubEnv("VITE_SUPABASE_URL", "https://test.supabase.co");
vi.stubEnv("VITE_SUPABASE_ANON_KEY", "test-anon-key");

const TOKEN_KEY = "hoops-intel-auth-token";

function jsonResponse(status: number, body: unknown): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => (typeof body === "string" ? body : JSON.stringify(body)),
    json: async () => body,
  } as Response;
}

describe("trivia account sync", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
    vi.resetModules();
    vi.stubEnv("VITE_SUPABASE_URL", "https://test.supabase.co");
    vi.stubEnv("VITE_SUPABASE_ANON_KEY", "test-anon-key");
  });

  it("falls back to localStorage when the reader is signed out", async () => {
    const { saveTriviaStreak, applyTriviaAnswer, emptyTriviaStreak } = await import("../lib/triviaStreak");
    saveTriviaStreak(applyTriviaAnswer(emptyTriviaStreak(), "2026-12-16", true));

    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const { hydrateTriviaState } = await import("../lib/triviaSync");
    const state = await hydrateTriviaState("2026-12-16");

    expect(state.status).toBe("guest");
    expect(state.streak.streak).toBe(1);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("falls back silently when the trivia table is missing", async () => {
    localStorage.setItem(TOKEN_KEY, "valid-token");
    const { saveTriviaStreak, applyTriviaAnswer, emptyTriviaStreak, loadTriviaStreak } = await import("../lib/triviaStreak");
    saveTriviaStreak(applyTriviaAnswer(emptyTriviaStreak(), "2026-12-16", true, 3));

    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes("/auth/v1/user")) {
          return jsonResponse(200, { id: "user-123", email: "reader@example.com", created_at: "2026-01-01" });
        }
        return jsonResponse(404, {
          code: "PGRST205",
          message: "Could not find the table 'public.trivia_answers' in the schema cache",
        });
      }),
    );

    const { hydrateTriviaState } = await import("../lib/triviaSync");
    const state = await hydrateTriviaState("2026-12-16");

    expect(state.status).toBe("signed-in-local");
    expect(state.streak.streak).toBe(1);
    expect(loadTriviaStreak().streak).toBe(1);
  });

  it("merges remote answers and uploads local-only days when the table exists", async () => {
    localStorage.setItem(TOKEN_KEY, "valid-token");
    const { saveTriviaStreak, applyTriviaAnswer, emptyTriviaStreak } = await import("../lib/triviaStreak");
    saveTriviaStreak(applyTriviaAnswer(emptyTriviaStreak(), "2026-12-16", true, 3));

    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.includes("/auth/v1/user")) {
        return jsonResponse(200, { id: "user-123", email: "reader@example.com", created_at: "2026-01-01" });
      }
      if (url.includes("/rest/v1/trivia_answers") && (!init || init.method === undefined || init.method === "GET")) {
        return jsonResponse(200, [
          {
            question_date: "2026-12-15",
            selected_index: 1,
            is_correct: true,
            answered_at: "2026-12-15T12:00:00Z",
          },
        ]);
      }
      if (url.includes("/rest/v1/trivia_answers") && init?.method === "POST") {
        return jsonResponse(201, []);
      }
      return jsonResponse(500, { message: `unexpected ${url}` });
    });
    vi.stubGlobal("fetch", fetchMock);

    const { hydrateTriviaState } = await import("../lib/triviaSync");
    const state = await hydrateTriviaState("2026-12-16");

    expect(state.status).toBe("synced");
    expect(state.streak.streak).toBe(2);
    expect(state.streak.history.map((entry) => entry.date)).toEqual(["2026-12-15", "2026-12-16"]);

    const upsert = fetchMock.mock.calls.find((call) => String(call[0]).includes("on_conflict=user_id,question_date"));
    expect(upsert).toBeTruthy();
    expect(String(upsert?.[1]?.body)).toContain("2026-12-16");
  });

  it("locks today's question from the account row on a second device", async () => {
    localStorage.setItem(TOKEN_KEY, "valid-token");

    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes("/auth/v1/user")) {
          return jsonResponse(200, { id: "user-123", email: "reader@example.com", created_at: "2026-01-01" });
        }
        if (url.includes("/rest/v1/trivia_answers")) {
          return jsonResponse(200, [
            {
              question_date: "2026-12-23",
              selected_index: 3,
              is_correct: true,
              answered_at: "2026-12-23T12:00:00Z",
            },
          ]);
        }
        return jsonResponse(500, {});
      }),
    );

    const { hydrateTriviaState } = await import("../lib/triviaSync");
    const state = await hydrateTriviaState("2026-12-23");

    expect(state.status).toBe("synced");
    expect(state.todayResult).toEqual({ date: "2026-12-23", selectedIndex: 3, correct: true });
    expect(state.streak.streak).toBe(1);
  });

  it("keeps the local answer when an upsert cannot reach the table", async () => {
    localStorage.setItem(TOKEN_KEY, "valid-token");

    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes("/auth/v1/user")) {
          return jsonResponse(200, { id: "user-123", email: "reader@example.com", created_at: "2026-01-01" });
        }
        return jsonResponse(404, { code: "PGRST205", message: "Could not find the table 'public.trivia_answers'" });
      }),
    );

    const { persistTriviaAnswer } = await import("../lib/triviaSync");
    const { loadTriviaStreak } = await import("../lib/triviaStreak");
    const state = await persistTriviaAnswer("2026-12-23", 3, true);

    expect(state.status).toBe("signed-in-local");
    expect(state.streak.streak).toBe(1);
    expect(loadTriviaStreak().history[0]).toMatchObject({ date: "2026-12-23", selectedIndex: 3, correct: true });
  });

  it("does not report synced when uploading local-only answers fails", async () => {
    localStorage.setItem(TOKEN_KEY, "valid-token");
    const { saveTriviaStreak, applyTriviaAnswer, emptyTriviaStreak } = await import("../lib/triviaStreak");
    saveTriviaStreak(applyTriviaAnswer(emptyTriviaStreak(), "2026-12-16", true, 3));

    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.includes("/auth/v1/user")) {
          return jsonResponse(200, { id: "user-123", email: "reader@example.com", created_at: "2026-01-01" });
        }
        if (url.includes("/rest/v1/trivia_answers") && init?.method === "POST") {
          return jsonResponse(500, { message: "write failed" });
        }
        if (url.includes("/rest/v1/trivia_answers")) {
          return jsonResponse(200, [
            {
              question_date: "2026-12-15",
              selected_index: 1,
              is_correct: true,
              answered_at: "2026-12-15T12:00:00Z",
            },
          ]);
        }
        return jsonResponse(500, {});
      }),
    );

    const { hydrateTriviaState } = await import("../lib/triviaSync");
    const state = await hydrateTriviaState("2026-12-16");

    expect(state.status).toBe("signed-in-local");
    expect(state.streak.streak).toBe(2);
  });

  it("does not import or upload another account's cached answers", async () => {
    const { saveTriviaStreak, saveTriviaCacheOwner, applyTriviaAnswer, emptyTriviaStreak, loadTriviaStreak } =
      await import("../lib/triviaStreak");
    saveTriviaStreak(applyTriviaAnswer(emptyTriviaStreak(), "2026-12-22", true, 2));
    saveTriviaCacheOwner("user-a");
    localStorage.setItem(TOKEN_KEY, "token-b");

    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.includes("/auth/v1/user")) {
        return jsonResponse(200, { id: "user-b", email: "b@example.com", created_at: "2026-01-01" });
      }
      if (url.includes("/rest/v1/trivia_answers") && init?.method === "POST") {
        return jsonResponse(201, []);
      }
      if (url.includes("/rest/v1/trivia_answers")) {
        return jsonResponse(200, [
          {
            question_date: "2026-12-21",
            selected_index: 0,
            is_correct: true,
            answered_at: "2026-12-21T12:00:00Z",
          },
        ]);
      }
      return jsonResponse(500, {});
    });
    vi.stubGlobal("fetch", fetchMock);

    const { hydrateTriviaState } = await import("../lib/triviaSync");
    const state = await hydrateTriviaState("2026-12-23");

    expect(state.status).toBe("synced");
    expect(state.streak.history.map((entry) => entry.date)).toEqual(["2026-12-21"]);
    expect(state.streak.history.some((entry) => entry.date === "2026-12-22")).toBe(false);
    expect(loadTriviaStreak().history.map((entry) => entry.date)).toEqual(["2026-12-21"]);

    const upsert = fetchMock.mock.calls.find((call) => String(call[0]).includes("on_conflict=user_id,question_date"));
    expect(upsert).toBeUndefined();
  });
});
