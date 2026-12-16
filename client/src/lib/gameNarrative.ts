// Game story from the ESPN summary the site already uses for play-by-play.
// Win probability is ESPN's published field only. This module never models one.
// A tie does not reset the last team that led: the next team to go ahead is a
// lead change. The first lead of the game is not a change.

import { calendarFromGameId } from "./gameCenter";
import { canonicalizeTeamCode, isCanonicalTeamCode } from "./identity";

const ESPN_BASE = "https://site.api.espn.com/apis/site/v2/sports/basketball/nba";

/** ESPN abbreviations that the shared alias list does not already cover. */
const ESPN_EXTRA: Record<string, string> = {
  UTAH: "UTA",
  PHO: "PHX",
};

const RUN_POINTS = 6;
const STRETCH_POINTS = 4;
const MAX_RUNS = 3;
const SWING_POINTS = 5;

export function canonicalFromEspn(code: string): string {
  const upper = String(code ?? "").trim().toUpperCase();
  return canonicalizeTeamCode(ESPN_EXTRA[upper] ?? upper);
}

export function periodLabel(period: number): string {
  if (period >= 1 && period <= 4) return `Q${period}`;
  if (period === 5) return "OT";
  if (period > 5) return `OT${period - 4}`;
  return "Period";
}

export function formatPct(value: number): string {
  const rounded = Math.round((value + Number.EPSILON) * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

/** ESPN sometimes sends "34.3" or "0.0" for the last minute. Show that as time remaining. */
export function displayClock(clock: string): string {
  const trimmed = clock.trim();
  if (!trimmed) return "";
  const mmss = trimmed.match(/^(\d+):(\d{2})(?:\.0+)?$/);
  if (mmss) return `${Number(mmss[1])}:${mmss[2]}`;
  const seconds = trimmed.match(/^(\d+)(?:\.(\d+))?$/);
  if (!seconds) return trimmed;
  const whole = Number(seconds[1]);
  if (whole >= 60) return trimmed;
  const frac = seconds[2] && !/^0+$/.test(seconds[2]) ? `.${seconds[2]}` : "";
  return `0:${String(whole).padStart(2, "0")}${frac}`;
}

function whenOf(period: number, clock: string): string {
  const label = periodLabel(period);
  const shown = displayClock(clock);
  return shown ? `${label} ${shown}` : label;
}

function scoreLine(away: string, home: string, awayScore: number, homeScore: number): string {
  return `${away} ${awayScore}, ${home} ${homeScore}`;
}

function clockSeconds(clock: string): number | null {
  const trimmed = clock.trim();
  const mmss = trimmed.match(/^(\d+):(\d{2}(?:\.\d+)?)$/);
  if (mmss) return Number(mmss[1]) * 60 + Number(mmss[2]);
  const seconds = trimmed.match(/^(\d+(?:\.\d+)?)$/);
  if (!seconds) return null;
  const value = Number(seconds[1]);
  return value >= 0 && value < 60 ? value : null;
}

function readUnit(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  if (value < 0 || value > 1) return null;
  return value;
}

function parseNonNegInt(value: unknown): number | null {
  if (typeof value === "number" && Number.isInteger(value) && value >= 0) return value;
  if (typeof value === "string" && /^\d+$/.test(value)) return Number(value);
  return null;
}

export interface NarrativePlay {
  id: string;
  sequence: number | null;
  period: number;
  clock: string;
  text: string;
  awayScore: number;
  homeScore: number;
  /** ESPN home win probability on the 0–1 scale, or null when that play has none. */
  homeWinPct: number | null;
  /** Null when ESPN omitted tiePercentage. Zero is a published zero. */
  tiePct: number | null;
}

export interface PeriodLine {
  period: number;
  away: number;
  home: number;
}

export interface StoryRun {
  team: string;
  points: number;
  kind: "run" | "stretch";
  startWhen: string;
  endWhen: string;
  fromScore: string;
  toScore: string;
  playTexts: string[];
  note: string;
}

export interface StoryLeadChange {
  when: string;
  leader: string;
  score: string;
  text: string;
}

export interface StoryCheckpoint {
  when: string;
  home: string;
  away: string;
}

export interface GameStory {
  basis: "plays" | "periods";
  away: string;
  home: string;
  through: string | null;
  scored: boolean;
  limitation: string | null;
  leadChanges: number | null;
  leadNote: string | null;
  leadChangeMoments: StoryLeadChange[];
  largestLeadNote: string | null;
  runs: StoryRun[];
  runsNote: string | null;
  unscoredNote: string | null;
  swingNote: string | null;
  winProbability: {
    series: Array<{ home: number; away: number } | null>;
    latestHome: number;
    latestAway: number;
    latestTie: number;
    caption: string;
    checkpoints: StoryCheckpoint[];
    chartable: boolean;
  } | null;
  margin: { series: number[]; caption: string } | null;
  quarters: { label: string; away: number; home: number }[];
  quarterSource: "espn" | "plays" | null;
  quarterMarginNote: string | null;
  quarterCaveat: string | null;
  periodNotes: string[];
}

export type ParseResult =
  | {
      ok: true;
      plays: NarrativePlay[];
      periods: PeriodLine[];
      /** ESPN sent a winprobability array. */
      winProbFieldPresent: boolean;
      /** At least one row was on the 0–1 scale and passed the tie check. */
      winProbReadable: boolean;
    }
  | { ok: false; reason: "mismatch" | "empty" | "unreadable" };

export type GameStoryResult =
  | { kind: "story"; story: GameStory }
  | { kind: "holding"; message: string }
  | { kind: "aborted" };

export interface GameStoryRequest {
  espnGameId?: string;
  away: string;
  home: string;
  slateStamp: string;
  status: "live" | "final";
}

interface SideBits {
  abbr: string;
  lines: unknown;
}

function readSides(data: unknown): { away: SideBits; home: SideBits } | null {
  if (!data || typeof data !== "object") return null;
  const root = data as {
    header?: { competitions?: Array<{ competitors?: unknown[] }> };
    boxscore?: { teams?: unknown[] };
  };
  const headerTeams = root.header?.competitions?.[0]?.competitors;
  const boxTeams = root.boxscore?.teams;
  const source = Array.isArray(headerTeams) ? headerTeams : Array.isArray(boxTeams) ? boxTeams : null;
  if (!source) return null;
  let away: SideBits | null = null;
  let home: SideBits | null = null;
  for (const row of source) {
    if (!row || typeof row !== "object") continue;
    const comp = row as { homeAway?: string; team?: { abbreviation?: string }; linescores?: unknown };
    const abbr = canonicalFromEspn(comp.team?.abbreviation ?? "");
    if (!abbr) continue;
    if (comp.homeAway === "away") away = { abbr, lines: comp.linescores };
    if (comp.homeAway === "home") home = { abbr, lines: comp.linescores };
  }
  if (!away || !home) return null;
  return { away, home };
}

function readPeriodPoints(lines: unknown): number[] | null {
  if (!Array.isArray(lines)) return null;
  const out: number[] = [];
  for (const line of lines) {
    if (!line || typeof line !== "object") return null;
    const raw = (line as { displayValue?: unknown; value?: unknown }).displayValue
      ?? (line as { value?: unknown }).value;
    if (raw == null || raw === "") continue;
    const n = parseNonNegInt(raw);
    if (n == null) return null;
    out.push(n);
  }
  return out;
}

function periodsFromLines(awayLines: unknown, homeLines: unknown): PeriodLine[] {
  const away = readPeriodPoints(awayLines);
  const home = readPeriodPoints(homeLines);
  if (!away || !home || away.length === 0 || away.length !== home.length) return [];
  return away.map((points, index) => ({
    period: index + 1,
    away: points,
    home: home[index] ?? 0,
  }));
}

export function parseEspnSummary(data: unknown, awayAbbr: string, homeAbbr: string): ParseResult {
  const away = canonicalizeTeamCode(awayAbbr);
  const home = canonicalizeTeamCode(homeAbbr);
  const sides = readSides(data);
  if (!sides) return { ok: false, reason: "unreadable" };
  if (sides.away.abbr !== away || sides.home.abbr !== home) return { ok: false, reason: "mismatch" };

  const root = data as { plays?: unknown; winprobability?: unknown };
  const rawPlays = Array.isArray(root.plays) ? root.plays : [];
  const rawWp = Array.isArray(root.winprobability) ? root.winprobability : [];
  const winProbFieldPresent = rawWp.length > 0;
  const wpById = new Map<string, { home: number; tie: number | null }>();
  for (const row of rawWp) {
    if (!row || typeof row !== "object") continue;
    const item = row as { playId?: unknown; homeWinPercentage?: unknown; tiePercentage?: unknown };
    const id = item.playId != null ? String(item.playId) : "";
    if (!id || wpById.has(id)) continue;
    const homePct = readUnit(item.homeWinPercentage);
    if (homePct == null) continue;
    const tieMissing = item.tiePercentage == null;
    const tie = tieMissing ? null : readUnit(item.tiePercentage);
    if (!tieMissing && tie == null) continue;
    if (homePct + (tie ?? 0) > 1.001) continue;
    wpById.set(id, { home: homePct, tie });
  }

  const plays: NarrativePlay[] = [];
  rawPlays.forEach((row, index) => {
    if (!row || typeof row !== "object") return;
    const item = row as {
      id?: unknown;
      sequenceNumber?: unknown;
      period?: { number?: unknown };
      clock?: { displayValue?: unknown };
      text?: unknown;
      awayScore?: unknown;
      homeScore?: unknown;
    };
    const period = item.period?.number;
    if (typeof period !== "number" || !Number.isInteger(period) || period < 1) return;
    const awayScore = parseNonNegInt(item.awayScore);
    const homeScore = parseNonNegInt(item.homeScore);
    if (awayScore == null || homeScore == null) return;
    const sequence = parseNonNegInt(item.sequenceNumber);
    const id = item.id != null ? String(item.id) : `play-${index}`;
    const joined = wpById.get(id);
    plays.push({
      id,
      sequence,
      period,
      clock: typeof item.clock?.displayValue === "string" ? item.clock.displayValue : "",
      text: typeof item.text === "string" ? item.text.trim() : "",
      awayScore,
      homeScore,
      homeWinPct: joined?.home ?? null,
      tiePct: joined?.tie ?? null,
    });
  });

  if (plays.every((play) => play.sequence != null)) {
    plays.sort((a, b) => (a.sequence ?? 0) - (b.sequence ?? 0));
  }

  const periods = periodsFromLines(sides.away.lines, sides.home.lines);
  if (plays.length === 0 && periods.length === 0) return { ok: false, reason: "empty" };
  return { ok: true, plays, periods, winProbFieldPresent, winProbReadable: wpById.size > 0 };
}

export function espnEventIdForMatchup(events: unknown, awayAbbr: string, homeAbbr: string): string | null {
  const away = canonicalizeTeamCode(awayAbbr);
  const home = canonicalizeTeamCode(homeAbbr);
  if (!Array.isArray(events)) return null;
  for (const event of events) {
    if (!event || typeof event !== "object") continue;
    const competitions = (event as { competitions?: unknown[] }).competitions;
    const comp = Array.isArray(competitions) ? competitions[0] : null;
    if (!comp || typeof comp !== "object") continue;
    const competitors = (comp as { competitors?: unknown[] }).competitors;
    if (!Array.isArray(competitors)) continue;
    let foundAway = "";
    let foundHome = "";
    for (const row of competitors) {
      if (!row || typeof row !== "object") continue;
      const c = row as { homeAway?: string; team?: { abbreviation?: string } };
      const abbr = canonicalFromEspn(c.team?.abbreviation ?? "");
      if (c.homeAway === "away") foundAway = abbr;
      if (c.homeAway === "home") foundHome = abbr;
    }
    if (foundAway === away && foundHome === home) {
      const id = (event as { id?: unknown }).id;
      if (id != null && String(id)) return String(id);
    }
  }
  return null;
}

interface NormPlay {
  period: number;
  clock: string;
  text: string;
  awayScore: number;
  homeScore: number;
  side: "away" | "home" | null;
  points: number;
  dirty: boolean;
  homeWin: number | null;
  tie: number | null;
}

function normalizePlays(plays: NarrativePlay[]): NormPlay[] {
  const ordered = plays.map((play, index) => ({ play, index }));
  if (ordered.every((row) => row.play.sequence != null)) {
    ordered.sort((a, b) => (a.play.sequence ?? 0) - (b.play.sequence ?? 0) || a.index - b.index);
  }
  const norm: NormPlay[] = [];
  let prevAway = 0;
  let prevHome = 0;
  for (const { play } of ordered) {
    const dAway = play.awayScore - prevAway;
    const dHome = play.homeScore - prevHome;
    const dirty = dAway < 0 || dHome < 0 || (dAway > 0 && dHome > 0) || dAway > 4 || dHome > 4;
    let side: "away" | "home" | null = null;
    let points = 0;
    if (!dirty && dAway > 0 && dHome === 0) {
      side = "away";
      points = dAway;
    } else if (!dirty && dHome > 0 && dAway === 0) {
      side = "home";
      points = dHome;
    }
    norm.push({
      period: play.period,
      clock: play.clock,
      text: play.text,
      awayScore: play.awayScore,
      homeScore: play.homeScore,
      side,
      points,
      dirty,
      homeWin: play.homeWinPct,
      tie: play.tiePct,
    });
    prevAway = play.awayScore;
    prevHome = play.homeScore;
  }
  return norm;
}

interface OpenRun {
  team: "away" | "home";
  points: number;
  texts: string[];
  start: NormPlay;
  end: NormPlay;
  startAway: number;
  startHome: number;
}

function teamScore(play: NormPlay, team: "away" | "home"): number {
  return team === "away" ? play.awayScore : play.homeScore;
}

/** A downward revision takes points back. Any run that still counts those points is withheld. */
function withholdCorrected(closed: OpenRun[], play: NormPlay, prev: NormPlay | null): OpenRun[] {
  return closed.filter((run) => {
    const before = prev ? teamScore(prev, run.team) : 0;
    const after = teamScore(play, run.team);
    if (after >= before) return true;
    return teamScore(run.end, run.team) <= after;
  });
}

function collectRuns(norm: NormPlay[]): OpenRun[] {
  let closed: OpenRun[] = [];
  let open: OpenRun | null = null;
  let prev: NormPlay | null = null;
  const keep = () => {
    if (open) closed.push(open);
    open = null;
  };
  for (const play of norm) {
    if (play.dirty) {
      const openRevisedDown = open != null && teamScore(play, open.team) < teamScore(open.end, open.team);
      if (openRevisedDown) open = null;
      else keep();
      closed = withholdCorrected(closed, play, prev);
      prev = play;
      continue;
    }
    if (play.side && play.points > 0) {
      if (open && open.team === play.side) {
        open.points += play.points;
        if (play.text) open.texts.push(play.text);
        open.end = play;
      } else {
        keep();
        open = {
          team: play.side,
          points: play.points,
          texts: play.text ? [play.text] : [],
          start: play,
          end: play,
          startAway: play.awayScore - (play.side === "away" ? play.points : 0),
          startHome: play.homeScore - (play.side === "home" ? play.points : 0),
        };
      }
    }
    prev = play;
  }
  keep();
  return closed;
}

function laterRun(a: OpenRun, b: OpenRun): number {
  if (a.end.period !== b.end.period) return b.end.period - a.end.period;
  const aClock = clockSeconds(a.end.clock);
  const bClock = clockSeconds(b.end.clock);
  if (aClock == null && bClock == null) return 0;
  if (aClock == null) return 1;
  if (bClock == null) return -1;
  return aClock - bClock;
}

function toStoryRun(run: OpenRun, kind: "run" | "stretch", away: string, home: string): StoryRun {
  const team = run.team === "away" ? away : home;
  const startWhen = whenOf(run.start.period, run.start.clock);
  const endWhen = whenOf(run.end.period, run.end.clock);
  const fromScore = scoreLine(away, home, run.startAway, run.startHome);
  const toScore = scoreLine(away, home, run.end.awayScore, run.end.homeScore);
  const label = kind === "run" ? "run" : "unanswered stretch";
  return {
    team,
    points: run.points,
    kind,
    startWhen,
    endWhen,
    fromScore,
    toScore,
    playTexts: run.texts,
    note: `${team} had a ${run.points}-point ${label} from ${startWhen} (${fromScore}) to ${endWhen} (${toScore}).`,
  };
}

function leadSentence(count: number): string {
  if (count === 0) return "The lead did not change hands.";
  if (count === 1) return "The lead changed hands once.";
  return `The lead changed hands ${count} times.`;
}

function deriveQuarters(norm: NormPlay[]): PeriodLine[] | null {
  const last = new Map<number, { away: number; home: number }>();
  for (const play of norm) last.set(play.period, { away: play.awayScore, home: play.homeScore });
  const periods = [...last.keys()].sort((a, b) => a - b);
  if (periods.length === 0 || periods[0] !== 1) return null;
  for (let i = 1; i < periods.length; i += 1) {
    if (periods[i] !== periods[i - 1]! + 1) return null;
  }
  let prevAway = 0;
  let prevHome = 0;
  const out: PeriodLine[] = [];
  for (const period of periods) {
    const end = last.get(period)!;
    const away = end.away - prevAway;
    const home = end.home - prevHome;
    if (away < 0 || home < 0) return null;
    out.push({ period, away, home });
    prevAway = end.away;
    prevHome = end.home;
  }
  return out;
}

function quarterMarginNote(periods: PeriodLine[], away: string, home: string): string | null {
  if (periods.length === 0) return null;
  let best = 0;
  const winners: { label: string; margin: number }[] = [];
  for (const quarter of periods) {
    const margin = Math.abs(quarter.away - quarter.home);
    if (margin > best) {
      best = margin;
      winners.length = 0;
    }
    if (margin === best && margin > 0) {
      const team = quarter.away > quarter.home ? away : home;
      winners.push({
        label: `${team} by ${margin} in ${periodLabel(quarter.period)} (${scoreLine(away, home, quarter.away, quarter.home)})`,
        margin,
      });
    }
  }
  if (best === 0) return "No posted quarter had a scoring margin.";
  if (winners.length === 1) return `The largest quarter margin was ${winners[0]!.label}.`;
  return `The largest quarter margin was ${best} points: ${winners.map((row) => row.label).join("; ")}.`;
}

function endOfQuarterFacts(periods: PeriodLine[], away: string, home: string): {
  betweenLeadChanges: number;
  leadNote: string | null;
} {
  let leader: "away" | "home" | "tie" = "tie";
  let changes = 0;
  let best: { margin: number; team: string; when: string; score: string } | null = null;
  let cumAway = 0;
  let cumHome = 0;
  for (const quarter of periods) {
    cumAway += quarter.away;
    cumHome += quarter.home;
    const margin = cumAway - cumHome;
    const next = margin > 0 ? "away" : margin < 0 ? "home" : "tie";
    if (next !== "tie") {
      if (leader !== "tie" && next !== leader) changes += 1;
      leader = next;
      const abs = Math.abs(margin);
      if (!best || abs > best.margin) {
        best = {
          margin: abs,
          team: next === "away" ? away : home,
          when: periodLabel(quarter.period),
          score: scoreLine(away, home, cumAway, cumHome),
        };
      }
    }
  }
  let changeNote: string;
  if (changes === 0) changeNote = "The lead at the quarter breaks did not change hands.";
  else if (changes === 1) changeNote = "The lead changed hands once between quarters. Changes inside a quarter are not in this feed.";
  else changeNote = `The lead changed hands ${changes} times between quarters. Changes inside a quarter are not in this feed.`;
  const leadNote = best
    ? `The biggest lead at a quarter break was ${best.team} by ${best.margin} after ${best.when} (${best.score}). Leads inside a quarter are not in this feed. ${changeNote}`
    : `Neither team led at a quarter break on the scores ESPN posted. ${changeNote}`;
  return { betweenLeadChanges: changes, leadNote };
}

function marginCaption(away: string, home: string): string {
  return `The line is the score margin after each scoring play, ${away} minus ${home}. Above the tied line, ${away} is ahead. This is the score, not a win probability.`;
}

const NO_WP = "ESPN published the play-by-play and did not publish a win probability for this game. The chart is the score margin from the plays, not a win probability.";
const NO_WP_NO_MARGIN = "ESPN published the play-by-play and did not publish a win probability for this game. No score change is on the feed, so there is no margin chart either.";
const BAD_WP = "ESPN included a win-probability field, but the values were not on the 0–1 scale this page can chart, so they are left off. The chart is the score margin from the plays.";
const BAD_WP_NO_MARGIN = "ESPN included a win-probability field, but the values were not on the 0–1 scale this page can chart, so they are left off. No score change is on the feed, so there is no margin chart either.";
const UNJOINED_WP = "ESPN published a win probability, but it did not line up with the play ids, so it is not charted. The chart is the score margin from the plays.";
const UNJOINED_WP_NO_MARGIN = "ESPN published a win probability, but it did not line up with the play ids, so it is not charted. No score change is on the feed, so there is no margin chart either.";
const PERIOD_LIMIT = "Play-by-play was not on ESPN's summary. These notes use the quarter scores only. They do not name runs, shots, or lead changes inside a quarter, and they are not a win probability.";

export function buildGameStory(input: {
  away: string;
  home: string;
  plays: NarrativePlay[];
  periods: PeriodLine[];
  winProbFieldPresent: boolean;
  winProbReadable?: boolean;
}): GameStory | null {
  const away = canonicalizeTeamCode(input.away);
  const home = canonicalizeTeamCode(input.home);
  const norm = normalizePlays(input.plays);
  const finalScore = norm.length ? { away: norm[norm.length - 1]!.awayScore, home: norm[norm.length - 1]!.homeScore } : null;
  const espnSum = input.periods.reduce(
    (sum, quarter) => ({ away: sum.away + quarter.away, home: sum.home + quarter.home }),
    { away: 0, home: 0 },
  );
  const derived = norm.length ? deriveQuarters(norm) : null;
  let quarters: PeriodLine[] = [];
  let quarterSource: "espn" | "plays" | null = null;
  let quarterCaveat: string | null = null;
  const espnMatches = Boolean(finalScore && input.periods.length && espnSum.away === finalScore.away && espnSum.home === finalScore.home);
  if (norm.length === 0 && input.periods.length) {
    quarters = input.periods;
    quarterSource = "espn";
  } else if (espnMatches) {
    quarters = input.periods;
    quarterSource = "espn";
  } else if (derived) {
    quarters = derived;
    quarterSource = "plays";
    if (input.periods.length) {
      quarterCaveat = "ESPN's quarter line did not add up to the play-by-play score, so the quarter table is totaled from the plays.";
    }
  } else if (input.periods.length && norm.length) {
    quarterCaveat = "ESPN's quarter line did not add up to the play-by-play score, so no quarter table is shown.";
  }

  if (norm.length === 0 && quarters.length === 0) return null;

  const quarterRows = quarters.map((quarter) => ({
    label: periodLabel(quarter.period),
    away: quarter.away,
    home: quarter.home,
  }));
  const marginNote = quarterMarginNote(quarters, away, home);

  if (norm.length === 0) {
    const facts = endOfQuarterFacts(quarters, away, home);
    const notes = [marginNote, facts.leadNote].filter((line): line is string => Boolean(line));
    return {
      basis: "periods",
      away,
      home,
      through: null,
      scored: quarters.some((quarter) => quarter.away > 0 || quarter.home > 0),
      limitation: PERIOD_LIMIT,
      leadChanges: null,
      leadNote: null,
      leadChangeMoments: [],
      largestLeadNote: null,
      runs: [],
      runsNote: null,
      unscoredNote: null,
      swingNote: null,
      winProbability: null,
      margin: null,
      quarters: quarterRows,
      quarterSource,
      quarterMarginNote: null,
      quarterCaveat: null,
      periodNotes: notes,
    };
  }

  const closed = collectRuns(norm);
  closed.sort((a, b) => b.points - a.points || laterRun(a, b));
  const featured = closed.filter((run) => run.points >= RUN_POINTS).slice(0, MAX_RUNS);
  const runs = featured.length
    ? featured.map((run) => toStoryRun(run, "run", away, home))
    : (() => {
        const stretch = closed.find((run) => run.points >= STRETCH_POINTS);
        return stretch ? [toStoryRun(stretch, "stretch", away, home)] : [];
      })();

  let leader: "away" | "home" | "tie" = "tie";
  let leadChanges = 0;
  const moments: StoryLeadChange[] = [];
  let largest: { margin: number; team: string; when: string; score: string } | null = null;
  for (const play of norm) {
    const margin = play.awayScore - play.homeScore;
    const next = margin > 0 ? "away" : margin < 0 ? "home" : "tie";
    if (next !== "tie") {
      if (leader !== "tie" && next !== leader) {
        leadChanges += 1;
        moments.push({
          when: whenOf(play.period, play.clock),
          leader: next === "away" ? away : home,
          score: scoreLine(away, home, play.awayScore, play.homeScore),
          text: play.text,
        });
      }
      leader = next;
      const abs = Math.abs(margin);
      if (!largest || abs > largest.margin) {
        largest = {
          margin: abs,
          team: next === "away" ? away : home,
          when: whenOf(play.period, play.clock),
          score: scoreLine(away, home, play.awayScore, play.homeScore),
        };
      }
    }
  }

  const scored = norm.some((play) => play.awayScore > 0 || play.homeScore > 0);
  const series: Array<{ home: number; away: number } | null> = [];
  let validWp = 0;
  let lastHome = 0;
  let lastAway = 0;
  let lastTie = 0;
  let prevHome: number | null = null;
  let swing: { abs: number; from: number; to: number; when: string; text: string } | null = null;
  const lastByPeriod = new Map<number, { when: string; home: number; away: number }>();
  let firstCheckpoint: StoryCheckpoint | null = null;

  for (const play of norm) {
    if (play.homeWin == null) {
      series.push(null);
      prevHome = null;
      continue;
    }
    const tie = play.tie ?? 0;
    const homePct = Math.round((play.homeWin * 100 + Number.EPSILON) * 10) / 10;
    const awayPct = Math.max(0, Math.round(((1 - play.homeWin - tie) * 100 + Number.EPSILON) * 10) / 10);
    const tiePct = Math.round((tie * 100 + Number.EPSILON) * 10) / 10;
    series.push({ home: homePct, away: awayPct });
    validWp += 1;
    lastHome = homePct;
    lastAway = awayPct;
    lastTie = tiePct;
    const when = whenOf(play.period, play.clock);
    if (!firstCheckpoint) firstCheckpoint = { when, home: `${formatPct(homePct)}%`, away: `${formatPct(awayPct)}%` };
    lastByPeriod.set(play.period, { when, home: homePct, away: awayPct });
    if (prevHome != null) {
      const abs = Math.abs(homePct - prevHome);
      if (!swing || abs > swing.abs) {
        swing = { abs, from: prevHome, to: homePct, when, text: play.text };
      }
    }
    prevHome = homePct;
  }

  const checkpoints: StoryCheckpoint[] = [];
  if (firstCheckpoint) checkpoints.push(firstCheckpoint);
  for (const period of [...lastByPeriod.keys()].sort((a, b) => a - b)) {
    const row = lastByPeriod.get(period)!;
    const homeText = `${formatPct(row.home)}%`;
    const awayText = `${formatPct(row.away)}%`;
    const last = checkpoints[checkpoints.length - 1];
    if (last && last.when === row.when && last.home === homeText) continue;
    checkpoints.push({ when: row.when, home: homeText, away: awayText });
  }

  const winProbability = validWp > 0
    ? {
        series,
        latestHome: lastHome,
        latestAway: lastAway,
        latestTie: lastTie,
        caption: `The line is ${home}'s chance of winning, as ESPN published it. Latest reading: ${home} ${formatPct(lastHome)}%, ${away} ${formatPct(lastAway)}%.${lastTie > 0 ? ` ESPN also lists a ${formatPct(lastTie)}% tie chance on the latest play.` : ""}`,
        checkpoints,
        chartable: validWp >= 2,
      }
    : null;

  let swingNote: string | null = null;
  if (swing && swing.abs >= SWING_POINTS) {
    const attached = swing.text
      ? `The play ESPN attached: ${swing.text}`
      : "ESPN did not attach a play description.";
    swingNote = `${home}'s ESPN win probability went from ${formatPct(swing.from)}% to ${formatPct(swing.to)}% at ${swing.when}. ${attached}`;
  }

  const marginSeries: number[] = [0];
  let lastAwayScore = 0;
  let lastHomeScore = 0;
  for (const play of norm) {
    if (play.awayScore === lastAwayScore && play.homeScore === lastHomeScore) continue;
    marginSeries.push(play.awayScore - play.homeScore);
    lastAwayScore = play.awayScore;
    lastHomeScore = play.homeScore;
  }
  const marginChart = !winProbability && marginSeries.length >= 2
    ? { series: marginSeries, caption: marginCaption(away, home) }
    : null;

  let limitation: string | null = null;
  if (!winProbability && input.winProbFieldPresent && input.winProbReadable === false) {
    limitation = marginChart ? BAD_WP : BAD_WP_NO_MARGIN;
  } else if (!winProbability && input.winProbFieldPresent && input.winProbReadable) {
    limitation = marginChart ? UNJOINED_WP : UNJOINED_WP_NO_MARGIN;
  } else if (!winProbability) {
    limitation = marginChart ? NO_WP : NO_WP_NO_MARGIN;
  }

  return {
    basis: "plays",
    away,
    home,
    through: whenOf(norm[norm.length - 1]!.period, norm[norm.length - 1]!.clock),
    scored,
    limitation,
    leadChanges: scored ? leadChanges : null,
    leadNote: scored ? leadSentence(leadChanges) : null,
    leadChangeMoments: moments,
    largestLeadNote: largest
      ? `Largest lead: ${largest.team} by ${largest.margin}, first reached at ${largest.when} (${largest.score}).`
      : null,
    runs,
    runsNote: scored && runs.length === 0 ? "No unanswered stretch of 4 or more is on the play-by-play." : null,
    unscoredNote: scored ? null : "Neither team has scored on the play-by-play, so there is no run or lead change yet.",
    swingNote,
    winProbability,
    margin: marginChart,
    quarters: quarterRows,
    quarterSource,
    quarterMarginNote: marginNote,
    quarterCaveat,
    periodNotes: [],
  };
}

function isAbort(err: unknown): boolean {
  return !!err && typeof err === "object" && (err as { name?: string }).name === "AbortError";
}

async function fetchJson(url: string, signal?: AbortSignal): Promise<unknown | "aborted" | "fail"> {
  try {
    const res = await fetch(url, { signal });
    if (!res.ok) return "fail";
    return await res.json();
  } catch (err) {
    if (isAbort(err) || signal?.aborted) return "aborted";
    return "fail";
  }
}

function emptyMessage(status: "live" | "final"): string {
  return status === "live"
    ? "ESPN has not posted plays or quarter scores yet."
    : "ESPN's summary has no plays and no quarter scores for this game. Nothing here is inferred from the recap or the final score.";
}

function slateLabel(stamp: string): string {
  if (!/^\d{8}$/.test(stamp)) return "";
  return calendarFromGameId(`X-Y-${stamp}`)?.display ?? "";
}

async function summaryFor(
  id: string,
  away: string,
  home: string,
  signal?: AbortSignal,
): Promise<ParseResult | "fail" | "aborted"> {
  const data = await fetchJson(`${ESPN_BASE}/summary?event=${encodeURIComponent(id)}`, signal);
  if (data === "aborted" || data === "fail") return data;
  return parseEspnSummary(data, away, home);
}

async function matchupId(stamp: string, away: string, home: string, signal?: AbortSignal): Promise<string | "fail" | "aborted" | "none"> {
  const data = await fetchJson(`${ESPN_BASE}/scoreboard?dates=${stamp}`, signal);
  if (data === "aborted" || data === "fail") return data;
  const events = data && typeof data === "object" ? (data as { events?: unknown }).events : null;
  return espnEventIdForMatchup(events, away, home) ?? "none";
}

export async function loadGameStory(input: GameStoryRequest, signal?: AbortSignal): Promise<GameStoryResult> {
  const away = canonicalizeTeamCode(input.away);
  const home = canonicalizeTeamCode(input.home);
  if (!isCanonicalTeamCode(away) || !isCanonicalTeamCode(home)) {
    return { kind: "holding", message: "This matchup does not use NBA team abbreviations, so ESPN's feed is not queried." };
  }
  const stamp = String(input.slateStamp ?? "").replace(/\D/g, "");
  const dated = stamp.length === 8;
  if (!input.espnGameId && !dated) {
    return { kind: "holding", message: "This game has no slate date, so ESPN's play-by-play cannot be requested. Nothing is estimated from the score alone." };
  }

  let parsed: ParseResult | null = null;
  if (input.espnGameId) {
    const direct = await summaryFor(input.espnGameId, away, home, signal);
    if (direct === "aborted") return { kind: "aborted" };
    if (direct !== "fail" && direct.ok) parsed = direct;
    else if (!dated) {
      if (direct !== "fail" && !direct.ok && direct.reason === "empty") {
        return { kind: "holding", message: emptyMessage(input.status) };
      }
      if (direct !== "fail" && !direct.ok && direct.reason === "mismatch") {
        return { kind: "holding", message: "ESPN returned a summary for a different matchup, so it is not shown." };
      }
      return { kind: "holding", message: "ESPN's game summary did not load. Runs and win probability are not estimated." };
    }
  }

  if (!parsed && dated) {
    const found = await matchupId(stamp, away, home, signal);
    if (found === "aborted") return { kind: "aborted" };
    if (found === "fail") {
      return { kind: "holding", message: "ESPN's game summary did not load. Runs and win probability are not estimated." };
    }
    if (found === "none") {
      const when = slateLabel(stamp);
      const on = when ? ` on ${when}` : "";
      return { kind: "holding", message: `ESPN's scoreboard has no game for ${away} at ${home}${on}. Runs and win probability stay blank.` };
    }
    if (found !== input.espnGameId) {
      const next = await summaryFor(found, away, home, signal);
      if (next === "aborted") return { kind: "aborted" };
      if (next === "fail") {
        return { kind: "holding", message: "ESPN's game summary did not load. Runs and win probability are not estimated." };
      }
      if (!next.ok) {
        if (next.reason === "empty") return { kind: "holding", message: emptyMessage(input.status) };
        if (next.reason === "mismatch") {
          return { kind: "holding", message: "ESPN returned a summary for a different matchup, so it is not shown." };
        }
        return { kind: "holding", message: "ESPN's game summary did not load. Runs and win probability are not estimated." };
      }
      parsed = next;
    }
  }

  if (!parsed || !parsed.ok) return { kind: "holding", message: emptyMessage(input.status) };
  const story = buildGameStory({
    away,
    home,
    plays: parsed.plays,
    periods: parsed.periods,
    winProbFieldPresent: parsed.winProbFieldPresent,
    winProbReadable: parsed.winProbReadable,
  });
  if (!story) return { kind: "holding", message: emptyMessage(input.status) };
  return { kind: "story", story };
}
