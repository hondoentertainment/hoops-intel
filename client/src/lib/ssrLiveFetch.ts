/** Build-time ESPN pulls for player and team prerender. Failures stay local to the snapshot. */

import { handlePlayerFormRequest } from "../../../api/_lib/playerFormProxy.js";
import { handlePlayerHealthRequest } from "../../../api/_lib/playerHealthProxy.js";
import { handlePlayerSeasonRequest } from "../../../api/_lib/playerSeasonProxy.js";
import { handleTeamResultsRequest } from "../../../api/_lib/teamResultsProxy.js";
import { compareCandidateBySlug } from "./compareCatalog";
import { espnRosterProfile } from "./espnRoster";
import { resolveTeamAbbr } from "./identity";
import { readPlayerForm, type PlayerFormPayload } from "./playerForm";
import type { PlayerHealthPayload } from "./playerHealth";
import { readSeasonStatPayload, type SeasonStatPayload } from "./playerSeasonStats";
import { emptySsrLiveSnapshot, type SsrLiveSnapshot } from "./ssrLiveData";
import { readTeamResults, type TeamResultsPayload } from "./teamResults";

const POOL = 6;

export interface SsrLiveCatalog {
  health: PlayerHealthPayload | null;
  healthAttempted: boolean;
  healthFailed: boolean;
  form: Map<number, PlayerFormPayload | null>;
  season: Map<number, SeasonStatPayload | null>;
  teamResults: Map<string, TeamResultsPayload | null>;
}

function espnIdForSlug(slug: string): number | null {
  const fromCatalog = compareCandidateBySlug(slug)?.espnId;
  if (fromCatalog) return fromCatalog;
  const fromRoster = espnRosterProfile(slug)?.espnId;
  return fromRoster ?? null;
}

async function mapPool<T>(items: T[], limit: number, fn: (item: T) => Promise<void>): Promise<void> {
  let cursor = 0;
  const worker = async () => {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      await fn(items[index]!);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, () => worker()));
}

async function readOkJson(response: Response): Promise<unknown | null> {
  if (!response.ok) return null;
  try {
    return await response.json();
  } catch {
    return null;
  }
}

export async function loadSsrHealth(): Promise<PlayerHealthPayload | null> {
  try {
    const response = await handlePlayerHealthRequest(new Request("https://hoopsintel.net/api/player-health"));
    const body = await readOkJson(response);
    if (!body || typeof body !== "object" || !("summary" in body) || !Array.isArray((body as PlayerHealthPayload).players)) {
      return null;
    }
    return body as PlayerHealthPayload;
  } catch (err) {
    console.warn("[ssr-live] player-health", err instanceof Error ? err.message : err);
    return null;
  }
}

async function loadForm(espnId: number): Promise<PlayerFormPayload | null> {
  try {
    const response = await handlePlayerFormRequest(new Request(`https://hoopsintel.net/api/player-form?id=${espnId}`));
    return readPlayerForm(await readOkJson(response));
  } catch (err) {
    console.warn("[ssr-live] player-form", espnId, err instanceof Error ? err.message : err);
    return null;
  }
}

async function loadSeason(espnId: number): Promise<SeasonStatPayload | null> {
  try {
    const response = await handlePlayerSeasonRequest(new Request(`https://hoopsintel.net/api/player-season?id=${espnId}`));
    return readSeasonStatPayload(await readOkJson(response));
  } catch (err) {
    console.warn("[ssr-live] player-season", espnId, err instanceof Error ? err.message : err);
    return null;
  }
}

async function loadTeamResults(abbr: string): Promise<TeamResultsPayload | null> {
  try {
    const response = await handleTeamResultsRequest(
      new Request(`https://hoopsintel.net/api/team-results?team=${encodeURIComponent(abbr)}`),
    );
    const parsed = readTeamResults(await readOkJson(response));
    return parsed && parsed.team === abbr ? parsed : null;
  } catch (err) {
    console.warn("[ssr-live] team-results", abbr, err instanceof Error ? err.message : err);
    return null;
  }
}

export async function prepareSsrLiveCatalog(routes: string[]): Promise<SsrLiveCatalog> {
  const health = await loadSsrHealth().catch(() => null);
  const catalog: SsrLiveCatalog = {
    health,
    healthAttempted: true,
    healthFailed: !health,
    form: new Map(),
    season: new Map(),
    teamResults: new Map(),
  };

  const espnIds = new Set<number>();
  const teams = new Set<string>();
  for (const route of routes) {
    const player = /^\/player\/([^/]+)$/i.exec(route);
    if (player) {
      const id = espnIdForSlug(decodeURIComponent(player[1] ?? ""));
      if (id) espnIds.add(id);
      continue;
    }
    const team = /^\/team\/([^/]+)$/i.exec(route);
    if (team) {
      const abbr = resolveTeamAbbr(team[1] ?? "");
      if (abbr) teams.add(abbr);
    }
  }

  await mapPool([...espnIds], POOL, async (id) => {
    const [form, season] = await Promise.all([loadForm(id), loadSeason(id)]);
    catalog.form.set(id, form);
    catalog.season.set(id, season);
  });
  await mapPool([...teams], POOL, async (abbr) => {
    catalog.teamResults.set(abbr, await loadTeamResults(abbr));
  });

  return catalog;
}

function slimHealth(payload: PlayerHealthPayload, opts: { team?: string; slug?: string; espnId?: number | null }): PlayerHealthPayload {
  const team = opts.team?.trim().toUpperCase() ?? "";
  const slug = opts.slug?.trim().toLowerCase() ?? "";
  const espnId = opts.espnId != null ? String(opts.espnId) : "";
  const players = payload.players.filter((player) => {
    if (team && player.teamAbbr === team) return true;
    if (slug && player.slug === slug) return true;
    if (espnId && player.id === espnId) return true;
    return false;
  });
  return {
    ...payload,
    games: [],
    teams: payload.teams.filter((row) => !team || row.abbr === team),
    players,
  };
}

export function snapshotForRoute(route: string, catalog: SsrLiveCatalog): SsrLiveSnapshot {
  const snapshot = emptySsrLiveSnapshot();
  snapshot.healthAttempted = catalog.healthAttempted;
  snapshot.healthFailed = catalog.healthFailed;

  const player = /^\/player\/([^/]+)$/i.exec(route);
  if (player) {
    const slug = decodeURIComponent(player[1] ?? "").toLowerCase();
    const espnId = espnIdForSlug(slug);
    const team = espnRosterProfile(slug)?.team || compareCandidateBySlug(slug)?.team || "";
    snapshot.health = catalog.health ? slimHealth(catalog.health, { team, slug, espnId }) : null;
    if (espnId != null) {
      const form = catalog.form.get(espnId);
      const season = catalog.season.get(espnId);
      if (form) snapshot.form[String(espnId)] = form;
      else snapshot.formFailed[String(espnId)] = true;
      if (season) snapshot.season[String(espnId)] = season;
      else snapshot.seasonFailed[String(espnId)] = true;
    }
    return snapshot;
  }

  const team = /^\/team\/([^/]+)$/i.exec(route);
  if (team) {
    const abbr = resolveTeamAbbr(team[1] ?? "") ?? "";
    snapshot.health = catalog.health && abbr ? slimHealth(catalog.health, { team: abbr }) : catalog.health;
    if (abbr) {
      const results = catalog.teamResults.get(abbr);
      if (results) snapshot.teamResults[abbr] = results;
      else snapshot.teamResultsFailed[abbr] = true;
    }
  }
  return snapshot;
}
