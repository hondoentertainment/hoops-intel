import { useLocation } from "wouter";
import { mobileBottomNavLinks, navItemActive } from "../lib/siteNav";
import { hapticTap } from "../lib/haptic";

function TabIcon({ href, active }: { href: string; active: boolean }) {
  const stroke = active ? "var(--hi-brand,#C8102E)" : "var(--hi-muted,#686359)";
  const common = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke, strokeWidth: 1.8, "aria-hidden": true as const };
  if (href === "/") {
    return (
      <svg {...common}>
        <rect x="5" y="3.5" width="14" height="17" rx="1.5" />
        <path d="M8 8h8M8 12h8M8 16h5" />
      </svg>
    );
  }
  if (href === "/standings") {
    return (
      <svg {...common}>
        <path d="M5 18V10M12 18V6M19 18v-5" />
      </svg>
    );
  }
  if (href === "/tonight" || href === "/scores") {
    return (
      <svg {...common}>
        <rect x="3.5" y="5" width="17" height="14" rx="2" />
        <path d="M3.5 10h17M12 10v9" />
      </svg>
    );
  }
  if (href === "/pulse-history" || href === "/pulse") {
    return (
      <svg {...common}>
        <path d="M4 16.5 9 11l3 3 8-8" />
        <path d="M14 6h6v6" />
      </svg>
    );
  }
  if (href === "/pick-em") {
    return (
      <svg {...common}>
        <path d="M5 12.5 9.5 17 19 7" />
      </svg>
    );
  }
  return (
    <svg {...common} fill={stroke} stroke="none">
      <circle cx="6" cy="12" r="1.4" />
      <circle cx="12" cy="12" r="1.4" />
      <circle cx="18" cy="12" r="1.4" />
    </svg>
  );
}

export default function MobileBottomNav() {
  const [location] = useLocation();
  const path = (location.split("?")[0] ?? "/").split("#")[0] || "/";
  const links = mobileBottomNavLinks().map((link) =>
    link.href === "/scores" && path === "/standings" ? { label: "Standings", href: "/standings" } : link,
  );

  return (
    <nav
      className="mobile-bottom-nav fixed bottom-0 left-0 right-0 z-50 md:hidden border-t"
      style={{
        height: "calc(var(--hi-tabbar-height) + env(safe-area-inset-bottom, 0px))",
        paddingBottom: "env(safe-area-inset-bottom, 0px)",
        paddingLeft: "env(safe-area-inset-left)",
        paddingRight: "env(safe-area-inset-right)",
        background: "var(--hi-header-bg,#FBF9F4)",
        borderColor: "var(--hi-hairline,#E4E0D6)",
      }}
      aria-label="Primary mobile navigation"
    >
      <div className="grid grid-cols-5 h-16 px-1">
        {links.map((link) => {
          const active = navItemActive(link.href, location);
          return (
            <a
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className="mobile-bottom-nav-item relative h-full min-h-12 min-w-11 flex flex-col items-center justify-center gap-0.5 text-[11px] leading-none active:scale-[0.97] transition-transform"
              style={{
                color: active ? "var(--hi-brand,#C8102E)" : "var(--hi-muted,#686359)",
                fontWeight: 600,
              }}
              onClick={() => hapticTap()}
            >
              {active ? (
                <span
                  className="absolute top-0 left-1/2 -translate-x-1/2 h-[3px] w-10 rounded-b-[3px]"
                  style={{ background: "var(--hi-brand,#C8102E)" }}
                  aria-hidden
                />
              ) : null}
              <TabIcon href={link.href} active={active} />
              {link.label}
            </a>
          );
        })}
      </div>
    </nav>
  );
}
