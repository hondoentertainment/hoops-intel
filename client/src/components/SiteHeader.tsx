import { type ReactNode, useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { useTheme } from "../contexts/ThemeContext";
import { headerMoreNavLinks, headerNavLinks, navItemActive, PLAYOFFS_NAV_HREF, playoffsNavLabel } from "../lib/siteNav";
import type { SearchResult } from "../lib/searchUtils";
import AuthModal from "./AuthModal";
import { getUser, type User } from "../lib/supabaseClient";
import { useBodyScrollLock } from "../hooks/useBodyScrollLock";
import { useFocusTrap } from "../hooks/useFocusTrap";
import { subscribeDigestEmail, readDigestSignupHint } from "../lib/subscribeDigest";
import { useToast } from "../contexts/ToastContext";
import {
  pushRecentSearch,
  readRecentSearches,
  POPULAR_SEARCH_DESTINATIONS,
} from "../lib/searchHistory";
import { SeasonChip } from "./enhanced/EnhancedUi";
import { ENHANCED_ACCENT, headerDateLabel, mobileMastheadKicker, seasonChipLabel } from "../lib/editionChrome";
import { pulseEdition } from "../lib/pulseEditionMeta";
import { editionHourLabel, editionPublishLabel } from "../lib/pacificTime";
import { editionContextDeskLabel } from "../lib/deskMode";

export type SiteHeaderProps = {
  /** Secondary line under brand (e.g. ARCHIVE, DAILY INTELLIGENCE). */
  subtitle?: string;
  /** Override main brand line (default: HOOPS INTEL). */
  brandTitle?: string;
  /** Badge text on the right cluster (edition date). */
  editionBadge?: string;
  /** Emphasized subtitle (amber) for playoffs-style pages */
  subtitleAccent?: boolean;
  /** Toolbar content before Search (e.g. My Pulse favorites + prefs). */
  toolbarExtra?: ReactNode;
};

function notificationEmailValid(raw: string) {
  const v = raw.trim();
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(v);
}

function NotificationBell({ idPrefix }: { idPrefix: string }) {
  const { toast } = useToast();
  const [showModal, setShowModal] = useState(false);
  const emailId = `${idPrefix}-digest-email`;
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [apiError, setApiError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  useEffect(() => {
    setSubscribed(readDigestSignupHint());
  }, []);

  const wrapRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  useFocusTrap(showModal, panelRef);

  useEffect(() => {
    if (!showModal) return;
    function onMouseDown(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setShowModal(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setShowModal(false);
    }
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [showModal]);

  const handleSubscribe = async () => {
    if (!notificationEmailValid(email)) {
      setEmailError("Enter a valid email address.");
      return;
    }
    setEmailError("");
    setApiError("");
    setSubmitting(true);
    const result = await subscribeDigestEmail(email);
    setSubmitting(false);
    if (result.ok) {
      setSubscribed(true);
      setShowModal(false);
      toast(`Subscribed — morning digest at ${editionHourLabel()}`);
    } else {
      setApiError(result.error);
    }
  };

  const digestDescribedBy = [emailError ? `${emailId}-err` : "", apiError ? `${emailId}-api` : "", `${emailId}-hint`]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="relative" data-notification-bell-root="1" ref={wrapRef}>
      <button
        type="button"
        onClick={() => setShowModal(!showModal)}
        className="relative min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg transition-colors hover:bg-white/10"
        title="Notifications"
        aria-label="Notifications menu"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          style={{ color: subscribed ? ENHANCED_ACCENT : "var(--hi-text-secondary,#5c5c58)" }}
          aria-hidden
        >
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
        {subscribed && (
          <span className="absolute top-1 right-1 sm:top-0.5 sm:right-0.5 w-1.5 h-1.5 rounded-full bg-emerald-400" />
        )}
      </button>

      {showModal && (
        <div
          ref={panelRef}
          className="absolute right-0 top-full mt-2 w-[min(100vw-1.5rem,18rem)] rounded-lg overflow-hidden shadow-xl z-[60]"
          style={{ background: "var(--hi-surface,#eeeeec)", border: "1px solid var(--hi-border,rgba(10,10,10,0.06))" }}
          role="dialog"
          aria-modal="true"
          aria-label="Notifications"
        >
          <div className="p-4">
            <div className="section-label mb-3">NOTIFICATIONS</div>

            <div className="mb-4 space-y-2">
              <p className="text-xs font-semibold text-white">Email digest</p>
              <p className="text-xs leading-relaxed" style={{ color: "var(--hi-muted,#5c5c58)" }}>
                Morning edition at {editionHourLabel()}.
              </p>
            </div>
            <div className="mb-4 space-y-2">
              <p className="text-xs font-semibold text-white">Browser push</p>
              <p className="text-xs leading-relaxed mb-2" style={{ color: "var(--hi-muted,#5c5c58)" }}>
                Sign in, then register this device and pick topics.
              </p>
              <a
                href="/account#browser-push"
                className="block w-full text-left px-3 py-2 rounded text-xs font-medium transition-colors min-h-[44px] flex items-center"
                style={{
                  background: "var(--hi-accent-soft,#d7eef9)",
                  color: "var(--hi-text,#0a0a0a)",
                  border: "1px solid transparent",
                }}
              >
                Set up browser push →
              </a>
            </div>

            {subscribed ? (
              <div className="px-3 py-2 rounded text-xs" style={{ background: "rgba(16,185,129,0.1)", color: "#10B981" }}>
                ✓ Subscribed to daily digest
              </div>
            ) : (
              <div className="space-y-1">
                <label htmlFor={emailId} className="text-xs sr-only">
                  Email for daily digest
                </label>
                <span id={`${emailId}-hint`} className="sr-only">
                  We'll only use this for the Hoops Intel morning digest.
                </span>
                <div className="flex gap-2 flex-wrap sm:flex-nowrap">
                  <input
                    id={emailId}
                    type="email"
                    autoComplete="email"
                    aria-invalid={emailError || apiError ? "true" : undefined}
                    aria-describedby={digestDescribedBy}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (emailError) setEmailError("");
                      if (apiError) setApiError("");
                    }}
                    placeholder="you@domain.com"
                    className="min-h-[44px] flex-1 min-w-[8rem] px-2 py-2 rounded text-xs bg-white/5 text-white border border-white/10 outline-none focus-visible:ring-2 focus-visible:ring-[var(--hi-accent)]/50 sm:min-h-0 sm:py-1.5"
                  />
                  <button
                    type="button"
                    onClick={() => void handleSubscribe()}
                    disabled={submitting}
                    className="hi-pill-primary min-h-[44px] px-3 py-2 text-xs sm:min-h-0 disabled:opacity-50"
                  >
                    {submitting ? "…" : "Subscribe"}
                  </button>
                </div>
                {emailError ? (
                  <p id={`${emailId}-err`} className="text-xs text-rose-400" role="alert">
                    {emailError}
                  </p>
                ) : null}
                {apiError ? (
                  <p id={`${emailId}-api`} className="text-xs text-rose-400" role="alert">
                    {apiError}
                  </p>
                ) : null}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function SearchDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  useBodyScrollLock(open);
  useFocusTrap(open, panelRef);

  useEffect(() => {
    if (open) {
      queueMicrotask(() => inputRef.current?.focus());
      setQuery("");
      setResults([]);
      setSelectedIndex(0);
      setRecentSearches(readRecentSearches());
    }
  }, [open]);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      setSelectedIndex(0);
      return;
    }
    let live = true;
    const timer = setTimeout(() => {
      void import("../lib/searchUtils").then((mod) => {
        if (!live) return;
        setResults(mod.globalSearch(query));
        setSelectedIndex(0);
      });
    }, 150);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [query]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (!open) return;
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onClose();
        return;
      }
      if (results.length === 0) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((i) => Math.min(i + 1, results.length - 1));
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((i) => Math.max(i - 1, 0));
      }
      if (e.key === "Enter" && results[selectedIndex]?.link) {
        e.preventDefault();
        pushRecentSearch(query);
        window.location.href = results[selectedIndex].link!;
        onClose();
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open, onClose, results, selectedIndex, query]);

  if (!open) return null;

  const labelForType = (type: string) => {
    switch (type) {
      case "player":
        return "Player";
      case "team":
        return "Team";
      case "game":
        return "Game";
      case "injury":
        return "Injury";
      case "story":
        return "Story";
      case "page":
        return "Page";
      default:
        return "Page";
    }
  };

  const openRecent = (term: string) => {
    setQuery(term);
    inputRef.current?.focus();
  };

  return (
    <div
      id="site-search-root"
      className="fixed inset-0 z-[100] flex items-start justify-center"
      style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)", padding: "4rem 1rem 1rem" }}
      role="presentation"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="site-search-heading"
        className="w-full max-w-lg overflow-hidden"
        style={{ background: "var(--hi-bg-page,#F6F4EF)", border: "1px solid var(--hi-control-border,#827C70)", borderRadius: "var(--hi-card-radius,16px)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="site-search-heading" className="sr-only">
          Search Hoops Intel
        </h2>
        <div
          className="flex flex-wrap items-center gap-3 border-b"
          style={{ borderColor: "var(--hi-hairline,#E4E0D6)", padding: "12px 16px" }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--hi-muted,#686359)" strokeWidth="2" aria-hidden>
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <label htmlFor="site-search-input" className="sr-only">
            Query
          </label>
          <input
            ref={inputRef}
            id="site-search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search teams, players, editions"
            className="flex-1 min-w-[40%] min-h-[44px] bg-transparent text-[var(--hi-text,#0a0a0a)] text-base sm:text-sm outline-none sm:min-h-0"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
          />
          <span
            className="text-xs rounded whitespace-nowrap"
            style={{ background: "var(--hi-surface-2,#EFECE4)", color: "var(--hi-muted,#686359)", padding: "4px 6px" }}
          >
            ↑↓ · Esc
          </span>
        </div>
        <div className="max-h-[min(20rem,50vh)] overflow-y-auto overscroll-contain">
          {results.length === 0 && query.length >= 2 && (
            <div className="text-center" style={{ padding: "24px 16px" }}>
              <p className="text-sm mb-3" style={{ color: "var(--hi-muted,#686359)" }}>
                No results for “{query.trim()}”. Try a player, team, page, or one of these:
              </p>
              <div className="flex flex-wrap justify-center gap-2 mb-3">
                {POPULAR_SEARCH_DESTINATIONS.map((d) => (
                  <a
                    key={d.href}
                    href={d.href}
                    className="text-xs rounded-lg min-h-11 inline-flex items-center"
                    style={{ background: "var(--hi-surface-2,#EFECE4)", color: "var(--hi-muted,#686359)", padding: "8px 12px" }}
                    onClick={onClose}
                  >
                    {d.label}
                  </a>
                ))}
              </div>
              <button
                type="button"
                className="text-xs underline min-h-[44px]"
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
              >
                Clear query
              </button>
            </div>
          )}
          {results.length === 0 && query.length < 2 && (
            <div className="space-y-4" style={{ padding: "16px" }}>
              <div>
                <div className="text-[10px] uppercase tracking-wider mb-2" style={{ color: "var(--hi-muted,#686359)" }}>
                  Popular
                </div>
                <div className="flex flex-wrap gap-2">
                  {POPULAR_SEARCH_DESTINATIONS.map((d) => (
                    <a
                      key={d.href}
                      href={d.href}
                      className="text-xs rounded-lg min-h-11 inline-flex items-center"
                      style={{ background: "var(--hi-surface-2,#EFECE4)", color: "var(--hi-muted,#686359)", padding: "8px 12px" }}
                      onClick={() => onClose()}
                    >
                      {d.label}
                    </a>
                  ))}
                </div>
              </div>
              {recentSearches.length > 0 && (
                <div>
                  <div className="text-[10px] uppercase tracking-wider mb-2" style={{ color: "var(--hi-muted,#686359)" }}>
                    Recent
                  </div>
                  <div className="space-y-1">
                    {recentSearches.map((term) => (
                      <button
                        key={term}
                        type="button"
                        className="block w-full text-left text-xs rounded-lg min-h-11 hover:bg-[var(--hi-surface-2,#EFECE4)]"
                        style={{ color: "var(--hi-muted,#686359)", padding: "8px 12px" }}
                        onClick={() => openRecent(term)}
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <p className="text-xs text-center pt-2" style={{ color: "var(--hi-muted,#686359)" }}>
                Type at least two characters to search
              </p>
            </div>
          )}
          {results.map((r, i) => (
            <a
              key={i}
              href={r.link || "/"}
              className="flex items-center gap-3 min-h-[48px] hover:bg-[var(--hi-surface-2,#EFECE4)] transition-colors cursor-pointer"
              style={{ background: i === selectedIndex ? "var(--hi-brand-soft,#F8E6E8)" : undefined, padding: "12px 16px" }}
              aria-current={i === selectedIndex ? "true" : undefined}
              onClick={() => {
                if (r.link) {
                  pushRecentSearch(query);
                  onClose();
                }
              }}
            >
              <span
                className="text-[10px] uppercase tracking-wide rounded shrink-0"
                style={{ background: "var(--hi-surface-2,#EFECE4)", color: "var(--hi-muted,#686359)", padding: "2px 6px" }}
              >
                {labelForType(r.type)}
              </span>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate" style={{ color: "var(--hi-text,#14120B)" }}>{r.title}</div>
                <div className="text-xs truncate" style={{ color: "var(--hi-muted,#686359)" }}>
                  {r.subtitle}
                </div>
              </div>
              {r.date && (
                <span className="text-xs flex-shrink-0" style={{ color: "var(--hi-muted,#686359)" }}>
                  {r.date}
                </span>
              )}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

function navAriaCurrent(href: string, pathname: string): { "aria-current": "page" } | undefined {
  return navItemActive(href, pathname) ? { "aria-current": "page" } : undefined;
}

export default function SiteHeader({
  subtitle = "DAILY INTELLIGENCE",
  brandTitle = "HOOPS INTEL",
  editionBadge,
  subtitleAccent = false,
  toolbarExtra,
}: SiteHeaderProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [sessionUser, setSessionUser] = useState<User | null | undefined>(undefined);
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();
  const [locationPath] = useLocation();
  const seasonChip = seasonChipLabel();

  useEffect(() => {
    void getUser().then(setSessionUser);
  }, []);

  // Client-side navs don't reload the document, so overlays must close themselves.
  // Skip the first run: a pre-hydration click can open More, and closing on mount
  // would snap it shut before the short-viewport smoke check can see the menu.
  const skipDetailsCloseOnMount = useRef(true);
  useEffect(() => {
    if (skipDetailsCloseOnMount.current) {
      skipDetailsCloseOnMount.current = false;
      return;
    }
    document.querySelectorAll<HTMLDetailsElement>("header details[open]").forEach((d) => {
      d.open = false;
    });
  }, [locationPath]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      document.querySelectorAll<HTMLDetailsElement>("header details[open]").forEach((d) => {
        d.open = false;
      });
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      const typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (e.target as HTMLElement)?.isContentEditable;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (!typing && e.key === "/" && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    const openSearch = () => setSearchOpen(true);
    document.addEventListener("keydown", handler);
    window.addEventListener("hi-open-search", openSearch);
    return () => {
      document.removeEventListener("keydown", handler);
      window.removeEventListener("hi-open-search", openSearch);
    };
  }, []);

  const navLinkClass = "hi-nav-link";

  return (
    <>
      <header
        className="sticky top-0 z-50 border-b"
        style={{
          background: "var(--hi-header-bg, rgba(5, 13, 26, 0.95))",
          borderColor: "var(--hi-border-soft, rgba(255,255,255,0.08))",
          backdropFilter: "blur(20px)",
          paddingTop: "env(safe-area-inset-top)",
        }}
      >
        <div className="container max-md:px-4">
          <div className="flex md:hidden items-center justify-between h-14 min-h-[56px] min-w-0">
            <a
              href="/"
              data-testid="site-logo"
              className="min-w-0 min-h-11 flex flex-col justify-center"
              style={{ minHeight: 44, minWidth: 44 }}
            >
              <span className="block text-[21px] leading-6 font-bold tracking-[-0.21px]" style={{ fontFamily: "var(--hi-font-display)", color: "var(--hi-text,#141414)" }}>
                Hoops Intel
              </span>
              <span className="block text-[11px] leading-[14px] font-semibold uppercase tracking-[0.08em]" style={{ color: "var(--hi-muted,#686359)", fontFamily: "var(--hi-font-body)" }}>
                {mobileMastheadKicker(editionBadge ?? pulseEdition.date, pulseEdition.edition)}
              </span>
            </a>
            <div className="flex items-center">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="min-h-11 min-w-11 shrink-0 flex items-center justify-center rounded-full"
                aria-haspopup="dialog"
                aria-label="Open search"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                  <circle cx="11" cy="11" r="7" />
                  <line x1="20" y1="20" x2="16.5" y2="16.5" />
                </svg>
              </button>
              {sessionUser ? (
                <a
                  href="/account"
                  data-testid="header-account-control"
                  className="header-account-control md:hidden min-h-11 min-w-11 shrink-0 inline-flex items-center justify-center rounded-full"
                  style={{ color: "var(--hi-text,#14120B)" }}
                  aria-label="Open your account"
                >
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </a>
              ) : (
                <button
                  type="button"
                  data-testid="header-account-control"
                  className="header-account-control md:hidden min-h-11 min-w-11 shrink-0 inline-flex items-center justify-center rounded-full"
                  style={{ color: "var(--hi-text,#14120B)" }}
                  aria-label="Sign in to your account"
                  onClick={() => setShowAuth(true)}
                >
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </button>
              )}
            </div>
          </div>
          <div className="hidden md:flex items-center justify-between gap-3 h-16 min-h-[64px] min-w-0">
            <div className="flex items-baseline gap-3 min-w-0">
              <a
                href="/"
                data-testid="site-logo-desktop"
                className="hi-masthead-word shrink-0 text-[1.75rem] leading-none inline-flex items-center min-h-11 min-w-11"
                style={{ minHeight: 44, minWidth: 44 }}
              >
                Hoops Intel
              </a>
              <span className="sr-only">Daily NBA Intelligence</span>
              <span className="hidden lg:inline text-xs uppercase tracking-[0.06em] whitespace-nowrap" style={{ color: "var(--hi-muted,#686359)", fontFamily: "var(--hi-font-mono, ui-monospace)" }}>
                {headerDateLabel(editionBadge ?? pulseEdition.date)} · {pulseEdition.edition.replace(/^Vol\.\s*\d+\s*·\s*/i, "")}
              </span>
            </div>

            <div className="flex items-center justify-end gap-2 min-w-0">
              {seasonChip ? (
                <span className="hidden xl:inline-flex">
                  <SeasonChip>{seasonChip}</SeasonChip>
                </span>
              ) : null}
              {toolbarExtra ? <span className="hidden sm:contents">{toolbarExtra}</span> : null}
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="hi-search-trigger hidden md:flex items-center justify-between gap-3 min-h-11 w-[min(100%,18.75rem)] min-w-0 max-w-[18.75rem] rounded-full text-sm whitespace-nowrap shrink"
                style={{
                  background: "var(--hi-surface,#fff)",
                  border: "1px solid var(--hi-control-border,#827C70)",
                  color: "var(--hi-muted,#686359)",
                }}
                aria-haspopup="dialog"
                aria-label="Search teams, players, editions"
              >
                <span>Search teams, players, editions</span>
                <kbd
                  className="hi-search-kbd hidden lg:inline-flex items-center justify-center min-h-[22px] rounded text-[11px] font-semibold"
                  style={{ background: "var(--hi-surface-2,#EFECE4)", color: "var(--hi-muted,#686359)" }}
                >
                  ⌘K
                </kbd>
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                className="hidden lg:flex min-h-11 min-w-11 items-center justify-center rounded-full hover:bg-black/5"
                title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
                aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              >
                {theme === "dark" ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                    <circle cx="12" cy="12" r="5" />
                    <line x1="12" y1="1" x2="12" y2="3" />
                    <line x1="12" y1="21" x2="12" y2="23" />
                    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                    <line x1="1" y1="12" x2="3" y2="12" />
                    <line x1="21" y1="12" x2="23" y2="12" />
                    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                  </svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                  </svg>
                )}
              </button>
              <div className="hidden lg:block">
                <NotificationBell idPrefix="nav-bell" />
              </div>
              {sessionUser === undefined ? (
                <span className="hidden md:inline-block w-14 h-8 rounded-full animate-pulse shrink-0" style={{ background: "var(--hi-surface-2,#EFECE4)" }} aria-hidden />
              ) : sessionUser ? (
                <a href="/account" className="hi-pill hidden md:flex items-center gap-1 min-h-11 px-3 text-xs font-medium whitespace-nowrap shrink-0">
                  Account
                </a>
              ) : (
                <button type="button" onClick={() => setShowAuth(true)} aria-label="Sign in to your account" className="hi-pill hidden md:flex items-center min-h-11 px-3 text-xs font-medium whitespace-nowrap shrink-0">
                  Sign In
                </button>
              )}
            </div>
          </div>

          <nav className="hidden md:flex flex-wrap items-center justify-between gap-x-3 border-t" style={{ borderColor: "var(--hi-hairline,#E4E0D6)" }} aria-label="Primary">
            <div className="flex flex-wrap items-center gap-x-1">
              {headerNavLinks().map(({ label, href }) => {
                const navLabel = href === PLAYOFFS_NAV_HREF ? playoffsNavLabel() : label;
                return (
                  <a key={label} href={href} className={navLinkClass} {...navAriaCurrent(href, locationPath)}>
                    {navLabel}
                  </a>
                );
              })}
              <details className="relative">
                <summary className={`${navLinkClass} list-none cursor-pointer [&::-webkit-details-marker]:hidden`}>
                  More
                </summary>
                <div
                  className="absolute left-0 top-full mt-2 min-w-[12rem] max-h-[calc(100dvh-7.5rem)] overflow-y-auto overscroll-contain rounded-xl py-2 z-[60]"
                  style={{ background: "var(--hi-surface,#ffffff)", border: "1px solid var(--hi-hairline,#E4E0D6)", boxShadow: "0 8px 24px rgba(20,18,11,0.08)" }}
                >
                  {headerMoreNavLinks().map(({ label, href }) => (
                    <a
                      key={`more-${label}`}
                      href={href}
                      className="flex items-center min-h-11 px-4 text-sm font-medium hover:bg-black/5"
                      style={{ color: navItemActive(href, locationPath) ? "var(--hi-brand,#C8102E)" : "var(--hi-text,#14120B)" }}
                      {...navAriaCurrent(href, locationPath)}
                    >
                      {href === PLAYOFFS_NAV_HREF ? playoffsNavLabel() : label}
                    </a>
                  ))}
                </div>
              </details>
            </div>
            <p className="hidden lg:block text-xs pr-1" style={{ color: "var(--hi-muted,#686359)" }}>
              {editionContextDeskLabel()} · Updated {editionPublishLabel()}
            </p>
          </nav>
        </div>
      </header>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />

      {showAuth && (
        <AuthModal
          onClose={() => setShowAuth(false)}
          onAuth={() => {
            setShowAuth(false);
            toast("Signed in successfully");
            void getUser().then(setSessionUser);
          }}
        />
      )}
    </>
  );
}
