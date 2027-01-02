#!/usr/bin/env node
// generate-edition.mjs — Daily NBA Pulse edition generator
// Fetches last night's NBA data from ESPN + calls Claude API to write the edition
// Run daily at 5am PST via GitHub Actions (.github/workflows/daily-update.yml)

import { claudeGenerate } from "./lib/claude-client.mjs";
import { readFileSync, writeFileSync, existsSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { toESPNDate, toISODate, toDisplayDate } from "./lib/daily-dates.mjs";
import { seasonMode, editionContextForMode, stampEditionContext, REGULAR_SEASON_OPEN_DAY } from "./lib/season-mode.mjs";
import { collectPulsePublicationErrors, stampPreviewGameIds } from "./lib/edition-date-alignment.mjs";
import { collectParseErrors, extractExportLiteral, repairPulseSource } from "./lib/pulse-export-parse.mjs";
import { resolveArchiveEntry, upsertArchiveEntry } from "./lib/archive-entry.mjs";
import { canonicalNbaAbbrev, dropNonNbaMatchupObjects, isNbaFranchiseAbbrev, stampCanonicalTeamAbbrevs } from "./lib/content-quality-constants.mjs";
import { attachOfficialBoxLines, collectEditionBoxErrors, gameResultBoxErrors, promptPlayerLine, slateStatLeaders, stampMissingGameResults, stampStatLeadersSource } from "./lib/edition-box-guard.mjs";
import { cupFinalTeamStandings, isNbaCupChampionship, regularSeasonCompetition, stampCupFinalStandings } from "./lib/cup-standings.mjs";
import { collectCommittedEditionGameErrors, gameRowsStructureErrors } from "./lib/edition-results-integrity.mjs";
import { correctEditionProse } from "./lib/edition-prose-guard.mjs";
import { collectHeadlineBudgetErrors } from "./lib/headline-budget.mjs";
import { stampUniqueInjuryUpdates } from "./lib/injury-feed.mjs";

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

function parseGames(espnData) {
  return (espnData.events || []).map((e) => {
    const comp = e.competitions[0];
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
      eventId: e.id ?? "",
      status: done ? "final" : "scheduled",
      competition: isNbaCupChampionship(comp) ? "NBA Cup Championship" : undefined,
      countsTowardRegularSeason: regularSeasonCompetition(comp, e.season?.type),
      seasonYear: e.season?.year,
      homeTeam: canonicalNbaAbbrev(home?.team?.abbreviation ?? ""),
      homeTeamFull: home?.team?.displayName ?? "",
      homeRecord: home?.records?.[0]?.summary ?? "",
      homeScore: done && home?.score != null && String(home.score).trim() !== "" ? Number(home.score) : null,
      awayTeam: canonicalNbaAbbrev(away?.team?.abbreviation ?? ""),
      awayTeamFull: away?.team?.displayName ?? "",
      awayRecord: away?.records?.[0]?.summary ?? "",
      awayScore: done && away?.score != null && String(away.score).trim() !== "" ? Number(away.score) : null,
      time: comp.status?.type?.shortDetail ?? "",
      venue: comp.venue?.fullName ?? "",
      tv: (comp.broadcasts || []).map((b) => b.names?.join(", ")).filter(Boolean).join(" / ") || "Local",
      leaders,
    };
  }).filter((g) => isNbaFranchiseAbbrev(g.homeTeam) && isNbaFranchiseAbbrev(g.awayTeam));
}

// ── Read current edition number ────────────────────────────
function getLastEditionNumber() {
  try {
    const pulse = readFileSync(join(ROOT, "client/src/lib/pulseData.ts"), "utf8");
    const m = pulse.match(/No\.\s*(\d+)/);
    return m ? parseInt(m[1]) : 62;
  } catch {
    return 62;
  }
}

// ── Main ──────────────────────────────────────────────────
async function main() {
  const yesterdayESPN = toESPNDate(-1);
  const todayESPN = toESPNDate(0);
  const editionDate = toDisplayDate(0);   // e.g. "March 7, 2026"
  const editionISO = toISODate(0);        // e.g. "2026-03-07"
  const editionNo = getLastEditionNumber() + 1;

  console.log(`📅 Generating Vol. 2026 · No. ${editionNo} — ${editionDate}`);

  // Fetch game data
  console.log(`🏀 Fetching ESPN data for ${yesterdayESPN} (results) and ${todayESPN} (schedule)...`);
  let yesterdayGames, todayGames;
  try {
    yesterdayGames = parseGames(await fetchESPN(yesterdayESPN));
    todayGames = parseGames(await fetchESPN(todayESPN));
  } catch (err) {
    console.error("ESPN fetch error:", err.message);
    process.exit(1);
  }

  const finalGames = yesterdayGames.filter((g) => g.status === "final");
  const scheduledGames = todayGames.filter((g) => g.status !== "final");
  const cupFinals = finalGames.filter((game) => game.competition === "NBA Cup Championship");
  const cupTeams = new Set(cupFinals.flatMap((game) => [game.homeTeam, game.awayTeam]));
  let confirmedCupStandings = {};
  if (cupTeams.size) {
    const year = cupFinals[0].seasonYear;
    if (!Number.isInteger(year)) throw new Error("ESPN did not supply the Cup finalists’ season year");
    const res = await fetch(`https://site.api.espn.com/apis/v2/sports/basketball/nba/standings?season=${year}&seasontype=2&type=0`);
    if (!res.ok) throw new Error(`ESPN regular-season standings unavailable: ${res.status}`);
    confirmedCupStandings = cupFinalTeamStandings(await res.json(), cupTeams);
  }

  console.log(`   Yesterday: ${finalGames.length} final games`);
  console.log(`   Tonight:   ${scheduledGames.length} scheduled games`);
  const offDayResults = finalGames.length === 0;

  // The scoreboard payload has no player leaders. Pull each final's box
  // before the model writes a line. An empty box aborts the run.
  if (!offDayResults) {
    try {
      await attachOfficialBoxLines(finalGames);
    } catch (err) {
      console.error("ESPN box score fetch failed:", err.message);
      process.exit(1);
    }
  }
  const promptFinals = finalGames.map((game) => ({
    ...game,
    gameId: `${game.awayTeam}-${game.homeTeam}-${yesterdayESPN}`,
    playerLines: (game.playerLines ?? []).map(promptPlayerLine),
  }));
  const boxLines = finalGames.flatMap((game) => game.playerLines ?? []);
  const officialLeaders = slateStatLeaders(boxLines);

  // Read reference files
  const schema = readFileSync(join(ROOT, "references/data-schema.md"), "utf8");
  const currentPulse = readFileSync(join(ROOT, "client/src/lib/pulseData.ts"), "utf8");

  // ── Detect playoff mode ──────────────────────────────────
  // If any final/scheduled game has a populated ESPN `series` object OR any
  // team in the slate has played a playoff game already, flip the context.
  const playoffIndicators = [...finalGames, ...scheduledGames].filter((g) => {
    const text = `${g.time ?? ""} ${g.venue ?? ""} ${g.tv ?? ""}`.toLowerCase();
    return text.includes("playoff") || text.includes("game 1") || text.includes("game 2") || text.includes("game 3") || text.includes("game 4") || text.includes("game 5") || text.includes("game 6") || text.includes("game 7");
  });
  let snapPlayoffs = false;
  let snapshotFinalsOnly = false;
  try {
    const pj = join(ROOT, ".daily-data/playoff-series.json");
    if (existsSync(pj)) {
      const j = JSON.parse(readFileSync(pj, "utf8"));
      const series = j.series ?? [];
      snapPlayoffs = series.length > 0;
      const rounds = series.map((s) => s.round).filter(Boolean);
      snapshotFinalsOnly = rounds.length > 0 && rounds.every((r) => r === "finals");
    }
  } catch {
    /* ignore */
  }
  const pubEnv = process.env.HOOPS_EDITION_DATE?.trim() || process.env.GENERATION_DATE?.trim();
  const pubDate =
    pubEnv && /^\d{4}-\d{2}-\d{2}$/.test(pubEnv)
      ? new Date(`${pubEnv}T12:00:00-08:00`)
      : new Date();
  const cal = seasonMode(pubDate);
  const calendarPlayoff = cal === "playoffs" || cal === "finals";
  const isPlayoffMode = calendarPlayoff || snapPlayoffs || playoffIndicators.length > 0;
  // Snapshot-detected postseason still wins over the calendar (schedule shifts),
  // otherwise the season window drives the context.
  const editionContext =
    cal === "finals" || snapshotFinalsOnly
      ? "finals"
      : isPlayoffMode
        ? "playoffs"
        : editionContextForMode(cal);
  if (isPlayoffMode) console.log("🏆 Playoff/finals mode — Pulse Index scopes to postseason context.");
  const playoffInstructions = isPlayoffMode
    ? `

## PLAYOFF MODE — CRITICAL OVERRIDES
- Pulse Index must ONLY include players on teams currently in the playoffs
- Weight last night's playoff performance heavily (game importance is the headline factor)
- Use playoff context in notes: "Game 2 swing performance", "elimination-game brilliance", "series-opener statement"
- Fantasy alerts should skip any player on an eliminated team
- Rookie Watch: only include rookies on active playoff rosters; drop the section entirely if empty
- Tonight's Games: describe each as a playoff matchup with series context (e.g. "BOS leads 2-0")
- Subtitle and narrative should lead with series-defining moments, not regular-season context
`
    : "";

  const seasonWindowInstructions =
    cal === "free-agency"
      ? `

## FREE AGENCY WINDOW (season-mode)
- Lead with signings, cap implications, and rotation fit — not regular-season win totals
- Tonight's Games: if the NBA slate is thin, pivot to market tiers + credible rumor framing (label speculation clearly)
`
      : cal === "summer-league"
        ? `

## SUMMER LEAGUE WINDOW (season-mode)
- Prioritize rookies, two-way standouts, and rotation auditions — label everything as Summer League context
- Avoid regular-season standings semantics; do not imply these games decide playoff seeding
`
        : cal === "preseason"
          ? `

## PRESEASON WINDOW (season-mode)
- September through October ${REGULAR_SEASON_OPEN_DAY - 1} is still PRESEASON. Opening night is October ${REGULAR_SEASON_OPEN_DAY}. Do NOT call the desk a regular season, and do NOT write editionContext "regular"
- Preseason games do not change standings. Copy eastStandings and westStandings from the current file unchanged — those are prior-season finals. Do NOT apply last night's exhibition results, and do NOT invent 0-0 or current-season records
- Do NOT invent scores, box scores, or injury reports that ESPN did not return
- If ESPN's tonight slate is empty: gamePreviews MUST be []; say plainly there are no NBA games tonight
- If ESPN's yesterday slate is empty: gameResults MUST be []
- Do NOT estimate spreads, openingSpread, or marketThesis when gamePreviews is empty
- Pulse Index ranks by camp and preseason stock — never by invented box scores
- Injury rows are last-known editorial context, not a fabricated availability wire
- Label speculation clearly
`
          : cal === "dead-period"
            ? `

## DEAD PERIOD WINDOW (season-mode)
- No games and few transactions — do NOT invent scores, standings movement, or breaking rumors
- Lead with roster-construction retrospectives, extension-eligibility math, schedule-release angles, and season-ahead projections
- Pulse Index ranks by offseason stock (contract status, role change, development arc), never by recent box scores
- Tonight's Games: state plainly that there is no NBA slate; point to evergreen desks instead of manufacturing a preview
- gameResults MUST be an empty array
- Credibility in this window comes from analysis, not news — label all speculation clearly
`
            : "";

  // ── Generate pulseData.ts ────────────────────────────────
  console.log("🤖 Calling Claude API to generate edition...");

  const pulsePrompt = `You are the editor of Hoops Intel (hoopsintel.net), a daily NBA intelligence dashboard with ESPN-meets-The-Athletic editorial voice. Generate today's complete pulseData.ts TypeScript file.

## Edition Info
- Publication date: ${editionDate}
- Edition ISO (archive id, trivia id, sitemap lastmod): ${editionISO}
- Tonight's gameId date stamp: ${todayESPN}
- Edition: Vol. 2026 · No. ${editionNo}
- Content covers games played YESTERDAY (${yesterdayESPN})
- **pulseEdition.editionContext** MUST be exactly: "${editionContext}" (one of "regular" | "playoffs" | "finals" | "draft" | "free-agency" | "summer-league" | "preseason" | "dead-period"). Copy the value verbatim — it is derived from the season calendar and drives the site's desk labelling.

## Yesterday's Game Results (${yesterdayESPN}) — ESPN API
Each final includes playerLines copied from the ESPN box score (name, team, PTS, REB, AST, STL, BLK, 3PM-3PA, +/-). Those counting stats are the only lines you may publish.
${JSON.stringify(promptFinals, null, 2)}
${officialLeaders.length ? `
## Official slate leaders — copy these into statLeaders
${officialLeaders.map((row) => `- ${row.category}: ${row.player} (${row.team}) ${row.value}`).join("\n")}
` : ""}
${offDayResults ? `
## OFF-DAY — no NBA games were played yesterday
- Section comment MUST be: \`// GAME RESULTS — No Games (${editionDate})\`
- \`export const gameResults = [];\` (empty array is required)
- Lead narrative/ticker with series context, injury updates, and tonight's schedule instead of recaps
` : ""}

${cupTeams.size ? `
## Verified regular-season standings for the Cup finalists
The NBA Cup Championship does not count toward regular-season records or player totals. Keep the final and its box score in the recap; label it the NBA Cup Championship. Use these verified records for standings, Pulse Index, and copy.
${JSON.stringify(confirmedCupStandings)}
` : ""}

## Tonight's Schedule (${todayESPN}) — ESPN API
${JSON.stringify(scheduledGames, null, 2)}

## Data Schema (follow EXACTLY)
${schema}

## Current pulseData.ts (for format reference and standings continuity)
${currentPulse}
${playoffInstructions}${seasonWindowInstructions}
## Instructions
1. Pick the night's best narrative — lead with the most dramatic/important game. narrative.headline MUST be 65–85 characters and one lead story; do not comma-chain three games into the H1. narrative.subhead MUST be 1–2 sentences and at most 240 characters. Put secondary games in the dek and body, not the headline.
2. gameResults MUST include every final game in Yesterday's Game Results, exactly one object per final, most significant first. Copy homeTeam, awayTeam, homeScore, awayScore, status and gameId from the official final orientation; NEVER reverse teams, repeat a matchup or provide any extra game. Do not publish a short list. topPerformer must be a player in that game's playerLines, and every PTS/REB/AST/STL/BLK/3PM number in topLine must equal that player's box line. Do not invent a counting stat, and do not name a scorer who is absent from playerLines. In recap and ticker text, points, rebounds, assists, threes made and attempted, who led the team or the game, and the final score must match that game's playerLines and ESPN score. Do not invent a made-attempt pair.
3. Write crisp, sharp copy — not a box score recitation; actual insights
4. Pulse Index: rank the top 10 performers editorially, not just by points. Players must be unique — never repeat a name to fill a rank. keyStats must be that player's own playerLines row. The note and rationale must be about that player, not a different one. For each player, add a \`rationale\` field: a single sentence explaining specifically why this player deserves their exact rank position relative to the players ranked just above and below them. statLeaders must be the slate high in playerLines for that category; a tie may name either player, and the value must equal the box.
5. Report spreads and totals for tonight's games when the snapshot has them. If a number is missing, a reasonable estimate is allowed and marketThesis must say it is an estimate. For each gamePreviews row include **openingSpread** and **spread** (the posted board number). Set **openingSpread** equal to **spread** unless the morning data snapshot actually contains a distinct opening line for that game. Never invent a half-point tick, a synthetic opener, or a uniform offset across the slate. Never omit openingSpread on playoff or featured slates. Add **marketThesis** (1–2 sentences of market context). When openingSpread equals spread, write marketThesis strictly around what the posted number reflects (injury, rest, pace, or rotation) and do not claim the line "opened at X and ticked to Y". Describe a move only when the snapshot itself shows a distinct opener. Hoops Intel never gives betting picks. marketThesis explains the number. It must not tell the reader to bet a side, a total, or a prop. Do not write "sharp money", "sharps", "fade", "best bet", "lock", "take the over", "take the under", "lay the number", "cover", or "backing". **prediction** is a straight-up game read for the desk and Pick 'Em: who is likely to win the game, and why. It is a basketball projection, not a point spread.
6. Standings: export as TWO separate arrays — \`export const eastStandings = [...]\` and \`export const westStandings = [...]\`, then \`export const standings = [...eastStandings, ...westStandings];\`. In the regular season, apply only results with countsTowardRegularSeason=true; earlier Cup rounds count. Never add the Cup final to a regular-season record, streak or player total. Before opening night (preseason), copy the prior-season finals through unchanged — do not invent current-season records.
7. Conversation read: write 6 clearly synthetic, paraphrased conversation summaries. Do NOT impersonate real journalists, invent direct quotes, or attribute reporting. Use author/outlet fields only as broad source-category labels such as "Hoops Intel Desk" / "Generated conversation read".
8. Keep all TypeScript exports exactly matching the schema — no extra fields, no missing ones
9. Format: single-line objects per export (no line breaks inside object literals) to match the existing style. Every export statement MUST end with a semicolon before the next \`export const\` — a missing semicolon fails the build.
10. Also generate a "This Day in NBA History" fact for ${editionDate}. Format as: export const historyFact = {year:YYYY,fact:"1-2 sentence historical fact about this date in NBA history.",players:["Player Name"]};
11. Also generate a Hoops IQ quiz with exactly 5 questions. Format as: export const hoopsIQ = {questions:[{question:"...",options:["A. ...", "B. ...", "C. ...", "D. ..."],answer:"B",explanation:"1-sentence explanation.",difficulty:"easy"}]};
12. Also generate a daily trivia question. Format as: export const triviaQuestion = {id:"${editionISO}",question:"...",options:["opt1","opt2","opt3","opt4"],correctIndex:N,explanation:"...",difficulty:"medium"};
13. CRITICAL: Keep injury impact field SHORT — use only "high", "medium", or "low" (not long sentences). Keep conversation summaries to 2-3 sentences max and do not wrap them in quotation marks. Keep recap text concise. The file MUST stay under 15000 tokens total.
14. CRITICAL — team abbreviations MUST be exactly one of: ATL, BOS, BRK, CHA, CHI, CLE, DAL, DEN, DET, GSW, HOU, IND, LAC, LAL, MEM, MIA, MIL, MIN, NOP, NYK, OKC, ORL, PHI, PHX, POR, SAC, SAS, TOR, UTA, WAS. NEVER use "NY" (use "NYK"), "SA" (use "SAS"), "BKN" (use "BRK"), "NO" (use "NOP"), "GS" (use "GSW"), or "WSH" (use "WAS"). NEVER use non-NBA clubs such as LON (London Lions). Omit exhibition games against non-NBA opponents from gamePreviews and gameResults. Anything else will fail validation.
15. CRITICAL — injury status field MUST be exactly one of (case sensitive): "Out", "Day-to-Day", "Questionable", "Probable", "Doubtful". Never lowercase.
16. CRITICAL — every \`{\` must be matched by \`}\` and every \`[\` must be matched by \`]\` in every export. Special attention to the \`narrative.body\` array — it MUST be wrapped in \`[\` and \`]\` and end with \`]}\` before the trailing semicolon.
17. CRITICAL — pulseEdition.date MUST be exactly "${editionDate}". Do not use tomorrow's date, yesterday's date, or the next morning's paper date. The archive id and trivia id use ${editionISO}.
18. CRITICAL — every gamePreviews object MUST include gameId "AWAY-HOME-${todayESPN}" (away team, home team, tonight's ESPN date). gameResults gameIds use yesterday (${yesterdayESPN}), not tonight.
19. CRITICAL — Michael Malone was fired as Denver's head coach in April 2025. Never attribute Denver's bench, minutes, rotations, or a Nuggets game to Malone. Karl Malone and Moses Malone may appear only with those first names, in a historical context.
20. CRITICAL — injuryUpdates must list each player once. Match on normalized name plus team. If yesterday's file already has that player, replace the old row with the most specific and most recent note. Never append a second row for the same player.

Output ONLY the complete TypeScript file. Start with the comment header. No markdown fences, no explanation.`;

  const requiredExports = [
    "pulseEdition", "narrative", "tickerItems", "gameResults", "pulseIndex",
    "statLeaders", "mediaReactions", "injuryUpdates", "gamePreviews",
    "rookieWatch", "fantasyAlerts", "eastStandings", "westStandings",
    "standings", "historyFact", "hoopsIQ", "triviaQuestion",
  ];

  // One repair+retry. Run 37174921849 (#435) aborted on a draft whose
  // narrative literal swallowed the next `export` and whose triviaQuestion
  // had no terminating semicolon. Do not write that file.
  let newPulseContent = "";
  let scope = {};
  let parseErrors = [];
  for (let attempt = 1; attempt <= 2; attempt++) {
    const messages = [{ role: "user", content: pulsePrompt }];
    if (attempt > 1) {
      messages.push(
        { role: "assistant", content: "(previous draft rejected by the pulseData parser)" },
        {
          role: "user",
          content: `The previous file failed parse validation and was discarded:\n${parseErrors.map((e) => "- " + e).join("\n")}\n\nRegenerate the COMPLETE pulseData.ts file. pulseIndex must have exactly 10 entries ranked 1 through 10. Every export const statement must end with a semicolon. Do not wrap the file in markdown fences. Do not stop before triviaQuestion is closed and terminated.`,
        },
      );
    }
    const pulseMsg = await claudeGenerate("pulse edition", {
      max_tokens: 16384,
      messages,
    });
    console.log(`   stop_reason=${pulseMsg.stop_reason ?? "unknown"} (attempt ${attempt})`);
    if (pulseMsg.stop_reason === "max_tokens") {
      console.warn("⚠ Claude output was truncated (hit max_tokens)");
    }
    newPulseContent = stampCanonicalTeamAbbrevs(repairPulseSource(pulseMsg.content?.[0]?.text ?? ""));
    const previewStamped = stampPreviewGameIds(newPulseContent, todayESPN);
    if (previewStamped !== newPulseContent) {
      newPulseContent = previewStamped;
      console.log("✓ stamped gamePreviews gameIds from away/home");
    }
    ({ errors: parseErrors, scope } = collectParseErrors(newPulseContent, requiredExports));
    if (parseErrors.length === 0) {
      parseErrors = collectPulsePublicationErrors(newPulseContent, {
        editionDisplay: editionDate,
        editionIso: editionISO,
        tonightEspn: todayESPN,
      });
    }
    if (parseErrors.length === 0 && !offDayResults) {
      const stamped = stampStatLeadersSource(newPulseContent, boxLines);
      if (stamped !== newPulseContent) {
        newPulseContent = stamped;
        scope.statLeaders = extractExportLiteral(newPulseContent, "statLeaders", scope);
        console.log("✓ stamped statLeaders from ESPN boxes");
      }
      const resultStamped = stampMissingGameResults(newPulseContent, finalGames, yesterdayESPN);
      if (resultStamped !== newPulseContent) {
        newPulseContent = resultStamped;
        try {
          scope.gameResults = extractExportLiteral(newPulseContent, "gameResults", scope);
        } catch (err) {
          parseErrors = [`gameResults stamp broke the edition parse: ${err.message}`];
        }
        console.log("✓ stamped missing gameResults from ESPN boxes");
      }
      // A wrong recap or ticker line is rewritten from the box or the sentence
      // is dropped. It must not join parseErrors — one bad sentence used to abort the edition.
      const proseFix = correctEditionProse(newPulseContent, finalGames);
      if (proseFix.source !== newPulseContent) {
        newPulseContent = proseFix.source;
        try {
          scope.gameResults = extractExportLiteral(newPulseContent, "gameResults", scope);
          scope.tickerItems = extractExportLiteral(newPulseContent, "tickerItems", scope);
        } catch (err) {
          parseErrors = [`prose correction broke the edition parse: ${err.message}`];
        }
      }
      for (const change of proseFix.changes) {
        const where = change.gameId ? `${change.surface} ${change.gameId}` : change.surface;
        console.log(`✓ prose ${change.action} [${where}]: ${change.detail}`);
      }
      if (parseErrors.length === 0) {
        try {
          newPulseContent = stampCupFinalStandings(newPulseContent, confirmedCupStandings);
        } catch (err) {
          parseErrors = [err.message];
        }
      }
      if (parseErrors.length === 0) parseErrors = collectEditionBoxErrors(scope, finalGames, yesterdayESPN);
    }
    if (parseErrors.length === 0 && offDayResults) {
      parseErrors = gameResultBoxErrors(scope.gameResults, finalGames, yesterdayESPN);
    }
    if (parseErrors.length === 0) {
      parseErrors = gameRowsStructureErrors(scope.gamePreviews, { name: "gamePreviews", dateEspn: todayESPN });
    }
    if (parseErrors.length === 0) {
      const budgetErrors = collectHeadlineBudgetErrors(scope);
      if (budgetErrors.length && attempt === 1) {
        parseErrors = budgetErrors;
      } else if (budgetErrors.length) {
        for (const warning of budgetErrors) console.warn(`⚠ ${warning} — publishing; the desk frames overlong copy`);
      }
    }
    if (parseErrors.length === 0) break;
    console.error("❌ pulseData.ts failed parse validation:");
    for (const e of parseErrors) console.error("   - " + e);
    if (attempt === 2) {
      console.error("   Aborting to avoid a broken build / failed Vercel deploy.");
      process.exit(1);
    }
    console.warn("↻ retrying pulse generation once after parser repair");
  }
  let contentToWrite = newPulseContent;
  try {
    const ctx = scope.pulseEdition?.editionContext;
    if (ctx !== editionContext) {
      console.warn(
        `⚠ pulseEdition.editionContext ${JSON.stringify(ctx)} != calendar "${editionContext}" — stamping`,
      );
    }
    contentToWrite = stampUniqueInjuryUpdates(
      dropNonNbaMatchupObjects(
        stampCanonicalTeamAbbrevs(stampEditionContext(contentToWrite, editionContext)),
      ),
    );
    scope.pulseEdition = extractExportLiteral(contentToWrite, "pulseEdition", {});
    const ctx2 = scope.pulseEdition?.editionContext;
    if (ctx2 !== editionContext) {
      console.error("❌ editionContext still wrong after stamp");
      process.exit(1);
    }
  } catch (e) {
    console.error("❌ pulseEdition.editionContext handling failed:", e.message);
    process.exit(1);
  }
  console.log("✓ all exports parse cleanly");

  if (offDayResults && !/GAME RESULTS\s+—\s+No Games/i.test(contentToWrite)) {
    contentToWrite = contentToWrite.replace(
      /\/\/ GAME RESULTS[^\n]*/i,
      `// GAME RESULTS — No Games (${editionDate})`,
    );
    if (!/export const gameResults\s*=\s*\[\s*\]/.test(contentToWrite)) {
      contentToWrite = contentToWrite.replace(
        /export const gameResults\s*=\s*\[[^\]]*\];/,
        "export const gameResults = [];",
      );
    }
    console.log("✓ injected off-day GAME RESULTS marker");
  }

  // Revalidate the actual content after all source rewrites and before any write.
  const writtenResults = extractExportLiteral(contentToWrite, "gameResults");
  const writtenPreviews = extractExportLiteral(contentToWrite, "gamePreviews");
  const finalErrors = [
    ...gameResultBoxErrors(writtenResults, finalGames, yesterdayESPN),
    ...gameRowsStructureErrors(writtenPreviews, { name: "gamePreviews", dateEspn: todayESPN }),
  ];
  if (finalErrors.length) throw new Error(finalErrors.join("; "));

  // ── Generate archive entry ───────────────────────────────
  console.log("📦 Generating archive entry...");

  const archivePrompt = `Based on this pulseData.ts, generate a single archive entry object for archiveData.ts.

${contentToWrite}

Required format — output ONLY a valid JSON object (double-quoted keys and string values, no export or variable declaration):
{"id":"${editionISO}","date":"${editionISO}","displayDate":"${editionDate}","headline":"...","subheadline":"...","gamesCount":${writtenResults.length || writtenPreviews.length},"topStory":"...","topPlayer":"...","topStatLine":"...","tags":[...5-7 keywords...],"players":[...all full player names mentioned...],"teams":[...alternating "ABB","Full Team Name" pairs...]}

Keep it to one line, valid JSON-compatible syntax (strings in double quotes, no trailing commas).`;

  const archiveMsg = await claudeGenerate("archive entry", {
    model: "claude-sonnet-4-6",
    max_tokens: 4096,
    messages: [{ role: "user", content: archivePrompt }],
  });

  const { transform } = await import("esbuild");
  let archiveEntry;
  try {
    const resolved = await resolveArchiveEntry({
      claudeText: archiveMsg.content[0].text,
      pulseSource: contentToWrite,
      editionISO,
      editionDisplay: editionDate,
      transform,
    });
    archiveEntry = resolved.entry;
    if (resolved.source === "pulse") {
      console.warn("⚠ Claude archive literal failed parse — stamped entry from pulseData.ts");
    }
  } catch (err) {
    console.error(`❌ archive entry failed: ${err.message || err}`);
    process.exit(1);
  }

  const archivePath = join(ROOT, "client/src/lib/archiveData.ts");
  const archiveBefore = readFileSync(archivePath, "utf8");

  const archiveContent = upsertArchiveEntry(archiveBefore, archiveEntry, editionISO);
  const committedErrors = collectCommittedEditionGameErrors({
    pulseSource: contentToWrite, archiveSource: archiveContent,
  });
  if (committedErrors.length) throw new Error(committedErrors.join("; "));
  // Validate both files before writing either; a failed archive generation
  // must not leave a new Pulse file paired with yesterday's archive.
  await transform(contentToWrite, { loader: "ts", format: "esm" });
  await transform(archiveContent, { loader: "ts", format: "esm" });
  writeFileSync(join(ROOT, "client/src/lib/pulseData.ts"), contentToWrite, "utf8");
  writeFileSync(archivePath, archiveContent, "utf8");
  console.log("✓ pulseData.ts and archiveData.ts updated");

  console.log(`\n✅ Done! Vol. 2026 · No. ${editionNo} — ${editionDate}`);
}

main().catch((err) => {
  console.error("❌ Generation failed:", err);
  process.exit(1);
});
