import { useState } from "react";

const paper = "var(--hi-bg-page,#F6F4EF)";
const ink = "var(--hi-text,#14120B)";
const muted = "var(--hi-muted,#686359)";
const hairline = "var(--hi-hairline,#E4E0D6)";
const surface = "var(--hi-surface,#FFFFFF)";
const display = "var(--hi-font-display)";
const focusRing =
  "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--hi-focus,#1D4E89)]";

export interface MobileProFeature {
  title: string;
}

type PlanId = "annual" | "monthly";

export default function MobilePro({
  features,
  annualPrice,
  monthlyPrice,
  checkoutReady,
  accountsReady = false,
  isPro,
  planLabel,
  renewsLabel,
  signedIn,
  error,
  portalError,
  checkoutLoading,
  portalLoading,
  onCheckout,
  onPortal,
  onSignIn,
}: {
  features: readonly MobileProFeature[];
  annualPrice: string;
  monthlyPrice: string;
  checkoutReady: boolean;
  accountsReady?: boolean;
  isPro: boolean;
  planLabel: string;
  renewsLabel: string;
  signedIn: boolean;
  error: string;
  portalError: string;
  checkoutLoading: PlanId | null;
  portalLoading: boolean;
  onCheckout: (plan: PlanId) => void;
  onPortal: () => void;
  onSignIn: () => void;
}) {
  const [plan, setPlan] = useState<PlanId>("annual");
  const [shareNote, setShareNote] = useState("");
  const shareUrl = "https://hoopsintel.net/pro";

  async function onShare() {
    const payload = { title: "Hoops Intel Pro", url: shareUrl };
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share(payload);
        return;
      } catch {
        return;
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareNote("Link copied");
    } catch {
      setShareNote(shareUrl);
    }
  }

  const plans: { id: PlanId; title: string; label: string }[] = [
    { id: "annual", title: "Yearly", label: `${annualPrice}/year` },
    { id: "monthly", title: "Monthly", label: `${monthlyPrice}/month` },
  ];

  const pulseFallback = !isPro && !checkoutReady && !accountsReady;
  const primaryLabel = isPro
    ? portalLoading
      ? "Opening Stripe…"
      : "Manage billing"
    : pulseFallback
      ? "Explore the free Pulse Index"
      : !checkoutReady
        ? signedIn
          ? "Go to account"
          : "Create an account"
        : checkoutLoading
          ? "Opening checkout…"
          : plan === "annual"
            ? "Go Pro yearly"
            : "Go Pro monthly";

  function onPrimary() {
    if (checkoutLoading || portalLoading) return;
    if (isPro) {
      onPortal();
      return;
    }
    if (!checkoutReady) {
      if (signedIn) {
        window.location.href = "/account";
      } else {
        onSignIn();
      }
      return;
    }
    onCheckout(plan);
  }

  return (
    <div data-testid="mobile-pro" style={{ background: paper, paddingBottom: 28 }}>
      <div
        style={{
          position: "sticky",
          top: 0,
          zIndex: 20,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          minHeight: 52,
          padding: "0 4px",
          background: paper,
          borderBottom: `1px solid ${hairline}`,
        }}
      >
        <a
          href="/more"
          className={focusRing}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 2,
            minHeight: 44,
            padding: "0 10px",
            color: ink,
            fontSize: 15,
            fontWeight: 650,
            textDecoration: "none",
          }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M15 6 9 12l6 6" />
          </svg>
          More
        </a>
        <button
          type="button"
          onClick={() => void onShare()}
          className={focusRing}
          aria-label="Share Hoops Intel Pro"
          style={{ minWidth: 44, minHeight: 44, border: 0, background: "transparent", color: ink }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
            <path d="M12 3v12" />
            <path d="m7 8 5-5 5 5" />
            <path d="M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" />
          </svg>
        </button>
      </div>

      <div style={{ padding: "20px 16px 0" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <p
            style={{
              margin: 0,
              fontSize: 12,
              lineHeight: "16px",
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "var(--hi-brand,#C8102E)",
            }}
          >
            Hoops Intel Pro
          </p>
          {!isPro && !checkoutReady ? (
            <span
              style={{
                padding: "4px 8px",
                borderRadius: 999,
                background: "var(--hi-surface-2,#EFEBE2)",
                color: muted,
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              Coming soon
            </span>
          ) : null}
        </div>
        <h1
          style={{
            margin: "10px 0 0",
            fontFamily: display,
            fontSize: 32,
            lineHeight: "36px",
            fontWeight: 650,
            letterSpacing: "-0.4px",
            color: ink,
          }}
        >
          Sharper basketball, earlier and ad-free.
        </h1>
        <p style={{ margin: "12px 0 0", fontSize: 16, lineHeight: "24px", color: "var(--hi-ink-secondary,#3F3C36)" }}>
          Everything free readers get — plus early access, deeper analytics, and an unobstructed reading experience.
        </p>

        {isPro ? (
          <div style={{ marginTop: 16 }}>
            <p style={{ margin: 0, fontSize: 15, fontWeight: 700, color: ink }}>{planLabel}</p>
            {renewsLabel ? (
              <p style={{ margin: "4px 0 0", fontSize: 14, lineHeight: "20px", color: muted }}>{renewsLabel}</p>
            ) : null}
          </div>
        ) : (
          <div role="radiogroup" aria-label="Plan" style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)", gap: 10, marginTop: 18 }}>
            {plans.map((item) => {
              const selected = plan === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  aria-label={`${item.title} ${item.label}`}
                  className={focusRing}
                  onClick={() => setPlan(item.id)}
                  style={{
                    minHeight: 108,
                    minWidth: 0,
                    padding: 14,
                    textAlign: "left",
                    borderRadius: 16,
                    border: selected ? `2px solid ${ink}` : `1px solid var(--hi-control-border,#827C70)`,
                    background: surface,
                    color: ink,
                  }}
                >
                  <span
                    style={{
                      display: "block",
                      fontSize: 12,
                      fontWeight: 700,
                      letterSpacing: "0.06em",
                      textTransform: "uppercase",
                      color: muted,
                    }}
                  >
                    {item.title}
                  </span>
                  <span
                    style={{
                      display: "block",
                      marginTop: 4,
                      fontFamily: display,
                      fontSize: 26,
                      lineHeight: "30px",
                      fontWeight: 650,
                      fontVariantNumeric: "tabular-nums",
                      overflowWrap: "anywhere",
                    }}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {pulseFallback ? (
          <a
            href="/pulse"
            className={focusRing}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "100%",
              minHeight: 48,
              marginTop: 14,
              border: 0,
              borderRadius: 999,
              background: ink,
              color: "#fff",
              fontSize: 16,
              fontWeight: 650,
              textDecoration: "none",
            }}
          >
            {primaryLabel}
          </a>
        ) : (
          <button
            type="button"
            onClick={onPrimary}
            disabled={checkoutLoading !== null || portalLoading}
            className={focusRing}
            style={{
              width: "100%",
              minHeight: 48,
              marginTop: 14,
              border: 0,
              borderRadius: 999,
              background: ink,
              color: "#fff",
              fontSize: 16,
              fontWeight: 650,
              cursor: checkoutLoading || portalLoading ? "not-allowed" : "pointer",
            }}
          >
            {primaryLabel}
          </button>
        )}
        {!isPro && !checkoutReady ? (
          <p style={{ margin: "10px 0 0", fontSize: 13, lineHeight: "18px", color: muted, textAlign: "center" }}>
            Checkout isn’t open yet — nothing is charged from this page.
          </p>
        ) : null}
        {error ? (
          <p role="alert" className="hi-notice-warn" style={{ marginTop: 12, fontSize: 14 }}>
            {error}
          </p>
        ) : null}
        {portalError ? (
          <p role="alert" className="hi-notice-warn" style={{ marginTop: 12, fontSize: 14 }}>
            {portalError}
          </p>
        ) : null}
        {shareNote ? (
          <p role="status" style={{ margin: "8px 0 0", fontSize: 13, color: muted, overflowWrap: "anywhere" }}>
            {shareNote}
          </p>
        ) : null}

        <section style={{ marginTop: 28 }}>
          <h2 style={{ margin: 0, fontFamily: display, fontSize: 22, lineHeight: "26px", fontWeight: 650, color: ink }}>
            What you get
          </h2>
          <ul style={{ listStyle: "none", margin: "8px 0 0", padding: 0 }}>
            {features.map((feature) => (
              <li
                key={feature.title}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 10,
                  minHeight: 48,
                  padding: "14px 0",
                  borderTop: `1px solid ${hairline}`,
                  fontSize: 15,
                  lineHeight: "22px",
                  color: ink,
                }}
              >
                <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden style={{ flex: "0 0 18px", marginTop: 2 }}>
                  <path d="M3.5 9.2 7 12.8 14.5 5" fill="none" stroke="var(--hi-success,#1B7A45)" strokeWidth="1.8" />
                </svg>
                <span>{feature.title}</span>
              </li>
            ))}
          </ul>
        </section>

        <p data-mobile-desk-end style={{ margin: "18px 0 0", fontSize: 13, lineHeight: "18px", color: muted }}>
          {checkoutReady
            ? "Pro billing runs through Stripe. Manage or cancel anytime from "
            : "Billing by Stripe when checkout opens. Manage or cancel anytime from "}
          <a href="/account" className={focusRing} style={{ color: ink }}>
            your account
          </a>
          .
        </p>
      </div>
    </div>
  );
}
