import { normalizeSha } from "./deploy-sha.mjs";

/** True when GitHub already has a Vercel commit status for this SHA. */
export function vercelDeployStarted(payload) {
  return vercelStatusContexts(payload?.statuses).length > 0;
}

export function vercelStatusContexts(statuses) {
  return (statuses ?? []).filter((status) => /^vercel\b/i.test(String(status?.context ?? "")));
}

export function githubCommitStatusUrl({ repository, sha }) {
  const repo = String(repository ?? "").trim();
  const commit = normalizeSha(sha);
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo) || !commit) return "";
  return `https://api.github.com/repos/${repo}/commits/${commit}/status`;
}

export async function fetchVercelGitStatus({
  repository,
  sha,
  token,
  fetchImpl = fetch,
} = {}) {
  const url = githubCommitStatusUrl({ repository, sha });
  const auth = String(token ?? "").trim();
  if (!url || !auth) return { ok: false, skipped: true, started: false };

  const res = await fetchImpl(url, {
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${auth}`,
      "User-Agent": "HoopsIntelDeployWait/1.0",
      "X-GitHub-Api-Version": "2022-11-28",
    },
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) return { ok: false, skipped: false, started: false, status: res.status };

  const body = await res.json();
  return { ok: true, skipped: false, started: vercelDeployStarted(body), statuses: body.statuses };
}

export function shouldTriggerDeployHook({
  hookUrl,
  alreadyTriggered,
  vercelStarted,
  elapsedMs,
  graceMs,
} = {}) {
  return Boolean(String(hookUrl ?? "").trim())
    && !alreadyTriggered
    && vercelStarted === false
    && Number(elapsedMs) >= Number(graceMs);
}

export async function triggerDeployHook(hookUrl, fetchImpl = fetch) {
  const url = String(hookUrl ?? "").trim();
  if (!url) throw new Error("missing deploy hook URL");
  const res = await fetchImpl(url, {
    method: "POST",
    headers: { "User-Agent": "HoopsIntelDeployWait/1.0" },
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`deploy hook HTTP ${res.status}`);
}

export function deployWaitTimeoutMessage({ maxWaitMs, vercelStarted } = {}) {
  const seconds = Math.round(Number(maxWaitMs) / 1000);
  if (vercelStarted === false) {
    return `[deploy-wait] timed out after ${seconds}s — Vercel never posted a GitHub status for this SHA (webhook miss). Redeploy the commit from the Vercel dashboard, or set VERCEL_DEPLOY_HOOK_URL so smoke can kick a deploy.`;
  }
  return `[deploy-wait] timed out after ${seconds}s`;
}

export function buildShaPollUrl(base, now = Date.now()) {
  return `${base}/build-sha.txt?t=${now}`;
}
