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
] as const;

export type EmbedWidgetId = (typeof EMBED_WIDGETS)[number]["id"];
export type EmbedSize = "small" | "medium" | "large";
export type EmbedTheme = "dark" | "light";

export const EMBED_SIZES: Record<EmbedWidgetId, Record<EmbedSize, { width: number; height: number }>> = {
  pulse: { small: { width: 280, height: 380 }, medium: { width: 360, height: 420 }, large: { width: 440, height: 460 } },
  ticker: { small: { width: 300, height: 36 }, medium: { width: 480, height: 42 }, large: { width: 640, height: 48 } },
  injury: { small: { width: 280, height: 400 }, medium: { width: 360, height: 460 }, large: { width: 440, height: 540 } },
};

export function embedPageUrl(id: EmbedWidgetId, theme: EmbedTheme, size: EmbedSize): string {
  const params = new URLSearchParams({ theme, size });
  return `${EMBED_ORIGIN}/embed/${id}?${params.toString()}`;
}

export function attributionHtml(): string {
  return `<p><a href="${EMBED_ORIGIN}">Hoops Intel</a></p>`;
}

export function scriptEmbedSnippet(id: EmbedWidgetId, theme: EmbedTheme, size: EmbedSize): string {
  return `<div data-hoops-intel="${id}" data-theme="${theme}" data-size="${size}"></div>
<script async src="${EMBED_ORIGIN}/embed.js"></script>
${attributionHtml()}`;
}

export function iframeEmbedSnippet(id: EmbedWidgetId, theme: EmbedTheme, size: EmbedSize, title: string): string {
  const dims = EMBED_SIZES[id][size];
  return `<iframe
  src="${embedPageUrl(id, theme, size)}"
  width="${dims.width}"
  height="${dims.height}"
  style="border:none;border-radius:12px;"
  title="${title}"
></iframe>
${attributionHtml()}`;
}
