import { readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { describe, expect, it } from "vitest";
import { morningBaselineOpener, verifiedExternalOpener } from "./sync-line-movement.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

describe("morning line opener baseline", () => {
  it("freezes the posted morning spread when no verified external opener exists", () => {
    expect(
      morningBaselineOpener(
        { spread: "LAL -6.5", openingSpread: "LAL -6.0" },
        { closingSpread: "LAL -6.5" },
      ),
    ).toBe("LAL -6.5");
    expect(verifiedExternalOpener({ closingSpread: "LAL -6.5" })).toBe("");
  });

  it("uses a verified external opener when the payload stored one", () => {
    expect(
      morningBaselineOpener(
        { spread: "LAL -6.5", openingSpread: "LAL -6.0" },
        { openingSpread: "LAL -5.5", closingSpread: "LAL -6.5" },
      ),
    ).toBe("LAL -5.5");
  });

  it("does not instruct the edition generator to invent a uniform half-point tick", () => {
    const src = readFileSync(join(ROOT, "scripts/generate-edition.mjs"), "utf8");
    expect(src).not.toMatch(/0\.5–1\.5/);
    expect(src).toMatch(/Set \*\*openingSpread\*\* equal to \*\*spread\*\*/);
    expect(src).toMatch(/opened at X and ticked to Y/);
  });
});
