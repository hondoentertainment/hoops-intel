import {
  extrasDataAttributes,
  extrasSearchParams,
  isSeasonWidgetId,
  SEASON_WIDGET_FLAGSHIP,
  type EmbedExtras,
} from "./seasonWidgetOptions";

export const EMBED_ORIGIN = "https://hoopsintel.net";

export const EMBED_WIDGETS = [
  {
    id: "pulse",
    name: "Pulse Index",
    description: "Today's top five Pulse Index players, from the morning edition.",
  },
  {
    id: "ticker",
    name: "Score ticker",
    description: "Scores and alerts from today's desk ticker.",
  },
  {
    id: "injury",
    name: "Injury wire",
    description: "The edition's injury wire, with the status on each player.",
  },
  {
    id: "power-rankings",
    name: "Power Rankings",
    description: "Live top teams from ESPN record, point differential, and last 10.",
  },
  {
    id: "awards-ladder",
    name: "Awards Ladder",
    description: "MVP, Rookie of the Year, and Defensive Player of the Year boards from ESPN stats.",
  },
  {
    id: "league-leaders",
    name: "League Leaders",
    description: "Qualified ESPN per-game leaders by category.",
  },
  {
    id: "conference-standings",
    name: "Conference Standings",
    description: "East, West, or both conference tables from ESPN.",
  },
  {
    id: "playoff-picture",
    name: "Playoff Picture",
    description: "Live East and West seeds with the Play-In line.",
  },
  {
    id: "player-health",
    name: "Player Health",
    description: "Tonight's slate with each club's Out and Day-to-Day counts from ESPN.",
  },
] as const;

export type EmbedWidgetId = (typeof EMBED_WIDGETS)[number]["id"];
export type EmbedSize = "small" | "medium" | "large";
export type EmbedTheme = "dark" | "light";

export const EMBED_SIZES: Record<EmbedWidgetId, Record<EmbedSize, { width: number; height: number }>> = {
  pulse: { small: { width: 280, height: 380 }, medium: { width: 360, height: 420 }, large: { width: 440, height: 460 } },
  ticker: { small: { width: 300, height: 36 }, medium: { width: 480, height: 42 }, large: { width: 640, height: 48 } },
  injury: { small: { width: 280, height: 400 }, medium: { width: 360, height: 460 }, large: { width: 440, height: 540 } },
  "power-rankings": { small: { width: 280, height: 460 }, medium: { width: 360, height: 540 }, large: { width: 520, height: 620 } },
  "awards-ladder": { small: { width: 280, height: 480 }, medium: { width: 360, height: 560 }, large: { width: 520, height: 640 } },
  "league-leaders": { small: { width: 280, height: 460 }, medium: { width: 360, height: 540 }, large: { width: 520, height: 680 } },
  "conference-standings": { small: { width: 300, height: 520 }, medium: { width: 420, height: 640 }, large: { width: 680, height: 720 } },
  "playoff-picture": { small: { width: 300, height: 560 }, medium: { width: 440, height: 680 }, large: { width: 680, height: 760 } },
  "player-health": { small: { width: 300, height: 520 }, medium: { width: 400, height: 620 }, large: { width: 560, height: 720 } },
};

export const EMBED_WIDGET_IDS = EMBED_WIDGETS.map((widget) => widget.id);

export function isEmbedWidgetId(value: string | undefined): value is EmbedWidgetId {
  return EMBED_WIDGET_IDS.includes(value as EmbedWidgetId);
}

export function flagshipHref(id: EmbedWidgetId): string {
  if (isSeasonWidgetId(id)) return `${EMBED_ORIGIN}${SEASON_WIDGET_FLAGSHIP[id]}`;
  if (id === "player-health") return `${EMBED_ORIGIN}/player-health`;
  return EMBED_ORIGIN;
}

export function embedPageUrl(id: EmbedWidgetId, theme: EmbedTheme, size: EmbedSize, extras?: EmbedExtras): string {
  const params = new URLSearchParams({ theme, size });
  extrasSearchParams(extras).forEach((value, key) => params.set(key, value));
  return `${EMBED_ORIGIN}/embed/${id}?${params.toString()}`;
}

export function hasDeskBacklink(id: string | undefined): boolean {
  return Boolean(id && (isSeasonWidgetId(id) || id === "player-health"));
}

export function attributionHtml(id?: EmbedWidgetId): string {
  if (id && hasDeskBacklink(id)) {
    return `<p><a href="${flagshipHref(id)}">Powered by Hoops Intel</a></p>`;
  }
  return `<p><a href="${EMBED_ORIGIN}">Hoops Intel</a></p>`;
}

export function scriptEmbedSnippet(id: EmbedWidgetId, theme: EmbedTheme, size: EmbedSize, extras?: EmbedExtras): string {
  return `<div data-hoops-intel="${id}" data-theme="${theme}" data-size="${size}"${extrasDataAttributes(extras)}></div>
<script async src="${EMBED_ORIGIN}/embed.js"></script>
${attributionHtml(id)}`;
}

export function iframeEmbedSnippet(
  id: EmbedWidgetId,
  theme: EmbedTheme,
  size: EmbedSize,
  title: string,
  extras?: EmbedExtras,
): string {
  const dims = EMBED_SIZES[id][size];
  return `<iframe
  src="${embedPageUrl(id, theme, size, extras)}"
  width="${dims.width}"
  height="${dims.height}"
  style="border:none;border-radius:12px;"
  title="${title}"
></iframe>
${attributionHtml(id)}`;
}
