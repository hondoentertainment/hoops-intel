import { widgetsPageHref, type SeasonWidgetId } from "../lib/seasonWidgetOptions";

export default function EmbedThisLink({ widget }: { widget: SeasonWidgetId | "player-health" }) {
  return (
    <a
      href={widgetsPageHref(widget)}
      className="inline-flex items-center min-h-11 text-sm font-semibold underline underline-offset-2"
      style={{ color: "#C8102E" }}
    >
      Embed this
    </a>
  );
}
