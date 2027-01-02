import { canonicalizePlayerName, canonicalizeTeamCode, playerSlug } from "./identity";
import { injuryUpdates } from "./pulseData";

export interface InjuryFeedRow {
  player?: string;
  name?: string;
  team?: string;
  teamAbbr?: string;
  status?: string;
  injury?: string;
  injuryType?: string | null;
  timeline?: string;
  note?: string | null;
  shortComment?: string | null;
  impact?: string;
  id?: string | number | null;
  espnId?: string | number | null;
  playerId?: string | number | null;
  updatedAt?: string | null;
  date?: string | null;
  asOf?: string | null;
}

function rowName(row: InjuryFeedRow): string {
  return String(row.player || row.name || "").trim();
}

function rowTeam(row: InjuryFeedRow): string {
  return canonicalizeTeamCode(String(row.team || row.teamAbbr || ""));
}

function rowId(row: InjuryFeedRow): string {
  const raw = row.id ?? row.espnId ?? row.playerId;
  return raw == null ? "" : String(raw).trim();
}

function noteText(row: InjuryFeedRow): string {
  return [row.injury || row.injuryType, row.timeline || row.note || row.shortComment]
    .map((part) => String(part ?? "").trim())
    .filter(Boolean)
    .join(" ");
}

function normalizeNote(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

export function injuryNoteSpecificity(row: InjuryFeedRow): number {
  const injury = String(row.injury || row.injuryType || "").trim();
  const note = String(row.timeline || row.note || row.shortComment || "").trim();
  const generic = /^(knee|ankle|leg|foot|undisclosed|injury|illness)$/i.test(injury);
  return (generic ? 0 : 40) + injury.length * 2 + note.length;
}

function recencyValue(row: InjuryFeedRow, index: number): number {
  const stamp = Date.parse(String(row.updatedAt || row.date || row.asOf || ""));
  if (!Number.isNaN(stamp)) return stamp;
  return index;
}

function isMoreSpecific(candidate: InjuryFeedRow, other: InjuryFeedRow): boolean {
  const candidateNote = normalizeNote(noteText(candidate));
  const otherNote = normalizeNote(noteText(other));
  if (!candidateNote || !otherNote || candidateNote === otherNote) {
    return injuryNoteSpecificity(candidate) > injuryNoteSpecificity(other);
  }
  if (candidateNote.includes(otherNote) && candidateNote.length > otherNote.length) return true;
  const candidateInjury = normalizeNote(String(candidate.injury || candidate.injuryType || ""));
  const otherInjury = normalizeNote(String(other.injury || other.injuryType || ""));
  if (candidateInjury && otherInjury && candidateInjury.includes(otherInjury) && candidateInjury.length > otherInjury.length) {
    return true;
  }
  return injuryNoteSpecificity(candidate) > injuryNoteSpecificity(other) + 8;
}

/** Prefer the more specific note, then the more recent one. Never invent fields. */
export function pickCanonicalInjuryRow<T extends InjuryFeedRow>(
  current: T,
  challenger: T,
  currentIndex: number,
  challengerIndex: number,
): T {
  if (isMoreSpecific(challenger, current) && !isMoreSpecific(current, challenger)) return challenger;
  if (isMoreSpecific(current, challenger) && !isMoreSpecific(challenger, current)) return current;
  const currentRecency = recencyValue(current, currentIndex);
  const challengerRecency = recencyValue(challenger, challengerIndex);
  if (challengerRecency !== currentRecency) return challengerRecency > currentRecency ? challenger : current;
  if (injuryNoteSpecificity(challenger) !== injuryNoteSpecificity(current)) {
    return injuryNoteSpecificity(challenger) > injuryNoteSpecificity(current) ? challenger : current;
  }
  return challengerIndex >= currentIndex ? challenger : current;
}

function identityKeys(row: InjuryFeedRow): string[] {
  const keys: string[] = [];
  const id = rowId(row);
  if (id) keys.push(`id:${id}`);
  const name = playerSlug(canonicalizePlayerName(rowName(row)));
  const team = rowTeam(row);
  if (name && team) keys.push(`nt:${name}|${team}`);
  else if (name) keys.push(`n:${name}`);
  return keys;
}

/**
 * One row per player. Match on a stable id when present, otherwise normalized
 * name plus team. Later rows win recency ties after the specificity check.
 */
export function dedupeInjuryRows<T extends InjuryFeedRow>(rows: readonly T[]): T[] {
  const parent = rows.map((_, index) => index);
  const find = (index: number): number => {
    let cursor = index;
    while (parent[cursor] !== cursor) cursor = parent[cursor]!;
    parent[index] = cursor;
    return cursor;
  };
  const union = (a: number, b: number) => {
    const rootA = find(a);
    const rootB = find(b);
    if (rootA !== rootB) parent[rootB] = rootA;
  };

  const firstByKey = new Map<string, number>();
  rows.forEach((row, index) => {
    for (const key of identityKeys(row)) {
      const seen = firstByKey.get(key);
      if (seen == null) firstByKey.set(key, index);
      else union(seen, index);
    }
  });

  const groups = new Map<number, number[]>();
  rows.forEach((_, index) => {
    const root = find(index);
    const list = groups.get(root) ?? [];
    list.push(index);
    groups.set(root, list);
  });

  const winners: Array<{ index: number; row: T }> = [];
  for (const indexes of groups.values()) {
    let winnerIndex = indexes[0]!;
    let winner = rows[winnerIndex]!;
    for (const index of indexes.slice(1)) {
      const next = pickCanonicalInjuryRow(winner, rows[index]!, winnerIndex, index);
      if (next === rows[index]) {
        winner = next;
        winnerIndex = index;
      }
    }
    winners.push({ index: Math.min(...indexes), row: winner });
  }

  return winners.sort((a, b) => a.index - b.index).map((entry) => entry.row);
}

export const deskInjuryUpdates = dedupeInjuryRows(injuryUpdates);
