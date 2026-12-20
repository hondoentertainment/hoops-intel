import { archiveEditions } from "./archiveData";
import { canonicalizePlayerName } from "./identity";
import { pulseIndex, rookieWatch, statLeaders } from "./pulseData";

export interface PlayerStatLine {
  line: string;
  source: "pulse" | "rookie" | "leader" | "archive";
  date?: string;
}

/** Latest real counting line already stored in Pulse, rookie watch, leaders, or archive. */
export function latestPlayerStatLine(name: string): PlayerStatLine | null {
  const canonical = canonicalizePlayerName(name);
  const pulse = (pulseIndex as Array<{ player: string; keyStats?: string }>).find(
    (row) => canonicalizePlayerName(row.player) === canonical,
  );
  if (pulse?.keyStats?.trim()) return { line: pulse.keyStats.trim(), source: "pulse" };

  const rookie = (rookieWatch as Array<{ player: string; statLine?: string }>).find(
    (row) => canonicalizePlayerName(row.player) === canonical,
  );
  if (rookie?.statLine?.trim()) return { line: rookie.statLine.trim(), source: "rookie" };

  const leader = (statLeaders as Array<{ player: string; category: string; value: string }>).find(
    (row) => canonicalizePlayerName(row.player) === canonical,
  );
  if (leader?.value?.trim()) {
    return { line: `${leader.value.trim()} ${leader.category}`.trim(), source: "leader" };
  }

  for (const edition of archiveEditions) {
    if (canonicalizePlayerName(edition.topPlayer ?? "") !== canonical) continue;
    const line = String(edition.topStatLine ?? "").trim();
    if (line) return { line, source: "archive", date: edition.displayDate };
  }
  return null;
}
