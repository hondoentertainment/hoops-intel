import { execSync } from "node:child_process";

/** Full git SHA, lowercase. Empty when the value is not a commit id. */
export function normalizeSha(value) {
  const sha = String(value ?? "").trim().toLowerCase();
  return /^[0-9a-f]{40}$/.test(sha) ? sha : "";
}

/**
 * The commit this process should wait to see deployed.
 * The checked-out HEAD wins over GITHUB_SHA: a workflow_run checkout of
 * main can disagree with the Actions SHA of the smoke workflow itself.
 */
export function expectedDeploySha() {
  const override = normalizeSha(process.env.DEPLOY_GIT_SHA);
  if (override) return override;
  try {
    const head = normalizeSha(execSync("git rev-parse HEAD", { encoding: "utf8" }));
    if (head) return head;
  } catch {
    // No git checkout (a packaged build). Fall through.
  }
  return normalizeSha(process.env.GITHUB_SHA || process.env.VERCEL_GIT_COMMIT_SHA);
}

/** True only when the served file is exactly the commit we are waiting on. */
export function remoteShaReady(body, expected) {
  const remote = normalizeSha(body);
  const want = normalizeSha(expected);
  return Boolean(remote && want && remote === want);
}
