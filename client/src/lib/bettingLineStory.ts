/** Educational copy for Betting Intel — not picks; explains how to read snapshots. */

import { spreadFavoriteAbbrev } from "./editionPredictionStats";
import { activeEditionContext, type EditionContext } from "./deskMode";
import { signedSpreadDelta } from "./spreadMovement";

export interface BettingPreviewSlice {
  homeTeam: string;
  awayTeam: string;
  spread: string;
  overUnder?: string;
  prediction?: string;
  /** Morning line opener when pipeline includes one (optional). */
  openingSpread?: string;
}

function totalEducation(total: string, ctx: EditionContext): string {
  if (ctx === "playoffs" || ctx === "finals") {
    return `Total ${total}: pace and foul rate move this more than the spread once a series is underway.`;
  }
  if (ctx === "preseason" || ctx === "summer-league") {
    return `Total ${total}: preseason minutes and pace move this more than the spread. Treat the number as a thin-slate snapshot.`;
  }
  return `Total ${total}: pace, rotation minutes, and how tightly the game is called move this more than the spread.`;
}

export function summarizeLineMovementEducation(
  preview: BettingPreviewSlice,
  ctx: EditionContext = activeEditionContext(),
): string[] {
  const lines: string[] = [];
  const forSpread = { ...preview, prediction: preview.prediction ?? "" };
  const closeFav = spreadFavoriteAbbrev(forSpread);
  const openSpread = preview.openingSpread?.trim();
  const openFav = openSpread
    ? spreadFavoriteAbbrev({
        ...forSpread,
        spread: openSpread,
      })
    : null;

  if (openSpread && closeFav && openFav && openFav !== closeFav) {
    lines.push(
      `The favorite flipped: the opener listed ${openFav}, and the current number lists ${closeFav}. A flip usually means injury, rest, or a rotation change repriced the game. Check the injury wire for what changed.`,
    );
  } else if (openSpread && openFav && closeFav && openFav === closeFav) {
    const o = preview.openingSpread!.replace(/\s+/g, " ");
    const c = preview.spread.replace(/\s+/g, " ");
    lines.push(
      `The favorite held (${o} → ${c}). The price stayed with the same team. Rotation or minutes news is what would move the total from here.`,
    );
  } else if (!openSpread) {
    lines.push(
      `Snapshot shows the current number only. Open-to-current ladders appear when the morning edition stores an opener beside the nightly board. Injury and rest context still sits in the matchup note.`,
    );
  }

  lines.push(
    `Closing number: this card is the morning edition snapshot. The distance from opener to the last posted price is the move; injury, rest, and pace notes are what the move is responding to.`,
  );

  if (preview.overUnder) {
    lines.push(totalEducation(preview.overUnder, ctx));
  }

  return lines;
}

export function bettingDisclaimer(): string {
  return "Gambling regulated by jurisdiction. Hoops Intel shows editorial snapshots and narratives — never bet advice. Bet responsibly. If you or someone you know has a gambling problem, call 1-800-GAMBLER (US) or your local helpline.";
}

export function compactBettingDisclaimer(): string {
  return "Not bet advice · Gambling regulated by jurisdiction · 1-800-GAMBLER";
}

export function compactBettingStatusLine(opts: {
  honestyTitle?: string | null;
  moved: number;
  comparable: number;
  aligned?: number | null;
  slateComparable?: number | null;
}): string {
  const parts: string[] = [];
  if (opts.honestyTitle) parts.push(opts.honestyTitle);
  if (opts.comparable > 0) {
    parts.push(`${opts.moved}/${opts.comparable} moved`);
  }
  if (opts.slateComparable && opts.slateComparable > 0 && opts.aligned != null) {
    parts.push(`Desk aligned ${opts.aligned}/${opts.slateComparable}`);
  }
  parts.push(compactBettingDisclaimer());
  return parts.join(" · ");
}

export interface SlateMovementRow {
  matchup: string;
  opener?: string;
  closer?: string;
  current?: string;
  moved: boolean;
}

/** Aggregate open→current movement for the nightly slate card grid. */
export function slateLineMovementSummary(
  previews: BettingPreviewSlice[],
  lookup: (away: string, home: string) => { openingSpread?: string; closingSpread?: string } | undefined,
): { comparable: number; moved: number; rows: SlateMovementRow[] } {
  const rows: SlateMovementRow[] = [];
  let comparable = 0;
  let moved = 0;

  for (const g of previews) {
    const lm = lookup(g.awayTeam, g.homeTeam);
    const opener = lm?.openingSpread ?? g.openingSpread?.trim();
    const current = lm?.closingSpread ?? g.spread;
    if (!opener || !current) continue;
    comparable += 1;
    const didMove = spreadMovedLocal(opener, current);
    if (didMove) moved += 1;
    rows.push({
      matchup: `${g.awayTeam} @ ${g.homeTeam}`,
      opener,
      closer: g.spread,
      current,
      moved: didMove,
    });
  }

  return { comparable, moved, rows };
}

function spreadMovedLocal(opening: string, closing: string): boolean {
  return opening.replace(/\s+/g, " ").trim() !== closing.replace(/\s+/g, " ").trim();
}

export type LineHonestyKind = "uniform-delta" | "zero-movement";

export interface LineHonestyNotice {
  kind: LineHonestyKind;
  title: string;
  body: string;
}

export interface LineHonestyOptions {
  /** True when Odds API (or another sportsbook feed) returned books[] for the slate. */
  hasExternalQuotes: boolean;
}

function comparableRows(rows: SlateMovementRow[]): Array<SlateMovementRow & { opener: string; current: string }> {
  return rows.filter((row): row is SlateMovementRow & { opener: string; current: string } =>
    Boolean(row.opener?.trim() && row.current?.trim()),
  );
}

/** Shared signed delta when every comparable matchup moved by the same amount. */
export function uniformSlateDelta(rows: SlateMovementRow[]): number | null {
  const comparable = comparableRows(rows);
  if (comparable.length < 2) return null;
  const deltas = comparable.map((row) => signedSpreadDelta(row.opener, row.current));
  if (deltas.some((delta) => delta === null)) return null;
  const first = deltas[0] as number;
  if (first === 0) return null;
  return deltas.every((delta) => delta === first) ? first : null;
}

export function slateHeldAtMorningSnapshot(rows: SlateMovementRow[]): boolean {
  const comparable = comparableRows(rows);
  return comparable.length > 0 && comparable.every((row) => !spreadMovedLocal(row.opener, row.current));
}

/**
 * Honest desk notice when the board cannot support a steam narrative:
 * identical deltas with no sportsbook quotes, or every line still at the morning snapshot.
 */
export function slateLineHonestyNotice(
  rows: SlateMovementRow[],
  opts: LineHonestyOptions,
): LineHonestyNotice | null {
  if (slateHeldAtMorningSnapshot(rows)) {
    return {
      kind: "zero-movement",
      title: "Morning snapshot held",
      body: "Every comparable line is still at the morning snapshot. No intraday movement has been recorded. Injury, rest, pace, and rotation notes remain the context for the posted number.",
    };
  }

  const uniform = uniformSlateDelta(rows);
  if (uniform !== null && !opts.hasExternalQuotes) {
    const pts = Math.abs(uniform);
    const unit = pts === 1 ? "point" : "points";
    return {
      kind: "uniform-delta",
      title: "Unverified slate movement",
      body: `Every comparable matchup shows the same ${pts} ${unit} opener-to-current change, and no sportsbook quotes are on file for this slate. That pattern can be a default fill rather than a confirmed market move. The cards below still show the posted numbers and the injury, rest, pace, and rotation context around them.`,
    };
  }

  return null;
}
