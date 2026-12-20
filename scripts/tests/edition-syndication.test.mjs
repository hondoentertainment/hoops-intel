import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { generate as generateRss, extractLiveEdition } from "../generate-rss.mjs";
import { generate as generateSitemap } from "../generate-sitemap.mjs";
import { buildNewsSitemapXml, recentNewsEditions } from "../lib/edition-permalinks.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");

test("RSS items permalink to live edition URLs with RFC 822 dates", () => {
  const { xml, editions } = generateRss({ write: false, now: new Date("2026-12-20T13:00:00Z") });
  const live = extractLiveEdition(readFileSync(join(ROOT, "client/src/lib/pulseData.ts"), "utf8"));
  assert.equal(editions[0].date, live.date);
  for (const edition of editions) {
    const permalink = `https://hoopsintel.net/edition/${edition.date}`;
    assert.match(xml, new RegExp(`<link>${permalink.replace(/\./g, "\\.")}</link>`));
    assert.match(xml, new RegExp(`<guid isPermaLink="true">${permalink.replace(/\./g, "\\.")}</guid>`));
  }
  assert.doesNotMatch(xml, /<link>https:\/\/hoopsintel\.net\/archive<\/link>/);
  const pubs = [...xml.matchAll(/<pubDate>([^<]+)<\/pubDate>/g)].map((m) => m[1]);
  assert.ok(pubs.length >= 1);
  for (const pub of pubs) {
    assert.equal(Number.isNaN(Date.parse(pub)), false, pub);
    assert.match(pub, /^[A-Z][a-z]{2}, \d{2} [A-Z][a-z]{2} \d{4} \d{2}:\d{2}:\d{2} GMT$/);
  }
});

test("sitemap lists scores, pulse, edition permalinks, and keeps thin players out", () => {
  const { xml, urls } = generateSitemap({ write: false });
  const locs = urls.map((row) => row.loc);
  assert.ok(locs.includes("/scores"));
  assert.ok(locs.includes("/pulse"));
  const live = extractLiveEdition(readFileSync(join(ROOT, "client/src/lib/pulseData.ts"), "utf8"));
  assert.ok(locs.includes(`/edition/${live.date}`));
  assert.ok(locs.some((loc) => loc.startsWith("/edition/")));
  for (const slug of ["chris-paul", "kawhi-leonard", "vj-edgecombe"]) {
    assert.equal(locs.includes(`/player/${slug}`), false, slug);
    assert.equal(xml.includes(`https://hoopsintel.net/player/${slug}</loc>`), false, slug);
  }
});

test("news sitemap covers recent editions in Google News format", () => {
  const { editions } = generateRss({ write: false });
  const live = extractLiveEdition(readFileSync(join(ROOT, "client/src/lib/pulseData.ts"), "utf8"));
  const recent = recentNewsEditions(editions, { newestDate: live.date });
  assert.ok(recent.length >= 1);
  assert.equal(recent[0].date, live.date);
  const xml = buildNewsSitemapXml(recent);
  assert.match(xml, /xmlns:news="http:\/\/www.google.com\/schemas\/sitemap-news\/0.9"/);
  assert.match(xml, new RegExp(`<loc>https://hoopsintel\\.net/edition/${live.date}</loc>`));
  assert.match(xml, /<news:name>Hoops Intel<\/news:name>/);
  assert.match(xml, /<news:language>en<\/news:language>/);
  assert.match(xml, new RegExp(`<news:publication_date>${live.date}</news:publication_date>`));
});
