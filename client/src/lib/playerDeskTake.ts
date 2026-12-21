/** Template desk take. Every sentence is filled from a field that is already present. */

import type { SeasonStatLine } from "./playerSeasonStats";
import {
  CHART_MIN_GAMES,
  gamePlace,
  storyChart,
  type PlayerGameLine,
  type StoryChart,
} from "./playerForm";

export type FeedStatus = "loading" | "ready" | "error" | "missing";

export interface DeskPulse {
  rank?: number | null;
  trend?: string | null;
  keyStats?: string | null;
  note?: string | null;
}

export interface DeskInjury {
  status?: string | null;
  injury?: string | null;
  source?: "live" | "morning-wire";
}

export interface FormCompareRow {
  label: string;
  recent: string;
  season: string;
}

export interface DeskLogRow {
  title: string;
  detail: string;
}

export interface PlayerDeskModel {
  paragraphs: string[];
  rows: FormCompareRow[];
  windowLabel: string;
  chart: StoryChart | null;
  chartCaption: string | null;
  log: DeskLogRow[];
  source: string;
}

const TREND: Record<string, string> = {
  up: "and the card is trending up",
  down: "and the card is trending down",
  stable: "and the card is holding steady",
};

const ROW_LABEL: Record<"pts" | "reb" | "ast", string> = {
  pts: "Points",
  reb: "Rebounds",
  ast: "Assists",
};

export const PLAYER_DESK_SOURCE =
  "Points, rebounds, and assists come from the ESPN regular-season game log and the ESPN season overview. The Pulse lines are today's card. A missing feed is left blank.";

function tenth(value: number): number {
  return Math.round(value * 10) / 10;
}

function oneDecimal(value: number): string {
  return tenth(value).toFixed(1);
}

function recentFormSentence(chart: StoryChart, seasonName: string): string {
  const recent = oneDecimal(chart.recent);
  const games = `the last ${chart.sample} game${chart.sample === 1 ? "" : "s"}`;
  if (chart.average == null) {
    return `Averaging ${recent} ${chart.unit} over ${games}. The ESPN overview has no season average, so the chart has no comparison line.`;
  }
  const average = oneDecimal(chart.average);
  const gap = tenth(tenth(chart.recent) - tenth(chart.average));
  const seasonBit = seasonName.trim() ? `${seasonName.trim()} ` : "";
  if (gap === 0) {
    return `Right on the ${average} ${seasonBit}season average over ${games}.`;
  }
  const direction = gap > 0 ? "above" : "below";
  return `Averaging ${recent} ${chart.unit} over ${games}, ${Math.abs(gap).toFixed(1)} ${direction} the ${average} ${seasonBit}season average.`;
}

function rankSentence(name: string, pulse: DeskPulse | null): string | null {
  if (!pulse) return null;
  const stats = pulse.keyStats?.trim() ?? "";
  const rank = typeof pulse.rank === "number" && Number.isFinite(pulse.rank) ? pulse.rank : null;
  const trend = pulse.trend ? TREND[pulse.trend] : undefined;
  if (rank == null && !stats) return null;
  const lead = rank == null ? `${name}'s card` : `${name} is Pulse rank ${rank}${trend ? `, ${trend}` : ""}`;
  if (!stats) return `${lead}.`;
  if (rank == null) return `${name}'s card lists ${stats}.`;
  return `${lead}. The card lists ${stats}.`;
}

function seasonBits(season: SeasonStatLine, gamesPlayed: number | null): string | null {
  const parts: string[] = [];
  if (season.pts != null) parts.push(`${oneDecimal(season.pts)} points`);
  if (season.reb != null) parts.push(`${oneDecimal(season.reb)} rebounds`);
  if (season.ast != null) parts.push(`${oneDecimal(season.ast)} assists`);
  if (parts.length === 0) return null;
  const games = gamesPlayed != null ? ` across ${Math.round(gamesPlayed)} games` : "";
  return `${parts.join(", ")}${games}`;
}

function compareRows(games: PlayerGameLine[], season: SeasonStatLine | null): FormCompareRow[] {
  const rows: FormCompareRow[] = [];
  for (const key of ["pts", "reb", "ast"] as const) {
    const values = games.map((game) => game[key]).filter((value): value is number => value != null);
    const recent = values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
    const seasonValue = season?.[key] ?? null;
    if (recent == null && seasonValue == null) continue;
    rows.push({
      label: ROW_LABEL[key],
      recent: recent == null ? "—" : oneDecimal(recent),
      season: seasonValue == null ? "—" : oneDecimal(seasonValue),
    });
  }
  return rows;
}

function logRows(games: PlayerGameLine[]): DeskLogRow[] {
  return [...games].reverse().map((game) => {
    const bits: string[] = [];
    if (game.result) bits.push(game.result);
    if (game.pts != null) bits.push(`${oneDecimal(game.pts)} points`);
    if (game.reb != null) bits.push(`${oneDecimal(game.reb)} rebounds`);
    if (game.ast != null) bits.push(`${oneDecimal(game.ast)} assists`);
    return {
      title: `${game.date} · ${gamePlace(game)}`,
      detail: bits.join(" · ") || "Counting line not on this game",
    };
  });
}

export function buildPlayerDeskModel(input: {
  name: string;
  pulse: DeskPulse | null;
  injury: DeskInjury | null;
  formStatus: FeedStatus;
  games: PlayerGameLine[];
  formSeasonLabel: string | null;
  seasonStatus: FeedStatus;
  season: SeasonStatLine | null;
  seasonLabel: string | null;
}): PlayerDeskModel {
  const name = input.name.trim() || "This player";
  const paragraphs: string[] = [];
  const note = input.pulse?.note?.trim() ?? "";
  if (note) paragraphs.push(`Today's card says: ${note}`);
  const rank = rankSentence(name, input.pulse);
  if (rank) paragraphs.push(rank);

  const status = input.injury?.status?.trim() ?? "";
  const injury = input.injury?.injury?.trim() ?? "";
  const source = input.injury?.source === "live" ? "Live ESPN availability" : "The injury wire";
  if (status && injury) paragraphs.push(`${source} lists ${name} as ${status}: ${injury}.`);
  else if (status) paragraphs.push(`${source} lists ${name} as ${status}.`);

  const seasonReady = input.seasonStatus === "ready" ? input.season : null;
  const chart = input.formStatus === "ready" ? storyChart(input.games, seasonReady) : null;
  const label = input.seasonLabel || input.formSeasonLabel;
  const seasonName = label ? `${label} ` : "";

  if (chart) {
    paragraphs.push(recentFormSentence(chart, seasonName));
  } else if (input.formStatus === "ready" && input.games.length > 0) {
    paragraphs.push(
      `The ESPN log has ${input.games.length} recent game${input.games.length === 1 ? "" : "s"} with a counting line. The chart starts at ${CHART_MIN_GAMES} games, so it is not drawn.`,
    );
  }

  if (!(chart && chart.average != null) && seasonReady) {
    const bits = seasonBits(seasonReady, seasonReady.gp);
    if (bits) paragraphs.push(`The ${seasonName}overview lists ${bits}.`);
  }

  const waiting = input.formStatus === "loading" || input.seasonStatus === "loading";
  if (input.formStatus === "missing" && input.seasonStatus === "missing") {
    paragraphs.push("This name is not in the roster directory the desk uses to request ESPN lines.");
  } else if (!waiting) {
    if (input.formStatus === "error") paragraphs.push("The ESPN game log is unavailable. Recent form is not shown.");
    if (input.seasonStatus === "error") paragraphs.push("The ESPN season line is unavailable.");
    if (input.formStatus === "ready" && input.games.length === 0) {
      paragraphs.push("The ESPN regular-season log has no counted games for this name.");
    }
    if (input.seasonStatus === "ready" && !seasonReady) {
      paragraphs.push("The ESPN overview has no regular-season averages for this name.");
    }
  }

  if (paragraphs.length === 0 && waiting) {
    paragraphs.push("Checking the ESPN game log and season line.");
  } else if (waiting) {
    paragraphs.push("Checking the ESPN game log and season line.");
  } else if (paragraphs.length === 0) {
    paragraphs.push(`The desk does not have a Pulse card, an injury-wire row, or an ESPN line for ${name}.`);
  }

  const rows = input.formStatus === "ready" || seasonReady ? compareRows(input.formStatus === "ready" ? input.games : [], seasonReady) : [];
  const windowCount = input.formStatus === "ready" ? input.games.length : 0;

  return {
    paragraphs,
    rows,
    windowLabel: windowCount > 0 ? `Last ${windowCount}` : "Recent",
    chart,
    chartCaption: chart
      ? chart.average != null
        ? `Bars are the last ${chart.sample} games with a ${chart.unit} total. The line is the ${seasonName}average of ${oneDecimal(chart.average)}.`
        : `Bars are the last ${chart.sample} games with a ${chart.unit} total. No season average is on the overview.`
      : null,
    log: input.formStatus === "ready" ? logRows(input.games) : [],
    source: PLAYER_DESK_SOURCE,
  };
}
