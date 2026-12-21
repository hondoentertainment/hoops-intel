/** Live ESPN snapshot baked into prerendered player, directory, standings, and team HTML. */

import type { PlayerFormPayload } from "./playerForm";
import type { PlayerHealthPayload } from "./playerHealth";
import type { SeasonStatPayload } from "./playerSeasonStats";
import { readSeasonSchedule, type SeasonSchedule } from "./seasonSchedule";
import { isCompleteStandings } from "./standingsFeed";
import type { NbaStandings } from "./standings";
import type { TeamResultsPayload } from "./teamResults";

export const SSR_LIVE_SCRIPT_ID = "hi-ssr-live";

export interface SsrLiveSnapshot {
  health: PlayerHealthPayload | null;
  healthAttempted: boolean;
  healthFailed: boolean;
  form: Record<string, PlayerFormPayload>;
  formFailed: Record<string, true>;
  season: Record<string, SeasonStatPayload>;
  seasonFailed: Record<string, true>;
  teamResults: Record<string, TeamResultsPayload>;
  teamResultsFailed: Record<string, true>;
  standings: NbaStandings | null;
  standingsAttempted: boolean;
  standingsFailed: boolean;
  schedule: SeasonSchedule | null;
  scheduleAttempted: boolean;
  scheduleFailed: boolean;
}

const EMPTY: SsrLiveSnapshot = {
  health: null,
  healthAttempted: false,
  healthFailed: false,
  form: {},
  formFailed: {},
  season: {},
  seasonFailed: {},
  teamResults: {},
  teamResultsFailed: {},
  standings: null,
  standingsAttempted: false,
  standingsFailed: false,
  schedule: null,
  scheduleAttempted: false,
  scheduleFailed: false,
};

let snapshot: SsrLiveSnapshot = EMPTY;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function emptySsrLiveSnapshot(): SsrLiveSnapshot {
  return {
    health: null,
    healthAttempted: false,
    healthFailed: false,
    form: {},
    formFailed: {},
    season: {},
    seasonFailed: {},
    teamResults: {},
    teamResultsFailed: {},
    standings: null,
    standingsAttempted: false,
    standingsFailed: false,
    schedule: null,
    scheduleAttempted: false,
    scheduleFailed: false,
  };
}

export function readSsrLiveSnapshot(raw: unknown): SsrLiveSnapshot | null {
  if (!isRecord(raw)) return null;
  const next = emptySsrLiveSnapshot();
  next.healthAttempted = raw.healthAttempted === true;
  next.healthFailed = raw.healthFailed === true;
  if (isRecord(raw.health) && Array.isArray(raw.health.players) && isRecord(raw.health.summary)) {
    next.health = raw.health as unknown as PlayerHealthPayload;
  }
  if (isRecord(raw.form)) {
    for (const [key, value] of Object.entries(raw.form)) {
      if (isRecord(value) && typeof value.espnId === "number") next.form[key] = value as unknown as PlayerFormPayload;
    }
  }
  if (isRecord(raw.formFailed)) {
    for (const key of Object.keys(raw.formFailed)) next.formFailed[key] = true;
  }
  if (isRecord(raw.season)) {
    for (const [key, value] of Object.entries(raw.season)) {
      if (isRecord(value) && typeof value.espnId === "number") next.season[key] = value as unknown as SeasonStatPayload;
    }
  }
  if (isRecord(raw.seasonFailed)) {
    for (const key of Object.keys(raw.seasonFailed)) next.seasonFailed[key] = true;
  }
  if (isRecord(raw.teamResults)) {
    for (const [key, value] of Object.entries(raw.teamResults)) {
      if (isRecord(value) && typeof value.team === "string") next.teamResults[key] = value as unknown as TeamResultsPayload;
    }
  }
  if (isRecord(raw.teamResultsFailed)) {
    for (const key of Object.keys(raw.teamResultsFailed)) next.teamResultsFailed[key] = true;
  }
  next.standingsAttempted = raw.standingsAttempted === true;
  next.standingsFailed = raw.standingsFailed === true;
  if (isCompleteStandings(raw.standings)) next.standings = raw.standings;
  next.scheduleAttempted = raw.scheduleAttempted === true;
  next.scheduleFailed = raw.scheduleFailed === true;
  const schedule = readSeasonSchedule(raw.schedule);
  if (schedule?.complete) next.schedule = schedule;
  return next;
}

export function getSsrLiveSnapshot(): SsrLiveSnapshot {
  return snapshot;
}

export function setSsrLiveSnapshot(next: SsrLiveSnapshot | null): void {
  snapshot = next ?? emptySsrLiveSnapshot();
}

export function resetSsrLiveSnapshot(): void {
  snapshot = emptySsrLiveSnapshot();
}

export function serializeSsrLiveSnapshot(data: SsrLiveSnapshot): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function ssrLiveScriptTag(data: SsrLiveSnapshot): string {
  return `<script type="application/json" id="${SSR_LIVE_SCRIPT_ID}">${serializeSsrLiveSnapshot(data)}</script>`;
}

export function hydrateSsrLiveFromDocument(): SsrLiveSnapshot {
  if (typeof document === "undefined") return snapshot;
  const node = document.getElementById(SSR_LIVE_SCRIPT_ID);
  if (!node?.textContent) return snapshot;
  try {
    const parsed = readSsrLiveSnapshot(JSON.parse(node.textContent));
    if (parsed) snapshot = parsed;
  } catch {
    // Keep the in-memory snapshot when the baked JSON is unreadable.
  }
  return snapshot;
}

export function peekSsrHealth(): {
  data: PlayerHealthPayload | null;
  loading: boolean;
  error: string | null;
} {
  if (snapshot.health) return { data: snapshot.health, loading: false, error: null };
  if (snapshot.healthAttempted) {
    return {
      data: null,
      loading: false,
      error: snapshot.healthFailed ? "Live player health is unavailable" : null,
    };
  }
  return { data: null, loading: true, error: null };
}

export function peekSsrForm(espnId: number): { status: "ready" | "error" | "loading"; payload: PlayerFormPayload | null } {
  const key = String(espnId);
  const payload = snapshot.form[key];
  if (payload) return { status: "ready", payload };
  if (snapshot.formFailed[key]) return { status: "error", payload: null };
  return { status: "loading", payload: null };
}

export function peekSsrSeason(espnId: number): { status: "ready" | "error" | "loading"; payload: SeasonStatPayload | null } {
  const key = String(espnId);
  const payload = snapshot.season[key];
  if (payload) return { status: "ready", payload };
  if (snapshot.seasonFailed[key]) return { status: "error", payload: null };
  return { status: "loading", payload: null };
}

export function peekSsrTeamResults(abbr: string): {
  status: "ready" | "error" | "loading";
  payload: TeamResultsPayload | null;
} {
  const key = abbr.trim().toUpperCase();
  const payload = snapshot.teamResults[key];
  if (payload) return { status: "ready", payload };
  if (snapshot.teamResultsFailed[key]) return { status: "error", payload: null };
  return { status: "loading", payload: null };
}

export function peekSsrStandings(): {
  data: NbaStandings | null;
  loading: boolean;
  error: string | null;
} {
  if (snapshot.standings) return { data: snapshot.standings, loading: false, error: null };
  if (snapshot.standingsAttempted) {
    return {
      data: null,
      loading: false,
      error: snapshot.standingsFailed ? "Live standings are unavailable" : null,
    };
  }
  return { data: null, loading: true, error: null };
}

export function peekSsrSchedule(): {
  status: "ready" | "error" | "loading";
  payload: SeasonSchedule | null;
} {
  if (snapshot.schedule?.complete) return { status: "ready", payload: snapshot.schedule };
  if (snapshot.scheduleAttempted) return { status: "error", payload: null };
  return { status: "loading", payload: null };
}
