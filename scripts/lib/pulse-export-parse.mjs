// Parse and lightly repair Claude's pulseData.ts drafts before they are written.
// The 2026-10-04 daily run aborted because a missing semicolon let `narrative`'s
// literal swallow the next `export`, and `triviaQuestion` never found its `;`.

export function stripMarkdownFences(src) {
  let s = String(src ?? "").trim();
  if (s.startsWith("```")) {
    s = s.replace(/^```(?:typescript|ts|javascript|js)?[ \t]*\r?\n?/, "");
    s = s.replace(/\r?\n?```[ \t]*$/, "");
  }
  return s.trim();
}

function topLevelClosed(src) {
  let depth = 0;
  let inStr = false;
  let strCh = "";
  let esc = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (esc) {
      esc = false;
      continue;
    }
    if (inStr) {
      if (ch === "\\") {
        esc = true;
        continue;
      }
      if (ch === strCh) inStr = false;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      inStr = true;
      strCh = ch;
      continue;
    }
    if (ch === "{" || ch === "[" || ch === "(") depth++;
    else if (ch === "}" || ch === "]" || ch === ")") {
      depth--;
      if (depth < 0) return false;
    }
  }
  return depth === 0 && !inStr;
}

/**
 * Repair the two shapes that failed run 37174921849:
 * - `}\nexport const` with no semicolon (literal eval then sees `export`)
 * - a closed final export that never received its terminator
 * Does not invent brackets for a truncated object.
 */
export function repairPulseSource(src) {
  let s = stripMarkdownFences(src);
  s = s.replace(/([^\s;])[ \t]*\r?\n+(?=export\s+const\s+)/g, "$1;\n");
  const trimmed = s.trimEnd();
  if (trimmed && !trimmed.endsWith(";") && /[}\]"']$/.test(trimmed) && topLevelClosed(trimmed)) {
    s = `${trimmed};\n`;
  }
  return s;
}

function stripTopLevelTsAssertion(literal) {
  let depth = 0;
  let inStr = false;
  let strCh = "";
  let esc = false;
  for (let i = 0; i < literal.length; i++) {
    const ch = literal[i];
    if (esc) {
      esc = false;
      continue;
    }
    if (inStr) {
      if (ch === "\\") {
        esc = true;
        continue;
      }
      if (ch === strCh) inStr = false;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      inStr = true;
      strCh = ch;
      continue;
    }
    if (ch === "{" || ch === "[" || ch === "(") depth++;
    else if (ch === "}" || ch === "]" || ch === ")") depth--;
    else if (depth === 0 && /\sas\s/.test(literal.slice(i, i + 4))) {
      return literal.slice(0, i).trim();
    }
  }
  return literal;
}

export function exportLiteralBounds(src, name) {
  // Allow `export const name: Type =` so sentimentData.ts parses. The
  // annotation sits before `=`; excess-property checks depend on that type.
  const re = new RegExp(
    `export\\s+const\\s+${name}\\b(?:\\s*:\\s*[A-Za-z_][\\w]*)?\\s*=\\s*`,
  );
  const m = re.exec(src);
  if (!m) throw new Error("export not found");

  const start = m.index + m[0].length;
  let depth = 0;
  let inStr = false;
  let strCh = "";
  let esc = false;
  let end = -1;
  for (let i = start; i < src.length; i++) {
    const ch = src[i];
    if (esc) {
      esc = false;
      continue;
    }
    if (inStr) {
      if (ch === "\\") {
        esc = true;
        continue;
      }
      if (ch === strCh) inStr = false;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      inStr = true;
      strCh = ch;
      continue;
    }
    if (ch === "{" || ch === "[" || ch === "(") depth++;
    else if (ch === "}" || ch === "]" || ch === ")") depth--;
    else if (ch === ";" && depth === 0) {
      end = i;
      break;
    }
  }
  if (end < 0) throw new Error("could not find terminating ;");

  return { start, end };
}

export function extractExportLiteral(src, name, scope = {}) {
  const { start, end } = exportLiteralBounds(src, name);
  const literal = stripTopLevelTsAssertion(src.slice(start, end).trim());
  try {
    const keys = Object.keys(scope);
    const values = keys.map((k) => scope[k]);
    return new Function(...keys, `"use strict"; return (${literal});`)(...values);
  } catch (err) {
    throw new Error(`literal eval failed: ${err.message}`);
  }
}

export function collectParseErrors(src, names) {
  const errors = [];
  const scope = {};
  for (const name of names) {
    if (!src.includes(`export const ${name}`)) {
      errors.push(`${name}: export not found`);
      continue;
    }
    try {
      scope[name] = extractExportLiteral(src, name, scope);
    } catch (err) {
      errors.push(`${name}: ${err.message}`);
    }
  }
  return { errors, scope };
}

function extractFencedModule(src) {
  const re = /```(?:typescript|ts|javascript|js)?[ \t]*\r?\n([\s\S]*?)```/g;
  let match;
  while ((match = re.exec(src))) {
    if (/export\s/.test(match[1])) return match[1];
  }
  return null;
}

function skipHoriz(src, i) {
  while (i < src.length && (src[i] === " " || src[i] === "\t")) i++;
  return i;
}

function isIdentStart(ch) {
  return ch != null && /[A-Za-z_$]/.test(ch);
}

function skipIdent(src, i) {
  if (!isIdentStart(src[i])) return i;
  i++;
  while (i < src.length && /[\w$]/.test(src[i])) i++;
  return i;
}

function scanSimpleString(src, i) {
  const quote = src[i];
  if (quote !== '"' && quote !== "'") return -1;
  for (let j = i + 1; j < src.length; j++) {
    if (src[j] === "\\") {
      j++;
      continue;
    }
    if (src[j] === "\n") return -1;
    if (src[j] === quote) return j + 1;
  }
  return -1;
}

// A quote ends a string when the next token is a property boundary. An inner
// quote ("must-watch", then more prose) is not a boundary.
function isDoubleQuoteCloser(src, quoteIndex) {
  let k = skipHoriz(src, quoteIndex + 1);
  if (k >= src.length) return true;
  const ch = src[k];
  // `|` keeps TypeScript string unions ("positive" | "negative") intact.
  if (
    ch === "\n" || ch === "\r" || ch === "}" || ch === "]" || ch === ")" ||
    ch === ";" || ch === ":" || ch === "/" || ch === "|"
  ) {
    return true;
  }
  if (ch !== ",") return false;
  k = skipHoriz(src, k + 1);
  if (k >= src.length) return true;
  const next = src[k];
  if (next === "\n" || next === "\r" || next === "}" || next === "]" || next === ")" || next === ";" || next === "/") {
    return true;
  }
  if (next === '"' || next === "'") {
    const end = scanSimpleString(src, k);
    if (end < 0) return true;
    const after = skipHoriz(src, end);
    if (after >= src.length) return true;
    return src[after] === ":" || /[\n\r,}\])]/.test(src[after]);
  }
  if (isIdentStart(next)) {
    const afterIdent = skipIdent(src, k);
    const after = skipHoriz(src, afterIdent);
    if (after >= src.length) return true;
    return src[after] === ":" || /[\n\r,}\])]/.test(src[after]);
  }
  if (next === "{" || next === "[" || /[0-9-]/.test(next)) return true;
  return false;
}

function hasCloserOnLine(src, from) {
  for (let j = from; j < src.length; j++) {
    if (src[j] === "\n") return false;
    if (src[j] === "\\") {
      j++;
      continue;
    }
    if (src[j] === '"' && isDoubleQuoteCloser(src, j)) return true;
  }
  return false;
}

// Nov 25 midday (#537): an inner quote closed the string early. The sentiment
// scanner then ran to EOF ("unclosed bracket") and esbuild reported
// Expected "}" but found "\", \"" — that found-token is a stray ", " line.
function repairStrayCommaStringLines(src) {
  const lines = src.split(/\r?\n/);
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    if (!/^[ \t]*",[ \t]*"[ \t]*$/.test(lines[i])) {
      out.push(lines[i]);
      continue;
    }
    const prevIdx = out.length - 1;
    const next = lines[i + 1] ?? "";
    if (prevIdx >= 0 && /"\s*$/.test(out[prevIdx]) && /^[ \t]*"/.test(next)) {
      const prev = out[prevIdx].replace(/"\s*$/, "");
      const nextBody = next.replace(/^[ \t]*"/, "");
      out[prevIdx] = `${prev}, ${nextBody}`;
      i++;
      continue;
    }
    if (prevIdx >= 0 && out[prevIdx].trim() !== "" && !/[,{[\]\]]\s*$/.test(out[prevIdx])) {
      out[prevIdx] = out[prevIdx].replace(/\s*$/, ",");
    }
  }
  return out.join("\n");
}

function repairUnescapedDoubleQuotes(src) {
  let out = "";
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (ch === "/" && src[i + 1] === "/") {
      const nl = src.indexOf("\n", i);
      const end = nl < 0 ? src.length : nl + 1;
      out += src.slice(i, end);
      i = end;
      continue;
    }
    if (ch === "'" || ch === "`") {
      const quote = ch;
      out += ch;
      i++;
      while (i < src.length) {
        out += src[i];
        if (src[i] === "\\") {
          if (src[i + 1] != null) out += src[i + 1];
          i += src[i + 1] != null ? 2 : 1;
          continue;
        }
        if (src[i] === quote || src[i] === "\n") {
          i++;
          break;
        }
        i++;
      }
      continue;
    }
    if (ch !== '"') {
      out += ch;
      i++;
      continue;
    }
    out += '"';
    i++;
    while (i < src.length) {
      if (src[i] === "\\") {
        out += src[i];
        if (src[i + 1] != null) out += src[i + 1];
        i += src[i + 1] != null ? 2 : 1;
        continue;
      }
      if (src[i] === "\n") break;
      if (src[i] === '"') {
        if (isDoubleQuoteCloser(src, i)) {
          out += '"';
          i++;
          break;
        }
        if (!hasCloserOnLine(src, i + 1)) {
          const nl = src.indexOf("\n", i);
          const end = nl < 0 ? src.length : nl + 1;
          out += src.slice(i, end);
          i = end;
          break;
        }
        out += '\\"';
        i++;
        continue;
      }
      out += src[i];
      i++;
    }
  }
  return out;
}

function trimTrailingProse(src) {
  const trimmed = src.trim();
  if (/[;}]\s*$/.test(trimmed)) return trimmed;
  const lines = trimmed.split(/\r?\n/);
  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i].trim();
    if (line === "};" || line === "}" || line.endsWith("};")) {
      return lines.slice(0, i + 1).join("\n");
    }
  }
  return trimmed;
}

/**
 * Pull a TypeScript module out of a model reply and repair the quote bugs
 * that failed the 2026-11-25 midday refresh. Does not invent missing brackets.
 */
export function repairModelModule(src) {
  let next = extractFencedModule(String(src ?? "")) ?? stripMarkdownFences(src);
  const start = next.search(/^(?:\/\/|export\s)/m);
  if (start > 0) next = next.slice(start);
  next = repairStrayCommaStringLines(next);
  next = repairUnescapedDoubleQuotes(next);
  next = trimTrailingProse(next);
  return next.endsWith("\n") ? next : `${next}\n`;
}
