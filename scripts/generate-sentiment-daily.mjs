#!/usr/bin/env node
// generate-sentiment-daily.mjs — Daily NBA Social Sentiment Pulse generator
// Reads current pulseData.ts for context + calls Claude API to generate sentiment analysis
// Run daily at 5:30am PST via GitHub Actions

import Anthropic from "@anthropic-ai/sdk";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { normalizeSentimentSource } from "./lib/normalize-sentiment.mjs";
import { repairModelModule } from "./lib/pulse-export-parse.mjs";
import { writeGeneratedFile } from "./lib/write-generated-file.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ROOT = join(__dirname, "..");

// ── Date helpers ───────────────────────────────────────────
function toDisplayDate(daysOffset = 0) {
  const d = new Date();
  const la = new Date(d.toLocaleString("en-US", { timeZone: "America/Los_Angeles" }));
  la.setDate(la.getDate() + daysOffset);
  return la.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

// ── Main ──────────────────────────────────────────────────
async function main() {
  const client = new Anthropic(); // reads ANTHROPIC_API_KEY from env

  const editionDate = toDisplayDate(0);

  console.log(`📊 Generating Sentiment Pulse for ${editionDate}`);

  // Read context files
  const currentPulse = readFileSync(join(ROOT, "client/src/lib/pulseData.ts"), "utf8");
  const currentSentiment = (() => {
    try {
      return readFileSync(join(ROOT, "client/src/lib/sentimentData.ts"), "utf8");
    } catch {
      return "// No existing sentiment data";
    }
  })();

  const outPath = join(ROOT, "client/src/lib/sentimentData.ts");

  async function generateOnce() {
    console.log("🤖 Calling Claude API to generate sentiment analysis...");
    const prompt = `You are the social media analyst for Hoops Intel (hoopsintel.net), an NBA intelligence dashboard. Generate today's complete sentimentData.ts TypeScript file with social sentiment analysis.

## Edition Info
- Date: ${editionDate}

## Current pulseData.ts (for game results, standings, and player context)
${currentPulse}

## Current sentimentData.ts (for format reference — follow this structure EXACTLY)
${currentSentiment}

## Instructions

Rewrite sentimentData.ts for ${editionDate}. Copy the interfaces and the exported object shape from the current file exactly. The normalizer rejects any other shape.

- Interfaces: SentimentTopic, TeamSentiment, PlayerSentiment, SentimentData
- export const sentimentData with generatedDate, displayDate, overallMood, topics (6-8), teamSentiments (8-10), playerSentiments (8-10), hottestTake, coldestTake
- PlayerSentiment entries use narrativeArc only. Do not emit narrativeSummary, teamFull, buzzWords, overallSentiment, or twitterScore on a player.
- TeamSentiment entries use narrativeSummary only. Do not emit narrativeArc on a team.
- sentiment is "positive" | "negative" | "mixed" | "neutral"
- String values use double quotes. Escape an inner double quote as \\". Never close a string on a quoted phrase, and never put a stray ", " line between properties.

### Voice & Tone
- Hot takes should sound like real Twitter/Reddit posts — opinionated, specific, slightly unhinged
- sampleTakes are short, punchy, and based on the pulse game results
- Team narrativeSummary should capture real fan frustrations or the bright spot
- Write with personality — this is social media analysis, not a box score

### Format
- Start with the comment header
- Export the interfaces exactly as shown in the current file
- One export const sentimentData object, valid TypeScript, closed with \`};\`

Output ONLY the complete TypeScript file. Start with the comment header. No markdown fences, no explanation. The file MUST end with a closing \`};\` for the exported sentimentData object.`;

    const msg = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 12000,
      messages: [{ role: "user", content: prompt }],
    });

    if (msg.stop_reason === "max_tokens") {
      console.warn("⚠ Claude output was truncated (hit max_tokens)");
    }
    const block = msg.content.find((part) => part.type === "text");
    const text = block?.text ?? "";
    if (!text.trim()) throw new Error("sentiment model returned an empty draft");
    // Repair quote bugs before normalizing. A shape error throws so the
    // writer retries and, if every attempt fails, restores the previous file
    // instead of leaving the empty stub that failed run 45710031768.
    return normalizeSentimentSource(repairModelModule(text));
  }

  const result = await writeGeneratedFile(outPath, generateOnce, { retries: 2 });
  if (!result.ok) {
    throw new Error(`sentimentData.ts failed validation: ${result.reason}`);
  }
  console.log("✓ sentimentData.ts written");
  console.log(`\n✅ Sentiment Pulse generated for ${editionDate}`);
}

main().catch((err) => {
  console.error("❌ Sentiment generation failed:", err);
  process.exit(1);
});
