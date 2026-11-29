import {
  parseEspnStandings,
  STANDINGS_SOURCE_URL,
  TEAMS_PER_CONFERENCE,
  type NbaStandings,
  type StandingRow,
} from "./standings";

/** Same-origin standings route. The browser never needs ESPN for this table. */
export const STANDINGS_API_PATH = "/api/standings";

export const STANDINGS_API_ATTEMPTS = 2;
export const STANDINGS_ESPN_ATTEMPTS = 3;
export const STANDINGS_RETRY_BASE_MS = 200;
export const STANDINGS_TIMEOUT_MS = 2_500;
/** Last complete table stays usable across a blip. Fresh CDN TTL is much shorter. */
export const STANDINGS_STALE_MAX_MS = 6 * 60 * 60 * 1000;

export const FRESH_CACHE_CONTROL =
  "public, max-age=30, s-maxage=60, stale-while-revalidate=21600, stale-if-error=21600";
export const STALE_CACHE_CONTROL = "private, no-store";
export const FRESH_CDN_CACHE_CONTROL =
  "public, s-maxage=60, stale-while-revalidate=21600, stale-if-error=21600";

export const STANDINGS_SESSION_KEY = "hoops-intel-standings-v1";

// ESPN 403s a product User-Agent that names the site. A normal Accept header is enough;
// the runtime's own agent is already allowed.
const ESPN_HEADERS = { Accept: "application/json" };

const API_HEADERS = { Accept: "application/json" };

export interface StandingsFeedDeps {
  fetchImpl?: typeof fetch;
  sleep?: (ms: number) => Promise<void>;
  random?: () => number;
  now?: () => number;
  attempts?: number;
  timeoutMs?: number;
  storage?: Storage | null;
  maxAgeMs?: number;
  apiUrl?: string;
  espnUrl?: string;
}

export class StandingsRequestError extends Error {
  readonly status: number | null;
  readonly retryable: boolean;
  /** The same-origin route is absent (Vite dev shell, or a 404). Try ESPN directly. */
  readonly sourceMissing: boolean;
  readonly retryAfterMs: number | null;

  constructor(
    message: string,
    status: number | null,
    retryable: boolean,
    sourceMissing = false,
    retryAfterMs: number | null = null,
  ) {
    super(message);
    this.name = "StandingsRequestError";
    this.status = status;
    this.retryable = retryable;
    this.sourceMissing = sourceMissing;
    this.retryAfterMs = retryAfterMs;
  }
}

export function retryDelayMs(failedAttempt: number, random: () => number = Math.random): number {
  const base = STANDINGS_RETRY_BASE_MS * 2 ** (failedAttempt - 1);
  const jittered = Math.round(base * (1 + random() * 0.25));
  return Math.min(2_000, jittered);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isRow(value: unknown, conf: "east" | "west"): value is StandingRow {
  if (!isRecord(value)) return false;
  return (
    typeof value.team === "string" &&
    value.team.length >= 2 &&
    typeof value.wins === "number" &&
    Number.isFinite(value.wins) &&
    typeof value.losses === "number" &&
    Number.isFinite(value.losses) &&
    typeof value.seed === "number" &&
    Number.isInteger(value.seed) &&
    value.conf === conf
  );
}

function conferenceComplete(rows: unknown, conf: "east" | "west"): rows is StandingRow[] {
  if (!Array.isArray(rows) || rows.length !== TEAMS_PER_CONFERENCE) return false;
  if (!rows.every((row) => isRow(row, conf))) return false;
  const teams = new Set(rows.map((row) => row.team));
  const seeds = new Set(rows.map((row) => row.seed));
  if (teams.size !== TEAMS_PER_CONFERENCE || seeds.size !== TEAMS_PER_CONFERENCE) return false;
  for (let seed = 1; seed <= TEAMS_PER_CONFERENCE; seed += 1) {
    if (!seeds.has(seed)) return false;
  }
  return true;
}

/** True only for a parsed table that still has every team in both conferences. */
export function isCompleteStandings(value: unknown): value is NbaStandings {
  if (!isRecord(value)) return false;
  if (!conferenceComplete(value.east, "east") || !conferenceComplete(value.west, "west")) return false;
  if (typeof value.fetchedAt !== "number" || !Number.isFinite(value.fetchedAt)) return false;
  const teams = new Set([...value.east, ...value.west].map((row) => row.team));
  return teams.size === TEAMS_PER_CONFERENCE * 2;
}

function isEspnDocument(value: unknown): boolean {
  return isRecord(value) && Array.isArray(value.children);
}

export function boardFromPayload(data: unknown, fetchedAt = Date.now()): NbaStandings {
  if (isCompleteStandings(data)) {
    return {
      seasonLabel: typeof data.seasonLabel === "string" && data.seasonLabel.trim() ? data.seasonLabel : "NBA",
      east: data.east,
      west: data.west,
      fetchedAt: data.fetchedAt,
      stale: data.stale === true,
    };
  }
  return parseEspnStandings(data, fetchedAt);
}

function defaultSleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function browserSession(): Storage | null {
  try {
    if (typeof sessionStorage === "undefined") return null;
    return sessionStorage;
  } catch {
    return null;
  }
}

export function readStoredStandings(storage: Storage, now: number, maxAgeMs = STANDINGS_STALE_MAX_MS): NbaStandings | null {
  try {
    const raw = storage.getItem(STANDINGS_SESSION_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    const board = isRecord(parsed) && "board" in parsed ? parsed.board : parsed;
    if (!isCompleteStandings(board)) return null;
    if (now - board.fetchedAt > maxAgeMs) return null;
    return board;
  } catch {
    return null;
  }
}

export function writeStoredStandings(storage: Storage, board: NbaStandings, now = Date.now()): void {
  if (!isCompleteStandings(board)) return;
  try {
    const existing = readStoredStandings(storage, now, Number.POSITIVE_INFINITY);
    if (existing && existing.fetchedAt > board.fetchedAt) return;
    storage.setItem(
      STANDINGS_SESSION_KEY,
      JSON.stringify({
        board: {
          seasonLabel: board.seasonLabel,
          east: board.east,
          west: board.west,
          fetchedAt: board.fetchedAt,
        },
      }),
    );
  } catch {
    // Private mode and quota errors leave the in-memory table as the only copy.
  }
}

function isApiStandingsUrl(url: string): boolean {
  if (url === STANDINGS_API_PATH || url.startsWith(`${STANDINGS_API_PATH}?`)) return true;
  try {
    return new URL(url, "https://hoopsintel.net").pathname === STANDINGS_API_PATH;
  } catch {
    return false;
  }
}

function retryAfterHeaderMs(res: Response): number | null {
  const header = typeof res.headers?.get === "function" ? res.headers.get("retry-after") : null;
  if (!header) return null;
  const seconds = Number(header);
  if (!Number.isFinite(seconds) || seconds < 0) return null;
  return Math.min(2_000, Math.round(seconds * 1000));
}

function statusError(status: number, url: string, retryAfterMs: number | null = null): StandingsRequestError {
  const sourceMissing = status === 404 && isApiStandingsUrl(url);
  const retryable = !sourceMissing && (status === 408 || status === 429 || status >= 500);
  const message = url.includes("espn.com") ? `ESPN standings error: ${status}` : `Standings unavailable: ${status}`;
  return new StandingsRequestError(message, status, retryable, sourceMissing, retryAfterMs);
}

async function readBody(res: Response, url: string): Promise<unknown> {
  const withText = res as Response & { text?: () => Promise<string> };
  let text: string | null = null;
  if (typeof withText.text === "function") {
    text = await withText.text();
  } else if (typeof res.json === "function") {
    try {
      return await res.json();
    } catch {
      throw new StandingsRequestError("Standings response was not JSON", res.status, true);
    }
  } else {
    throw new StandingsRequestError("Unreadable standings response", res.status, true);
  }

  const trimmed = text.trim();
  if (!trimmed) return null;
  // Vite dev has no /api function, so the SPA shell comes back as 200 HTML.
  if (trimmed.startsWith("<")) {
    const sourceMissing = isApiStandingsUrl(url);
    throw new StandingsRequestError(
      "Standings returned HTML instead of JSON",
      res.status,
      !sourceMissing,
      sourceMissing,
    );
  }
  try {
    return JSON.parse(trimmed) as unknown;
  } catch {
    throw new StandingsRequestError("Standings response was not JSON", res.status, true);
  }
}

async function interpretResponse(res: Response, url: string, now: number): Promise<NbaStandings> {
  if (res.status === 404 && isApiStandingsUrl(url)) {
    throw statusError(404, url);
  }
  const retryAfterMs = !res.ok ? retryAfterHeaderMs(res) : null;
  let data: unknown = null;
  try {
    data = await readBody(res, url);
  } catch (err) {
    if (err instanceof StandingsRequestError && err.sourceMissing) throw err;
    if (!res.ok) throw statusError(res.status, url, retryAfterMs);
    if (err instanceof StandingsRequestError) throw err;
    throw new StandingsRequestError("Unreadable standings response", res.status, true);
  }

  if (data != null && (isCompleteStandings(data) || isEspnDocument(data))) {
    try {
      const board = boardFromPayload(data, now);
      if (!isCompleteStandings(board)) {
        throw new StandingsRequestError("ESPN standings payload was incomplete", res.status, true);
      }
      if (!res.ok) return { ...board, stale: true };
      return { ...board, stale: board.stale === true };
    } catch (err) {
      if (err instanceof StandingsRequestError) throw err;
      const message = err instanceof Error ? err.message : "ESPN standings payload was incomplete";
      throw new StandingsRequestError(message, res.status, true);
    }
  }

  if (!res.ok) throw statusError(res.status, url, retryAfterMs);
  throw new StandingsRequestError("ESPN standings payload was incomplete", res.status, true);
}

function asRequestError(err: unknown): StandingsRequestError {
  if (err instanceof StandingsRequestError) return err;
  if (err instanceof Error && err.name === "AbortError") {
    return new StandingsRequestError("Standings request timed out", null, true);
  }
  const message = err instanceof Error ? err.message : "Live standings are unavailable";
  return new StandingsRequestError(message, null, true);
}

async function pullUrl(
  url: string,
  deps: StandingsFeedDeps,
  kind: "api" | "espn",
): Promise<NbaStandings> {
  const attempts = deps.attempts ?? (kind === "api" ? STANDINGS_API_ATTEMPTS : STANDINGS_ESPN_ATTEMPTS);
  const fetchImpl = deps.fetchImpl ?? fetch;
  const sleep = deps.sleep ?? defaultSleep;
  const random = deps.random ?? Math.random;
  const now = deps.now ?? Date.now;
  const timeoutMs = deps.timeoutMs ?? STANDINGS_TIMEOUT_MS;
  const headers = kind === "espn" ? ESPN_HEADERS : API_HEADERS;
  let last: StandingsRequestError | null = null;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetchImpl(url, { signal: controller.signal, headers });
      return await interpretResponse(res, url, now());
    } catch (err) {
      last = asRequestError(err);
      if (last.sourceMissing || !last.retryable || attempt === attempts) throw last;
      const wait = last.retryAfterMs ?? retryDelayMs(attempt, random);
      await sleep(wait);
    } finally {
      clearTimeout(timer);
    }
  }

  throw last ?? new StandingsRequestError("Live standings are unavailable", null, false);
}

/** ESPN fetch used by the server proxy. Rejects partial tables so they are never cached. */
export function pullEspnStandings(deps: StandingsFeedDeps = {}): Promise<NbaStandings> {
  return pullUrl(deps.espnUrl ?? STANDINGS_SOURCE_URL, deps, "espn");
}

function recallOrThrow(storage: Storage | null | undefined, now: number, maxAgeMs: number, err: unknown): NbaStandings {
  if (storage) {
    const stored = readStoredStandings(storage, now, maxAgeMs);
    if (stored) return { ...stored, stale: true };
  }
  throw err;
}

/**
 * Browser entry. Hits the same-origin cache first. A missing API (local Vite)
 * falls through to ESPN. Any complete table — fresh, CDN, server memory, or
 * this tab's last good copy — wins over the empty unavailable state.
 */
export async function fetchStandingsResilient(deps: StandingsFeedDeps = {}): Promise<NbaStandings> {
  const storage = deps.storage === undefined ? browserSession() : deps.storage;
  const now = deps.now ?? Date.now;
  const maxAgeMs = deps.maxAgeMs ?? STANDINGS_STALE_MAX_MS;
  const apiUrl = deps.apiUrl ?? STANDINGS_API_PATH;

  try {
    const board = await pullUrl(apiUrl, deps, "api");
    if (storage) writeStoredStandings(storage, board, now());
    return board;
  } catch (err) {
    const normalized = asRequestError(err);
    if (normalized.sourceMissing) {
      try {
        const board = await pullEspnStandings(deps);
        if (storage) writeStoredStandings(storage, board, now());
        return { ...board, stale: false };
      } catch (espnErr) {
        return recallOrThrow(storage, now(), maxAgeMs, espnErr);
      }
    }
    return recallOrThrow(storage, now(), maxAgeMs, normalized);
  }
}
