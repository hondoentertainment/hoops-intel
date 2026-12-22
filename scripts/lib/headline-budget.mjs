/** Copy-budget guard for generated morning headlines. Does not rewrite copy. */

export const GENERATOR_HEADLINE_MAX = 85;
export const GENERATOR_SUBHEAD_MAX = 240;

export function collectHeadlineBudgetErrors(scope) {
  const headline = String(scope?.narrative?.headline ?? "").trim();
  const subhead = String(scope?.narrative?.subhead ?? "").trim();
  const errors = [];
  if (headline.length > GENERATOR_HEADLINE_MAX) {
    errors.push(
      `narrative.headline is ${headline.length} characters; keep the front-page H1 to ${GENERATOR_HEADLINE_MAX} characters and one lead story`,
    );
  }
  if (subhead.length > GENERATOR_SUBHEAD_MAX) {
    errors.push(
      `narrative.subhead is ${subhead.length} characters; keep the dek to ${GENERATOR_SUBHEAD_MAX} characters`,
    );
  }
  return errors;
}
