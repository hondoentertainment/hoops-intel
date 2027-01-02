import { describe, expect, it } from "vitest";
import { tabbarFoldExtra } from "../lib/mobileTabbarFold";

describe("tabbarFoldExtra", () => {
  it("returns the inset that drops a half-visible score row below the fold", () => {
    expect(
      tabbarFoldExtra(724, [
        { top: 651, bottom: 699, width: 343, height: 48 },
        { top: 700, bottom: 748, width: 343, height: 48 },
      ]),
    ).toBe(24);
  });

  it("leaves the fold alone when every control already clears it", () => {
    expect(
      tabbarFoldExtra(724, [
        { top: 651, bottom: 699, width: 343, height: 48 },
        { top: 749, bottom: 797, width: 343, height: 48 },
      ]),
    ).toBe(0);
  });
});
