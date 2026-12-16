import { straightUpSide } from "./deskRecordBadge";
import { canonicalizeTeamCode, isCanonicalTeamCode, playerSlug } from "./identity";

/**
 * Morning coffee recap. Every line is copied from the edition the daily
 * pipeline already committed. A missing box, leader, or slate stays empty
 * instead of being filled in.
 */

export const RECAP_SHARE_URL = "https://hoopsintel.net/";
export const RECAP_OG_PATH = "/api/og?type=recap";

const GAME_ID = /^[A-Z]{3}-[A-Z]{3}-\d{8}$/;
const RECORD = /^\d{1,2}-\d{1,2}$/;
const NATIONAL_TV = /\b(ESPN|ABC|TNT|NBC|NBA\s*TV)\b/i;
const WAGERING =
  /\b(spread|moneyline|moneylines|over\/under|over-under|odds|vig|parlay|cover)\b|[-+]\d+\.\d|\bwins\s+\d{2,3}\s*[–-]\s*\d{2,3}/i;

const MONTHS = [
  "january", "february", "march", "april", "may", "june",
  "july", "august", "september", "october", "november", "december",
];

export type ResultInput = {
  homeTeam?: string;
  awayTeam?: string;
  homeScore?: number;
  awayScore?: number;
  gameId?: string;
  topPerformer?: string;
  topLine?: string;
};

export type PulseInput = {
  rank?: number;
  player?: string;
  team?: string;
  keyStats?: string;
  note?: string;
};

export type LeaderInput = {
  category?: string;
  player?: string;
  team?: string;
  value?: string;
  context?: string;
};

export type PreviewInput = {
  homeTeam?: string;
  awayTeam?: string;
  homeRecord?: string;
  awayRecord?: string;
  time?: string;
  tv?: string;
  storyline?: string;
  keyMatchup?: string;
  prediction?: string;
  featured?: boolean;
  gameId?: string;
};

export type MorningResult = {
  gameId: string;
  href: string;
  awayTeam: string;
  homeTeam: string;
  awayScore: number;
  homeScore: number;
  winner: "away" | "home" | "tie";
};

export type MorningStandout = {
  player: string;
  team: string;
  line: string;
  note: string;
  href: string;
};

export type MorningStat = {
  category: string;
  player: string;
  team: string;
  value: string;
  context: string;
  href: string;
};

export type WatchGame = {
  gameId: string;
  href: string;
  awayTeam: string;
  homeTeam: string;
  awayRecord: string;
  homeRecord: string;
  time: string;
  tv: string;
  featured: boolean;
  national: boolean;
  reason: string;
  /** Straight-up side named in the saved read, when it is one of the two teams. */
  picked: string | null;
};

export type MorningCoffeeModel = {
  date: string;
  edition: string;
  results: MorningResult[];
  standout: MorningStandout | null;
  stat: MorningStat | null;
  watch: WatchGame[];
  shareText: string;
  shareUrl: string;
  ogPath: string;
};

export type MorningCoffeeInput = {
  date?: string;
  edition?: string;
  results?: readonly ResultInput[] | null;
  pulse?: readonly PulseInput[] | null;
  leaders?: readonly LeaderInput[] | null;
  previews?: readonly PreviewInput[] | null;
};

export function editionDateStamp(editionDate: string): string {
  const raw = String(editionDate ?? "").trim();
  const iso = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (iso) return `${iso[1]}${iso[2]}${iso[3]}`;
  const named = raw.match(/^([A-Za-z]+)\s+(\d{1,2}),\s+(\d{4})$/);
  if (!named) return "";
  const month = MONTHS.indexOf(named[1].toLowerCase()) + 1;
  const day = Number(named[2]);
  if (month < 1 || day < 1 || day > 31) return "";
  return `${named[3]}${String(month).padStart(2, "0")}${String(day).padStart(2, "0")}`;
}

/** First published sentence that is not a line, total, or score pick. */
export function deskSentence(text: string, max = 140): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return "";
  const parts = clean.split(/(?<=[.!?])\s+/);
  for (const part of parts) {
    const sentence = part.trim();
    if (!sentence || WAGERING.test(sentence)) continue;
    return clampLine(sentence, max);
  }
  return "";
}

export function clampLine(text: string, max: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max + 1);
  const space = cut.lastIndexOf(" ");
  const base = (space > 40 ? cut.slice(0, space) : clean.slice(0, max)).trim();
  return `${base.replace(/[.,;:–—-]+$/, "")}…`;
}

function teamCode(value: string | undefined): string {
  const code = canonicalizeTeamCode(value ?? "");
  return isCanonicalTeamCode(code) ? code : "";
}

function recordOrBlank(value: string | undefined): string {
  const raw = String(value ?? "").trim();
  return RECORD.test(raw) ? raw : "";
}

function gameHref(gameId: string): string {
  return `/game/${gameId}`;
}

function resolveGameId(published: string | undefined, away: string, home: string, stamp: string): string {
  const id = String(published ?? "").trim().toUpperCase();
  if (GAME_ID.test(id)) return id;
  if (!stamp || !away || !home) return "";
  return `${away}-${home}-${stamp}`;
}

/** Finals in the order the edition published them. Incomplete rows are dropped. */
export function topResults(results: readonly ResultInput[] | null | undefined, limit = 4): MorningResult[] {
  const out: MorningResult[] = [];
  for (const game of results ?? []) {
    if (out.length >= limit) break;
    const awayTeam = teamCode(game.awayTeam);
    const homeTeam = teamCode(game.homeTeam);
    const awayScore = game.awayScore;
    const homeScore = game.homeScore;
    if (!awayTeam || !homeTeam) continue;
    if (typeof awayScore !== "number" || typeof homeScore !== "number") continue;
    if (!Number.isFinite(awayScore) || !Number.isFinite(homeScore)) continue;
    const gameId = String(game.gameId ?? "").trim().toUpperCase();
    if (!GAME_ID.test(gameId)) continue;
    const winner: MorningResult["winner"] =
      awayScore === homeScore ? "tie" : awayScore > homeScore ? "away" : "home";
    out.push({ gameId, href: gameHref(gameId), awayTeam, homeTeam, awayScore, homeScore, winner });
  }
  return out;
}

/**
 * Standout only when last night has a final. The Pulse leader's published
 * line wins; otherwise the first box score that named a top performer.
 */
export function standoutPerformance(
  pulse: readonly PulseInput[] | null | undefined,
  results: readonly ResultInput[] | null | undefined,
  hadFinals: boolean,
): MorningStandout | null {
  if (!hadFinals) return null;
  const ranked = [...(pulse ?? [])].sort((a, b) => (a.rank ?? 99) - (b.rank ?? 99));
  const leader = ranked.find((row) => row.player?.trim() && row.keyStats?.trim());
  if (leader?.player && leader.keyStats) {
    const player = leader.player.trim();
    const slug = playerSlug(player);
    if (!slug) return null;
    return {
      player,
      team: teamCode(leader.team),
      line: leader.keyStats.trim(),
      note: deskSentence(leader.note ?? "", 220),
      href: `/player/${slug}`,
    };
  }
  const box = (results ?? []).find((row) => row.topPerformer?.trim() && row.topLine?.trim());
  if (!box?.topPerformer || !box.topLine) return null;
  const player = box.topPerformer.trim();
  const slug = playerSlug(player);
  if (!slug) return null;
  return {
    player,
    team: "",
    line: box.topLine.trim(),
    note: "",
    href: `/player/${slug}`,
  };
}

/** First published slate leader, and only on a night that has finals. */
export function oneStatThatMatters(
  leaders: readonly LeaderInput[] | null | undefined,
  hadFinals: boolean,
): MorningStat | null {
  if (!hadFinals) return null;
  const leader = (leaders ?? []).find((row) => row.category?.trim() && row.player?.trim() && row.value?.trim());
  if (!leader?.category || !leader.player || !leader.value) return null;
  const player = leader.player.trim();
  const slug = playerSlug(player);
  if (!slug) return null;
  return {
    category: leader.category.trim(),
    player,
    team: teamCode(leader.team),
    value: leader.value.trim(),
    context: (leader.context ?? "").replace(/\s+/g, " ").trim(),
    href: `/player/${slug}`,
  };
}

/**
 * Best games to watch: the desk's featured game, then national windows,
 * then the rest of the published order. Capped at four. Reasons come from
 * the storyline, never from the spread or the pick.
 */
export function tonightWatchList(
  previews: readonly PreviewInput[] | null | undefined,
  editionDate: string,
): WatchGame[] {
  const stamp = editionDateStamp(editionDate);
  const rows: Array<WatchGame & { score: number; index: number }> = [];
  const seen = new Set<string>();
  (previews ?? []).forEach((preview, index) => {
    const awayTeam = teamCode(preview.awayTeam);
    const homeTeam = teamCode(preview.homeTeam);
    const gameId = resolveGameId(preview.gameId, awayTeam, homeTeam, stamp);
    if (!awayTeam || !homeTeam || !GAME_ID.test(gameId) || seen.has(gameId)) return;
    const [idAway, idHome] = gameId.split("-");
    if (!teamCode(idAway) || !teamCode(idHome)) return;
    seen.add(gameId);
    const tv = String(preview.tv ?? "").trim();
    const featured = Boolean(preview.featured);
    const national = NATIONAL_TV.test(tv);
    const reason = deskSentence(preview.storyline ?? "") || deskSentence(preview.keyMatchup ?? "");
    rows.push({
      gameId,
      href: gameHref(gameId),
      awayTeam: idAway!,
      homeTeam: idHome!,
      awayRecord: recordOrBlank(preview.awayRecord),
      homeRecord: recordOrBlank(preview.homeRecord),
      time: String(preview.time ?? "").trim(),
      tv,
      featured,
      national,
      reason,
      picked: straightUpSide(preview.prediction, idAway, idHome),
      score: (featured ? 2 : 0) + (national ? 1 : 0),
      index,
    });
  });
  rows.sort((a, b) => b.score - a.score || a.index - b.index);
  const flagged = rows.filter((row) => row.score > 0).length;
  const target = Math.min(4, Math.max(flagged, Math.min(3, rows.length)));
  return rows.slice(0, target).map(({ score: _score, index: _index, ...game }) => game);
}

export function morningShareText(model: Pick<MorningCoffeeModel, "results" | "standout" | "stat" | "watch">): string {
  const parts: string[] = [];
  if (model.results.length > 0) {
    const scores = model.results
      .map((game) => `${game.awayTeam} ${game.awayScore}, ${game.homeTeam} ${game.homeScore}`)
      .join(" · ");
    parts.push(`Last night: ${scores}`);
  } else {
    parts.push("No finals in this edition");
  }
  if (model.standout) parts.push(`Standout: ${model.standout.player}, ${model.standout.line}`);
  if (model.stat) parts.push(`The stat: ${model.stat.value} ${model.stat.category.toLowerCase()}, ${model.stat.player}`);
  if (model.watch.length > 0) {
    const slate = model.watch.map((game) => `${game.awayTeam} at ${game.homeTeam}`).join(" · ");
    parts.push(`Tonight: ${slate}`);
  }
  return `${parts.join(". ")}. ${RECAP_SHARE_URL}`;
}

export function buildMorningCoffee(input: MorningCoffeeInput): MorningCoffeeModel {
  const results = topResults(input.results);
  const hadFinals = results.length > 0;
  const model: MorningCoffeeModel = {
    date: String(input.date ?? "").trim(),
    edition: String(input.edition ?? "").trim(),
    results,
    standout: standoutPerformance(input.pulse, input.results, hadFinals),
    stat: oneStatThatMatters(input.leaders, hadFinals),
    watch: tonightWatchList(input.previews, String(input.date ?? "")),
    shareText: "",
    shareUrl: RECAP_SHARE_URL,
    ogPath: RECAP_OG_PATH,
  };
  model.shareText = morningShareText(model);
  return model;
}

export function escapeSvg(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function svgText(x: number, y: number, size: number, fill: string, value: string, weight = 400): string {
  const safe = escapeSvg(clampLine(value, 90));
  return `<text x="${x}" y="${y}" font-family="Georgia, 'Source Serif 4', Palatino, serif" font-size="${size}" font-weight="${weight}" fill="${fill}">${safe}</text>`;
}

/** 1200×630 paper card. Text is the same model the page renders. */
export function renderRecapCardSvg(model: MorningCoffeeModel): string {
  const meta = [model.date, model.edition].filter(Boolean).join(" · ") || "Daily NBA desk";
  const scores =
    model.results.length > 0
      ? model.results
          .slice(0, 3)
          .map((game) => `${game.awayTeam} ${game.awayScore}, ${game.homeTeam} ${game.homeScore}`)
          .join("   ·   ")
      : "No finals in this edition.";
  const standout = model.standout
    ? `${model.standout.player}${model.standout.team ? ` · ${model.standout.team}` : ""}`
    : "No standout — the edition has no final.";
  const standoutLine = model.standout?.line || "";
  const stat = model.stat
    ? `${model.stat.value} ${model.stat.category.toLowerCase()} · ${model.stat.player}`
    : "No slate leader in this edition.";
  const tonight =
    model.watch.length > 0
      ? model.watch
          .slice(0, 2)
          .map((game) => `${game.awayTeam} at ${game.homeTeam}${game.reason ? ` — ${clampLine(game.reason, 52)}` : ""}`)
          .join("  ·  ")
      : "No games on tonight's slate.";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#F6F4EF"/>
  <rect x="0" y="0" width="1200" height="14" fill="#C8102E"/>
  <rect x="48" y="40" width="1104" height="548" fill="none" stroke="#827C70" stroke-width="2"/>
  ${svgText(80, 100, 22, "#C8102E", "LAST NIGHT IN 90 SECONDS", 700)}
  ${svgText(80, 140, 22, "#686359", meta)}
  ${svgText(80, 196, 16, "#686359", "TOP RESULTS", 700)}
  ${svgText(80, 242, 32, "#14120B", scores, 700)}
  ${svgText(80, 300, 16, "#686359", "STANDOUT", 700)}
  ${svgText(80, 348, 36, "#14120B", standout, 700)}
  ${standoutLine ? svgText(80, 386, 22, "#686359", standoutLine) : ""}
  ${svgText(80, 440, 16, "#686359", "THE STAT THAT MATTERS", 700)}
  ${svgText(80, 484, 28, "#14120B", stat, 700)}
  ${svgText(80, 534, 16, "#686359", "TONIGHT", 700)}
  ${svgText(80, 568, 20, "#14120B", tonight)}
</svg>`;
}
