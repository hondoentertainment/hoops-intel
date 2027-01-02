import { canonicalNbaAbbrev } from "./content-quality-constants.mjs";
import { exportLiteralBounds, extractExportLiteral } from "./pulse-export-parse.mjs";

function slugifyName(name) {
  return String(name || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function rowName(row) {
  return String(row?.player || row?.name || "").trim();
}

function rowTeam(row) {
  return canonicalNbaAbbrev(String(row?.team || row?.teamAbbr || "").trim().toUpperCase());
}

function rowId(row) {
  const raw = row?.id ?? row?.espnId ?? row?.playerId;
  return raw == null ? "" : String(raw).trim();
}

function noteText(row) {
  return [row?.injury || row?.injuryType, row?.timeline || row?.note || row?.shortComment]
    .map((part) => String(part ?? "").trim())
    .filter(Boolean)
    .join(" ");
}

function normalizeNote(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function injuryNoteSpecificity(row) {
  const injury = String(row?.injury || row?.injuryType || "").trim();
  const note = String(row?.timeline || row?.note || row?.shortComment || "").trim();
  const generic = /^(knee|ankle|leg|foot|undisclosed|injury|illness)$/i.test(injury);
  return (generic ? 0 : 40) + injury.length * 2 + note.length;
}

function recencyValue(row, index) {
  const stamp = Date.parse(String(row?.updatedAt || row?.date || row?.asOf || ""));
  if (!Number.isNaN(stamp)) return stamp;
  return index;
}

function isMoreSpecific(candidate, other) {
  const candidateNote = normalizeNote(noteText(candidate));
  const otherNote = normalizeNote(noteText(other));
  if (!candidateNote || !otherNote || candidateNote === otherNote) {
    return injuryNoteSpecificity(candidate) > injuryNoteSpecificity(other);
  }
  if (candidateNote.includes(otherNote) && candidateNote.length > otherNote.length) return true;
  const candidateInjury = normalizeNote(candidate?.injury || candidate?.injuryType || "");
  const otherInjury = normalizeNote(other?.injury || other?.injuryType || "");
  if (candidateInjury && otherInjury && candidateInjury.includes(otherInjury) && candidateInjury.length > otherInjury.length) {
    return true;
  }
  return injuryNoteSpecificity(candidate) > injuryNoteSpecificity(other) + 8;
}

export function pickCanonicalInjuryRow(current, challenger, currentIndex, challengerIndex) {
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

function identityKeys(row) {
  const keys = [];
  const id = rowId(row);
  if (id) keys.push(`id:${id}`);
  const name = slugifyName(rowName(row));
  const team = rowTeam(row);
  if (name && team) keys.push(`nt:${name}|${team}`);
  else if (name) keys.push(`n:${name}`);
  return keys;
}

export function dedupeInjuryRows(rows) {
  if (!Array.isArray(rows)) return [];
  const parent = rows.map((_, index) => index);
  const find = (index) => {
    let cursor = index;
    while (parent[cursor] !== cursor) cursor = parent[cursor];
    parent[index] = cursor;
    return cursor;
  };
  const union = (a, b) => {
    const rootA = find(a);
    const rootB = find(b);
    if (rootA !== rootB) parent[rootB] = rootA;
  };

  const firstByKey = new Map();
  rows.forEach((row, index) => {
    for (const key of identityKeys(row)) {
      const seen = firstByKey.get(key);
      if (seen == null) firstByKey.set(key, index);
      else union(seen, index);
    }
  });

  const groups = new Map();
  rows.forEach((_, index) => {
    const root = find(index);
    const list = groups.get(root) ?? [];
    list.push(index);
    groups.set(root, list);
  });

  const winners = [];
  for (const indexes of groups.values()) {
    let winnerIndex = indexes[0];
    let winner = rows[winnerIndex];
    for (const index of indexes.slice(1)) {
      const next = pickCanonicalInjuryRow(winner, rows[index], winnerIndex, index);
      if (next === rows[index]) {
        winner = next;
        winnerIndex = index;
      }
    }
    winners.push({ index: Math.min(...indexes), row: winner });
  }

  return winners.sort((a, b) => a.index - b.index).map((entry) => entry.row);
}

function injuryLiteral(row) {
  const fields = [];
  for (const [key, value] of Object.entries(row ?? {})) {
    if (value === undefined) continue;
    fields.push(`${key}:${JSON.stringify(value)}`);
  }
  return `{${fields.join(",")}}`;
}

/** Rewrite pulseData injuryUpdates so each player appears once. */
export function stampUniqueInjuryUpdates(source) {
  if (!source || typeof source !== "string") return source;
  let rows;
  let bounds;
  try {
    bounds = exportLiteralBounds(source, "injuryUpdates");
    rows = extractExportLiteral(source, "injuryUpdates");
  } catch {
    return source;
  }
  if (!Array.isArray(rows)) return source;
  const unique = dedupeInjuryRows(rows);
  if (unique.length === rows.length) return source;
  const next = `[\n  ${unique.map(injuryLiteral).join(",\n  ")}\n]`;
  return source.slice(0, bounds.start) + next + source.slice(bounds.end);
}
