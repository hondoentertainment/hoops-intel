// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";
import { parseEspnStandings } from "../lib/standings";
import {
  fetchStandingsResilient,
  pullEspnStandings,
  readStoredStandings,
  retryDelayMs,
  STANDINGS_API_PATH,
  STANDINGS_SESSION_KEY,
  STANDINGS_STALE_MAX_MS,
  writeStoredStandings,
} from "../lib/standingsFeed";
import { STANDINGS_SOURCE_URL } from "../lib/standings";
import { espnStandingsPayload, jsonResponse } from "./espnStandingsFixture";

class MemoryStorage implements Storage {
  private map = new Map<string, string>();
  get length() {
    return this.map.size;
  }
  clear() {
    this.map.clear();
  }
  getItem(key: string) {
    return this.map.get(key) ?? null;
  }
  key(index: number) {
    return [...this.map.keys()][index] ?? null;
  }
  removeItem(key: string) {
    this.map.delete(key);
  }
  setItem(key: string, value: string) {
    this.map.set(key, value);
  }
}

const NOW = 1_700_000_000_000;

function parsedBoard() {
  return parseEspnStandings(espnStandingsPayload(), NOW);
}

describe("retryDelayMs", () => {
  it("backs off exponentially without jitter when random is zero", () => {
    expect(retryDelayMs(1, () => 0)).toBe(200);
    expect(retryDelayMs(2, () => 0)).toBe(400);
    expect(retryDelayMs(3, () => 0)).toBe(800);
  });
});

describe("pullEspnStandings", () => {
  it("retries a 503 and a partial table, then accepts the first full 30-team payload", async () => {
    const delays: number[] = [];
    const urls: string[] = [];
    let calls = 0;
    const board = await pullEspnStandings({
      random: () => 0,
      sleep: async (ms) => {
        delays.push(ms);
      },
      fetchImpl: async (url, init) => {
        const headers = init?.headers as Record<string, string>;
        expect(headers["User-Agent"]).toBeUndefined();
        expect(JSON.stringify(headers)).not.toMatch(/HoopsIntel/i);
        urls.push(String(url));
        calls += 1;
        if (calls === 1) return jsonResponse("nope", 503);
        if (calls === 2) return jsonResponse(espnStandingsPayload(undefined, ["SA", "LAL"]));
        return jsonResponse(espnStandingsPayload());
      },
    });

    expect(calls).toBe(3);
    expect(delays).toEqual([200, 400]);
    expect(urls.every((url) => url === STANDINGS_SOURCE_URL)).toBe(true);
    expect(board.east).toHaveLength(15);
    expect(board.west).toHaveLength(15);
    expect(board.stale).toBe(false);
  });

  it("does not turn a failed or partial response into records", async () => {
    let calls = 0;
    await expect(
      pullEspnStandings({
        attempts: 2,
        sleep: async () => {},
        fetchImpl: async () => {
          calls += 1;
          return jsonResponse(espnStandingsPayload(["BOS"], ["SA"]), calls === 1 ? 200 : 503);
        },
      }),
    ).rejects.toThrow(/ESPN standings error: 503|15/);
    expect(calls).toBe(2);
  });

  it("waits for Retry-After on 429", async () => {
    const delays: number[] = [];
    let calls = 0;
    const board = await pullEspnStandings({
      sleep: async (ms) => {
        delays.push(ms);
      },
      fetchImpl: async () => {
        calls += 1;
        if (calls === 1) {
          return new Response("{}", {
            status: 429,
            headers: { "content-type": "application/json", "retry-after": "1" },
          });
        }
        return jsonResponse(espnStandingsPayload());
      },
    });
    expect(board.west).toHaveLength(15);
    expect(delays).toEqual([1000]);
  });

  it("retries when the upstream hangs past the timeout", async () => {
    let calls = 0;
    await expect(
      pullEspnStandings({
        attempts: 2,
        timeoutMs: 20,
        sleep: async () => {},
        fetchImpl: (_url, init) => {
          calls += 1;
          return new Promise((_resolve, reject) => {
            init?.signal?.addEventListener("abort", () => {
              const err = new Error("aborted");
              err.name = "AbortError";
              reject(err);
            });
          });
        },
      }),
    ).rejects.toThrow(/timed out/i);
    expect(calls).toBe(2);
  });
});

describe("fetchStandingsResilient", () => {
  let storage: MemoryStorage;

  beforeEach(() => {
    storage = new MemoryStorage();
  });

  it("calls the same-origin route and keeps a complete table for the next miss", async () => {
    const seen: string[] = [];
    const board = await fetchStandingsResilient({
      storage,
      now: () => NOW,
      random: () => 0,
      sleep: async () => {},
      fetchImpl: async (url, init) => {
        seen.push(String(url));
        const headers = init?.headers as Record<string, string>;
        expect(headers["User-Agent"]).toBeUndefined();
        expect(headers.Accept).toBe("application/json");
        return jsonResponse(espnStandingsPayload());
      },
    });

    expect(seen).toEqual([STANDINGS_API_PATH]);
    expect(board.east).toHaveLength(15);
    expect(board.west).toHaveLength(15);
    expect(storage.getItem(STANDINGS_SESSION_KEY)).toBeTruthy();

    let secondCalls = 0;
    const stale = await fetchStandingsResilient({
      storage,
      now: () => NOW + 1_000,
      attempts: 2,
      sleep: async () => {},
      fetchImpl: async () => {
        secondCalls += 1;
        return jsonResponse({ error: "standings_unavailable" }, 503);
      },
    });
    expect(secondCalls).toBe(2);
    expect(stale.stale).toBe(true);
    expect(stale.east).toHaveLength(15);
    expect(stale.west).toHaveLength(15);
    expect(stale.fetchedAt).toBe(board.fetchedAt);
  });

  it("uses a stale 503 body from the server without another attempt", async () => {
    const cached = parsedBoard();
    let calls = 0;
    const board = await fetchStandingsResilient({
      storage,
      now: () => NOW,
      fetchImpl: async () => {
        calls += 1;
        return jsonResponse({ ...cached, stale: true }, 503);
      },
    });
    expect(calls).toBe(1);
    expect(board.stale).toBe(true);
    expect(board.east).toHaveLength(15);
    expect(board.west).toHaveLength(15);
  });

  it("falls back to ESPN when the API route is the Vite HTML shell", async () => {
    const seen: string[] = [];
    const board = await fetchStandingsResilient({
      storage: null,
      sleep: async () => {},
      fetchImpl: async (url) => {
        seen.push(String(url));
        if (String(url).includes(STANDINGS_API_PATH)) {
          return new Response("<!doctype html><div id=\"root\"></div>", {
            status: 200,
            headers: { "content-type": "text/html" },
          });
        }
        return jsonResponse(espnStandingsPayload());
      },
    });
    expect(seen[0]).toBe(STANDINGS_API_PATH);
    expect(seen[1]).toBe(STANDINGS_SOURCE_URL);
    expect(board.stale).toBe(false);
    expect([...board.east, ...board.west]).toHaveLength(30);
  });

  it("ignores a stored table older than the stale window", async () => {
    writeStoredStandings(storage, parsedBoard(), NOW);
    await expect(
      fetchStandingsResilient({
        storage,
        now: () => NOW + STANDINGS_STALE_MAX_MS + 1,
        attempts: 1,
        sleep: async () => {},
        fetchImpl: async () => jsonResponse({ error: "standings_unavailable" }, 503),
      }),
    ).rejects.toThrow(/Standings unavailable: 503/);
    expect(readStoredStandings(storage, NOW + STANDINGS_STALE_MAX_MS + 1)).toBeNull();
  });
});
