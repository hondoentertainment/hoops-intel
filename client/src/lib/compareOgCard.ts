import { compareCandidateBySlug, type CompareCandidate } from "./compareCatalog";
import { drawText, fitSize, type OgFace } from "./ogFont";
import { renderOgCardPng, type OgCardModel } from "./ogCards";
import {
  INK,
  MUTED,
  RED,
  RULE,
  createRaster,
  encodePng,
  fillRect,
  strokeRect,
  type Raster,
  type Rgb,
} from "./ogRaster";
import { loadOgTypefaces, type OgTypefaces } from "./ogTypefaces";
import {
  SEASON_STAT_FIELDS,
  formatStat,
  parseAthleteOverview,
  readCompareSlugs,
  type SeasonStatKey,
  type SeasonStatLine,
  type SeasonStatPayload,
} from "./playerSeasonStats";

const ESPN_OVERVIEW = "https://site.api.espn.com/apis/common/v3/sports/basketball/nba/athletes";

export const COMPARE_OG_STAT_KEYS: SeasonStatKey[] = ["pts", "reb", "ast", "stl", "blk", "fg", "tp", "ft"];

const STAT_LABEL: Record<string, string> = {
  pts: "PPG",
  reb: "RPG",
  ast: "APG",
  stl: "SPG",
  blk: "BPG",
  fg: "FG%",
  tp: "3P%",
  ft: "FT%",
};

export type CompareOgSide = {
  slug: string;
  name: string;
  team: string;
  espnId: number;
  seasonLabel: string | null;
  stats: SeasonStatLine | null;
};

export function genericCompareCardModel(): OgCardModel {
  return {
    kicker: "SEASON COMPARE",
    title: "Compare any two players",
    meta: "ESPN regular-season averages",
    lines: [
      { text: "Open a pairing on the season compare desk." },
      { text: "Points, rebounds, assists, and shooting splits sit side by side." },
    ],
    footer: "hoopsintel.net/tools/compare",
    teams: [],
  };
}

export function resolveComparePair(a: string, b: string): { left: CompareCandidate; right: CompareCandidate } | null {
  const slugs = readCompareSlugs(`a=${a}&b=${b}`);
  if (!slugs.a || !slugs.b || slugs.a === slugs.b) return null;
  const left = compareCandidateBySlug(slugs.a);
  const right = compareCandidateBySlug(slugs.b);
  if (!left || !right) return null;
  return { left, right };
}

/** Source Serif OG faces omit Latin Extended-A, so paint folded ASCII names. */
export function ogSafeLabel(value: string): string {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function compareStatLeader(a: number | null, b: number | null): "a" | "b" | "tie" | "none" {
  if (a == null && b == null) return "none";
  if (a == null) return "b";
  if (b == null) return "a";
  if (a === b) return "tie";
  return a > b ? "a" : "b";
}

async function fetchAthleteOverview(espnId: number, fetchImpl: typeof fetch): Promise<unknown | null> {
  try {
    const response = await fetchImpl(`${ESPN_OVERVIEW}/${espnId}/overview`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(12_000),
    });
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  }
}

async function loadSide(player: CompareCandidate, fetchImpl: typeof fetch): Promise<CompareOgSide> {
  const body = await fetchAthleteOverview(player.espnId, fetchImpl);
  const parsed: SeasonStatPayload = body ? parseAthleteOverview(body, player.espnId) : {
    espnId: player.espnId,
    split: null,
    seasonLabel: null,
    stats: null,
  };
  return {
    slug: player.slug,
    name: player.name,
    team: player.team,
    espnId: player.espnId,
    seasonLabel: parsed.seasonLabel,
    stats: parsed.stats,
  };
}

export async function loadCompareOgSides(
  a: string,
  b: string,
  fetchImpl: typeof fetch = fetch,
): Promise<{ left: CompareOgSide; right: CompareOgSide } | null> {
  const pair = resolveComparePair(a, b);
  if (!pair) return null;
  const [left, right] = await Promise.all([loadSide(pair.left, fetchImpl), loadSide(pair.right, fetchImpl)]);
  return { left, right };
}

function paintFrame(raster: Raster) {
  fillRect(raster, 0, 0, 1200, 14, RED);
  strokeRect(raster, 48, 40, 1104, 548, RULE, 2);
}

function drawRight(raster: Raster, face: OgFace, text: string, right: number, baseline: number, size: number, color: Rgb) {
  const width = face.measure(text, size);
  drawText(raster, face, text, right - width, baseline, size, color);
}

function fieldKind(key: SeasonStatKey) {
  return SEASON_STAT_FIELDS.find((field) => field.key === key)?.kind ?? "average";
}

export async function paintCompareCard(
  left: CompareOgSide,
  right: CompareOgSide,
  faces: OgTypefaces,
): Promise<Raster> {
  const raster = createRaster();
  paintFrame(raster);

  drawText(raster, faces.semibold, "HOOPS INTEL  ·  SEASON COMPARE", 80, 88, 20, RED);

  const leftName = ogSafeLabel(left.name);
  const rightName = ogSafeLabel(right.name);
  const leftSize = fitSize(faces.bold, leftName, 460, 36, 22);
  const rightSize = fitSize(faces.bold, rightName, 460, 36, 22);
  drawText(raster, faces.bold, leftName, 80, 140, leftSize, INK);
  drawRight(raster, faces.bold, rightName, 1120, 140, rightSize, INK);

  const season = left.seasonLabel || right.seasonLabel;
  const leftMeta = [ogSafeLabel(left.team), season].filter(Boolean).join("  ·  ") || "ESPN regular season";
  const rightMeta = [ogSafeLabel(right.team), season].filter(Boolean).join("  ·  ") || "ESPN regular season";
  drawText(raster, faces.regular, leftMeta, 80, 174, 20, MUTED);
  drawRight(raster, faces.regular, rightMeta, 1120, 174, 20, MUTED);

  fillRect(raster, 80, 196, 1040, 2, RULE);

  const rows = COMPARE_OG_STAT_KEYS;
  const top = 232;
  const rowH = 36;
  rows.forEach((key, index) => {
    const y = top + index * rowH;
    if (index % 2 === 0) fillRect(raster, 72, y - 24, 1056, rowH, [0xef, 0xec, 0xe4]);
    const kind = fieldKind(key);
    const leftValue = left.stats ? left.stats[key] : null;
    const rightValue = right.stats ? right.stats[key] : null;
    const leader = compareStatLeader(leftValue, rightValue);
    const leftText = formatStat(leftValue, kind);
    const rightText = formatStat(rightValue, kind);
    drawText(raster, leader === "a" ? faces.bold : faces.regular, leftText, 80, y, 24, leader === "a" ? RED : INK);
    const label = STAT_LABEL[key] ?? key.toUpperCase();
    const labelWidth = faces.semibold.measure(label, 18);
    drawText(raster, faces.semibold, label, 600 - labelWidth / 2, y, 18, MUTED);
    drawRight(raster, leader === "b" ? faces.bold : faces.regular, rightText, 1120, y, 24, leader === "b" ? RED : INK);
  });

  drawText(raster, faces.regular, "Leader in red  ·  ESPN regular-season averages", 80, 548, 18, MUTED);
  drawText(raster, faces.regular, "hoopsintel.net/tools/compare", 80, 572, 18, INK);
  return raster;
}

export async function renderCompareCardPng(
  a: string,
  b: string,
  origin?: string,
  fetchImpl: typeof fetch = fetch,
): Promise<Uint8Array<ArrayBuffer>> {
  const sides = await loadCompareOgSides(a, b, fetchImpl);
  if (!sides) return renderOgCardPng(genericCompareCardModel(), origin, fetchImpl);
  const faces = await loadOgTypefaces(origin);
  const raster = await paintCompareCard(sides.left, sides.right, faces);
  return encodePng(raster);
}

export async function renderCompareOgFromRequest(
  url: URL,
  origin?: string,
  fetchImpl: typeof fetch = fetch,
): Promise<Uint8Array<ArrayBuffer>> {
  const a = url.searchParams.get("a") ?? "";
  const b = url.searchParams.get("b") ?? "";
  return renderCompareCardPng(a, b, origin, fetchImpl);
}
