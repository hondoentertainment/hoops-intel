// Write AI-generated TS data with truncation checks and optional retries.
// A failed attempt never leaves an empty or invalid module in place: the
// previous good file is restored before the caller sees ok: false (#537).

import { existsSync, readFileSync, unlinkSync, writeFileSync } from "fs";
import { validateOutput } from "./validate-output.mjs";

/**
 * @param {string} absPath
 * @param {string | ((attempt: number) => Promise<string> | string)} contentOrGenerate
 * @param {{ retries?: number }} [opts]
 */
export async function writeGeneratedFile(absPath, contentOrGenerate, opts = {}) {
  const retries = opts.retries ?? 2;
  const previous = existsSync(absPath) ? readFileSync(absPath, "utf8") : null;

  let lastReason = "unknown";
  for (let attempt = 1; attempt <= retries; attempt++) {
    let body;
    try {
      body =
        typeof contentOrGenerate === "function"
          ? await contentOrGenerate(attempt)
          : contentOrGenerate;
    } catch (err) {
      lastReason = err instanceof Error ? err.message : String(err);
      if (attempt < retries) {
        console.warn(`⚠ ${absPath}: ${lastReason} — retry ${attempt + 1}/${retries}`);
      }
      continue;
    }
    if (typeof body !== "string" || body.trim() === "") {
      lastReason = "empty generator output";
      if (attempt < retries) {
        console.warn(`⚠ ${absPath}: ${lastReason} — retry ${attempt + 1}/${retries}`);
      }
      continue;
    }
    writeFileSync(absPath, body, "utf8");
    const chk = await validateOutput(absPath);
    if (chk.ok) return { ok: true };
    lastReason = chk.reason;
    if (attempt < retries) {
      console.warn(`⚠ ${absPath}: ${chk.reason} — retry ${attempt + 1}/${retries}`);
    }
  }

  if (previous != null) writeFileSync(absPath, previous, "utf8");
  else if (existsSync(absPath)) unlinkSync(absPath);
  return { ok: false, reason: lastReason };
}
