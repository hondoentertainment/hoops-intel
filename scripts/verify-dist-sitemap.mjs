#!/usr/bin/env node
import { existsSync, readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { assertPulseOnlyPlayerSitemap, assertWellFormedSitemap } from "./generate-sitemap.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
export function verifyDistSitemap(root) {
  const sitemapPath = join(root, "dist/sitemap.xml");

  if (!existsSync(sitemapPath)) {
    throw new Error(`Missing sitemap bundle: ${sitemapPath}\nRun \`npm run build\` first.`);
  }

  const xml = readFileSync(sitemapPath, "utf8");
  assertWellFormedSitemap(xml);

  const urls = (xml.match(/<url>/g) || []).length;
  if (urls < 20) {
    throw new Error(`dist/sitemap.xml looks like a fallback (${urls} urls) — generation likely failed.`);
  }

  const lastmods = (xml.match(/<lastmod>/g) || []).length;
  if (lastmods !== urls) {
    throw new Error(`dist/sitemap.xml missing lastmod on some URLs (${lastmods} lastmod / ${urls} url).`);
  }

  const dailyRoutes = ["/", "/tonight", "/injuries", "/scores", "/pulse"];
  for (const path of dailyRoutes) {
    const escaped = path === "/" ? "/" : path.replace(/\//g, "\\/");
    const block = xml.match(
      new RegExp(
        `<url>\\s*<loc>https:\\/\\/hoopsintel\\.net${escaped}<\\/loc>\\s*<lastmod>\\d{4}-\\d{2}-\\d{2}<\\/lastmod>\\s*<changefreq>daily<\\/changefreq>\\s*<priority>\\d(?:\\.\\d+)?<\\/priority>`,
      ),
    );
    if (!block) {
      throw new Error(`dist/sitemap.xml missing lastmod/priority block for ${path}`);
    }
  }

  for (const path of ["/scores", "/pulse"]) {
    if (!xml.includes(`<loc>https://hoopsintel.net${path}</loc>`)) {
      throw new Error(`dist/sitemap.xml missing ${path}`);
    }
  }
  if (!xml.includes("/edition/")) {
    throw new Error("dist/sitemap.xml missing edition permalinks");
  }
  const pulseFile = readFileSync(join(root, "client/src/lib/pulseData.ts"), "utf8");
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  assertPulseOnlyPlayerSitemap(locs, pulseFile);

  const newsPath = join(root, "dist/news-sitemap.xml");
  if (!existsSync(newsPath)) {
    throw new Error(`Missing news sitemap bundle: ${newsPath}`);
  }
  const news = readFileSync(newsPath, "utf8");
  if (!news.includes("http://www.google.com/schemas/sitemap-news/0.9") || !news.includes("/edition/")) {
    throw new Error("dist/news-sitemap.xml is not a Google News sitemap of edition permalinks");
  }

  console.log(`✓ dist/sitemap.xml well-formed (${urls} urls, lastmod on daily desk routes)`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    verifyDistSitemap(root);
  } catch (err) {
    console.error(err.message);
    process.exitCode = 1;
  }
}
