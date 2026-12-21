/** Shared name keys so directory, roster, and health rows can meet across aliases. */

const FIRST_NAME_ALIASES: Record<string, string> = {
  alexandre: "alex",
  alexander: "alex",
  cameron: "cam",
  sviatoslav: "svi",
};

const SUFFIX = /\b(jr|sr|ii|iii|iv|v)\b/g;
const SUFFIX_TOKEN = /\b(jr|sr|ii|iii|iv|v)\b\.?/i;

export function playerNameSuffix(name: string): string {
  const match = SUFFIX_TOKEN.exec(String(name || "").replace(/\./g, ""));
  return match?.[1]?.toLowerCase() ?? "";
}

export function playerSuffixCompatible(a: string, b: string): boolean {
  return playerNameSuffix(a) === playerNameSuffix(b);
}

export function normalizePlayerMatchText(value: string): string {
  return (value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[.'’]/g, "")
    .replace(SUFFIX, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function collapseInitials(normalized: string): string {
  const parts = normalized.split(" ").filter(Boolean);
  if (parts.length < 2) return normalized;
  const leading = parts.slice(0, -1);
  if (leading.every((part) => part.length === 1)) {
    return `${leading.join("")} ${parts[parts.length - 1]}`;
  }
  return normalized;
}

function aliasFirstName(normalized: string): string {
  const parts = normalized.split(" ").filter(Boolean);
  if (parts.length < 2) return normalized;
  const first = FIRST_NAME_ALIASES[parts[0]!] ?? parts[0]!;
  return [first, ...parts.slice(1)].join(" ");
}

/** Stable key: diacritics, punctuation, suffixes, A.J.↔AJ, and known first-name aliases. */
export function playerMatchKey(name: string): string {
  return aliasFirstName(collapseInitials(normalizePlayerMatchText(name)));
}

export function playerMatchKeys(name: string): string[] {
  const normalized = normalizePlayerMatchText(name);
  const collapsed = collapseInitials(normalized);
  const aliased = aliasFirstName(collapsed);
  return [...new Set([normalized, collapsed, aliased].filter(Boolean))];
}

export function namesMatchLoosely(a: string, b: string): boolean {
  if (!a?.trim() || !b?.trim()) return false;
  if (!playerSuffixCompatible(a, b)) return false;
  const left = new Set(playerMatchKeys(a));
  return playerMatchKeys(b).some((key) => left.has(key));
}
