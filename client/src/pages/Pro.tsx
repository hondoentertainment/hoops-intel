// Hoops Intel Pro — premium tier marketing + checkout page.
// Lives at /pro. Backed by useSubscription + api/create-checkout.

import { useEffect, useState } from "react";
import { useSubscription, startCheckout, openBillingPortal } from "../lib/useSubscription";
import { pulseProFeatureBody } from "../lib/deskMode";
import { distributionTools } from "../lib/siteNav";
import ToolPageLayout from "../components/ToolPageLayout";
import AuthModal from "../components/AuthModal";
import { GuestNotice, SignedInNextNotice } from "../components/GuestNotice";
import { lastUpdatedStamp } from "../lib/dataTrust";
import { AUTH_CHANGE_EVENT, hasLocalAuthToken } from "../lib/guestAuth";
import { comingSoonCopy, publicFeatureError } from "../lib/comingSoon";
import { isSupabaseConfigured } from "../lib/supabaseClient";
import MobilePro from "../components/mobile/MobilePro";

type OpsStripe = { checkoutReady?: boolean; webhookReady?: boolean };
type OpsReadiness = { stripe?: OpsStripe };

const OPS_READINESS_TIMEOUT_MS = 2000;
const FREE_PULSE_HREF = "/pulse";
const FREE_PULSE_LABEL = "Explore the free Pulse Index";
const CHECKOUT_CLOSED_NOTE = "Checkout isn’t open yet — nothing is charged from this page.";

function closedCheckoutCta(accountsReady: boolean, signedIn: boolean): { href: string; label: string } {
  if (!accountsReady) return { href: FREE_PULSE_HREF, label: FREE_PULSE_LABEL };
  return { href: "/account", label: signedIn ? "Go to account" : "Create an account" };
}

function getStoredAuthToken(): string | null {
  if (typeof localStorage === "undefined") return null;
  return localStorage.getItem("hoops-intel-auth-token");
}

const FEATURES = [
  {
    title: "Full Pulse Index + rationales",
    body: pulseProFeatureBody(),
  },
  {
    title: "My Pulse alerts",
    body: "Favorite-team and favorite-player alerts surface games, injuries, and Pulse moves that matter to you first.",
  },
  {
    title: "Trade Value Index (full list)",
    body: "Complete weekly trade board with tier narratives and historical rank changes.",
  },
  {
    title: "Priority Ask Hoops Intel",
    body: "Longer context window for deeper analytical answers over the full archive.",
  },
  {
    title: "Print & export packet",
    body: "Branded multi-section exports: edition, Pulse snapshots, and box scores as CSV or JSON.",
  },
  {
    title: "Ad-free desk",
    body: "No sportsbook promo rails in your daily scroll — just basketball intelligence.",
  },
  {
    title: "Early morning delivery",
    body: "Edition at 6 AM PT when push/digest is configured — ahead of the public desk drop.",
  },
  {
    title: "Pick ’Em accountability",
    body: "Your settled Pick ’Em stats and streaks. The desk’s graded straight-up record is public on Performance, and a game counts only when a saved read and a final both exist.",
  },
];

function isStripeConfigError(message: string): boolean {
  return message.includes("not configured") || message.includes("STRIPE_") || message.includes("Required env:");
}

function PlanCard({
  title,
  price,
  cadence,
  highlighted,
  checkoutReady,
  fallbackHref,
  fallbackLabel,
  onSelect,
  loading,
  disabled,
}: {
  title: string;
  price: string;
  cadence: string;
  highlighted?: boolean;
  checkoutReady: boolean;
  fallbackHref: string;
  fallbackLabel: string;
  onSelect: () => void;
  loading: boolean;
  disabled: boolean;
}) {
  const blocked = loading || disabled;
  const livePrimary = Boolean(highlighted && checkoutReady && !blocked);
  return (
    <div
      className="enhanced-card flex flex-col"
      style={{
        background: highlighted ? "var(--hi-canvas-soft,#FBF9F4)" : "var(--hi-surface,#FFFFFF)",
        borderColor: "var(--hi-control-border,#827C70)",
        padding: 24,
        gap: 8,
      }}
    >
      <div className="section-label" style={{ color: highlighted ? "var(--hi-brand,#C8102E)" : "var(--hi-text-secondary,#686359)" }}>
        {title}
      </div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
        <span
          className="display-heading text-4xl"
          style={{ color: "var(--hi-text,#14120B)", fontVariantNumeric: "tabular-nums" }}
        >
          {price}/{cadence}
        </span>
      </div>
      <p className="text-xs" style={{ color: "var(--hi-muted,#686359)", marginBottom: 8 }}>
        Cancel anytime. Refunds honored in the first 7 days.
      </p>
      {checkoutReady ? (
        <button
          type="button"
          onClick={onSelect}
          disabled={blocked}
          className={`${livePrimary ? "hi-pill-primary" : "hi-pill"} hi-pro-plan-cta`}
          style={{
            cursor: blocked ? "not-allowed" : "pointer",
            minHeight: 44,
            width: "100%",
            padding: "12px 16px",
          }}
        >
          {loading ? "OPENING CHECKOUT..." : `GO PRO ${cadence.toUpperCase()}`}
        </button>
      ) : (
        <a
          href={fallbackHref}
          className="hi-pill-primary hi-pro-plan-cta"
          style={{
            minHeight: 44,
            width: "100%",
            padding: "12px 16px",
          }}
        >
          {fallbackLabel}
        </a>
      )}
    </div>
  );
}

export default function Pro() {
  const sub = useSubscription();
  const [checkoutLoading, setCheckoutLoading] = useState<"monthly" | "annual" | null>(null);
  const [error, setError] = useState<string>("");
  const [portalLoading, setPortalLoading] = useState(false);
  const [portalError, setPortalError] = useState("");
  const [showAuth, setShowAuth] = useState(false);
  const [stripeOps, setStripeOps] = useState<OpsStripe | null>(null);
  const [signedIn, setSignedIn] = useState(false);

  const syncSignedIn = () => {
    setSignedIn(hasLocalAuthToken());
  };

  useEffect(() => {
    syncSignedIn();
    window.addEventListener("focus", syncSignedIn);
    window.addEventListener("storage", syncSignedIn);
    window.addEventListener(AUTH_CHANGE_EVENT, syncSignedIn);
    return () => {
      window.removeEventListener("focus", syncSignedIn);
      window.removeEventListener("storage", syncSignedIn);
      window.removeEventListener(AUTH_CHANGE_EVENT, syncSignedIn);
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), OPS_READINESS_TIMEOUT_MS);
    let active = true;

    fetch("/api/ops-readiness", { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("ops-readiness unavailable");
        return response.json() as Promise<OpsReadiness>;
      })
      .then((body) => {
        if (!active) return;
        setStripeOps(body.stripe ?? null);
      })
      .catch(() => {
        if (!active) return;
        setStripeOps(null);
      })
      .finally(() => {
        window.clearTimeout(timer);
      });

    return () => {
      active = false;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, []);

  const checkoutReady = stripeOps?.checkoutReady === true;
  const accountsReady = isSupabaseConfigured;
  const closedCta = closedCheckoutCta(accountsReady, signedIn);

  const handleCheckout = async (plan: "monthly" | "annual") => {
    if (!checkoutReady) {
      setError(comingSoonCopy("pro"));
      return;
    }
    if (!getStoredAuthToken()) {
      setShowAuth(true);
      setError("Sign in once to subscribe — Stripe links your Hoops Intel account.");
      return;
    }
    setCheckoutLoading(plan);
    setError("");
    try {
      const url = await startCheckout(plan);
      window.location.href = url;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Checkout failed";
      setError(publicFeatureError("pro", message));
      setCheckoutLoading(null);
    }
  };

  const handlePortal = async () => {
    setPortalError("");
    setPortalLoading(true);
    try {
      const url = await openBillingPortal();
      window.location.href = url;
    } catch (err) {
      setPortalError(publicFeatureError("pro", err instanceof Error ? err.message : "Billing portal failed"));
      setPortalLoading(false);
    }
  };

  return (
    <ToolPageLayout
      subtitle="PRO"
      sectionLabel="Hoops Intel Pro"
      title="Sharper basketball, earlier and ad-free."
      description="Everything free readers get — plus early access, deeper analytics, and an unobstructed reading experience."
      heroMeta={lastUpdatedStamp()}
      maxWidth="xl"
      showRelated={false}
      shellClassName="hi-mobile-pro"
    >
        <div className="hi-narrow-only">
          <MobilePro
            features={FEATURES.map((feature) => ({
              title:
                feature.title === "My Pulse alerts"
                  ? "My Pulse alerts for favorite teams and players"
                  : feature.title === "Print & export packet"
                    ? "Print & export packet (CSV / JSON)"
                    : feature.title === "Pick ’Em accountability"
                      ? "Pick ’Em accountability stats"
                      : feature.title,
            }))}
            annualPrice="$40"
            monthlyPrice="$5"
            checkoutReady={checkoutReady}
            isPro={sub.isPro}
            planLabel={sub.plan === "annual" ? "Annual plan" : "Monthly plan"}
            renewsLabel={
              sub.renewsAt
                ? `${sub.cancelAtPeriodEnd ? "Access ends " : "Renews "}${sub.renewsAt.toLocaleDateString(undefined, { dateStyle: "medium" })}${sub.cancelAtPeriodEnd ? " (cancel at period end)" : ""}`
                : ""
            }
            signedIn={signedIn}
            accountsReady={accountsReady}
            error={error}
            portalError={portalError}
            checkoutLoading={checkoutLoading}
            portalLoading={portalLoading}
            onCheckout={(plan) => void handleCheckout(plan)}
            onPortal={() => void handlePortal()}
            onSignIn={() => setShowAuth(true)}
          />
        </div>
        <div className="hi-wide-only" data-testid="desktop-pro">
        {!sub.isPro && checkoutReady && !signedIn ? (
          <GuestNotice
            page="pro"
            onAuth={() => {
              syncSignedIn();
              sub.refreshSubscription();
            }}
          />
        ) : null}
        {!sub.isPro && checkoutReady && signedIn ? (
          <SignedInNextNotice page="pro" />
        ) : null}

        {sub.isPro ? (
          <div className="rounded-xl mb-10" style={{ background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.3)", padding: 24 }}>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <div className="section-label" style={{ color: "#10B981" }}>PRO ACTIVE</div>
              <span className="desk-chip" style={{ background: "rgba(31,157,106,0.12)", color: "var(--hi-success,#1f9d6a)" }}>
                Subscribed
              </span>
            </div>
            <div className="text-white text-lg mb-1">{sub.plan === "annual" ? "Annual plan" : "Monthly plan"}</div>
            {sub.renewsAt && (
              <div className="text-sm mb-4" style={{ color: "var(--hi-muted,#5c5c58)" }}>
                {sub.cancelAtPeriodEnd ? "Access ends " : "Renews "}
                {sub.renewsAt.toLocaleDateString(undefined, { dateStyle: "medium" })}
                {sub.cancelAtPeriodEnd ? " (cancel at period end)" : ""}
              </div>
            )}
            <p className="text-sm mb-4" style={{ color: "var(--hi-muted,#5c5c58)" }}>
              Full Pulse ranks, ad-free desk, and Pro-only tools are unlocked on this account.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={portalLoading}
                onClick={() => void handlePortal()}
                className="hi-pill-primary min-h-[48px] px-5 py-2.5 text-sm disabled:opacity-50"
              >
                {portalLoading ? "OPENING STRIPE…" : "MANAGE BILLING"}
              </button>
              <a
                href="/account"
                className="min-h-[48px] inline-flex items-center px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors hover:bg-white/10"
                style={{ border: "1px solid rgba(255,255,255,0.15)", color: "var(--hi-muted,#5c5c58)" }}
              >
                Account hub
              </a>
            </div>
            {portalError ? (
              <p className="text-sm mt-3 hi-notice-warn" role="alert">
                {isStripeConfigError(portalError) ? comingSoonCopy("pro") : portalError}
              </p>
            ) : null}
          </div>
        ) : (
          <>
            <div
              className="grid grid-cols-1 md:grid-cols-2 mb-10"
              data-testid="pro-plan-cards"
              style={{ gap: 16 }}
            >
              <PlanCard
                title="Monthly"
                price="$5"
                cadence="month"
                checkoutReady={checkoutReady}
                fallbackHref={closedCta.href}
                fallbackLabel={closedCta.label}
                onSelect={() => handleCheckout("monthly")}
                loading={checkoutLoading === "monthly"}
                disabled={checkoutLoading !== null}
              />
              <PlanCard
                title="Annual (33% off)"
                price="$40"
                cadence="year"
                highlighted
                checkoutReady={checkoutReady}
                fallbackHref={closedCta.href}
                fallbackLabel={closedCta.label}
                onSelect={() => handleCheckout("annual")}
                loading={checkoutLoading === "annual"}
                disabled={checkoutLoading !== null}
              />
            </div>
            {!checkoutReady ? (
              <p className="hi-pro-checkout-note" data-testid="pro-plan-checkout-note">
                {CHECKOUT_CLOSED_NOTE}
              </p>
            ) : null}
            {checkoutReady ? (
              error ? (
                <div className="hi-notice-warn mb-10" role="alert">
                  <p className="text-sm font-semibold">{error}</p>
                </div>
              ) : null
            ) : (
              <section
                className="enhanced-card mb-10"
                data-testid="pro-checkout-unavailable"
                aria-labelledby="pro-checkout-status"
                style={{ padding: 24, borderColor: "var(--hi-control-border,#827C70)" }}
              >
                <p className="enhanced-kicker" style={{ marginBottom: 8 }}>Hoops Intel Pro</p>
                <h2 id="pro-checkout-status" className="text-lg font-semibold hi-title" style={{ color: "var(--hi-text,#14120B)" }}>
                  Hoops Intel Pro is coming soon
                </h2>
                <p className="text-sm" style={{ color: "var(--hi-muted,#686359)", marginTop: 8, marginBottom: 16 }}>
                  Plans stay $5/month or $40/year. Checkout is not open yet, so nothing is charged from this page.
                </p>
                <a
                  href={closedCta.href}
                  className="hi-pill-primary inline-flex items-center justify-center"
                  style={{ minHeight: 48, padding: "0 20px" }}
                >
                  {closedCta.label}
                </a>
              </section>
            )}
          </>
        )}

        <div className="mb-10">
          <div className="section-label mb-4" style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>WHAT YOU GET</div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {FEATURES.map((f, i) => (
              <div key={i} className="enhanced-card p-4">
                <div className="display-heading text-white text-base mb-1">{f.title}</div>
                <div className="text-sm" style={{ color: "var(--hi-muted,#5c5c58)" }}>{f.body}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-10">
          <div className="section-label mb-2" style={{ color: "var(--hi-text-secondary,#5c5c58)" }}>DISTRIBUTION & EMBEDS</div>
          <p className="text-sm mb-4" style={{ color: "var(--hi-muted,#5c5c58)" }}>
            Publisher tools for embedding Hoops Intel — widgets, load analytics, and the same surfaces listed under Tools.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {distributionTools().map((t) => (
              <a
                key={t.href}
                href={t.href}
                className="enhanced-card p-4 block"
              >
                <div className="display-heading text-white text-base mb-1">{t.label}</div>
                <div className="text-sm" style={{ color: "var(--hi-muted,#5c5c58)" }}>{t.description}</div>
              </a>
            ))}
          </div>
        </div>

        <div className="rounded-lg p-5 text-sm" style={{ background: "var(--hi-surface-2,#f3f3f0)", border: "1px solid rgba(255,255,255,0.06)", color: "var(--hi-muted,#5c5c58)" }}>
          {checkoutReady
            ? "Pro billing runs through Stripe. Manage or cancel anytime from "
            : "Billing by Stripe when checkout opens. Manage or cancel anytime from "}
          <a href="/account" className="text-[var(--hi-text)] underline hover:text-[var(--hi-text)]">
            your account
          </a>
          .
        </div>
        </div>

      {showAuth && (
        <AuthModal
          onClose={() => setShowAuth(false)}
          onAuth={() => {
            setShowAuth(false);
            syncSignedIn();
            sub.refreshSubscription();
            setError("");
          }}
        />
      )}
    </ToolPageLayout>
  );
}
