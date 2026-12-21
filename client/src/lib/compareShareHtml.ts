import { pulseComparePageSeo, seasonComparePageSeo } from "./compareSeo";
import { toMetaTags } from "./seoConfig";

export const COMPARE_SHARE_SHELL_HEADER = "x-hi-compare-shell";

function escapeAttr(value: string): string {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;");
}

function setTitle(html: string, title: string): string {
  const safe = escapeAttr(title);
  if (/<title>[^<]*<\/title>/.test(html)) return html.replace(/<title>[^<]*<\/title>/, `<title>${safe}</title>`);
  return html.replace("</head>", `<title>${safe}</title></head>`);
}

function setMeta(html: string, attr: "name" | "property", key: string, content: string): string {
  const safe = escapeAttr(content);
  const re = new RegExp(`<meta ${attr}="${key}" content="[^"]*"\\s*/?>`);
  const tag = `<meta ${attr}="${key}" content="${safe}" />`;
  if (re.test(html)) return html.replace(re, tag);
  return html.replace("</head>", `${tag}\n</head>`);
}

function setCanonical(html: string, href: string): string {
  const safe = escapeAttr(href);
  if (/<link rel="canonical" href="[^"]*"\s*\/?>/.test(html)) {
    return html.replace(/<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${safe}" />`);
  }
  return html.replace("</head>", `<link rel="canonical" href="${safe}" />\n</head>`);
}

export function compareSharePath(pathname: string): "/tools/compare" | "/compare-players" | null {
  const path = (pathname.split("?")[0] || "/").replace(/\/+$/, "") || "/";
  if (path === "/tools/compare" || path === "/compare-players") return path;
  return null;
}

export function hasCompareShareQuery(search: string): boolean {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  return Boolean((params.get("a") || params.get("player") || params.get("b") || "").trim());
}

/** Stamp pairing-specific title and OG tags into the HTML crawlers receive. */
export function applyCompareShareHtml(html: string, pathname: string, search: string): string {
  const path = compareSharePath(pathname);
  if (!path) return html;
  const seo = path === "/compare-players" ? pulseComparePageSeo(search) : seasonComparePageSeo(search);
  const meta = toMetaTags(seo);
  let next = setTitle(html, meta.title);
  next = setMeta(next, "name", "description", meta.description);
  next = setMeta(next, "property", "og:title", meta.title);
  next = setMeta(next, "property", "og:description", meta.description);
  next = setMeta(next, "property", "og:url", meta.ogUrl);
  next = setMeta(next, "property", "og:type", meta.ogType ?? "website");
  next = setMeta(next, "property", "og:image", meta.ogImage);
  next = setMeta(next, "property", "og:image:type", "image/png");
  next = setMeta(next, "name", "twitter:title", meta.title);
  next = setMeta(next, "name", "twitter:description", meta.description);
  next = setMeta(next, "name", "twitter:image", meta.ogImage);
  next = setCanonical(next, meta.canonicalUrl);
  return next;
}
