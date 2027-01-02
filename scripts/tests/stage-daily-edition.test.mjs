import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

test("daily staging rebuilds and validates both sitemap artifacts after final roster inputs", (t) => {
  const root = mkdtempSync(join(tmpdir(), "hoops-stage-edition-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const dir of ["scripts", "client/src/lib", "public/og"]) {
    mkdirSync(join(root, dir), { recursive: true });
  }
  const stage = join(root, "scripts/stage-daily-edition.mjs");
  copyFileSync(fileURLToPath(new URL("../stage-daily-edition.mjs", import.meta.url)), stage);
  const write = (path, text) => writeFileSync(join(root, path), text);
  const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim();
  write("client/src/lib/playerHeadshotData.ts", "final headshots");
  for (const path of ["public/feed.xml", "public/rss.xml", "public/og/card.svg", "public/sitemap.xml", "public/news-sitemap.xml"]) {
    write(path, "stale");
  }
  // Stub only the children: the actual staging script and git index are exercised.
  write("scripts/stamp-momentum-to-desk.mjs", `console.log("stamp stub");`);
  write("scripts/generate-sitemap.mjs", `
    import { readFileSync, writeFileSync } from "node:fs";
    const input = readFileSync("client/src/lib/playerHeadshotData.ts", "utf8");
    for (const path of ["public/sitemap.xml", "public/news-sitemap.xml"]) writeFileSync(path, input);
  `);
  write("scripts/validate-generated-structure.mjs", `
    import { readFileSync } from "node:fs";
    for (const path of ["public/sitemap.xml", "public/news-sitemap.xml"]) {
      if (readFileSync(path, "utf8") !== "final headshots") throw Error("stale sitemap");
    }
  `);
  git("init", "-q");
  execFileSync(process.execPath, [stage], { cwd: root });
  for (const path of ["public/sitemap.xml", "public/news-sitemap.xml"]) {
    assert.equal(git("show", `:${path}`), "final headshots");
  }
});
