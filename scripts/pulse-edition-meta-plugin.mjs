// Tiny edition stamp for the app shell. Importing pulseData.ts pulls the
// whole morning edition into every page that shares the shell.
import { readFileSync } from "fs";
import { resolve } from "path";

const VIRTUAL_ID = "virtual:pulse-edition-meta";
const RESOLVED_ID = "\0virtual:pulse-edition-meta";

function extractConstObject(source, name) {
  const marker = `export const ${name} = `;
  const start = source.indexOf(marker);
  if (start < 0) throw new Error(`pulseData.ts is missing export const ${name}`);
  let i = start + marker.length;
  if (source[i] !== "{") throw new Error(`${name} is not an object literal`);
  let depth = 0;
  let quote = "";
  let escape = false;
  for (; i < source.length; i++) {
    const ch = source[i];
    if (quote) {
      if (escape) {
        escape = false;
        continue;
      }
      if (ch === "\\") {
        escape = true;
        continue;
      }
      if (ch === quote) quote = "";
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      quote = ch;
      continue;
    }
    if (ch === "{") depth += 1;
    else if (ch === "}") {
      depth -= 1;
      if (depth === 0) return source.slice(start + marker.length, i + 1);
    }
  }
  throw new Error(`unterminated ${name} object in pulseData.ts`);
}

function pickString(objectLiteral, key) {
  const match = objectLiteral.match(new RegExp(`\\b${key}:\\s*"((?:\\\\.|[^"\\\\])*)"`));
  if (!match) throw new Error(`pulse edition meta is missing ${key}`);
  return JSON.parse(`"${match[1]}"`);
}

export function readPulseEditionMeta(root = process.cwd()) {
  const source = readFileSync(resolve(root, "client/src/lib/pulseData.ts"), "utf8");
  const edition = extractConstObject(source, "pulseEdition");
  const narrative = extractConstObject(source, "narrative");
  return {
    pulseEdition: {
      date: pickString(edition, "date"),
      edition: pickString(edition, "edition"),
      subtitle: pickString(edition, "subtitle"),
      editionContext: pickString(edition, "editionContext"),
    },
    narrative: {
      headline: pickString(narrative, "headline"),
      subhead: pickString(narrative, "subhead"),
    },
  };
}

export function pulseEditionMetaPlugin(root = process.cwd()) {
  return {
    name: "pulse-edition-meta",
    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_ID;
    },
    load(id) {
      if (id !== RESOLVED_ID) return null;
      const meta = readPulseEditionMeta(root);
      return `export const pulseEdition = ${JSON.stringify(meta.pulseEdition)};\nexport const narrative = ${JSON.stringify(meta.narrative)};\n`;
    },
  };
}
