/**
 * Pick 'Em friends board stored on this device.
 * Supabase has auth, `picks`, and the public `pick_leaderboard` view.
 * It has no league or membership table, so invites and slips stay local.
 */

const BOOK_KEY = "hoops-intel-private-leagues";
const INVITE_PREFIX = "HIL1.";
const SLIP_PREFIX = "HIS1.";
const ID_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const MAX_LEAGUES = 8;
export const MAX_MEMBERS = 12;

export interface SeasonRecord {
  wins: number;
  losses: number;
  streak: number;
}

export interface LeagueSlip extends SeasonRecord {
  name: string;
  asOf: string;
}

export interface LeagueMember extends LeagueSlip {
  self: boolean;
}

export interface PrivateLeague {
  id: string;
  name: string;
  members: LeagueMember[];
}

export interface LeagueBook {
  leagues: PrivateLeague[];
  activeId: string | null;
}

export interface LeagueInvite {
  id: string;
  name: string;
}

export function emptyLeagueBook(): LeagueBook {
  return { leagues: [], activeId: null };
}

export function newLeagueId(random: () => number = Math.random): string {
  let id = "";
  for (let i = 0; i < 8; i += 1) {
    id += ID_ALPHABET[Math.floor(random() * ID_ALPHABET.length)] ?? "A";
  }
  return id;
}

export function deskName(raw: string, max = 24): string | null {
  const cleaned = raw.replace(/[\u0000-\u001F]/g, "").replace(/\s+/g, " ").trim();
  if (cleaned.length < 1 || cleaned.length > max) return null;
  return cleaned;
}

function isIsoDate(value: string): boolean {
  return /^(\d{4})-(\d{2})-(\d{2})$/.test(value);
}

function whole(value: unknown, max = 5000): number | null {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0 || value > max) return null;
  return value;
}

function norm(name: string): string {
  return name.trim().toLowerCase();
}

function encodeJson(value: unknown): string {
  const bytes = new TextEncoder().encode(JSON.stringify(value));
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function decodeJson(payload: string): unknown {
  const pad = payload.length % 4 === 0 ? "" : "=".repeat(4 - (payload.length % 4));
  const binary = atob(payload.replace(/-/g, "+").replace(/_/g, "/") + pad);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return JSON.parse(new TextDecoder().decode(bytes));
}

export function encodeInvite(invite: LeagueInvite): string {
  return INVITE_PREFIX + encodeJson({ id: invite.id, name: invite.name });
}

function prefixedToken(text: string, prefix: string): string | null {
  const escaped = prefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = text.match(new RegExp(`${escaped}[A-Za-z0-9_-]+`));
  return match ? match[0] : null;
}

/** Pull an invite code out of a bare token or a copied share message. */
export function inviteToken(text: string): string | null {
  const query = text.match(/[?&]league=([^&\s#]+)/);
  if (query) {
    try {
      const decoded = decodeURIComponent(query[1]);
      if (decoded.startsWith(INVITE_PREFIX)) return decoded;
    } catch {
      // A broken escape falls through to a bare token.
    }
  }
  return prefixedToken(text, INVITE_PREFIX);
}

export function decodeInvite(code: string): LeagueInvite | null {
  const token = inviteToken(code);
  if (!token) return null;
  try {
    const parsed = decodeJson(token.slice(INVITE_PREFIX.length)) as Partial<LeagueInvite>;
    if (typeof parsed.id !== "string" || !/^[A-Z2-9]{8}$/.test(parsed.id)) return null;
    const name = typeof parsed.name === "string" ? deskName(parsed.name, 40) : null;
    if (!name) return null;
    return { id: parsed.id, name };
  } catch {
    return null;
  }
}

export function encodeSlip(slip: LeagueSlip): string {
  return SLIP_PREFIX + encodeJson({
    name: slip.name,
    wins: slip.wins,
    losses: slip.losses,
    streak: slip.streak,
    asOf: slip.asOf,
  });
}

export function decodeSlip(code: string): LeagueSlip | null {
  const token = prefixedToken(code, SLIP_PREFIX);
  if (!token) return null;
  try {
    const parsed = decodeJson(token.slice(SLIP_PREFIX.length)) as Partial<LeagueSlip>;
    const name = typeof parsed.name === "string" ? deskName(parsed.name, 24) : null;
    const wins = whole(parsed.wins);
    const losses = whole(parsed.losses);
    const streak = whole(parsed.streak);
    const asOf = typeof parsed.asOf === "string" && (parsed.asOf === "" || isIsoDate(parsed.asOf)) ? parsed.asOf : null;
    if (!name || wins === null || losses === null || streak === null || asOf === null) return null;
    return { name, wins, losses, streak, asOf };
  } catch {
    return null;
  }
}

export function seasonAccuracy(wins: number, losses: number): number | null {
  const settled = wins + losses;
  if (settled <= 0) return null;
  return Math.round((wins / settled) * 1000) / 10;
}

export function formatSeasonRecord(wins: number, losses: number): string {
  return `${wins}–${losses}`;
}

export function rankLeagueMembers(members: LeagueMember[]): LeagueMember[] {
  return [...members].sort((a, b) => {
    const left = seasonAccuracy(a.wins, a.losses);
    const right = seasonAccuracy(b.wins, b.losses);
    if (left === null && right === null) return a.name.localeCompare(b.name);
    if (left === null) return 1;
    if (right === null) return -1;
    if (right !== left) return right - left;
    if (b.wins !== a.wins) return b.wins - a.wins;
    return a.name.localeCompare(b.name);
  });
}

export function memberFromRecord(name: string, record: SeasonRecord, asOf: string, self: boolean): LeagueMember {
  return {
    name,
    wins: Math.max(0, Math.floor(record.wins)),
    losses: Math.max(0, Math.floor(record.losses)),
    streak: Math.max(0, Math.floor(record.streak)),
    asOf: isIsoDate(asOf) ? asOf : "",
    self,
  };
}

function normalizeMember(value: unknown): LeagueMember | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Partial<LeagueMember>;
  const slip = decodeSlip(encodeSlip({
    name: typeof row.name === "string" ? row.name : "",
    wins: typeof row.wins === "number" ? row.wins : -1,
    losses: typeof row.losses === "number" ? row.losses : -1,
    streak: typeof row.streak === "number" ? row.streak : -1,
    asOf: typeof row.asOf === "string" ? row.asOf : "",
  }));
  if (!slip || typeof row.self !== "boolean") return null;
  return { ...slip, self: row.self };
}

function normalizeLeague(value: unknown): PrivateLeague | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Partial<PrivateLeague>;
  if (typeof row.id !== "string" || !/^[A-Z2-9]{8}$/.test(row.id)) return null;
  const name = typeof row.name === "string" ? deskName(row.name, 40) : null;
  if (!name || !Array.isArray(row.members)) return null;
  const members = row.members.map(normalizeMember).filter((member): member is LeagueMember => member !== null);
  const selves = members.filter((member) => member.self);
  if (selves.length !== 1) return null;
  return { id: row.id, name, members: members.slice(0, MAX_MEMBERS) };
}

export function normalizeLeagueBook(value: unknown): LeagueBook {
  if (!value || typeof value !== "object") return emptyLeagueBook();
  const row = value as Partial<LeagueBook>;
  if (!Array.isArray(row.leagues)) return emptyLeagueBook();
  const leagues = row.leagues.map(normalizeLeague).filter((league): league is PrivateLeague => league !== null).slice(0, MAX_LEAGUES);
  const activeId = typeof row.activeId === "string" && leagues.some((league) => league.id === row.activeId)
    ? row.activeId
    : leagues[0]?.id ?? null;
  return { leagues, activeId };
}

export function loadLeagueBook(): LeagueBook {
  if (typeof localStorage === "undefined") return emptyLeagueBook();
  try {
    const raw = localStorage.getItem(BOOK_KEY);
    if (!raw) return emptyLeagueBook();
    return normalizeLeagueBook(JSON.parse(raw));
  } catch {
    return emptyLeagueBook();
  }
}

export function saveLeagueBook(book: LeagueBook): void {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(BOOK_KEY, JSON.stringify(book));
  } catch {
    // ignore
  }
}

export function activeLeague(book: LeagueBook): PrivateLeague | null {
  return book.leagues.find((league) => league.id === book.activeId) ?? null;
}

export function createLeague(
  book: LeagueBook,
  input: { leagueName: string; youName: string; record: SeasonRecord; asOf: string; id?: string },
): { book: LeagueBook; error?: string } {
  if (book.leagues.length >= MAX_LEAGUES) {
    return { book, error: "This device already has 8 leagues." };
  }
  const leagueName = deskName(input.leagueName, 40);
  const youName = deskName(input.youName, 24);
  if (!leagueName || !youName) {
    return { book, error: "Add a league name (40 characters) and your name (24 characters)." };
  }
  const id = input.id ?? newLeagueId();
  if (!/^[A-Z2-9]{8}$/.test(id) || book.leagues.some((league) => league.id === id)) {
    return { book, error: "Could not start that league. Try again." };
  }
  const league: PrivateLeague = {
    id,
    name: leagueName,
    members: [memberFromRecord(youName, input.record, input.asOf, true)],
  };
  return { book: { leagues: [...book.leagues, league], activeId: id } };
}

export function joinLeague(
  book: LeagueBook,
  code: string,
  youName: string,
  record: SeasonRecord,
  asOf: string,
): { book: LeagueBook; error?: string } {
  const invite = decodeInvite(code.trim());
  if (!invite) return { book, error: "That invite is not a Hoops Intel league code." };
  const name = deskName(youName, 24);
  if (!name) return { book, error: "Add your name (24 characters max) to join on this device." };
  const existing = book.leagues.find((league) => league.id === invite.id);
  if (existing) {
    return { book: { ...book, activeId: existing.id } };
  }
  if (book.leagues.length >= MAX_LEAGUES) {
    return { book, error: "This device already has 8 leagues." };
  }
  const league: PrivateLeague = {
    id: invite.id,
    name: invite.name,
    members: [memberFromRecord(name, record, asOf, true)],
  };
  return { book: { leagues: [...book.leagues, league], activeId: league.id } };
}

export function addSlip(league: PrivateLeague, code: string): { league: PrivateLeague; error?: string } {
  const slip = decodeSlip(code);
  if (!slip) return { league, error: "That slip is not a Hoops Intel record." };
  const self = league.members.find((member) => member.self);
  if (self && norm(self.name) === norm(slip.name)) {
    return { league, error: "That name is your row. Your record comes from your own picks." };
  }
  const index = league.members.findIndex((member) => !member.self && norm(member.name) === norm(slip.name));
  const member: LeagueMember = { ...slip, self: false };
  if (index >= 0) {
    const members = league.members.slice();
    members[index] = member;
    return { league: { ...league, members } };
  }
  if (league.members.length >= MAX_MEMBERS) {
    return { league, error: "This board holds 12 names." };
  }
  return { league: { ...league, members: [...league.members, member] } };
}

export function removeFriend(league: PrivateLeague, name: string): PrivateLeague {
  return {
    ...league,
    members: league.members.filter((member) => member.self || norm(member.name) !== norm(name)),
  };
}

export function leaveLeague(book: LeagueBook, id: string): LeagueBook {
  const leagues = book.leagues.filter((league) => league.id !== id);
  const activeId = book.activeId === id ? leagues[0]?.id ?? null : book.activeId;
  return { leagues, activeId };
}

export function selectLeague(book: LeagueBook, id: string): LeagueBook {
  if (!book.leagues.some((league) => league.id === id)) return book;
  return { ...book, activeId: id };
}

export function refreshSelf(book: LeagueBook, record: SeasonRecord, asOf: string): LeagueBook {
  let changed = false;
  const leagues = book.leagues.map((league) => {
    const self = league.members.find((member) => member.self);
    if (!self) return league;
    const nextSelf = memberFromRecord(self.name, record, asOf, true);
    if (
      self.wins === nextSelf.wins
      && self.losses === nextSelf.losses
      && self.streak === nextSelf.streak
      && self.asOf === nextSelf.asOf
    ) {
      return league;
    }
    changed = true;
    return {
      ...league,
      members: league.members.map((member) => (member.self ? nextSelf : member)),
    };
  });
  if (!changed) return book;
  return { ...book, leagues };
}

export function updateBookLeague(book: LeagueBook, league: PrivateLeague): LeagueBook {
  return {
    ...book,
    leagues: book.leagues.map((item) => (item.id === league.id ? league : item)),
  };
}

export function inviteCodeFromSearch(search: string): string | null {
  const code = new URLSearchParams(search).get("league");
  if (!code || !decodeInvite(code)) return null;
  return code;
}

export function inviteLink(code: string, origin = "https://hoopsintel.net"): string {
  return `${origin.replace(/\/$/, "")}/pick-em?league=${encodeURIComponent(code)}`;
}

export function inviteShareText(leagueName: string, link: string): string {
  return `Join “${leagueName}” on Hoops Intel Pick ’Em — for fun. ${link}`;
}

export function slipShareText(slip: LeagueSlip, code: string): string {
  return `${slip.name} · ${formatSeasonRecord(slip.wins, slip.losses)} on Hoops Intel Pick ’Em. Paste this slip on your league board. ${code}`;
}
