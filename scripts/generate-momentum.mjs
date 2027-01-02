#!/usr/bin/env node
// generate-momentum.mjs — Daily Momentum Engine generator
// Fetches yesterday's NBA games from ESPN + calls Claude API to analyze momentum swings
// Run daily at 6am PST via GitHub Actions (after generate-edition.mjs)
//
// Usage:
//   node scripts/generate-momentum.mjs

import { claudeGenerate } from "./lib/claude-client.mjs";
import { readFileSync, writeFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { toESPNDate, toDisplayDate, toISODate } from "./lib/daily-dates.mjs";
import { writeGeneratedFile } from "./lib/write-generated-file.mjs";
import { isNbaFranchiseAbbrev, canonicalNbaAbbrev } from "./lib/content-quality-constants.mjs";
import { extractExportLiteral } from "./lib/pulse-export-parse.mjs";
import {
  filterMomentumAgainstFinals,
  resolveOfficialFinals,
  serializeMomentumModule,
  unavailableMomentum,
} from "./lib/momentum-integrity.mjs";
import {
  deriveMomentumFromPlayByPlay,
  parseEspnEventIndex,
} from "./lib/momentum-from-pbp.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ROOT = join(__dirname, "..");

// ── ESPN scoreboard API ────────────────────────────────────

async function fetchESPN(espnDate) {
  const url = `https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard?dates=${espnDate}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`ESPN API ${url} returned ${res.status}`);
  return res.json();
}

// 8K truncated mid-string on a 12-game slate (2026-10-17 #465). Retry at
// 16K like history/sentiment rather than committing a cut-off file.
const MOMENTUM_MAX_TOKENS = 16384;

export function parseMomentumGames(espnData) {
  return (espnData.events || [])
    .map((e) => {
      const comp = e.competitions?.[0];
      if (!comp) return null;
      const home = comp.competitors.find((c) => c.homeAway === "home");
      const away = comp.competitors.find((c) => c.homeAway === "away");
      const done = comp.status?.type?.completed ?? false;

      const leaders = (comp.leaders || []).map((l) => ({
        category: l.name,
        player: l.leaders?.[0]?.athlete?.displayName ?? "",
        team: canonicalNbaAbbrev(l.leaders?.[0]?.team?.abbreviation ?? ""),
        value: l.leaders?.[0]?.displayValue ?? "",
      }));

      return {
        eventId: String(e.id ?? ""),
        status: done ? "final" : "scheduled",
        homeTeam: canonicalNbaAbbrev(home?.team?.abbreviation ?? ""),
        homeTeamFull: home?.team?.displayName ?? "",
        homeRecord: home?.records?.[0]?.summary ?? "",
        homeScore: done ? parseInt(home?.score ?? "0") : null,
        awayTeam: canonicalNbaAbbrev(away?.team?.abbreviation ?? ""),
        awayTeamFull: away?.team?.displayName ?? "",
        awayRecord: away?.records?.[0]?.summary ?? "",
        awayScore: done ? parseInt(away?.score ?? "0") : null,
        time: comp.status?.type?.shortDetail ?? "",
        venue: comp.venue?.fullName ?? "",
        leaders,
      };
    })
    .filter(
      (g) =>
        g &&
        isNbaFranchiseAbbrev(g.homeTeam) &&
        isNbaFranchiseAbbrev(g.awayTeam) &&
        g.homeTeam !== g.awayTeam,
    );
}

function readPulseGameResults() {
  const pulseDataPath = join(ROOT, "client", "src", "lib", "pulseData.ts");
  try {
    const raw = readFileSync(pulseDataPath, "utf8");
    return extractExportLiteral(raw, "gameResults");
  } catch (err) {
    console.warn("⚠  Could not read pulseData.ts gameResults:", err.message);
    return null;
  }
}

function readPulseContext() {
  const pulseDataPath = join(ROOT, "client", "src", "lib", "pulseData.ts");
  try {
    const raw = readFileSync(pulseDataPath, "utf8");
    const match = raw.match(/export const gameResults\s*=\s*(\[[\s\S]*?\]);/);
    if (match) {
      return `Current game results:\n${match[1]}`;
    }
    return raw.slice(0, 4000);
  } catch (err) {
    console.warn("⚠  Could not read pulseData.ts:", err.message);
    return "(pulseData.ts not available)";
  }
}

function writeMomentumFile(outPath, data) {
  writeFileSync(outPath, serializeMomentumModule(data), "utf8");
}

// ── Claude prompt ───────────────────────────────────────────

function buildPrompt(slateDisplayDate, slateEspnDate, pulseContext, gamesJson) {
  return `You are the Hoops Intel AI analyst. Generate the daily Momentum Engine data — analyzing momentum swings, clutch plays, and game narratives for last night's NBA games.

Context — current game results from pulseData.ts:
${pulseContext}

ESPN game data:
${gamesJson}

Date for this analysis (the night the games were played): ${slateDisplayDate}
Slate ESPN date stamp for every gameId: ${slateEspnDate}

Return ONLY a valid TypeScript module with this exact structure — no markdown fences, no commentary, just the TypeScript:

// Momentum Engine — Real-time narrative momentum shifts
// Last updated: ${slateDisplayDate}
// Live at: https://hoopsintel.net/momentum

export interface MomentumSwing {
  gameId: string;
  teams: { home: string; away: string };
  finalScore: { home: number; away: number };
  swings: {
    quarter: string;
    timestamp: string;
    description: string;
    runScore: string;
    momentum: "home" | "away";
    keyPlayer: string;
    impact: "game-changing" | "significant" | "notable";
  }[];
  clutchPlays: {
    player: string;
    team: string;
    description: string;
    timeRemaining: string;
    winProbabilityShift: number;
  }[];
  narrative: string;
}

export interface MomentumData {
  generatedDate: string;
  date: string;
  games: MomentumSwing[];
  gameOfTheNight: string;
  topClutchPerformer: { player: string; team: string; clutchRating: number; description: string };
}

export const momentumData: MomentumData = {
  generatedDate: "${toISODate(0)}",
  date: "${slateDisplayDate}",
  gameOfTheNight: "...", // gameId of the most dramatic game
  topClutchPerformer: { ... },
  games: [
    // One MomentumSwing per official final on this slate
    // Each game should have 2-5 momentum swings
    // Close games should have more clutch plays
    // Blowouts should have fewer swings but note the key run that broke it open
  ],
};

Rules:
- gameId format: "AWAY-HOME-YYYYMMDD" using ${slateEspnDate} (e.g., "LAL-HOU-${slateEspnDate}")
- teams.home, teams.away, and finalScore MUST match the ESPN/desk finals exactly, including the winner
- Use NBA-standard abbreviations: NYK not NY, SAS not SA, GSW not GS, NOP not NO, WAS not WSH, BRK not BKN, UTA not UTAH
- Do not invent games, scores, or matchups that are not in the ESPN game data
- Each game needs 2-5 realistic momentum swings based on score progression
- Clutch plays: only for close games (within 10 points in final 5 minutes)
- winProbabilityShift: positive = favors the winning team, negative = favors the losing team
- clutchRating: 0-100 scale for the top clutch performer
- Narratives should be vivid, editorial, 2-4 sentences
- On a large slate keep swings to 2-3 per game so the file is complete
- The TypeScript must be syntactically valid and importable
- The file MUST end with a closing \`};\` for export const momentumData`;
}

function parseGeneratedMomentum(fileText) {
  return extractExportLiteral(fileText, "momentumData");
}

// ── Main ────────────────────────────────────────────────────

async function main() {
  const slateDisplayDate = toDisplayDate(-1);
  const slateEspnDate = toESPNDate(-1);
  const generatedDate = toISODate(0);
  const outPath = join(ROOT, "client", "src", "lib", "momentumData.ts");

  console.log("🏀 Hoops Intel — Momentum Engine Generator");
  console.log(`   Slate:     ${slateDisplayDate} (${slateEspnDate})`);
  console.log(`   Generated: ${generatedDate}`);
  console.log("");

  console.log("📡 Fetching ESPN scoreboard data...");
  let espnGames = null;
  let espnEvents = [];
  let espnError = null;
  try {
    const espnData = await fetchESPN(slateEspnDate);
    espnGames = parseMomentumGames(espnData);
    espnEvents = parseEspnEventIndex(espnData);
  } catch (err) {
    espnError = err.message;
    console.error("❌ ESPN fetch error:", err.message);
  }

  const gameResults = readPulseGameResults();
  const official = resolveOfficialFinals({
    espnGames,
    gameResults,
    slateEspnDate,
    espnError,
  });

  if (!official.ok) {
    console.error(`❌ Fail closed: ${official.reason}. Leaving previous momentumData.ts unchanged.`);
    process.exit(1);
  }

  console.log(`   Verified ${official.finals.length} finals via ${official.source}`);

  if (official.finals.length === 0) {
    writeMomentumFile(
      outPath,
      unavailableMomentum({
        generatedDate,
        slateEspnDate,
        reason: "Momentum unavailable for this slate.",
      }),
    );
    console.log("⚠  No completed games on this slate. Wrote unavailable momentum state.");
    process.exit(0);
  }

  const ciFast = process.env.HOOPS_CI_FAST === "1" || process.env.HOOPS_CI_FAST === "true";
  const deterministicOnly =
    ciFast ||
    process.env.HOOPS_MOMENTUM_PBP === "1" ||
    !process.env.ANTHROPIC_API_KEY?.trim();

  async function writePlayByPlayFallback(reason) {
    console.log(`📐 Deriving momentum from ESPN play-by-play (${reason})...`);
    const previous = readFileSync(outPath, "utf8");
    const derived = await deriveMomentumFromPlayByPlay({
      finals: official.finals,
      espnEvents,
      slateEspnDate,
      generatedDate,
      displayDate: slateDisplayDate,
    });
    const filtered = filterMomentumAgainstFinals(derived, official.finals, {
      generatedDate,
      slateEspnDate,
    });
    if (
      derived.incomplete ||
      filtered.unavailable ||
      filtered.games.length !== official.finals.length
    ) {
      writeFileSync(outPath, previous, "utf8");
      console.error(
        `❌ Play-by-play did not cover every official final${
          derived.missing?.length ? ` (${derived.missing.join(", ")})` : ""
        }. Leaving previous momentumData.ts unchanged.`,
      );
      process.exit(1);
    }
    writeMomentumFile(outPath, filtered);
    console.log(`✅ Momentum Engine data written from play-by-play: ${outPath} (${filtered.games.length} verified games)`);
    return true;
  }

  if (deterministicOnly) {
    await writePlayByPlayFallback(ciFast ? "CI fast path skips the model" : "deterministic play-by-play requested");
    return;
  }

  const pulseContext = readPulseContext();
  console.log("📊 Loaded pulseData.ts context");

  const prompt = buildPrompt(
    slateDisplayDate,
    slateEspnDate,
    pulseContext,
    JSON.stringify(official.finals, null, 2),
  );

  async function generateOnce(attempt) {
    console.log(`🤖 Calling Claude (max_tokens=${MOMENTUM_MAX_TOKENS}, attempt ${attempt}/2)...`);
    const message = await claudeGenerate("momentum", {
      max_tokens: MOMENTUM_MAX_TOKENS,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    if (message.stop_reason === "max_tokens") {
      console.warn("⚠ Claude output was truncated (hit max_tokens)");
    }

    const block = message.content.find((b) => b.type === "text");
    if (!block) throw new Error("No text block in Claude response");
    return block.text
      .replace(/^```(?:typescript|ts)?\n?/m, "")
      .replace(/\n?```$/m, "")
      .trim();
  }

  const previous = readFileSync(outPath, "utf8");
  let filtered = null;
  try {
    const result = await writeGeneratedFile(outPath, generateOnce, { retries: 2 });
    if (!result.ok) {
      throw new Error(`momentumData.ts failed validation: ${result.reason}`);
    }

    let parsed;
    try {
      parsed = parseGeneratedMomentum(readFileSync(outPath, "utf8"));
    } catch (err) {
      writeFileSync(outPath, previous, "utf8");
      throw new Error(`momentumData.ts could not be parsed for finals check: ${err.message}`);
    }

    filtered = filterMomentumAgainstFinals(parsed, official.finals, {
      generatedDate,
      slateEspnDate,
    });

    if (filtered.dropped?.length) {
      console.warn(
        `⚠ Dropped ${filtered.dropped.length} momentum game(s) that did not match official finals: ${filtered.dropped
          .map((game) => game.gameId)
          .join(", ")}`,
      );
    }
  } catch (err) {
    writeFileSync(outPath, previous, "utf8");
    console.warn(`⚠ Model momentum failed: ${err.message}`);
  }

  if (!filtered || filtered.unavailable || filtered.games.length === 0) {
    await writePlayByPlayFallback("no verified model games for this slate");
    return;
  }

  writeMomentumFile(outPath, filtered);
  console.log(`✅ Momentum Engine data written to: ${outPath} (${filtered.games.length} verified games)`);
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  main().catch((err) => {
    console.error("Fatal error:", err);
    process.exit(1);
  });
}
