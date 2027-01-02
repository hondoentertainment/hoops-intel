// Production account hub — profile, Pro status, Stripe billing portal, shortcuts.

import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import ToolPageLayout from "../components/ToolPageLayout";
import { GuestNotice, SignedInNextNotice } from "../components/GuestNotice";
import {
  deleteMyPushSubscription,
  getFavorites,
  getMyPushSubscriptions,
  getUser,
  isSupabaseConfigured,
  patchMyPushSubscriptionFields,
  signOut,
  upsertMyPushSubscription,
  type User,
} from "../lib/supabaseClient";
import { getPreferences } from "../lib/userPreferences";
import { useSubscription, openBillingPortal } from "../lib/useSubscription";
import {
  DEFAULT_PUSH_TOPICS,
  FANTASY_ONLY_PUSH_TOPICS,
  TEAM_GAME_START_TOPICS,
  PUSH_TOPIC_OPTIONS,
  getDevicePushSubscription,
  subscribeDevicePush,
  unsubscribeDevicePush,
  vapidConfigured,
} from "../lib/webPushAccount";
import OpsReadinessPanel from "../components/OpsReadinessPanel";
import { comingSoonCopy, publicFeatureError } from "../lib/comingSoon";
import PushAlertGuide from "../components/PushAlertGuide";
import PushAlertHistory from "../components/PushAlertHistory";
import "../styles/account-desk.css";

const ACCOUNT_CHECK_TIMEOUT_MS = 2500;

type AccountView = "coming-soon" | "sign-in" | "signed-in";

function getStoredAuthToken(): string | null {
  if (typeof localStorage === "undefined") return null;
  try {
    return localStorage.getItem("hoops-intel-auth-token");
  } catch {
    return null;
  }
}

function withTimeout<T>(promise: Promise<T>, ms: number, signal?: AbortSignal): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error("timeout")), ms);
    const onAbort = () => reject(new Error("aborted"));
    signal?.addEventListener("abort", onAbort, { once: true });
    promise.then(
      (value) => {
        window.clearTimeout(timer);
        signal?.removeEventListener("abort", onAbort);
        resolve(value);
      },
      (error) => {
        window.clearTimeout(timer);
        signal?.removeEventListener("abort", onAbort);
        reject(error);
      },
    );
  });
}

async function readSupabaseServerReady(signal: AbortSignal): Promise<boolean> {
  const response = await fetch("/api/ops-readiness", { signal });
  if (!response.ok) throw new Error("ops-readiness unavailable");
  const body = (await response.json()) as { supabase?: { serverReady?: boolean } };
  return body.supabase?.serverReady === true;
}

async function readSessionUser(): Promise<User | null> {
  try {
    return await getUser();
  } catch {
    return null;
  }
}

function AccountComingSoon() {
  return (
    <ToolPageLayout
      subtitle="ACCOUNT"
      sectionLabel="Account"
      title="Accounts are coming soon"
      description="Sign-in isn't open yet, and nothing is lost."
      maxWidth="lg"
      showRelated={false}
    >
      <div className="hi-account-fallback" data-testid="account-coming-soon">
        <p className="hi-account-fallback-copy">
          Local favorites, the Pulse Index, and Pick &apos;Em still work without an account.
        </p>
        <div className="hi-account-fallback-links">
          <a href="/my-pulse" className="hi-pill">
            My Pulse favorites
          </a>
          <a href="/pulse" className="hi-pill">
            Pulse Index
          </a>
          <a href="/pick-em" className="hi-pill">
            Pick &apos;Em
          </a>
        </div>
      </div>
    </ToolPageLayout>
  );
}

function isStripeConfigError(message: string): boolean {
  return message.includes("not configured") || message.includes("STRIPE_") || message.includes("Required env:");
}

function AccountPushAlerts({ userId }: { userId: string }) {
  const [topics, setTopics] = useState(() => new Set<string>(DEFAULT_PUSH_TOPICS));
  const [deviceEndpoint, setDeviceEndpoint] = useState<string | null>(null);
  const [perm, setPerm] = useState<NotificationPermission>("default");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [favoriteTeams, setFavoriteTeams] = useState<string[]>([]);

  /** All valid /rivals pairings (capped at 2), sorted tuples for server rival_pairs. */
  const rivalPairsForPush = (): [string, string][] => {
    const out: [string, string][] = [];
    const seen = new Set<string>();
    for (const p of getPreferences().rivalPairs.slice(0, 2)) {
      if (!p || p.mine.length !== 3 || p.rival.length !== 3) continue;
      const mine = p.mine.toUpperCase();
      const rival = p.rival.toUpperCase();
      if (mine === rival) continue;
      const [a, b] = [mine, rival].sort() as [string, string];
      const key = `${a}-${b}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push([a, b]);
    }
    return out;
  };

  const rivalPairForPush = (): { a: string; b: string } | null => {
    const first = rivalPairsForPush()[0];
    return first ? { a: first[0], b: first[1] } : null;
  };

  const rivalFieldsForSync = (include: boolean) => {
    if (!include) {
      return { rival_abbr_a: null as string | null, rival_abbr_b: null as string | null, rival_pairs: [] as [string, string][] };
    }
    const pairs = rivalPairsForPush();
    const first = pairs[0];
    return {
      rival_abbr_a: first?.[0] ?? null,
      rival_abbr_b: first?.[1] ?? null,
      rival_pairs: pairs,
    };
  };

  const refreshLocal = async () => {
    const sub = await getDevicePushSubscription();
    setDeviceEndpoint(sub?.endpoint ?? null);
    if (typeof Notification !== "undefined") setPerm(Notification.permission);
    const rows = await getMyPushSubscriptions();
    if (sub) {
      const row = rows.find((r) => r.endpoint === sub.endpoint);
      if (row) {
        if (row.notify_topics?.length)
          setTopics(new Set(row.notify_topics.map((t) => t.toLowerCase())));
        else setTopics(new Set(DEFAULT_PUSH_TOPICS));
      }
    }
  };

  useEffect(() => {
    void refreshLocal();
    void (async () => {
      const local = getPreferences().favoriteTeams;
      if (local.length) setFavoriteTeams(local);
      try {
        const fav = await getFavorites();
        const merged = [...new Set([...local, ...fav.teams.map((t) => t.toUpperCase())])];
        if (merged.length) setFavoriteTeams(merged);
      } catch {
        /* local prefs only */
      }
    })();
  }, [userId]);

  const topicList = [...topics].sort();

  const toggleTopic = (id: string, on: boolean) => {
    setTopics((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  };

  const handleRegister = async () => {
    setErr("");
    setMsg("");
    setBusy(true);
    try {
      const prior = await getDevicePushSubscription();
      if (prior) {
        try {
          await deleteMyPushSubscription(prior.endpoint);
        } catch {
          /* best-effort cleanup before rotated endpoint */
        }
      }
      const { endpoint, p256dh, auth_key } = await subscribeDevicePush();
      const teams = await resolveTeamAbbrs();
      const notify_topics = topicList.length ? topicList : [...DEFAULT_PUSH_TOPICS];
      const wantsRival = notify_topics.map((t) => t.toLowerCase()).includes("rival");
      const rivals = rivalFieldsForSync(wantsRival);
      await upsertMyPushSubscription({
        user_id: userId,
        endpoint,
        p256dh,
        auth_key,
        team_abbr: teams[0] ?? null,
        team_abbrs: teams,
        notify_topics,
        ...rivals,
      });
      setDeviceEndpoint(endpoint);
      setTopics(new Set(notify_topics));
      setPerm("granted");
      setMsg(
        teams.length > 1
          ? `Device registered — tip alerts for ${teams.length} favorite teams.`
          : wantsRival && rivals.rival_pairs.length > 1
            ? `Device registered — ${rivals.rival_pairs.length} rival pairs synced for push.`
            : "This device is registered for browser push with your topic choices.",
      );
    } catch (e) {
      setErr(publicFeatureError("push", e instanceof Error ? e.message : "Could not enable push"));
    } finally {
      setBusy(false);
    }
  };

  const normalizeTeam = (raw: string): string | null => {
    let t = raw.trim().toUpperCase();
    if (t === "NY") t = "NYK";
    if (t === "SA") t = "SAS";
    return t.length === 3 ? t : null;
  };

  /** All My Pulse / local favorites (capped), first is legacy team_abbr. */
  const resolveTeamAbbrs = async (): Promise<string[]> => {
    const fav = await getFavorites();
    const merged = [
      ...fav.teams,
      ...getPreferences().favoriteTeams,
      ...favoriteTeams,
    ];
    const out: string[] = [];
    const seen = new Set<string>();
    for (const raw of merged) {
      const t = normalizeTeam(String(raw));
      if (!t || seen.has(t)) continue;
      seen.add(t);
      out.push(t);
      if (out.length >= 8) break;
    }
    return out;
  };

  const handleSaveTopics = async () => {
    if (!deviceEndpoint) {
      setErr("Enable push on this device first.");
      return;
    }
    if (topicList.length === 0) {
      setErr("Pick at least one alert type (or turn push off).");
      return;
    }
    setErr("");
    setMsg("");
    setBusy(true);
    try {
      const wantsRival = topicList.map((t) => t.toLowerCase()).includes("rival");
      const rivals = rivalFieldsForSync(wantsRival);
      const teams = await resolveTeamAbbrs();
      await patchMyPushSubscriptionFields(deviceEndpoint, {
        notify_topics: topicList,
        team_abbr: teams[0] ?? null,
        team_abbrs: teams,
        ...rivals,
      });
      setMsg(
        wantsRival && rivals.rival_pairs.length === 0
          ? "Topics saved. Add a pairing on /rivals, then save again (or Sync rival) to target grudge alerts."
          : teams.length > 1
            ? `Topics updated — game-start / injury target ${teams.join(", ")}.`
            : wantsRival && rivals.rival_pairs.length > 1
              ? `Topics updated — ${rivals.rival_pairs.length} rival pairs synced${teams[0] ? ` · team ${teams[0]}` : ""}.`
              : `Topic preferences updated${teams[0] ? ` · game-start targets ${teams[0]}` : ""}.`,
      );
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not save topics");
    } finally {
      setBusy(false);
    }
  };

  const handleSyncRivalry = async () => {
    if (!deviceEndpoint) {
      setErr("Enable push on this device first.");
      return;
    }
    const pairs = rivalPairsForPush();
    if (!pairs.length) {
      setErr("Add a valid pairing on /rivals (two different 3-letter teams).");
      return;
    }
    setErr("");
    setMsg("");
    setBusy(true);
    try {
      const rivals = rivalFieldsForSync(true);
      await patchMyPushSubscriptionFields(deviceEndpoint, rivals);
      setMsg(
        pairs.length > 1
          ? `${pairs.length} rival pairs saved on this subscription.`
          : "Rival pairing saved on this subscription.",
      );
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not sync rivalry");
    } finally {
      setBusy(false);
    }
  };

  const handleDisable = async () => {
    setErr("");
    setMsg("");
    setBusy(true);
    try {
      const sub = await getDevicePushSubscription();
      const ep = sub?.endpoint ?? deviceEndpoint;
      if (ep) await deleteMyPushSubscription(ep);
      await unsubscribeDevicePush();
      setDeviceEndpoint(null);
      setMsg("Push disabled on this device.");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not disable push");
    } finally {
      setBusy(false);
    }
  };

  const handleClearRivalryPushFields = async () => {
    if (!deviceEndpoint) {
      setErr("Enable push on this device first.");
      return;
    }
    setErr("");
    setMsg("");
    setBusy(true);
    try {
      await patchMyPushSubscriptionFields(deviceEndpoint, {
        rival_abbr_a: null,
        rival_abbr_b: null,
        rival_pairs: [],
      });
      setMsg("Rival pairing fields cleared for this subscription (topics unchanged).");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not clear rivalry");
    } finally {
      setBusy(false);
    }
  };

  const applyTopicPreset = (ids: readonly string[]) => {
    setErr("");
    setTopics(new Set(ids));
    setMsg("Preset applied locally — SAVE TOPICS ONLY or re-sync to persist.");
  };

  if (!vapidConfigured()) {
    return (
      <div
        id="browser-push"
        className="rounded-xl p-6 mb-6 scroll-mt-24"
        style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.08)" }}
      >
        <div className="section-label mb-2" style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>
          BROWSER ALERTS
        </div>
        <h2 className="text-base font-semibold hi-title mb-2" style={{ color: "var(--hi-text,#14120B)" }}>
          Browser alerts are coming soon
        </h2>
        <p className="text-sm leading-relaxed" style={{ color: "var(--hi-muted,#686359)" }} data-testid="push-coming-soon">
          Push alerts are not available in this build yet. You can still read the morning edition on the desk, and the
          email digest stays on the footer when it is open.
        </p>
      </div>
    );
  }

  return (
    <div
      id="browser-push"
      className="rounded-xl p-6 mb-6 scroll-mt-24"
      style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.08)" }}
    >
      <div className="section-label mb-2" style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>
        BROWSER PUSH (PLAYOFFS)
      </div>
      <p className="text-sm mb-4 leading-relaxed" style={{ color: "var(--hi-muted,#5c5c58)" }}>
        Works on <strong className="text-white/70 font-medium">HTTPS</strong> only; your browser must allow notifications
        for this site. Opt in to{" "}
        <strong className="text-white/70 font-medium">urgency-tier</strong> topics (elimination / clinchers). Volume
        stays capped. Team targeting uses your first My Pulse favorite when present.
      </p>
      <div className="flex flex-wrap gap-2 mb-4">
        <span className="w-full text-[11px] uppercase tracking-[0.16em]" style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>
          Quick presets
        </span>
        <button
          type="button"
          disabled={busy}
          onClick={() => applyTopicPreset(DEFAULT_PUSH_TOPICS)}
          className="min-h-[38px] px-3 rounded-lg text-[11px] font-bold uppercase tracking-wider text-white/90 border border-white/[0.12] hover:bg-white/[0.05] disabled:opacity-40"
        >
          Playoff urgency
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => applyTopicPreset(FANTASY_ONLY_PUSH_TOPICS)}
          className="min-h-[38px] px-3 rounded-lg text-[11px] font-bold uppercase tracking-wider text-white/90 border border-white/[0.12] hover:bg-white/[0.05] disabled:opacity-40"
        >
          Fantasy-only
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => applyTopicPreset(TEAM_GAME_START_TOPICS)}
          className="min-h-[38px] px-3 rounded-lg text-[11px] font-bold uppercase tracking-wider text-white/90 border border-white/[0.12] hover:bg-white/[0.05] disabled:opacity-40"
        >
          Team tip alerts
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => applyTopicPreset(PUSH_TOPIC_OPTIONS.map((o) => o.id))}
          className="min-h-[38px] px-3 rounded-lg text-[11px] font-bold uppercase tracking-wider text-white/90 border border-white/[0.12] hover:bg-white/[0.05] disabled:opacity-40"
        >
          All alerts
        </button>
      </div>

      <div className="space-y-3 mb-4">
        {PUSH_TOPIC_OPTIONS.map((opt) => (
          <label
            key={opt.id}
            className="flex gap-3 items-start cursor-pointer rounded-lg px-2 py-2 hover:bg-white/[0.03]"
          >
            <input
              type="checkbox"
              className="mt-1 accent-[var(--hi-accent)]"
              checked={topics.has(opt.id)}
              onChange={(e) => toggleTopic(opt.id, e.target.checked)}
            />
            <span>
              <span className="text-sm text-white/85 font-medium block">{opt.label}</span>
              <span className="text-xs" style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>
                {opt.hint}
              </span>
            </span>
          </label>
        ))}
      </div>

      <p className="text-[11px] mb-4 leading-relaxed px-2" style={{ color: "var(--hi-muted,#5c5c58)" }}>
        Fantasy-only cohort: leave <strong className="text-white/65">Fantasy</strong> checked and uncheck Injury if you don&apos;t want infirmary blasts.&nbsp;
        Rival pings require enabling <strong className="text-white/65">Rival grudge alerts</strong> plus{" "}
        <a href="/rivals" className="text-[var(--hi-text)]/95 underline">
          /rivals
        </a>{" "}
        pairings — then tap sync below.
      </p>

      <div className="text-xs mb-3" style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>
        Permission:{" "}
        <span className={perm === "granted" ? "text-emerald-400" : "text-amber-400"}>{perm}</span>
        {deviceEndpoint ? " · This device registered" : ""}
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => void handleRegister()}
          className="min-h-[44px] px-4 py-2 rounded-lg text-xs font-semibold text-white disabled:opacity-50"
          style={{ background: "var(--hi-accent-text,#146a8c)", color: "var(--hi-accent-ink,#0a0a0a)" }}
        >
          {deviceEndpoint ? "RE-SYNC THIS DEVICE" : "ENABLE PUSH ON THIS DEVICE"}
        </button>
        <button
          type="button"
          disabled={busy || !deviceEndpoint}
          onClick={() => void handleSaveTopics()}
          className="min-h-[44px] px-4 py-2 rounded-lg text-xs font-semibold text-white/90 disabled:opacity-50"
          style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)" }}
        >
          SAVE TOPICS ONLY
        </button>
        <button
          type="button"
          disabled={busy || !deviceEndpoint}
          onClick={() => void handleSyncRivalry()}
          className="min-h-[44px] px-4 py-2 rounded-lg text-xs font-semibold text-white/90 disabled:opacity-50"
          style={{ background: "rgba(245,158,11,0.12)", border: "1px solid rgba(245,158,11,0.25)" }}
        >
          SYNC RIVAL PAIR TO PUSH
        </button>
        <button
          type="button"
          disabled={busy || !deviceEndpoint}
          onClick={() => void handleClearRivalryPushFields()}
          className="min-h-[44px] px-4 py-2 rounded-lg text-xs font-semibold text-white/80 disabled:opacity-50"
          style={{ background: "transparent", border: "1px solid rgba(255,255,255,0.08)" }}
        >
          CLEAR RIVAL PAIR
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => void handleDisable()}
          className="min-h-[44px] px-4 py-2 rounded-lg text-xs font-semibold disabled:opacity-50"
          style={{ color: "#F43F5E", border: "1px solid rgba(244,63,94,0.35)" }}
        >
          DISABLE ON THIS DEVICE
        </button>
      </div>

      <PushAlertGuide />
      <PushAlertHistory favoriteTeams={favoriteTeams} />

      {msg ? (
        <p className="text-sm mt-3 text-emerald-400" role="status">
          {msg}
        </p>
      ) : null}
      {err ? (
        <p className="text-sm mt-3 text-rose-400" role="alert">
          {err}
        </p>
      ) : null}
    </div>
  );
}

export default function Account() {
  const [, setLocation] = useLocation();
  const sub = useSubscription();
  const [view, setView] = useState<AccountView>("coming-soon");
  const [user, setUser] = useState<User | null>(null);
  const [portalLoading, setPortalLoading] = useState(false);
  const [portalError, setPortalError] = useState("");
  const [stripeCheckoutReady, setStripeCheckoutReady] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    const settleComingSoon = () => {
      if (!active) return;
      setUser(null);
      setView("coming-soon");
    };

    void (async () => {
      if (!isSupabaseConfigured) {
        settleComingSoon();
        return;
      }
      try {
        const serverReady = await withTimeout(
          readSupabaseServerReady(controller.signal),
          ACCOUNT_CHECK_TIMEOUT_MS,
          controller.signal,
        );
        if (!active) return;
        if (!serverReady) {
          settleComingSoon();
          return;
        }
        const tokenAtLookup = getStoredAuthToken();
        let sessionUser: User | null = null;
        try {
          sessionUser = await withTimeout(readSessionUser(), ACCOUNT_CHECK_TIMEOUT_MS);
        } catch {
          sessionUser = null;
        }
        if (!active) return;
        const tokenAfterLookup = getStoredAuthToken();
        // A cleared token means this lookup rejected the session. Only a different
        // stored token is a newer sign-in that should win.
        if (tokenAfterLookup && tokenAfterLookup !== tokenAtLookup) return;
        if (sessionUser && tokenAfterLookup) {
          setUser(sessionUser);
          setView("signed-in");
          return;
        }
        setUser(null);
        setView("sign-in");
      } catch {
        settleComingSoon();
      }
    })();

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  useEffect(() => {
    fetch("/api/ops-readiness")
      .then((r) => r.json())
      .then((b: { stripe?: { checkoutReady?: boolean } }) =>
        setStripeCheckoutReady(typeof b.stripe?.checkoutReady === "boolean" ? b.stripe.checkoutReady : null),
      )
      .catch(() => setStripeCheckoutReady(null));
  }, []);

  const refreshUser = () => {
    void readSessionUser().then((sessionUser) => {
      setUser(sessionUser);
      if (sessionUser && getStoredAuthToken()) setView("signed-in");
      else setView(isSupabaseConfigured ? "sign-in" : "coming-soon");
    });
  };

  const handleSignOut = async () => {
    await signOut();
    setUser(null);
    setView(isSupabaseConfigured ? "sign-in" : "coming-soon");
    sub.refreshSubscription();
    setLocation("/");
  };

  const handlePortal = async () => {
    setPortalError("");
    setPortalLoading(true);
    try {
      const url = await openBillingPortal();
      window.location.href = url;
    } catch (e) {
      setPortalError(publicFeatureError("pro", e instanceof Error ? e.message : "Could not open billing portal"));
      setPortalLoading(false);
    }
  };

  if (view === "coming-soon" || !isSupabaseConfigured) {
    return <AccountComingSoon />;
  }

  if (view === "sign-in" || !user || !getStoredAuthToken()) {
    return (
      <ToolPageLayout
        subtitle="ACCOUNT"
        sectionLabel="Account"
        title="Sign in to manage your desk"
        description="Hoops Intel accounts power Pro billing, synced favorites, and optional digest settings. Nothing here is required to read the free edition."
        maxWidth="lg"
        showRelated={false}
      >
        <GuestNotice
          page="account"
          showSignIn={isSupabaseConfigured}
          onAuth={() => {
            refreshUser();
            sub.refreshSubscription();
          }}
        />
      </ToolPageLayout>
    );
  }

  return (
    <ToolPageLayout
      subtitle="ACCOUNT"
      sectionLabel="Your account"
      title="Settings & billing"
      maxWidth="lg"
      showRelated={false}
    >

      {!sub.isPro ? <SignedInNextNotice page="account" /> : null}

      <OpsReadinessPanel />

      <div
        className="rounded-xl p-6 mb-6"
        style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.08)" }}
      >
        <div className="section-label mb-2" style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>
          SIGNED IN AS
        </div>
        <div className="text-white font-medium mb-1">{user.email}</div>
        {user.user_metadata?.display_name && (
          <div className="text-sm" style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>
            {user.user_metadata.display_name}
          </div>
        )}
        <button
          type="button"
          onClick={() => void handleSignOut()}
          className="mt-4 text-xs font-semibold px-3 py-2 rounded-lg min-h-[44px] sm:min-h-0 transition-colors hover:bg-white/10"
          style={{ color: "var(--hi-muted,#5c5c58)", border: "1px solid rgba(255,255,255,0.12)" }}
        >
          Sign out
        </button>
      </div>

      <div
        className="rounded-xl p-6 mb-6"
        style={{
          background: sub.isPro ? "rgba(16,185,129,0.06)" : "rgba(142,200,240,0.04)",
          border: `1px solid ${sub.isPro ? "rgba(16,185,129,0.25)" : "rgba(142,200,240,0.2)"}`,
        }}
      >
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <div className="section-label" style={{ color: sub.isPro ? "#10B981" : "var(--hi-accent-text,#146a8c)" }}>
            HOOPS INTEL PRO
          </div>
          {!sub.loading && (
            <span
              className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
                sub.isPro
                  ? "border-emerald-500/40 text-emerald-200 bg-emerald-500/10"
                  : "border-sky-500/35 text-[var(--hi-muted)] bg-sky-500/10"
              }`}
            >
              {sub.isPro ? "Active" : "Free tier"}
            </span>
          )}
        </div>
        {sub.loading ? (
          <p className="text-sm" style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>
            Checking subscription…
          </p>
        ) : sub.isPro ? (
          <>
            <p className="text-white font-medium mb-1">{sub.plan === "annual" ? "Annual plan" : "Monthly plan"}</p>
            {sub.renewsAt && (
              <p className="text-sm mb-4" style={{ color: "var(--hi-muted,#5c5c58)" }}>
                {sub.cancelAtPeriodEnd ? "Access ends " : "Renews "}
                {sub.renewsAt.toLocaleDateString(undefined, { dateStyle: "medium" })}
                {sub.cancelAtPeriodEnd ? " (cancel at period end)" : ""}
              </p>
            )}
            <p className="text-sm mb-4 leading-relaxed" style={{ color: "var(--hi-muted,#5c5c58)" }}>
              Pro perks are active — manage payment method, invoices, or cancellation in Stripe.
            </p>
            <button
              type="button"
              disabled={portalLoading}
              onClick={() => void handlePortal()}
              className="w-full sm:w-auto min-h-[48px] px-5 py-2.5 rounded-lg text-sm font-semibold text-white disabled:opacity-50"
              style={{ background: "var(--hi-accent-text,#146a8c)", color: "var(--hi-accent-ink,#0a0a0a)" }}
            >
              {portalLoading ? "OPENING STRIPE…" : "MANAGE BILLING & INVOICES"}
            </button>
            {portalError ? (
              <p className="text-sm mt-3 hi-notice-warn" role="alert">
                {isStripeConfigError(portalError) ? comingSoonCopy("pro") : portalError}
              </p>
            ) : null}
          </>
        ) : (
          <>
            <p className="text-sm mb-3 leading-relaxed" style={{ color: "var(--hi-muted,#5c5c58)" }}>
              Upgrade for early drops, ad-free reading, full Trade Value ranks, and deeper Ask Hoops Intel context.
            </p>
            {stripeCheckoutReady === false && (
              <p className="text-sm mb-4 hi-notice-info" role="status">
                Hoops Intel Pro is coming soon. Checkout is not open on this deployment yet.
              </p>
            )}
            {stripeCheckoutReady === true && (
              <p className="text-xs mb-4 px-3 py-2 rounded-lg text-emerald-200/95" style={{ background: "rgba(16,185,129,0.06)", border: "1px solid rgba(16,185,129,0.2)" }}>
                Checkout is ready — subscribe from the Pro page when you&apos;re ready to upgrade.
              </p>
            )}
            <a
              href="/pro"
              className="inline-flex min-h-[48px] items-center px-5 py-2.5 rounded-lg text-sm font-semibold text-white"
              style={{ background: "var(--hi-accent-text,#146a8c)", color: "var(--hi-accent-ink,#0a0a0a)" }}
            >
              {stripeCheckoutReady === false ? "VIEW PRO (OPS PENDING)" : "UPGRADE TO PRO"}
            </a>
          </>
        )}
      </div>

      {isSupabaseConfigured ? <AccountPushAlerts userId={user.id} /> : null}

      <div className="section-label mb-3" style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>
        SHORTCUTS
      </div>
      <ul className="space-y-2 text-sm">
        <li>
          <a href="/my-pulse" className="text-[var(--hi-text)] underline hover:text-[var(--hi-text)]">
            My Pulse
          </a>
          <span style={{ color: "var(--hi-text-secondary,#5c5c58)" }}> — favorites &amp; personalized edition</span>
        </li>
        <li>
          <a href="/unsubscribe" className="text-[var(--hi-text)] underline hover:text-[var(--hi-text)]">
            Unsubscribe from digest
          </a>
          <span style={{ color: "var(--hi-text-secondary,#5c5c58)" }}> — morning email opt-out</span>
        </li>
        <li>
          <a href="/" className="text-[var(--hi-text)] underline hover:text-[var(--hi-text)]">
            Today&apos;s desk
          </a>
        </li>
      </ul>
    </ToolPageLayout>
  );
}
