import { pulseEdition } from "./pulseEditionMeta";
import {
  formatUpdatedDate,
  formatWeekRangeLabel,
  weeklySnapshotChrome,
  type MonthStyle,
} from "../../../shared/weekLabel";

/** Weekly tool chrome bound to the current edition calendar year. */
export function weeklyPageChrome(
  generatedDate: string,
  storedWeekLabel?: string | null,
  monthStyle: MonthStyle = "long",
): { updatedDate: string; weekLabel: string } {
  return weeklySnapshotChrome(generatedDate, pulseEdition.date, { monthStyle, storedWeekLabel });
}

export function weeklyUpdatedDate(generatedDate: string): string {
  return formatUpdatedDate(generatedDate, pulseEdition.date);
}

export function weeklyWeekLabel(generatedDate: string, monthStyle: MonthStyle = "long"): string {
  return formatWeekRangeLabel(weeklyUpdatedDate(generatedDate), { monthStyle });
}
