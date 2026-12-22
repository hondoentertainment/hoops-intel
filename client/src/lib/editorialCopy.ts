/** Display-side copy budgets for the morning desk. Trims existing edition text only. */

export const HOMEPAGE_HEADLINE_MAX = 90;
export const HOMEPAGE_DEK_MAX = 180;
export const GENERATOR_HEADLINE_MAX = 85;
export const GENERATOR_SUBHEAD_MAX = 240;

const STRONG_BREAKS = [", ", " · ", " — ", " – ", "; "];
const DEK_CLAUSE_BREAKS = [", while ", ", as ", "; ", " — ", " – ", " as "];

function trimAtBudget(text: string, max: number, minPrefer: number): string {
  const value = text.trim();
  if (value.length <= max) return value;

  const window = value.slice(0, max + 1);
  let best = -1;
  for (const sep of STRONG_BREAKS) {
    const idx = window.lastIndexOf(sep);
    if (idx >= minPrefer) best = Math.max(best, idx);
  }
  if (best < minPrefer) {
    const asIdx = window.lastIndexOf(" as ");
    if (asIdx >= minPrefer) best = asIdx;
  }
  if (best >= minPrefer) {
    return value.slice(0, best).replace(/[,:;.\-–—]+$/u, "").trim();
  }

  const space = value.slice(0, max).lastIndexOf(" ");
  if (space >= minPrefer) return value.slice(0, space).replace(/[,:;.\-–—]+$/u, "").trim();
  return value.slice(0, max).trim();
}

/** Front-page H1: keep a complete lead clause inside the fold budget. */
export function frameHomepageHeadline(headline: string): string {
  return trimAtBudget(headline, HOMEPAGE_HEADLINE_MAX, 48);
}

function punctuateClause(text: string): string {
  const value = text.trim().replace(/[,:;–—-]+$/u, "");
  if (!value) return value;
  return /[.!?]$/.test(value) ? value : `${value}.`;
}

function lastClauseBreak(text: string, max: number, minPrefer: number): number {
  let best = -1;
  for (const sep of DEK_CLAUSE_BREAKS) {
    let from = 0;
    while (from < text.length) {
      const idx = text.indexOf(sep, from);
      if (idx < 0 || idx > max) break;
      if (idx >= minPrefer) best = Math.max(best, idx);
      from = idx + sep.length;
    }
  }
  return best;
}

/** Front-page dek: keep a complete sentence or punctuated clause, never a mid-list cut. */
export function frameHomepageDek(subhead: string): string {
  const trimmed = subhead.trim();
  if (trimmed.length <= HOMEPAGE_DEK_MAX) return trimmed;

  const firstSentence = trimmed.split(/(?<=[.!?])\s+/)[0] ?? trimmed;
  if (firstSentence.length <= HOMEPAGE_DEK_MAX) return firstSentence;

  const clauseAt = lastClauseBreak(firstSentence, HOMEPAGE_DEK_MAX, 72);
  if (clauseAt >= 72) return punctuateClause(firstSentence.slice(0, clauseAt));

  const space = firstSentence.slice(0, HOMEPAGE_DEK_MAX).lastIndexOf(" ");
  const cut = space >= 72 ? firstSentence.slice(0, space) : firstSentence.slice(0, HOMEPAGE_DEK_MAX);
  return punctuateClause(cut);
}
