import { describe, expect, it } from "vitest";
import { narrative } from "../lib/pulseData";
import {
  HOMEPAGE_DEK_MAX,
  HOMEPAGE_HEADLINE_MAX,
  frameHomepageDek,
  frameHomepageHeadline,
} from "../lib/editorialCopy";

describe("homepage copy budgets", () => {
  it("leaves short headlines and deks unchanged", () => {
    expect(frameHomepageHeadline("Giannis posts 33 as Miami rolls")).toBe("Giannis posts 33 as Miami rolls");
    expect(frameHomepageDek("Miami won at home.")).toBe("Miami won at home.");
  });

  it("frames an overlong slate headline at a clause already in the edition", () => {
    const framed = frameHomepageHeadline(narrative.headline);
    expect(framed.length).toBeLessThanOrEqual(HOMEPAGE_HEADLINE_MAX);
    expect(narrative.headline.startsWith(framed)).toBe(true);
    expect(framed).not.toMatch(/,$/);
    expect(framed.split(" ").length).toBeGreaterThan(4);
  });

  it("frames an overlong dek from the first sentence without inventing words", () => {
    const framed = frameHomepageDek(narrative.subhead);
    expect(framed.length).toBeLessThanOrEqual(HOMEPAGE_DEK_MAX);
    expect(narrative.subhead.startsWith(framed.replace(/\.$/, "")) || narrative.subhead.startsWith(framed)).toBe(true);
  });
});
