import { useMemo, useState } from "react";
import EditorialShell from "../components/EditorialShell";
import { useTheme } from "../contexts/ThemeContext";
import { archiveEditions } from "../lib/archiveData";
import { globalSearch } from "../lib/searchUtils";

const focusRing =
  "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--hi-focus,#1D4E89)]";

interface MoreItem {
  label: string;
  href: string;
  badge?: string;
  links?: { label: string; href: string }[];
}

const SECTIONS: { id: string; label: string; items: MoreItem[] }[] = [
  {
    id: "season",
    label: "Season",
    items: [
      { label: "Power rankings", href: "/power-rankings" },
      { label: "Award races", href: "/awards" },
      { label: "League leaders", href: "/league-leaders" },
      { label: "Playoff picture", href: "/tools/playoff-picture" },
      { label: "Season compare", href: "/tools/compare" },
      { label: "Playoffs", href: "/playoffs" },
    ],
  },
  {
    id: "play",
    label: "Play",
    items: [
      { label: "Badges", href: "/badges" },
      { label: "82-0 Challenge", href: "/82-0" },
      { label: "Trade simulator", href: "/trade-simulator" },
      { label: "Clutch", href: "/clutch" },
    ],
  },
  {
    id: "browse",
    label: "Browse",
    items: [
      { label: "Players", href: "/players" },
      { label: "Teams", href: "/standings" },
      { label: "Injuries", href: "/injuries" },
      { label: "Player health", href: "/player-health" },
      { label: "Archive", href: "/archive" },
    ],
  },
  {
    id: "ask",
    label: "Ask & tools",
    items: [
      { label: "Ask Hoops Intel", href: "/ask", badge: "Soon" },
      { label: "My Pulse", href: "/my-pulse" },
      { label: "All tools", href: "/tools" },
    ],
  },
  {
    id: "hoops",
    label: "Hoops Intel",
    items: [
      { label: "Pro", href: "/pro", badge: "Coming soon" },
      { label: "How Pulse works", href: "/pulse-methodology" },
      {
        label: "About · Methodology",
        href: "/about",
        links: [
          { label: "About", href: "/about" },
          { label: "Methodology", href: "/methodology" },
        ],
      },
      {
        label: "Privacy · Terms · Contact",
        href: "/privacy",
        links: [
          { label: "Privacy", href: "/privacy" },
          { label: "Terms", href: "/terms" },
          { label: "Contact", href: "/contact" },
        ],
      },
    ],
  },
];

function rowLabel(item: MoreItem): string {
  if (item.href === "/archive") {
    const count = archiveEditions.length;
    return count > 0 ? `Archive · ${count} editions` : "Archive";
  }
  return item.label;
}

export default function More() {
  const { theme, toggleTheme } = useTheme();
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const sections = useMemo(
    () =>
      SECTIONS.map((section) => ({
        ...section,
        items: section.items.filter((item) => !needle || rowLabel(item).toLowerCase().includes(needle)),
      })).filter((section) => section.items.length > 0),
    [needle],
  );
  const hits = needle.length >= 2 ? globalSearch(query, 8) : [];

  return (
    <EditorialShell padded={false} footer={false} askInFlow={false} header={{ subtitle: "MORE" }}>
      <div className="md:max-w-lg md:mx-auto" data-testid="mobile-more">
        <div className="px-4 pt-5 flex flex-col gap-3">
          <h1
            className="text-[30px] leading-[35px] font-bold tracking-[-0.45px]"
            style={{ fontFamily: "var(--hi-font-display)", color: "var(--hi-text,#141414)" }}
          >
            More
          </h1>
          <label className="block">
            <span className="sr-only">Search players, teams, editions</span>
            <span
              className="flex items-center gap-2.5 h-12 px-3.5 rounded-xl border bg-[var(--hi-surface,#fff)]"
              style={{ borderColor: "var(--hi-control-border,#827C70)" }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden style={{ color: "var(--hi-muted,#686359)" }}>
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search players, teams, editions"
                className="flex-1 bg-transparent text-[15px] outline-none min-w-0"
                style={{ color: "var(--hi-text,#141414)" }}
              />
            </span>
          </label>
        </div>

        {hits.length > 0 ? (
          <section className="pt-5" aria-label="Search results">
            <h2 className="px-4 pb-2 text-[12px] font-bold uppercase tracking-[0.08em]" style={{ color: "var(--hi-muted,#686359)" }}>
              Results
            </h2>
            <ul className="list-none m-0 p-0 border-y" style={{ background: "var(--hi-surface,#fff)", borderColor: "var(--hi-hairline,#E2DDD1)" }}>
              {hits.map((hit) => (
                <li key={`${hit.type}-${hit.title}-${hit.link ?? ""}`} className="border-t first:border-t-0" style={{ borderColor: "var(--hi-hairline,#E2DDD1)" }}>
                  <a href={hit.link || "/"} className={`flex items-center gap-3 min-h-12 px-4 ${focusRing}`}>
                    <span className="min-w-0">
                      <span className="block text-base font-medium truncate" style={{ color: "var(--hi-text,#141414)" }}>
                        {hit.title}
                      </span>
                      <span className="block text-[13px] truncate" style={{ color: "var(--hi-muted,#686359)" }}>
                        {hit.subtitle}
                      </span>
                    </span>
                    <Chevron />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {sections.map((section) => (
          <section key={section.id} className="pt-5" aria-labelledby={`more-${section.id}`}>
            <h2 id={`more-${section.id}`} className="px-4 pb-2 text-[12px] font-bold uppercase tracking-[0.08em]" style={{ color: "var(--hi-muted,#686359)" }}>
              {section.label}
            </h2>
            <ul className="list-none m-0 p-0 border-y" style={{ background: "var(--hi-surface,#fff)", borderColor: "var(--hi-hairline,#E2DDD1)" }}>
              {section.items.map((item) => (
                <li key={item.label} className="border-t first:border-t-0" style={{ borderColor: "var(--hi-hairline,#E2DDD1)" }}>
                  {item.links ? (
                    <div className="flex items-center gap-2 min-h-12 px-4">
                      <span className="flex flex-wrap items-center gap-x-1.5 min-w-0 flex-1 text-base font-medium" style={{ color: "var(--hi-text,#141414)" }}>
                        {item.links.map((link, index) => (
                          <span key={link.href} className="inline-flex items-center gap-1.5">
                            {index > 0 ? <span aria-hidden style={{ color: "var(--hi-muted,#686359)" }}>·</span> : null}
                            <a href={link.href} className={`min-h-11 inline-flex items-center ${focusRing}`}>
                              {link.label}
                            </a>
                          </span>
                        ))}
                      </span>
                    </div>
                  ) : (
                    <a href={item.href} className={`flex items-center gap-3 min-h-12 px-4 ${focusRing}`}>
                      <span className="text-base font-medium" style={{ color: "var(--hi-text,#141414)" }}>
                        {rowLabel(item)}
                      </span>
                      {item.badge ? (
                        <span className="h-5 px-2 rounded-full text-[11px] font-bold uppercase tracking-[0.06em]" style={{ background: "var(--hi-surface-2,#EBE7DD)", color: "var(--hi-ink-secondary,#4A4740)" }}>
                          {item.badge}
                        </span>
                      ) : null}
                      <Chevron />
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}

        {needle && sections.length === 0 && hits.length === 0 ? (
          <p className="px-4 pt-6 text-[15px]" style={{ color: "var(--hi-muted,#686359)" }}>
            No matches for “{query.trim()}”.
          </p>
        ) : null}

        <div className="flex gap-3 px-4 pt-6 pb-8">
          <button
            type="button"
            onClick={toggleTheme}
            className={`flex-1 h-11 rounded-full border text-[15px] font-semibold ${focusRing}`}
            style={{ borderColor: "var(--hi-control-border,#827C70)", color: "var(--hi-text,#141414)" }}
          >
            {theme === "dark" ? "Light mode" : "Dark mode"}
          </button>
          <a
            href="/account#browser-push"
            className={`flex-1 h-11 rounded-full border text-[15px] font-semibold inline-flex items-center justify-center ${focusRing}`}
            style={{ borderColor: "var(--hi-control-border,#827C70)", color: "var(--hi-text,#141414)" }}
          >
            Notifications
          </a>
        </div>
      </div>
    </EditorialShell>
  );
}

function Chevron() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden className="ml-auto shrink-0" style={{ color: "var(--hi-muted,#686359)" }}>
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}
