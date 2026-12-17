import { describe, expect, it } from "vitest";
import { attributionHtml, iframeEmbedSnippet, scriptEmbedSnippet } from "../lib/embedSnippets";

describe("embed snippets", () => {
  it("includes a copyable script, the widget id, and an attribution link", () => {
    const script = scriptEmbedSnippet("pulse", "light", "medium");
    expect(script).toContain('data-hoops-intel="pulse"');
    expect(script).toContain('data-theme="light"');
    expect(script).toContain("https://hoopsintel.net/embed.js");
    expect(script).toContain(attributionHtml());
    expect(script).toContain('href="https://hoopsintel.net"');
  });

  it("sizes the iframe from the widget and keeps the same credit link", () => {
    const iframe = iframeEmbedSnippet("ticker", "dark", "large", "Hoops Intel Score ticker");
    expect(iframe).toContain('src="https://hoopsintel.net/embed/ticker?theme=dark&size=large"');
    expect(iframe).toContain('width="640"');
    expect(iframe).toContain('height="48"');
    expect(iframe).toContain('title="Hoops Intel Score ticker"');
    expect(iframe).toContain(attributionHtml());
  });
});
