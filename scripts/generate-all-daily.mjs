#!/usr/bin/env node
// generate-all-daily.mjs — Convenience script to run all daily generation scripts
// Usage: node scripts/generate-all-daily.mjs

import { execSync } from "child_process";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { loadLocalEnv } from "./load-local-env.mjs";
import { validateOutput } from "./lib/validate-output.mjs";
import { validatePlayoffStructure } from "./validate-generated-structure.mjs";
import { seasonMode } from "./lib/season-mode.mjs";

loadLocalEnv();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ROOT = join(__dirname, "..");

function revertOutput(relPath) {
  try {
    execSync(`git checkout -- "${relPath}"`, { cwd: ROOT, stdio: "pipe" });
    console.warn(`   ↩ Reverted ${relPath} to last committed version`);
  } catch {
    console.warn(`   ↩ Could not revert ${relPath} (not tracked or no prior version)`);
  }
}

// Scripts marked critical=true will abort the run (exit 1) if they fail.
// Secondary scripts (critical=false) produce exit code 2 (partial failure).
//
// `output` is the data file the script writes (when applicable). After the
// script exits 0 we run a TS parse check on the file using esbuild — this
// catches truncated AI output, duplicate keys, etc. before they reach
// commit. RSS Feed and Sitemap write XML, so they're skipped.
const DAILY_SCRIPTS = [
  { name: "Edition",     script: "generate-edition.mjs",     critical: true,  output: "client/src/lib/pulseData.ts"      },
  { name: "Watch Guide", script: "generate-watch-guide.mjs", critical: false, output: "client/src/lib/watchGuideData.ts" },
  { name: "Sentiment",   script: "generate-sentiment.mjs",   critical: false, output: "client/src/lib/sentimentData.ts"  },
  { name: "Momentum",    script: "generate-momentum.mjs",    critical: false, output: "client/src/lib/momentumData.ts"   },
  { name: "Podcast",     script: "generate-podcast.mjs",     critical: false, output: "client/src/lib/podcastData.ts"    },
  { name: "History",     script: "generate-history.mjs",     critical: false, output: "client/src/lib/historyData.ts"    },
  { name: "Refs",        script: "generate-refs.mjs",        critical: false, output: "client/src/lib/refData.ts"        },
  { name: "RSS Feed",    script: "generate-rss.mjs",         critical: false },
  { name: "Sitemap",     script: "generate-sitemap.mjs",     critical: true },
];

// Backfill only needs edition + archive + feed/sitemap — skip live-only secondary content.
const BACKFILL_SCRIPTS = new Set([
  "generate-edition.mjs",
  "generate-rss.mjs",
  "generate-sitemap.mjs",
]);

function isBackfillMode() {
  return process.env.HOOPS_BACKFILL === "1" || process.env.HOOPS_BACKFILL === "true";
}

/** CI fast path: edition + feed, plus deterministic momentum from ESPN play-by-play.
 * Slow secondary AI scripts stay skipped so the morning job stays inside timeout. */
const CI_ESSENTIAL_SCRIPTS = new Set([
  "generate-edition.mjs",
  "generate-momentum.mjs",
  "generate-rss.mjs",
  "generate-sitemap.mjs",
]);

function isCiFastMode() {
  return process.env.HOOPS_CI_FAST === "1" || process.env.HOOPS_CI_FAST === "true";
}

async function main() {
  const backfill = isBackfillMode();
  const ciFast = isCiFastMode();
  const scripts = backfill
    ? DAILY_SCRIPTS.filter((s) => BACKFILL_SCRIPTS.has(s.script))
    : ciFast
      ? DAILY_SCRIPTS.filter((s) => CI_ESSENTIAL_SCRIPTS.has(s.script))
      : DAILY_SCRIPTS;

  // ── ESPN playoff snapshot → committed playoffData.ts (no API key) ───
  console.log("🏀 Hoops Intel — Daily Generation Runner");
  if (backfill) {
    console.log("   Mode: backfill (edition + archive + RSS/sitemap only)\n");
  } else if (ciFast) {
    console.log("   Mode: CI fast (edition + play-by-play momentum + RSS/sitemap)\n");
  } else {
    console.log("   Preflight: playoff series from ESPN scoreboards…\n");
  }
  if (!backfill) try {
    execSync(`node "${join(__dirname, "fetch-playoff-series.mjs")}"`, {
      cwd: ROOT,
      stdio: "inherit",
      env: process.env,
    });
    execSync(`node "${join(__dirname, "sync-playoff-data.mjs")}"`, {
      cwd: ROOT,
      stdio: "inherit",
      env: process.env,
    });
    try {
      validatePlayoffStructure();
    } catch (structErr) {
      console.warn(`⚠ playoff sync structure invalid: ${structErr.message}`);
      try {
        execSync(`git checkout -- "client/src/lib/playoffData.ts"`, { cwd: ROOT, stdio: "pipe" });
        console.warn("   ↩ Reverted playoffData.ts to last committed version");
      } catch {
        console.warn("   ↩ Could not revert playoffData.ts");
      }
    }
    const chk = await validateOutput(join(ROOT, "client/src/lib/playoffData.ts"));
    if (!chk.ok) console.warn(`⚠ playoffData.ts parse check: ${chk.reason} (left as-is if sync skipped)`);
    try {
      if (!ciFast) {
        execSync(`node "${join(__dirname, "generate-series-intel.mjs")}"`, {
          cwd: ROOT,
          stdio: "inherit",
          env: process.env,
        });
      } else {
        console.log("  [playoffs] Skipping series intel in CI fast mode");
      }
      const chkIntel = await validateOutput(join(ROOT, "client/src/lib/playoffData.ts"));
      if (!chkIntel.ok) console.warn(`⚠ playoffData.ts after series intel: ${chkIntel.reason}`);
    } catch (intelErr) {
      console.warn(`⚠ Series intel (generate-series-intel.mjs): ${intelErr.message}`);
    }
    try {
      execSync(`node "${join(__dirname, "verify-series-intel-keys.mjs")}"`, {
        cwd: ROOT,
        stdio: "inherit",
        env: process.env,
      });
    } catch {
      console.warn("⚠ seriesIntel keys drift — run npm run playoff:intel when ANTHROPIC_API_KEY is set");
    }
  } catch (err) {
    console.warn(`⚠ Preflight playoff sync: ${err.message}`);
  }

  const cal = seasonMode();
  if (cal === "preseason" || cal === "dead-period") {
    try {
      console.log("📅 Preflight: ESPN camp-week schedule (not tonight)...\n");
      execSync(`node "${join(__dirname, "fetch-camp-schedule.mjs")}"`, {
        cwd: ROOT,
        stdio: "inherit",
        env: process.env,
      });
    } catch (err) {
      console.warn(`⚠ Camp schedule fetch: ${err.message} — keeping last committed snapshot`);
    }
  }

  // ── Pre-flight: validate required environment variables ───
  if (!process.env.ANTHROPIC_API_KEY?.trim()) {
    console.error("❌ ANTHROPIC_API_KEY is not set.");
    console.error("   Set the ANTHROPIC_API_KEY repository secret in GitHub Settings → Secrets.");
    process.exit(1);
  }

  // Snapshot published reads before generate-edition overwrites pulseData.
  // Settlement after a successful edition pairs those reads with the new finals.
  // No new cron: this runner is already the daily job. Backfill regenerates old
  // dates and must not re-grade the open slate against them.
  if (!backfill) {
    try {
      const { captureOpenReads } = await import("./grade-desk-record.mjs");
      captureOpenReads();
    } catch (err) {
      console.warn(`⚠ Desk record capture: ${err.message}`);
    }
  }

  console.log("");
  console.log(`   Running ${scripts.length} scripts...\n`);

  const results = [];
  let passed = 0;
  let failed = 0;
  let criticalFailed = false;

  for (const { name, script, critical, output } of scripts) {
    const scriptPath = join(__dirname, script);
    console.log(`── ${name} (${script}) ──`);

    try {
      execSync(`node "${scriptPath}"`, {
        cwd: ROOT,
        stdio: "inherit",
        env: process.env,
        // No timeout — edition uses multi-minute overload retries (529).
      });
      // Validate the script's output file (TS data files only). Catches
      // syntactically broken Claude output before it gets committed and
      // breaks the Vercel build.
      if (output) {
        const check = await validateOutput(join(ROOT, output));
        if (!check.ok) {
          const reason = `invalid output (${check.reason})`;
          revertOutput(output);
          results.push({ name, status: "failed", error: reason });
          failed++;
          if (critical) criticalFailed = true;
          console.error(`❌ ${name} — FAILED: ${reason}\n`);
          continue;
        }
      }
      results.push({ name, status: "success" });
      passed++;
      console.log(`✅ ${name} — SUCCESS\n`);
    } catch (err) {
      results.push({ name, status: "failed", error: err.message });
      failed++;
      if (critical) criticalFailed = true;
      console.error(`❌ ${name} — FAILED: ${err.message}\n`);
    }
  }

  const editionOk = results.some((r) => r.name === "Edition" && r.status === "success");
  if (editionOk && !backfill) {
    try {
      const { settleOpenReads } = await import("./grade-desk-record.mjs");
      settleOpenReads();
    } catch (err) {
      console.warn(`⚠ Desk record settle: ${err.message}`);
    }
  }

  if (passed > 0 && !backfill) {
    try {
      execSync(`node "${join(__dirname, "sync-line-movement.mjs")}" snapshot`, {
        cwd: ROOT,
        stdio: "inherit",
        env: process.env,
      });
      if (process.env.ODDS_API_KEY?.trim()) {
        execSync(`node "${join(__dirname, "fetch-line-odds.mjs")}"`, {
          cwd: ROOT,
          stdio: "inherit",
          env: process.env,
        });
      } else {
        execSync(`node "${join(__dirname, "sync-line-movement.mjs")}" sync`, {
          cwd: ROOT,
          stdio: "inherit",
          env: process.env,
        });
      }
    } catch (lineErr) {
      console.warn(`⚠ Line movement sync: ${lineErr.message}`);
    }
  }

  // ── Summary ───────────────────────────────────────────────
  console.log("\n══════════════════════════════════════════");
  console.log("  Daily Generation Summary");
  console.log("══════════════════════════════════════════");
  for (const r of results) {
    const icon = r.status === "success" ? "✅" : "❌";
    console.log(`  ${icon} ${r.name}`);
  }
  console.log(`\n  Passed: ${passed}/${scripts.length}`);
  console.log(`  Failed: ${failed}/${scripts.length}`);
  console.log("══════════════════════════════════════════\n");

  if (criticalFailed) {
    // Critical script (Edition) failed — hard failure
    console.log(`❌ Critical script(s) failed — aborting.`);
    process.exit(1);
  } else if (failed > 0) {
    // Only secondary scripts failed — partial success
    console.log(`⚠️  ${failed} secondary script(s) failed — edition generated but some content is missing.`);
    process.exit(2);
  } else {
    console.log("🎉 All daily scripts completed successfully!");
  }
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
