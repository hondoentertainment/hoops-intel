/** SPA catch-all HTML is what production served for /api/standings before the #544 function went live. */
export function looksLikeSpaShell(text) {
  const body = String(text ?? "");
  return /<div id="root">/.test(body) || /^\s*<!DOCTYPE html/i.test(body);
}

export function parseJsonBody(text) {
  try {
    return { ok: true, body: JSON.parse(text) };
  } catch {
    return { ok: false, spaShell: looksLikeSpaShell(text) };
  }
}

export function standingsRosterOk(body) {
  const east = Array.isArray(body?.east) ? body.east.length : 0;
  const west = Array.isArray(body?.west) ? body.west.length : 0;
  return east === 15 && west === 15;
}

/**
 * Missing hashed assets must 404. Vercel serves public/404.html as text/html
 * for those misses — that is a real 404 page, not the SPA index rewrite
 * (HTTP 200 + `#root`) that would be executed as JavaScript.
 */
export function missingAssetCheck(status, body) {
  if (status === 200) return { ok: false, error: "expected missing asset to 404" };
  if (status !== 404) return { ok: false, error: `expected 404 got HTTP ${status}` };
  if (/<div id="root">/.test(String(body ?? ""))) {
    return { ok: false, error: "missing asset returned SPA shell" };
  }
  return { ok: true };
}

export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Retry while Vercel is still rewriting a new API path to index.html.
 * Genuine non-JSON (truncated body, error HTML without the app root) fails immediately.
 */
export async function waitForJson(fetchText, { retryMs = 0, intervalMs = 5_000, isReady } = {}) {
  const deadline = Date.now() + retryMs;
  for (;;) {
    const text = await fetchText();
    const parsed = parseJsonBody(text);
    if (parsed.ok && (!isReady || isReady(parsed.body))) return parsed;
    const canRetry = parsed.spaShell && Date.now() < deadline;
    if (!canRetry) return parsed.ok ? { ...parsed, ok: false, notReady: true } : parsed;
    await sleep(intervalMs);
  }
}
