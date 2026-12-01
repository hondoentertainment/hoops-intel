export type DirectoryStatus = "active" | "retired";

export interface DirectoryPlayer {
  id: string;
  name: string;
  status: DirectoryStatus;
  fromYear?: number;
  toYear?: number;
  pos?: string;
  teams: string[];
  college?: string;
  country?: string;
  height?: string;
}

export type DirectorySort = "name" | "fromYear" | "toYear" | "pos" | "team";

export interface DirectoryQuery {
  text?: string;
  status?: "all" | DirectoryStatus;
  decade?: number | null;
  team?: string;
  position?: string;
  letter?: string;
  sort?: DirectorySort;
}

const DOMESTIC = /^(united states( of america)?|usa|us)$/i;

export function normalizeDirectoryText(value: string): string {
  return (value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[.'’]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

export function directoryLetter(name: string): string {
  const cleaned = name.replace(/[,]?\s+\b(Jr|Sr|II|III|IV|V)\b\.?/gi, "").trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  const last = parts[parts.length - 1] || cleaned;
  const letter = last.normalize("NFD").replace(/[\u0300-\u036f]/g, "").charAt(0).toUpperCase();
  return /[A-Z]/.test(letter) ? letter : "#";
}

export function directoryYearsLabel(player: Pick<DirectoryPlayer, "fromYear" | "toYear">): string {
  if (player.fromYear == null) return "";
  if (player.toYear == null) return String(player.fromYear);
  if (player.toYear === player.fromYear) return String(player.fromYear);
  return `${player.fromYear}–${player.toYear}`;
}

export function directoryOriginLabel(player: Pick<DirectoryPlayer, "college" | "country">): string {
  const college = player.college?.trim() || "";
  const country = player.country?.trim() || "";
  if (college && country && !DOMESTIC.test(country)) return `${college} · ${country}`;
  return college || country;
}

function positionTokens(pos: string | undefined): string[] {
  return (pos || "")
    .split("/")
    .map((token) => token.trim().toUpperCase())
    .filter(Boolean);
}

function overlapsDecade(player: DirectoryPlayer, decade: number): boolean {
  const from = player.fromYear;
  const to = player.toYear ?? player.fromYear;
  if (from == null || to == null) return false;
  return from <= decade + 9 && to >= decade;
}

function compareMissing(a: number | undefined, b: number | undefined): number {
  if (a == null && b == null) return 0;
  if (a == null) return 1;
  if (b == null) return -1;
  return a - b;
}

export function sortDirectoryPlayers(players: DirectoryPlayer[], sort: DirectorySort = "name"): DirectoryPlayer[] {
  const rows = [...players];
  rows.sort((a, b) => {
    let delta = 0;
    if (sort === "fromYear") delta = compareMissing(a.fromYear, b.fromYear);
    else if (sort === "toYear") delta = compareMissing(a.toYear, b.toYear);
    else if (sort === "pos") delta = (a.pos || "\uffff").localeCompare(b.pos || "\uffff");
    else if (sort === "team") delta = (a.teams[0] || "\uffff").localeCompare(b.teams[0] || "\uffff");
    if (delta !== 0) return delta;
    return a.name.localeCompare(b.name) || a.id.localeCompare(b.id);
  });
  return rows;
}

export function filterDirectoryPlayers(players: DirectoryPlayer[], query: DirectoryQuery = {}): DirectoryPlayer[] {
  const text = normalizeDirectoryText(query.text || "");
  const tokens = text ? text.split(" ") : [];
  const team = (query.team || "").trim().toUpperCase();
  const position = (query.position || "").trim().toUpperCase();
  const letter = (query.letter || "").trim().toUpperCase();
  const matched = players.filter((player) => {
    if (query.status && query.status !== "all" && player.status !== query.status) return false;
    if (letter && letter !== "#" && directoryLetter(player.name) !== letter) return false;
    if (letter === "#" && directoryLetter(player.name) !== "#") return false;
    if (team && !player.teams.includes(team)) return false;
    if (position && !positionTokens(player.pos).includes(position)) return false;
    if (query.decade != null && !overlapsDecade(player, query.decade)) return false;
    if (tokens.length === 0) return true;
    const haystack = normalizeDirectoryText(
      [player.name, player.college || "", player.country || "", player.pos || "", ...player.teams].join(" "),
    );
    return tokens.every((token) => haystack.includes(token));
  });
  return sortDirectoryPlayers(matched, query.sort || "name");
}

export const DIRECTORY_PAGE_SIZE = 40;

export function directoryPageCount(total: number, pageSize = DIRECTORY_PAGE_SIZE): number {
  return Math.max(1, Math.ceil(total / pageSize));
}

export function directoryPageSlice<T>(rows: T[], page: number, pageSize = DIRECTORY_PAGE_SIZE): T[] {
  const safe = Math.min(Math.max(0, page), directoryPageCount(rows.length, pageSize) - 1);
  return rows.slice(safe * pageSize, safe * pageSize + pageSize);
}
