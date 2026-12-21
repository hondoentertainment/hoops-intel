import { useEffect, useMemo } from "react";
import { DEFAULT_OG_IMAGE, SITE_NAME, SITE_ORIGIN, TWITTER_SITE } from "./seoConfig";

// ═══════════════════════════════════════════════════════════
// useMetaTags — Dynamically update OG/meta tags for SPA pages
// ═══════════════════════════════════════════════════════════

interface MetaTags {
  title?: string;
  description?: string;
  ogImage?: string;
  ogUrl?: string;
  canonicalUrl?: string;
  ogType?: "website" | "article";
  noindex?: boolean;
  jsonLd?: Record<string, unknown>;
  rssUrl?: string;
  rssTitle?: string;
  enabled?: boolean;
}

const DEFAULTS = {
  title: "Hoops Intel — Daily NBA Scores & Analysis",
  description:
    "Your daily NBA intelligence briefing. Box scores, Pulse Index™ player rankings, injury wire, media reactions, fantasy alerts, and tonight's game previews — updated every morning.",
  ogImage: DEFAULT_OG_IMAGE,
  ogUrl: SITE_ORIGIN,
  ogType: "website" as const,
};

function setMeta(property: string, content: string) {
  let el = document.querySelector(`meta[property="${property}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.querySelector(`meta[name="${property}"]`) as HTMLMetaElement | null;
  }
  if (el) {
    el.setAttribute("content", content);
  } else {
    el = document.createElement("meta");
    el.setAttribute(property.startsWith("og:") || property.startsWith("twitter:") ? "property" : "name", property);
    el.setAttribute("content", content);
    document.head.appendChild(el);
  }
}

function setRssAlternate(href: string | undefined, title: string | undefined) {
  const existing = (
    document.querySelector('link[rel="alternate"][type="application/rss+xml"][data-hi-team-rss]') ||
    document.querySelector('link[rel="alternate"][type="application/rss+xml"][href*="/team/"][href*="/feed.xml"]')
  ) as HTMLLinkElement | null;
  if (!href) {
    existing?.remove();
    return;
  }
  const el = existing ?? document.createElement("link");
  el.rel = "alternate";
  el.type = "application/rss+xml";
  el.href = href;
  if (title) el.title = title;
  el.dataset.hiTeamRss = "1";
  if (!existing) document.head.appendChild(el);
}

function setCanonical(href: string) {
  let el = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement("link");
    el.rel = "canonical";
    document.head.appendChild(el);
  }
  el.href = href;
}

function setJsonLd(jsonLd: Record<string, unknown>) {
  let el = document.querySelector('script[data-hi-json-ld="page"]') as HTMLScriptElement | null;
  if (!el) {
    el = document.createElement("script");
    el.type = "application/ld+json";
    el.dataset.hiJsonLd = "page";
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(jsonLd);
}

export function useMetaTags({
  title,
  description,
  ogImage,
  ogUrl,
  canonicalUrl,
  ogType,
  noindex,
  jsonLd,
  rssUrl,
  rssTitle,
  enabled = true,
}: MetaTags) {
  const jsonLdKey = useMemo(() => (jsonLd ? JSON.stringify(jsonLd) : ""), [jsonLd]);

  useEffect(() => {
    if (!enabled) return;

    const prevTitle = document.title;
    const prevCanonical = (document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null)?.href;
    const prevRobots = (document.querySelector('meta[name="robots"]') as HTMLMetaElement | null)?.content;

    setMeta("og:site_name", SITE_NAME);
    setMeta("twitter:site", TWITTER_SITE);

    if (title) {
      document.title = title;
      setMeta("og:title", title);
      setMeta("twitter:title", title);
    }
    if (description) {
      setMeta("description", description);
      setMeta("og:description", description);
      setMeta("twitter:description", description);
    }
    setMeta("twitter:card", "summary_large_image");
    if (ogImage) {
      setMeta("og:image", ogImage);
      setMeta("og:image:alt", title || SITE_NAME);
      setMeta("og:image:width", "1200");
      setMeta("og:image:height", "630");
      setMeta("og:image:type", "image/png");
      setMeta("twitter:image", ogImage);
      setMeta("twitter:card", "summary_large_image");
    }
    if (ogUrl) {
      setMeta("og:url", ogUrl);
    }
    if (ogType) {
      setMeta("og:type", ogType);
    }
    if (canonicalUrl || ogUrl) {
      setCanonical(canonicalUrl || ogUrl || DEFAULTS.ogUrl);
    }
    setRssAlternate(rssUrl, rssTitle);
    if (noindex !== undefined) {
      setMeta("robots", noindex ? "noindex, nofollow" : "index, follow");
    }
    if (jsonLd) {
      setJsonLd(jsonLd);
    }

    return () => {
      document.title = prevTitle;
      setMeta("og:title", DEFAULTS.title);
      setMeta("og:description", DEFAULTS.description);
      setMeta("og:image", DEFAULTS.ogImage);
      setMeta("og:url", DEFAULTS.ogUrl);
      setMeta("og:type", DEFAULTS.ogType);
      setMeta("twitter:title", DEFAULTS.title);
      setMeta("twitter:description", DEFAULTS.description);
      setMeta("twitter:image", DEFAULTS.ogImage);
      setCanonical(prevCanonical || DEFAULTS.ogUrl);
      if (prevRobots) setMeta("robots", prevRobots);
      else setMeta("robots", "index, follow");
      document.querySelector('script[data-hi-json-ld="page"]')?.remove();
      setRssAlternate(undefined, undefined);
    };
  }, [title, description, ogImage, ogUrl, canonicalUrl, ogType, noindex, jsonLdKey, rssUrl, rssTitle, enabled]);
}
