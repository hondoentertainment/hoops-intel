import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "fs";
import { tmpdir } from "os";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { repairModelModule } from "../lib/pulse-export-parse.mjs";
import { validateOutput } from "../lib/validate-output.mjs";
import { writeGeneratedFile } from "../lib/write-generated-file.mjs";
import { normalizeSentimentSource } from "../lib/normalize-sentiment.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

const WATCH_GUIDE_STRAY = `export const watchGuideData = {
  games: [
    {
      homeRecord: "3-16"
      ", "
      time: "11/27 - 9:30 PM EST",
      storyline: "Jokic called it a "statement" win",
    },
  ],
};
`;

const WATCH_GUIDE_SPLIT = `export const watchGuideData = {
  games: [
    {
      storyline: "some text that ends"
      ", "
      "rest of the sentence",
    },
  ],
};
`;

const SENTIMENT_INNER_QUOTE = `export interface PlayerSentiment {
  player: string;
  team: string;
  sentiment: "positive" | "negative" | "mixed" | "neutral";
  score: number;
  mentions: number;
  topTake: string;
  narrativeArc: string;
}

export interface TeamSentiment {
  team: string;
  teamFull: string;
  sentiment: "positive" | "negative" | "mixed" | "neutral";
  score: number;
  buzzWords: string[];
  narrativeSummary: string;
}

export const sentimentData = {
  playerSentiments: [
    {
      player: "A",
      team: "TST",
      sentiment: "positive",
      score: 1,
      mentions: 2,
      topTake: "He said "wow" tonight",
      narrativeArc: "arc",
    },
  ],
  teamSentiments: [
    {
      team: "TST",
      teamFull: "Test",
      sentiment: "neutral",
      score: 0,
      buzzWords: ["x"],
      narrativeSummary: "ok",
    },
  ],
};
`;

async function syntaxOf(name, source) {
  const dir = mkdtempSync(join(tmpdir(), "midday-guard-"));
  const file = join(dir, name);
  writeFileSync(file, source, "utf8");
  return validateOutput(file);
}

test("watch-guide stray comma-string is the Nov 25 esbuild error and repairs", async () => {
  const broken = await syntaxOf("watchGuideData.ts", WATCH_GUIDE_STRAY);
  assert.equal(broken.ok, false);
  assert.match(broken.reason, /Expected "\}" but found "\\", \\""/);

  const repaired = repairModelModule(WATCH_GUIDE_STRAY);
  assert.match(repaired, /homeRecord: "3-16",/);
  assert.match(repaired, /storyline: "Jokic called it a \\"statement\\" win",/);
  assert.doesNotMatch(repaired, /^[ \t]*",[ \t]*"[ \t]*$/m);
  const fixed = await syntaxOf("watchGuideData.ts", repaired);
  assert.equal(fixed.ok, true, fixed.reason);
});

test("watch-guide split string fragments join into one literal", async () => {
  const repaired = repairModelModule("```typescript\n" + WATCH_GUIDE_SPLIT + "\n```\nHope this helps.");
  assert.match(repaired, /storyline: "some text that ends, rest of the sentence",/);
  const fixed = await syntaxOf("watchGuideData.ts", repaired);
  assert.equal(fixed.ok, true, fixed.reason);
});

test("sentiment inner quotes normalize instead of throwing an unclosed bracket", () => {
  assert.throws(() => normalizeSentimentSource(SENTIMENT_INNER_QUOTE), /wow/);
  const repaired = repairModelModule(SENTIMENT_INNER_QUOTE);
  const data = normalizeSentimentSource(repaired);
  assert.match(data, /topTake: "He said \\"wow\\" tonight",/);
  assert.doesNotThrow(() => normalizeSentimentSource(repaired));
});

test("an odd inner quote that uncloses the sentiment module is repaired in place", () => {
  const src = SENTIMENT_INNER_QUOTE.replace(
    'topTake: "He said "wow" tonight"',
    'topTake: "He said "wow tonight"',
  );
  assert.throws(() => normalizeSentimentSource(src), /unclosed bracket/);
  const repaired = normalizeSentimentSource(repairModelModule(src));
  assert.match(repaired, /narrativeArc: "arc"/);
  assert.match(repaired, /topTake: "He said \\"wow tonight"/);
});

test("repair leaves the committed sentiment and watch-guide modules unchanged", () => {
  for (const rel of ["client/src/lib/sentimentData.ts", "client/src/lib/watchGuideData.ts"]) {
    const src = readFileSync(join(ROOT, rel), "utf8");
    assert.equal(repairModelModule(src), src.endsWith("\n") ? src : `${src}\n`);
  }
});

test("invalid or empty generator output restores the previous file", async () => {
  const dir = mkdtempSync(join(tmpdir(), "midday-write-"));
  const file = join(dir, "sentimentData.ts");
  const previous = "export const sentimentData = { ok: true };\n";
  writeFileSync(file, previous, "utf8");

  const stub = await writeGeneratedFile(file, "export const sentimentData = {", { retries: 2 });
  assert.equal(stub.ok, false);
  assert.equal(readFileSync(file, "utf8"), previous);

  const thrown = await writeGeneratedFile(
    file,
    () => {
      throw new Error("sentiment normalizer: unclosed bracket");
    },
    { retries: 2 },
  );
  assert.equal(thrown.ok, false);
  assert.match(thrown.reason, /unclosed bracket/);
  assert.equal(readFileSync(file, "utf8"), previous);

  const empty = await writeGeneratedFile(file, "   ", { retries: 1 });
  assert.equal(empty.ok, false);
  assert.match(empty.reason, /empty generator output/);
  assert.equal(readFileSync(file, "utf8"), previous);
});

test("a generator with no previous file does not leave the invalid draft", async () => {
  const dir = mkdtempSync(join(tmpdir(), "midday-write-"));
  const file = join(dir, "missing.ts");
  const result = await writeGeneratedFile(file, "export const sentimentData = {", { retries: 1 });
  assert.equal(result.ok, false);
  assert.equal(existsSync(file), false);
});

test("sentiment and watch-guide generators repair before they write", () => {
  const daily = readFileSync(join(ROOT, "scripts/generate-sentiment-daily.mjs"), "utf8");
  const fallback = readFileSync(join(ROOT, "scripts/generate-sentiment.mjs"), "utf8");
  const guide = readFileSync(join(ROOT, "scripts/generate-watch-guide.mjs"), "utf8");
  const stage = readFileSync(join(ROOT, "scripts/stage-midday-refresh.mjs"), "utf8");

  assert.match(daily, /normalizeSentimentSource\(repairModelModule\(/);
  assert.match(fallback, /normalizeSentimentSource\(repairModelModule\(/);
  assert.match(guide, /repairModelModule/);
  assert.match(guide, /writeGeneratedFile/);
  assert.doesNotMatch(daily, /return "export const sentimentData = \{"/);
  assert.ok(stage.indexOf("validateOutput") < stage.indexOf("git add"));
  assert.match(stage, /refusing to stage midday files/);
});
