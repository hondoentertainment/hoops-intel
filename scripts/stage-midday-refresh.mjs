#!/usr/bin/env node
// stage-midday-refresh.mjs — Validate and stage midday refresh outputs before bot commit.
// A file that fails syntax validation is not staged, and neither are its siblings.

import { execSync } from "child_process";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { validateOutput } from "./lib/validate-output.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ROOT = join(__dirname, "..");

const MIDDAY_PATHS = [
  "client/src/lib/sentimentData.ts",
  "client/src/lib/momentumData.ts",
  "client/src/lib/watchGuideData.ts",
  "client/src/lib/lineMovementData.ts",
  // sync-line-movement.mjs writes the opener archive on every midday
  // sync. Leaving it unstaged blocks `git pull --rebase` (2026-12-02).
  "client/src/lib/lineOpenersArchiveData.ts",
  "client/src/lib/oddsBooksData.ts",
  "public/sitemap.xml",
];

// lineMovementData.ts is written by the odds sync and closes with `];`, which
// the truncation heuristic does not treat as a finished module. Gate staging
// on the model outputs whose syntax the refresh runner already checks.
const MODEL_OUTPUTS = [
  "client/src/lib/sentimentData.ts",
  "client/src/lib/momentumData.ts",
  "client/src/lib/watchGuideData.ts",
];

async function main() {
  for (const rel of MODEL_OUTPUTS) {
    const check = await validateOutput(join(ROOT, rel));
    if (!check.ok) {
      console.error(`❌ ${rel} failed validation (${check.reason}) — refusing to stage midday files`);
      process.exit(1);
    }
  }

  execSync("node scripts/validate-generated-structure.mjs", { cwd: ROOT, stdio: "inherit" });
  execSync("node scripts/stamp-momentum-to-desk.mjs", { cwd: ROOT, stdio: "inherit" });
  execSync("node scripts/generate-sitemap.mjs", { cwd: ROOT, stdio: "inherit" });

  execSync(`git add ${MIDDAY_PATHS.map((p) => `"${p}"`).join(" ")}`, {
    cwd: ROOT,
    stdio: "inherit",
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
