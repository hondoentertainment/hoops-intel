/** Display-side copy budgets for the morning desk. Trims existing edition text only. */

export const HOMEPAGE_HEADLINE_MAX = 90;
export const HOMEPAGE_DEK_MAX = 180;
export const GENERATOR_HEADLINE_MAX = 85;
export const GENERATOR_SUBHEAD_MAX = 240;

const STRONG_BREAKS = [", ", " · ", " — ", " – ", "; "];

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

/** Front-page dek: first sentence, then a clause cut if that sentence still overruns. */
export function frameHomepageDek(subhead: string): string {
  const trimmed = subhead.trim();
  const firstSentence = trimmed.split(/(?<=\.)\s+/)[0] ?? trimmed;
  return trimAtBudget(firstSentence, HOMEPAGE_DEK_MAX, 72);
}
