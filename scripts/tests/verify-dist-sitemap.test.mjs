import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildSitemapXml } from "../generate-sitemap.mjs";
import { verifyDistSitemap } from "../verify-dist-sitemap.mjs";

const cases = [
  ["VJ Edgecombe", "vj-edgecombe"],
  ["Kawhi Leonard", "kawhi-leonard"],
  ["Chris Paul", "chris-paul"],
];

function fixture(t, pulse, playerSlugs = []) {
  const root = mkdtempSync(join(tmpdir(), "hoops-dist-sitemap-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, "dist"));
  mkdirSync(join(root, "client/src/lib"), { recursive: true });
  writeFileSync(join(root, "client/src/lib/pulseData.ts"), pulse);
  const paths = [
    "/", "/tonight", "/injuries", "/scores", "/pulse",
    ...Array.from({ length: 20 }, (_, i) => `/edition/2026-12-${String(i + 1).padStart(2, "0")}`),
    ...playerSlugs.map((slug) => `/player/${slug}`),
  ];
  const xml = buildSitemapXml(paths.map((loc) => ({
    loc, lastmod: "2026-12-26", changefreq: "daily", priority: "0.5",
  })));
  writeFileSync(join(root, "dist/sitemap.xml"), xml);
  writeFileSync(join(root, "dist/news-sitemap.xml"),
    '<urlset xmlns:news="http://www.google.com/schemas/sitemap-news/0.9"><url><loc>https://hoopsintel.net/edition/2026-12-26</loc></url></urlset>');
  return root;
}

const pulse = (rows) => `export const pulseIndex = [${rows.join(",")}];`;
const card = (name) => `{player:"${name}",keyStats:"21 PTS",note:"Full desk context.",indexScore:82}`;

for (const [name, slug] of cases) {
  test(`dist accepts ${slug} with a substantive Pulse card (issue #667)`, (t) => {
    assert.doesNotThrow(() => verifyDistSitemap(fixture(t, pulse([card(name)]), [slug])));
  });

  test(`dist rejects ${slug} when the substantive card is missing from the sitemap`, (t) => {
    assert.throws(() => verifyDistSitemap(fixture(t, pulse([card(name)]))),
      new RegExp(`/player/${slug} has a substantive Pulse card`));
  });

  test(`dist excludes ${slug} when not backed by a substantive Pulse card`, (t) => {
    const thin = [
      pulse([]) + `\nexport const injuryUpdates = [${card(name)}];`,
      pulse([`{player:"${name}",keyStats:"21 PTS",indexScore:82}`, card("Other Player")]),
      pulse([`{player:"${name}",keyStats:" ",note:"Context",indexScore:82}`]),
      pulse([`{player:"${name}",keyStats:"21 PTS",note:"Context"}`]),
      pulse([`{player:"${name}",keyStats:"21 PTS",note:" ",indexScore:82}`]),
    ];
    for (const source of thin) {
      assert.doesNotThrow(() => verifyDistSitemap(fixture(t, source)));
      assert.throws(() => verifyDistSitemap(fixture(t, source, [slug])),
        new RegExp(`/player/${slug} violates thin-player-shell`));
    }
  });
}

test("dist permits mixed editions: one lifted shell does not lift the other two", (t) => {
  const source = pulse([card("VJ Edgecombe"), '{player:"Kawhi Leonard"}']);
  assert.doesNotThrow(() => verifyDistSitemap(fixture(t, source, ["vj-edgecombe"])));
  assert.throws(() => verifyDistSitemap(fixture(t, source, ["vj-edgecombe", "kawhi-leonard"])),
    /kawhi-leonard violates thin-player-shell/);
});

test("dist still rejects malformed sitemap and missing news sitemap", (t) => {
  const root = fixture(t, pulse([]));
  rmSync(join(root, "dist/news-sitemap.xml"));
  assert.throws(() => verifyDistSitemap(root), /Missing news sitemap bundle/);
  writeFileSync(join(root, "dist/sitemap.xml"), "not XML");
  assert.throws(() => verifyDistSitemap(root), /missing XML declaration/);
});
