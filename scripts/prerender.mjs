import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "vite";
import { SITE_REVIEW_PATHS, SITEMAP_STATIC_ROUTES } from "./lib/public-routes.mjs";
import { THIN_PLAYER_SHELLS } from "./lib/thin-player-shells.mjs";
import { expectedDeploySha } from "./lib/deploy-sha.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "dist");
const TEMPLATE = join(DIST, "index.html");

function staticPaths() {
  const paths = new Set(["/"]);
  for (const path of SITE_REVIEW_PATHS) {
    if (!path.includes(".")) paths.add(path);
  }
  for (const route of SITEMAP_STATIC_ROUTES) paths.add(route.loc);
  const vercel = JSON.parse(readFileSync(join(ROOT, "vercel.json"), "utf8"));
  for (const rule of vercel.rewrites ?? []) {
    if (rule.destination === "/index.html" || rule.destination === "/spa.html") {
      if (!String(rule.source).includes(":")) paths.add(rule.source);
    }
  }
  for (const shell of THIN_PLAYER_SHELLS) paths.add(shell.loc);
  paths.add("/player/chris-paul");
  const sitemap = readFileSync(join(ROOT, "public/sitemap.xml"), "utf8");
  for (const match of sitemap.matchAll(/<loc>https:\/\/hoopsintel\.net(\/player\/[^<]+)<\/loc>/g)) {
    paths.add(match[1]);
  }
  return [...paths];
}

function escapeAttr(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;");
}

function setTitle(html, title) {
  const safe = escapeAttr(title);
  if (/<title>[^<]*<\/title>/.test(html)) return html.replace(/<title>[^<]*<\/title>/, `<title>${safe}</title>`);
  return html.replace("</head>", `<title>${safe}</title></head>`);
}

function setMeta(html, attr, key, content) {
  const safe = escapeAttr(content);
  const re = new RegExp(`<meta ${attr}="${key}" content="[^"]*"\\s*/?>`);
  const tag = `<meta ${attr}="${key}" content="${safe}" />`;
  if (re.test(html)) return html.replace(re, tag);
  return html.replace("</head>", `${tag}\n</head>`);
}

function setCanonical(html, href) {
  const safe = escapeAttr(href);
  if (/<link rel="canonical" href="[^"]*"\s*\/?>/.test(html)) {
    return html.replace(/<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${safe}" />`);
  }
  return html.replace("</head>", `<link rel="canonical" href="${safe}" />\n</head>`);
}

function revealPrerender(html) {
  let next = html;
  while (next.includes('<div hidden id="S:')) {
    const hiddenStart = next.indexOf('<div hidden id="S:');
    const openEnd = next.indexOf(">", hiddenStart);
    if (openEnd < 0) break;
    const innerStart = openEnd + 1;
    let depth = 1;
    let i = innerStart;
    let innerEnd = -1;
    while (i < next.length && depth > 0) {
      const nextOpen = next.indexOf("<div", i);
      const nextClose = next.indexOf("</div>", i);
      if (nextClose < 0) break;
      if (nextOpen !== -1 && nextOpen < nextClose) {
        depth += 1;
        i = nextOpen + 4;
      } else {
        depth -= 1;
        if (depth === 0) innerEnd = nextClose;
        i = nextClose + 6;
      }
    }
    if (innerEnd < 0) break;
    const inner = next.slice(innerStart, innerEnd);
    const fallbackStart = next.indexOf("<!--$?-->");
    const fallbackEnd = next.indexOf("<!--/$-->");
    if (fallbackStart < 0 || fallbackEnd < 0 || fallbackStart > hiddenStart) break;
    next = next.slice(0, fallbackStart) + inner + next.slice(fallbackEnd + "<!--/$-->".length);
    const hiddenAgain = next.indexOf('<div hidden id="S:');
    if (hiddenAgain < 0) break;
    let depth2 = 1;
    let j = next.indexOf(">", hiddenAgain) + 1;
    let closeAt = -1;
    while (j < next.length && depth2 > 0) {
      const nextOpen = next.indexOf("<div", j);
      const nextClose = next.indexOf("</div>", j);
      if (nextClose < 0) break;
      if (nextOpen !== -1 && nextOpen < nextClose) {
        depth2 += 1;
        j = nextOpen + 4;
      } else {
        depth2 -= 1;
        if (depth2 === 0) closeAt = nextClose;
        j = nextClose + 6;
      }
    }
    if (closeAt < 0) break;
    next = next.slice(0, hiddenAgain) + next.slice(closeAt + "</div>".length);
  }
  return next
    .replace(/<template id="B:\d+"><\/template>/g, "")
    .replace(/<script>requestAnimationFrame\(function\(\)\{\$RT=performance\.now\(\)\}\);<\/script>/g, "");
}

function applyHead(template, head) {
  let html = template;
  html = setTitle(html, head.title);
  html = setMeta(html, "name", "description", head.description);
  html = setMeta(html, "property", "og:title", head.title);
  html = setMeta(html, "property", "og:description", head.description);
  html = setMeta(html, "property", "og:url", head.canonicalUrl);
  html = setMeta(html, "property", "og:type", head.ogType || "website");
  html = setMeta(html, "property", "og:image", head.ogImage);
  html = setMeta(html, "property", "og:image:type", "image/png");
  html = setMeta(html, "property", "og:image:width", "1200");
  html = setMeta(html, "property", "og:image:height", "630");
  html = setMeta(html, "name", "twitter:title", head.title);
  html = setMeta(html, "name", "twitter:description", head.description);
  html = setMeta(html, "name", "twitter:image", head.ogImage);
  html = setCanonical(html, head.canonicalUrl);
  if (head.rssUrl) {
    const rss = `<link rel="alternate" type="application/rss+xml" title="${escapeAttr(head.rssTitle || "Hoops Intel")}" href="${escapeAttr(head.rssUrl)}" data-hi-team-rss="1" />`;
    if (!html.includes(head.rssUrl)) html = html.replace("</head>", `${rss}\n</head>`);
  }
  const robots = head.noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large";
  html = setMeta(html, "name", "robots", robots);
  if (head.jsonLd) {
    const payload = JSON.stringify(head.jsonLd).replace(/</g, "\\u003c");
    if (head.jsonLd["@graph"]) {
      html = html.replace(
        /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
        `<script type="application/ld+json">${payload}</script>`,
      );
    } else if (!html.includes('data-hi-json-ld="page"')) {
      html = html.replace(
        "</head>",
        `<script type="application/ld+json" data-hi-json-ld="page">${payload}</script>\n</head>`,
      );
    }
  }
  return html;
}

function outputFile(route) {
  if (route === "/") return join(DIST, "index.html");
  return join(DIST, route.replace(/^\//, ""), "index.html");
}

async function main() {
  if (!existsSync(TEMPLATE)) {
    console.error("[prerender] dist/index.html missing — run vite build first");
    process.exit(1);
  }
  let template = readFileSync(TEMPLATE, "utf8");
  const spaPath = join(DIST, "spa.html");
  if (template.includes('data-prerendered="1"')) {
    if (!existsSync(spaPath)) {
      console.error("[prerender] dist/index.html is already prerendered — run vite build first");
      process.exit(1);
    }
    template = readFileSync(spaPath, "utf8");
    if (template.includes('data-prerendered="1"')) {
      console.error("[prerender] spa.html was overwritten — run vite build first");
      process.exit(1);
    }
  } else {
    copyFileSync(TEMPLATE, spaPath);
  }

  process.env.HI_SSR_BUILD = "1";
  await build({
    configFile: join(ROOT, "vite.config.ts"),
    build: {
      ssr: join(ROOT, "client/src/entry-server.tsx"),
      outDir: join(DIST, "server"),
      emptyOutDir: true,
    },
  });

  const serverEntry = join(DIST, "server", "entry-server.js");
  const mod = await import(serverEntry);
  const paths = [...new Set([...staticPaths(), ...mod.dynamicPrerenderPaths()])];
  let liveCatalog = null;
  try {
    liveCatalog = await mod.prepareSsrLiveCatalog(paths);
    console.log(
      `[prerender] live ESPN catalog health=${liveCatalog.health ? "ok" : "fallback"} form=${liveCatalog.form.size} teams=${liveCatalog.teamResults.size} standings=${liveCatalog.standings ? "ok" : "fallback"} schedule=${liveCatalog.schedule ? "ok" : "fallback"}`,
    );
  } catch (err) {
    console.warn(`[prerender] live ESPN catalog unavailable: ${err?.stack || err}`);
    liveCatalog = {
      health: null,
      healthAttempted: true,
      healthFailed: true,
      form: new Map(),
      season: new Map(),
      teamResults: new Map(),
      standings: null,
      standingsAttempted: true,
      standingsFailed: true,
      schedule: null,
      scheduleAttempted: true,
      scheduleFailed: true,
    };
  }
  let failed = 0;
  for (const route of paths) {
    try {
      const live =
        liveCatalog &&
        (route === "/players" ||
          route === "/injuries" ||
          route === "/standings" ||
          route === "/community-pulse" ||
          route === "/trade-value" ||
          route === "/lineups" ||
          route.startsWith("/player/") ||
          route.startsWith("/team/"))
          ? mod.snapshotForRoute(route, liveCatalog)
          : null;
      const body = await mod.render(route, live);
      const head = mod.headForRoute(route);
      let page = revealPrerender(applyHead(template, head).replace(
        '<div id="root"></div>',
        `<div id="root" data-prerendered="1">${body}</div>`,
      ));
      if (live) {
        const tag = mod.ssrLiveScriptTag(live);
        page = page.includes("</body>") ? page.replace("</body>", `${tag}\n</body>`) : `${page}${tag}`;
      }
      const file = outputFile(route);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, page);
      console.log(`[prerender] ${route}`);
    } catch (err) {
      failed++;
      console.error(`[prerender] ${route} failed: ${err?.stack || err}`);
    }
  }

  const sha = expectedDeploySha();
  if (!sha) {
    console.error("[prerender] could not resolve a git SHA for build-sha.txt");
    process.exit(1);
  }
  writeFileSync(join(DIST, "build-sha.txt"), `${sha}\n`);
  console.log(`[prerender] ${paths.length - failed}/${paths.length} pages, build ${sha}`);
  if (failed) process.exit(1);
}

main().catch((err) => {
  console.error("[prerender] fatal:", err);
  process.exit(1);
});
