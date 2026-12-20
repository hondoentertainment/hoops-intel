#!/usr/bin/env node
import { existsSync, readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { assertWellFormedSitemap } from "./generate-sitemap.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const sitemapPath = join(root, "dist/sitemap.xml");

if (!existsSync(sitemapPath)) {
  console.error(`Missing sitemap bundle: ${sitemapPath}\nRun \`npm run build\` first.`);
  process.exit(1);
}

const xml = readFileSync(sitemapPath, "utf8");
assertWellFormedSitemap(xml);

const urls = (xml.match(/<url>/g) || []).length;
if (urls < 20) {
  console.error(`dist/sitemap.xml looks like a fallback (${urls} urls) — generation likely failed.`);
  process.exit(1);
}

const lastmods = (xml.match(/<lastmod>/g) || []).length;
if (lastmods !== urls) {
  console.error(`dist/sitemap.xml missing lastmod on some URLs (${lastmods} lastmod / ${urls} url).`);
  process.exit(1);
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
    console.error(`dist/sitemap.xml missing lastmod/priority block for ${path}`);
    process.exit(1);
  }
}

for (const path of ["/scores", "/pulse"]) {
  if (!xml.includes(`<loc>https://hoopsintel.net${path}</loc>`)) {
    console.error(`dist/sitemap.xml missing ${path}`);
    process.exit(1);
  }
}
if (!xml.includes("/edition/")) {
  console.error("dist/sitemap.xml missing edition permalinks");
  process.exit(1);
}
for (const slug of ["chris-paul", "kawhi-leonard", "vj-edgecombe"]) {
  if (xml.includes(`https://hoopsintel.net/player/${slug}</loc>`)) {
    console.error(`dist/sitemap.xml must keep thin player /player/${slug} excluded`);
    process.exit(1);
  }
}

const newsPath = join(root, "dist/news-sitemap.xml");
if (!existsSync(newsPath)) {
  console.error(`Missing news sitemap bundle: ${newsPath}`);
  process.exit(1);
}
const news = readFileSync(newsPath, "utf8");
if (!news.includes("http://www.google.com/schemas/sitemap-news/0.9") || !news.includes("/edition/")) {
  console.error("dist/news-sitemap.xml is not a Google News sitemap of edition permalinks");
  process.exit(1);
}

console.log(`✓ dist/sitemap.xml well-formed (${urls} urls, lastmod on daily desk routes)`);
