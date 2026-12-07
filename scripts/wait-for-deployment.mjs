#!/usr/bin/env node
// wait-for-deployment.mjs — Poll production until it serves this commit.
//
// feed.xml lastBuildDate can match the previous deploy when a push does not
// change the feed (Deployment Smoke run 46350599482 after #551). Readiness is
// dist/build-sha.txt, written at build time from the git SHA Vercel built.
//
// Usage:
//   node scripts/wait-for-deployment.mjs
//   SMOKE_BASE_URL=https://preview.example npm run wait:deploy

import { standingsRosterOk, waitForJson } from "./lib/smoke-json.mjs";
import { expectedDeploySha, remoteShaReady } from "./lib/deploy-sha.mjs";
import {
  buildShaPollUrl,
  deployWaitTimeoutMessage,
  fetchVercelGitStatus,
  shouldTriggerDeployHook,
  triggerDeployHook,
} from "./lib/vercel-git-status.mjs";

const base = (process.env.SMOKE_BASE_URL || process.argv.find((a) => a.startsWith("http")) || "https://hoopsintel.net").replace(
  /\/+$/,
  "",
);
const maxWaitMs = Number(process.env.DEPLOY_MAX_WAIT_MS || 600_000);
const intervalMs = Number(process.env.DEPLOY_POLL_MS || 15_000);
const hookGraceMs = Number(process.env.DEPLOY_HOOK_GRACE_MS || 90_000);
const skipWait = process.argv.includes("--skip-wait");
const readyJsonPaths = (process.env.DEPLOY_READY_JSON_PATHS ?? "/api/standings")
  .split(",")
  .map((path) => path.trim())
  .filter(Boolean);

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Cached standings are 503 with a full 30-team body. Do not throw before reading it. */
async function fetchJsonCandidate(path) {
  const res = await fetch(`${base}${path}`, {
    headers: { "User-Agent": "HoopsIntelDeployWait/1.0", "Cache-Control": "no-cache" },
    signal: AbortSignal.timeout(15_000),
  });
  return res.text();
}

async function main() {
  if (skipWait) {
    console.log("[deploy-wait] --skip-wait — skipping poll");
    return;
  }

  const expectedSha = expectedDeploySha();
  if (!expectedSha) {
    console.error("[deploy-wait] no git SHA to wait for — refusing to smoke an unknown deploy");
    process.exit(1);
  }

  // feed.xml lastBuildDate can already match production before this commit's
  // Vercel build is READY (run 46350599482 smoked #551 against the previous deploy).
  console.log(`[deploy-wait] waiting for ${base}/build-sha.txt (${expectedSha})`);

  const start = Date.now();
  const hookUrl = String(process.env.VERCEL_DEPLOY_HOOK_URL || "").trim();
  let vercelStarted = null;
  let hookTriggered = false;
  let loggedMissingStatus = false;

  while (Date.now() - start < maxWaitMs) {
    try {
      const res = await fetch(buildShaPollUrl(base), {
        headers: { "User-Agent": "HoopsIntelDeployWait/1.0", "Cache-Control": "no-cache" },
        signal: AbortSignal.timeout(15_000),
      });
      const body = await res.text();
      if (res.ok && remoteShaReady(body, expectedSha)) {
        const elapsed = Math.round((Date.now() - start) / 1000);
        console.log(`[deploy-wait] ✓ production is serving ${expectedSha} (${elapsed}s)`);
        const remainingMs = Math.max(1_000, maxWaitMs - (Date.now() - start));
        for (const jsonPath of readyJsonPaths) {
          console.log(`[deploy-wait] waiting for ${base}${jsonPath} JSON`);
          const parsed = await waitForJson(() => fetchJsonCandidate(jsonPath), {
            retryMs: remainingMs,
            intervalMs,
            isReady: jsonPath.replace(/\?.*$/, "") === "/api/standings" ? standingsRosterOk : undefined,
          });
          if (!parsed.ok || parsed.notReady) {
            console.error(`[deploy-wait] timed out waiting for ${jsonPath} JSON`);
            process.exit(1);
          }
          console.log(`[deploy-wait] ✓ ${jsonPath} JSON live`);
        }
        return;
      }
      const preview = body.trim().slice(0, 64) || `HTTP ${res.status}`;
      console.log(`[deploy-wait] not live yet — remote build SHA is "${preview}"`);
    } catch (err) {
      console.warn(`[deploy-wait] poll error: ${err.message}`);
    }

    try {
      const gitStatus = await fetchVercelGitStatus({
        repository: process.env.GITHUB_REPOSITORY,
        sha: expectedSha,
        token: process.env.GITHUB_TOKEN || process.env.GH_TOKEN,
      });
      if (gitStatus.ok) {
        vercelStarted = gitStatus.started;
        if (!gitStatus.started && !loggedMissingStatus) {
          loggedMissingStatus = true;
          console.log("[deploy-wait] GitHub has no Vercel status for this SHA yet");
        }
      }
    } catch (err) {
      console.warn(`[deploy-wait] GitHub status poll error: ${err.message}`);
    }

    if (shouldTriggerDeployHook({
      hookUrl,
      alreadyTriggered: hookTriggered,
      vercelStarted,
      elapsedMs: Date.now() - start,
      graceMs: hookGraceMs,
    })) {
      hookTriggered = true;
      console.warn("[deploy-wait] no Vercel GitHub status — POSTing deploy hook");
      try {
        await triggerDeployHook(hookUrl);
        console.log("[deploy-wait] deploy hook accepted");
      } catch (err) {
        console.warn(`[deploy-wait] deploy hook failed: ${err.message}`);
      }
    }

    await sleep(intervalMs);
  }

  console.error(deployWaitTimeoutMessage({ maxWaitMs, vercelStarted }));
  process.exit(1);
}

main().catch((err) => {
  console.error("[deploy-wait] fatal:", err);
  process.exit(1);
});
