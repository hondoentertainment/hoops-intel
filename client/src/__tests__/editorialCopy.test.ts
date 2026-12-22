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
    expect(framed.length).toBeLessThanOrEqual(HOMEPAGE_DEK_MAX + 1);
    expect(narrative.subhead.startsWith(framed.replace(/\.$/, "")) || narrative.subhead.startsWith(framed)).toBe(true);
  });

  it("ends a trimmed dek on a complete sentence or punctuated clause", () => {
    const framed = frameHomepageDek(narrative.subhead);
    expect(framed).toMatch(/[.!?]$/);
    expect(framed).not.toMatch(/\b(?:points|rebounds|assists|steals|blocks)$/i);
    expect(framed).not.toMatch(/,\s*$/);

    const midList =
      "Giannis Antetokounmpo authored a dominant two-way performance with 33 points, 10 rebounds, 6 assists, 3 steals, and 6 blocks as Miami dismantled Sacramento 119-107 at Kaseya Center, while Shai Gilgeous-Alexander scored 34.";
    const framedList = frameHomepageDek(midList);
    expect(framedList).toMatch(/[.!?]$/);
    expect(framedList.endsWith("3 steals")).toBe(false);
    expect(framedList.endsWith("3 steals.")).toBe(false);
  });

  it("keeps player initials and suffixes when the dek is already inside budget", () => {
    expect(frameHomepageDek("P.J. Washington scored 30 points as Dallas beat Denver.")).toBe(
      "P.J. Washington scored 30 points as Dallas beat Denver.",
    );
    expect(frameHomepageDek("Tim Hardaway Jr. scored 25 points as Denver beat Dallas.")).toBe(
      "Tim Hardaway Jr. scored 25 points as Denver beat Dallas.",
    );
  });

  it("does not treat initials or Jr. as the end of an overlong dek", () => {
    const pj =
      "P.J. Washington scored 30 points as Dallas beat Denver, while Nikola Jokic posted 28 points, 12 rebounds, and 9 assists in a road win at Minnesota that kept the Nuggets in the West race.";
    const jr =
      "Tim Hardaway Jr. scored 25 points as Denver beat Dallas, while Nikola Jokic posted 28 points, 12 rebounds, and 9 assists in a road win at Minnesota that kept the Nuggets in the West race.";
    expect(pj.length).toBeGreaterThan(HOMEPAGE_DEK_MAX);
    expect(jr.length).toBeGreaterThan(HOMEPAGE_DEK_MAX);

    const framedPj = frameHomepageDek(pj);
    const framedJr = frameHomepageDek(jr);
    expect(framedPj.startsWith("P.J. Washington")).toBe(true);
    expect(framedJr.startsWith("Tim Hardaway Jr.")).toBe(true);
    expect(framedPj).not.toBe("P.J.");
    expect(framedJr).not.toBe("Tim Hardaway Jr.");
    expect(framedPj).toMatch(/[.!?]$/);
    expect(framedJr).toMatch(/[.!?]$/);
  });
});
