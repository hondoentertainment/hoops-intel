import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { applyCompareShareHtml, hasCompareShareQuery } from "../lib/compareShareHtml";

const shell = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "../../index.html"), "utf8");

describe("compare share HTML injection", () => {
  it("writes pairing OG tags into the HTML crawlers receive", () => {
    const html = applyCompareShareHtml(shell, "/tools/compare", "?a=luka-doncic&b=shai-gilgeous-alexander");
    expect(html).toContain("<title>Luka Dončić vs Shai Gilgeous-Alexander Season Stats | Hoops Intel</title>");
    expect(html).toContain('property="og:image" content="https://hoopsintel.net/api/og?type=compare&amp;a=luka-doncic&amp;b=shai-gilgeous-alexander"');
    expect(html).toContain('property="og:image:type" content="image/png"');
    expect(html).toContain('name="twitter:image" content="https://hoopsintel.net/api/og?type=compare&amp;a=luka-doncic&amp;b=shai-gilgeous-alexander"');
    expect(html).toContain('property="og:url" content="https://hoopsintel.net/tools/compare?a=luka-doncic&amp;b=shai-gilgeous-alexander"');
    expect(html).toContain('rel="canonical" href="https://hoopsintel.net/tools/compare?a=luka-doncic&amp;b=shai-gilgeous-alexander"');
    expect(hasCompareShareQuery("?a=luka-doncic&b=shai-gilgeous-alexander")).toBe(true);
    expect(hasCompareShareQuery("")).toBe(false);
  });

  it("keeps the hub card when a pairing slug is missing", () => {
    const html = applyCompareShareHtml(shell, "/tools/compare", "?a=luka-doncic");
    expect(html).toContain("<title>Compare NBA Season Stats | Hoops Intel</title>");
    expect(html).toContain('property="og:image" content="https://hoopsintel.net/api/og?type=compare"');
    expect(html).toContain('rel="canonical" href="https://hoopsintel.net/tools/compare"');
  });
});
