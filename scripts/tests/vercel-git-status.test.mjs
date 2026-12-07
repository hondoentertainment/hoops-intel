import assert from "node:assert/strict";
import test from "node:test";
import {
  buildShaPollUrl,
  deployWaitTimeoutMessage,
  fetchVercelGitStatus,
  githubCommitStatusUrl,
  shouldTriggerDeployHook,
  triggerDeployHook,
  vercelDeployStarted,
} from "../lib/vercel-git-status.mjs";

const SHA = "29a25173e113a9d1788b066c6e375fc76d977a27";

test("Vercel GitHub statuses count as a started deploy", () => {
  assert.equal(vercelDeployStarted({ statuses: [] }), false);
  assert.equal(vercelDeployStarted({ statuses: [{ context: "ci/tests" }] }), false);
  assert.equal(vercelDeployStarted({ statuses: [{ context: "Vercel" }] }), true);
  assert.equal(vercelDeployStarted({ statuses: [{ context: "Vercel – hoopsintel.net" }] }), true);
});

test("commit status URL requires owner/repo and a full SHA", () => {
  assert.equal(githubCommitStatusUrl({ repository: "hondoentertainment/hoops-intel", sha: SHA }),
    `https://api.github.com/repos/hondoentertainment/hoops-intel/commits/${SHA}/status`);
  assert.equal(githubCommitStatusUrl({ repository: "not-a-repo", sha: SHA }), "");
  assert.equal(githubCommitStatusUrl({ repository: "hondoentertainment/hoops-intel", sha: "29a2517" }), "");
});

test("GitHub status fetch skips without token or repo", async () => {
  const skipped = await fetchVercelGitStatus({ repository: "hondoentertainment/hoops-intel", sha: SHA });
  assert.equal(skipped.skipped, true);
  assert.equal(skipped.started, false);
});

test("GitHub status fetch reports whether Vercel posted", async () => {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url, auth: init.headers.Authorization });
    return {
      ok: true,
      json: async () => ({ statuses: [{ context: "Vercel", state: "pending" }] }),
    };
  };
  const hit = await fetchVercelGitStatus({
    repository: "hondoentertainment/hoops-intel",
    sha: SHA,
    token: "ghs_test",
    fetchImpl,
  });
  assert.equal(hit.ok, true);
  assert.equal(hit.started, true);
  assert.equal(calls[0].url.endsWith(`${SHA}/status`), true);
  assert.equal(calls[0].auth, "Bearer ghs_test");
});

test("deploy hook fires only after grace when Vercel never started", () => {
  const base = { hookUrl: "https://api.vercel.com/v1/integrations/deploy/x", graceMs: 90_000 };
  assert.equal(shouldTriggerDeployHook({ ...base, alreadyTriggered: false, vercelStarted: false, elapsedMs: 89_999 }), false);
  assert.equal(shouldTriggerDeployHook({ ...base, alreadyTriggered: false, vercelStarted: false, elapsedMs: 90_000 }), true);
  assert.equal(shouldTriggerDeployHook({ ...base, alreadyTriggered: false, vercelStarted: true, elapsedMs: 90_000 }), false);
  assert.equal(shouldTriggerDeployHook({ ...base, alreadyTriggered: false, vercelStarted: null, elapsedMs: 90_000 }), false);
  assert.equal(shouldTriggerDeployHook({ ...base, alreadyTriggered: true, vercelStarted: false, elapsedMs: 90_000 }), false);
  assert.equal(shouldTriggerDeployHook({ hookUrl: "", alreadyTriggered: false, vercelStarted: false, elapsedMs: 90_000, graceMs: 90_000 }), false);
});

test("timeout message names a webhook miss when Vercel never posted", () => {
  assert.match(deployWaitTimeoutMessage({ maxWaitMs: 600_000, vercelStarted: false }), /webhook miss/);
  assert.equal(deployWaitTimeoutMessage({ maxWaitMs: 600_000, vercelStarted: true }), "[deploy-wait] timed out after 600s");
  assert.equal(deployWaitTimeoutMessage({ maxWaitMs: 600_000 }), "[deploy-wait] timed out after 600s");
});

test("build-sha poll cache-busts the path Vercel already marks no-cache", () => {
  assert.equal(buildShaPollUrl("https://hoopsintel.net", 1700000000000), "https://hoopsintel.net/build-sha.txt?t=1700000000000");
});

test("deploy hook POST does not echo the URL on HTTP errors", async () => {
  const fetchImpl = async () => ({ ok: false, status: 401 });
  await assert.rejects(() => triggerDeployHook("https://api.vercel.com/v1/integrations/deploy/secret", fetchImpl), {
    message: "deploy hook HTTP 401",
  });
});
