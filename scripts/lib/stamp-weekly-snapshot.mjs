import { readFileSync, writeFileSync } from "node:fs";
import { toDisplayDate, toISODate } from "./dates.mjs";
import {
  formatWeekRangeLabel,
  stampWeeklySnapshotFields,
} from "../../shared/weekLabel.ts";

export function pacificWeekLabel(iso = toISODate(0)) {
  return formatWeekRangeLabel(iso, { monthStyle: "long" });
}

export function pacificDisplayDate() {
  return toDisplayDate(0);
}

export function pacificIsoDate() {
  return toISODate(0);
}

/** Overwrite model-written dates so Sunday's year cannot leak onto the snapshot. */
export function stampWeeklySnapshotFile(filePath, fields) {
  const next = stampWeeklySnapshotFields(readFileSync(filePath, "utf8"), fields);
  writeFileSync(filePath, next, "utf8");
  return next;
}
