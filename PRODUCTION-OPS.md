# Hoops Intel — Production operations checklist

Use this after code changes ship to GitHub and Vercel. Automated workflows now cover most reliability gates; these steps remain **manual** where secrets and dashboards are involved.

## Automated (in CI / Actions)

| Check | Workflow / command |
|-------|-------------------|
| Unit tests + Vite build | `CI` on every push |
| Daily edition pre-push gate | `Daily Edition Update` → `npm run test:pre-push` |
| Weekly edition pre-push gate | `Weekly Data Update` → `stage-weekly-edition.mjs` + `test:pre-push` |
| Production HTTP smoke | `Deployment Smoke` (after content pushes + `main` push) |
| Ops env snapshot | `Ops Readiness Check` (daily) → `/api/ops-readiness` |
| Site route review | `Site Review Agent` (daily) |

## Manual — one-time or when rotating secrets

### 1. Supabase migrations

Apply in order in the Supabase SQL editor (if not already applied):

- `supabase/migrations/20260519_push_dispatch_log.sql`
- `supabase/migrations/20260520_embed_referrer_agg.sql`
- `supabase/migrations/20260521_push_alert_history.sql`
- `supabase/migrations/20260722_rival_pairs.sql` (multi-pair rival push jsonb)
- `supabase/migrations/20260723_team_abbrs_published_pitch.sql` (multi-favorite `team_abbrs` + Guest Pulse `published_pitch`)

### 2. Environment variables

Mirror production values in **Vercel** (Production) and **GitHub Actions** secrets:

```bash
vercel env pull .env.production.local
npm run ops:preflight:strict
```

Required keys are listed in `scripts/ops-preflight.mjs`. Client-side: `VITE_*` publishable keys in Vercel.

Verify live: https://hoopsintel.net/api/ops-readiness

`APP_BASE_URL` defaults to `https://hoopsintel.net` and `PUSH_API_URL` defaults to `https://hoopsintel.net/api/push-notify` in checkout, portal, and `/api/ops-readiness`. Set them explicitly in Vercel anyway. Stripe, VAPID keys, Supabase, Resend, and Anthropic have no safe defaults — those flags stay false until secrets land.

### Status 2026-09-15 (issue #129)

Live `https://hoopsintel.net/api/ops-readiness` still returns `ready: false`. URL defaults are already true (`APP_BASE_URL`, `PUSH_API_URL`, `VAPID_SUBJECT`). Remaining gaps are **owner-held Vercel Production secrets** — there is no further in-repo default that can flip them:

| Gap | Vars Kyle must set in Vercel Production (and GitHub Actions where mirrored) |
|-----|------------------------------------------------------------------------------|
| stripe checkout | `STRIPE_SECRET_KEY`, `STRIPE_PRICE_MONTHLY`, `STRIPE_PRICE_ANNUAL` |
| stripe webhook | `STRIPE_WEBHOOK_SECRET` |
| push notify | `PUSH_API_SECRET`, `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` |
| supabase server | `SUPABASE_URL`, `SUPABASE_SERVICE_KEY` |
| resend | `RESEND_API_KEY` |
| anthropic | `ANTHROPIC_API_KEY` (Vercel; separate from the Actions daily-generator secret) |

Informational flags that stay `false` and are **not** in `gaps[]`: `creatorQueue.adminConfigured` (`GUEST_PULSE_ADMIN_SECRET`), `emailDigest.intakeInboxReady` (`CONTACT_INBOUND_EMAIL`), `push.vapidKeyPairReady` (already covered by the push-notify gap). Client `VITE_*` publishable keys are not inspected.

Close #129 only after `ready: true` (or an explicit accept-degraded-prod decision).

The Ops Readiness Check closer may complete a tracker only when `gaps` is an empty array **and** every secret flag is `true` (`stripe.checkoutReady`, `stripe.webhookReady`, `push.notifyAuthReady`, `supabase.serverReady`, `emailDigest.resendReady`, `llm.anthropicSeriesIntelReady`). URL defaults never count as ready. A fetch/parse failure leaves issues open.

### 3. Stripe Pro

- Production webhook → `https://hoopsintel.net/api/stripe-webhook`
- Test checkout → billing portal → confirm Supabase subscription row updates

### 4. Push + digest

```bash
npm run smoke:push
```

Send a test digest; confirm `/unsubscribe` works.

Digest quiet hours are **on** in `email-digest.yml` (6–11 America/Los_Angeles). To force a manual blast from Actions, set repository variable `DIGEST_QUIET_OVERRIDE=1` temporarily, or run locally with that env. Full runbook: [`references/push-notifications.md`](./references/push-notifications.md).

### 4b. Social distribution (optional)

X / Bluesky posts run from `.github/workflows/social-post.yml` after a successful Daily Edition Update. Secrets (GitHub Actions):

- Twitter/X: `TWITTER_API_KEY`, `TWITTER_API_SECRET`, `TWITTER_ACCESS_TOKEN`, `TWITTER_ACCESS_SECRET`
- Bluesky: `BLUESKY_HANDLE`, `BLUESKY_APP_PASSWORD`

If none are set, the workflow runs `npm run social:preview` (dry-run) and exits successfully. Packages `twitter-api-v2` and `@atproto/api` ship in `package.json`. Preflight lists these keys as optional (`npm run ops:preflight`).

### 5. Vercel hygiene

- Confirm `hoopsintel.net` DNS → Vercel production project **hoops-intel**
- Do not recreate deleted clones `hoops-intel-1` / `hoops-intel-2`

## Ship ritual (every production deploy)

```bash
git push origin main
npm run smoke:deploy          # or wait for Deployment Smoke on Actions
npx vercel deploy --prod --yes   # optional immediate CLI prod deploy
```

## Playoff series URL schema

Series IDs use `{E|W|F}{roundRank}-{higherTeam}-{lowerTeam}` where the digit is **round** (1 = first round, 2 = semifinals, 3 = conference finals, 4 = NBA Finals), not seed. The conference prefix is `E` for East and `W` for West through round 3; the NBA Finals belongs to neither conference and uses `F`. Examples: `W2-SAS-MIN` (West semifinal), `E3-NYK-CLE` (East conference final), `F4-SAS-NYK` (NBA Finals).

## Troubleshooting

| Symptom | Likely cause |
|---------|----------------|
| Vercel build fails on `*Data.ts` | Truncated AI output — weekly/daily gate should block; repair file and push |
| Weekly commit broke prod | Partial failure committed before May 2026 hardening — now exits 1 on partial |
| Smoke fails after push | Vercel deploy lag — re-run Deployment Smoke with `skip_wait: false` |
| Smoke times out; live `/build-sha.txt` is the previous SHA; Vercel has no deployment for the new commit | GitHub App missed the bot `git push` | Redeploy that SHA in Vercel. Optional: set Actions secret `VERCEL_DEPLOY_HOOK_URL` so smoke kicks a deploy after 90s with no Vercel GitHub status |
| Ops issue opened daily | Missing Vercel env — complete preflight checklist |
