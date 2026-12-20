// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import middleware from "../../../middleware";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("compare share middleware", () => {
  it("returns pairing OG tags in the HTML response for crawlers", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("<html><head><title>Compare NBA Season Stats | Hoops Intel</title><meta property=\"og:image\" content=\"https://hoopsintel.net/og/desk.png\" /><meta property=\"og:image:type\" content=\"image/png\" /><meta name=\"twitter:image\" content=\"https://hoopsintel.net/og/desk.png\" /><link rel=\"canonical\" href=\"https://hoopsintel.net/tools/compare\" /></head><body>hub</body></html>", { status: 200 })),
    );
    const res = await middleware(new Request("https://hoopsintel.net/tools/compare?a=luka-doncic&b=shai-gilgeous-alexander"));
    expect(res).toBeInstanceOf(Response);
    const html = await res!.text();
    expect(html).toContain("Luka Dončić vs Shai Gilgeous-Alexander Season Stats");
    expect(html).toContain("https://hoopsintel.net/api/og?type=compare&amp;a=luka-doncic&amp;b=shai-gilgeous-alexander");
    expect(html).toContain("hub");
  });

  it("leaves the hub request on the static prerender path", async () => {
    const res = await middleware(new Request("https://hoopsintel.net/tools/compare"));
    expect(res).toBeUndefined();
  });
});
