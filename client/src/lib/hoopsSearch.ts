// Lightweight client-side search index for Hoops Intel RAG
// Uses TF-IDF-like scoring across archive + current pulse data

import { archiveEditions } from "./archiveData";
import { contextualAskChips } from "./askShortcuts";
import {
  pulseEdition,
  narrative,
  gameResults,
  pulseIndex,
  injuryUpdates,
  gamePreviews,
  rookieWatch,
  mediaReactions,
  tickerItems,
} from "./pulseData";
import { listBrowsePlayers } from "./playersIndex";

// ═══════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════

interface SearchDocument {
  id: string;
  type: "archive" | "narrative" | "game" | "player" | "injury" | "preview" | "rookie" | "media" | "ticker";
  title: string;
  content: string;
  tags: string[];
  players: string[];
  teams: string[];
  date?: string;
  // Edition order, not blurb wording. pulseIndex[0] is the desk's leader.
  pulseLeader?: boolean;
}

interface ScoredDocument {
  doc: SearchDocument;
  score: number;
}

// ═══════════════════════════════════════════════════════════
// TOKENIZER
// ═══════════════════════════════════════════════════════════

const STOP_WORDS = new Set([
  "the", "a", "an", "is", "are", "was", "were", "be", "been", "being",
  "have", "has", "had", "do", "does", "did", "will", "would", "could",
  "should", "may", "might", "shall", "can", "to", "of", "in", "for",
  "on", "with", "at", "by", "from", "as", "into", "through", "during",
  "before", "after", "above", "below", "between", "and", "but", "or",
  "not", "no", "so", "if", "than", "that", "this", "these", "those",
  "it", "its", "he", "she", "they", "them", "his", "her", "their",
  "what", "which", "who", "whom", "how", "when", "where", "why",
  "all", "each", "every", "both", "few", "more", "most", "other",
  "some", "such", "only", "own", "same", "just", "about", "also",
]);

function tokenize(text: string): string[] {
  if (typeof text !== "string" || text.length === 0) return [];
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s'-]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOP_WORDS.has(t));
}

// ═══════════════════════════════════════════════════════════
// BUILD DOCUMENTS
// ═══════════════════════════════════════════════════════════

let _documents: SearchDocument[] | null = null;

function buildDocuments(): SearchDocument[] {
  if (_documents) return _documents;

  const docs: SearchDocument[] = [];

  // Current edition narrative
  docs.push({
    id: "current-narrative",
    type: "narrative",
    title: narrative.headline,
    content: [narrative.headline, narrative.subhead, ...narrative.body].join(" "),
    tags: ["current", "today", "latest", "narrative"],
    players: [],
    teams: [],
    date: pulseEdition.date,
  });

  // Current game results
  for (const game of gameResults) {
    docs.push({
      id: `game-${game.gameId}`,
      type: "game",
      title: `${game.awayTeam} ${game.awayScore} @ ${game.homeTeam} ${game.homeScore}`,
      content: [
        `${game.awayTeam} ${game.awayScore} at ${game.homeTeam} ${game.homeScore}`,
        game.topPerformer,
        game.topLine,
        game.recap,
      ].join(" "),
      tags: ["game", "score", "result", "final"],
      players: [game.topPerformer],
      teams: [game.homeTeam, game.awayTeam],
      date: pulseEdition.date,
    });
  }

  // First row is the published leader (pulseIndex[0]). Rank-1 copy
  // still carries "leads" so lexical search can see it; the pin below
  // does not depend on that wording.
  for (const [i, p] of pulseIndex.entries()) {
    const leadCopy = p.rank === 1 ? `${p.player} leads the Pulse Index` : "";
    docs.push({
      id: `pulse-${p.player.replace(/\s/g, "-").toLowerCase()}`,
      type: "player",
      title: `${p.player} (#${p.rank} Pulse Index)`,
      content: [p.player, leadCopy, p.keyStats, p.note, p.rationale].filter(Boolean).join(" "),
      tags: p.rank === 1
        ? ["pulse", "ranking", "index", "mvp", "player", "leader", "leads"]
        : ["pulse", "ranking", "index", "mvp", "player"],
      players: [p.player],
      teams: [p.team],
      date: pulseEdition.date,
      pulseLeader: i === 0,
    });
  }

  // Injury updates
  for (const inj of injuryUpdates) {
    docs.push({
      id: `injury-${inj.player.replace(/\s/g, "-").toLowerCase()}`,
      type: "injury",
      title: `${inj.player} Injury: ${inj.injury}`,
      content: [inj.player, inj.injury, inj.timeline, inj.impact, inj.status].join(" "),
      tags: ["injury", "health", "status", "out", "questionable"],
      players: [inj.player],
      teams: [inj.team],
    });
  }

  // Game previews
  for (const preview of gamePreviews) {
    const matchup = `${preview.awayTeam} @ ${preview.homeTeam}`;
    docs.push({
      id: `preview-${preview.homeTeam}-${preview.awayTeam}`,
      type: "preview",
      title: `${matchup} Preview`,
      content: [matchup, preview.storyline, preview.prediction ?? "", preview.time, preview.spread].join(" "),
      tags: ["preview", "tonight", "upcoming", "matchup"],
      players: [],
      teams: [preview.homeTeam, preview.awayTeam],
    });
  }

  // Rookie watch
  for (const r of rookieWatch) {
    docs.push({
      id: `rookie-${r.player.replace(/\s/g, "-").toLowerCase()}`,
      type: "rookie",
      title: `Rookie Watch: ${r.player}`,
      content: [r.player, r.statLine, r.note].join(" "),
      tags: ["rookie", "roy", "rookie of the year", "draft"],
      players: [r.player],
      teams: [r.team],
    });
  }

  // Media reactions
  for (const m of mediaReactions) {
    const outlet = m.outlet;
    const topicSlug = m.topic.replace(/\s/g, "-").toLowerCase();
    docs.push({
      id: `media-${outlet}-${topicSlug}`,
      type: "media",
      title: `${outlet}: ${m.topic}`,
      content: [m.quote, m.topic, m.author].join(" "),
      tags: ["media", "reaction", "analysis", "opinion"],
      players: [],
      teams: [],
    });
  }

  // Ticker highlights
  const tickerContent = tickerItems.map((t) => t.text).join(" ");
  docs.push({
    id: "ticker-summary",
    type: "ticker",
    title: "Today's Headlines & Ticker",
    content: tickerContent,
    tags: ["headlines", "news", "ticker", "scores", "breaking"],
    players: [],
    teams: [],
    date: pulseEdition.date,
  });

  // Archive editions. Older rows (pre–summer 2026) store the lede in
  // `subheadline` and names in `keyPlayers`, with no `headline` / `players`.
  for (const edition of archiveEditions) {
    const row = edition as typeof edition & {
      headline?: string;
      subheadline?: string;
      keyPlayers?: string[];
    };
    const title = row.headline || row.subheadline || "Archive edition";
    const players = [...(row.players || []), ...(row.keyPlayers || [])];
    docs.push({
      id: `archive-${row.id}`,
      type: "archive",
      title,
      content: [
        title,
        row.subheadline || "",
        row.topStory || "",
        row.topPlayer || "",
        row.topStatLine || "",
        ...(row.tags || []),
        ...players,
      ].join(" "),
      tags: row.tags || [],
      players,
      teams: row.teams || [],
      date: row.date,
    });
  }

  // Archive / prospect profiles that left the sitemap still need a retrieval
  // hit. Content is the coverage label only — no invented counting line.
  for (const player of listBrowsePlayers()) {
    if (player.pulseRank != null) continue;
    docs.push({
      id: `archive-player-${player.slug}`,
      type: "archive",
      title: player.name,
      content: `${player.name}. ${player.label}. ${player.mentions} archive mentions. No live counting line on this profile.`,
      tags: ["archive", "player", player.status],
      players: [player.name],
      teams: player.teams,
    });
  }

  _documents = docs;
  return docs;
}

// ═══════════════════════════════════════════════════════════
// SCORING
// ═══════════════════════════════════════════════════════════

// Two-letter tokens such as "ja" must match exactly. Substring hits otherwise
// treat James, Jalen, and Jamal as the same name and bury the Pulse card.
function tokenMatches(token: string, queryToken: string): boolean {
  if (token === queryToken) return true;
  if (token.length <= 2 || queryToken.length <= 2) return false;
  return token.includes(queryToken) || queryToken.includes(token);
}

function scoreDocument(doc: SearchDocument, queryTokens: string[]): number {
  if (queryTokens.length === 0) return 0;

  let score = 0;
  const titleTokens = tokenize(doc.title);
  const contentTokens = tokenize(doc.content);
  const tagTokens = doc.tags.flatMap((t) => tokenize(t));
  const playerTokens = doc.players.flatMap((p) => tokenize(p));
  const teamTokens = doc.teams.flatMap((t) => (typeof t === "string" ? [t.toLowerCase()] : []));

  for (const qt of queryTokens) {
    // Title match (weight: 5)
    const titleMatches = titleTokens.filter((t) => tokenMatches(t, qt)).length;
    score += titleMatches * 5;

    // Tag match (weight: 4)
    const tagMatches = tagTokens.filter((t) => tokenMatches(t, qt)).length;
    score += tagMatches * 4;

    // Player name match (weight: 4)
    const playerMatches = playerTokens.filter((t) => tokenMatches(t, qt)).length;
    score += playerMatches * 4;

    // Team abbreviation match (weight: 3)
    const teamMatches = teamTokens.filter((t) => t === qt || (qt.length > 2 && t.includes(qt))).length;
    score += teamMatches * 3;

    // Content match (weight: 1, with frequency bonus)
    const contentMatches = contentTokens.filter((t) => tokenMatches(t, qt)).length;
    score += Math.min(contentMatches, 10); // Cap content matches to avoid long docs dominating
  }

  // Boost current/recent data
  if (doc.type === "narrative" || doc.type === "game" || doc.type === "player") {
    score *= 1.2;
  }

  // Normalize by query length to avoid bias toward longer queries
  return score / queryTokens.length;
}

// ═══════════════════════════════════════════════════════════
// SEARCH
// ═══════════════════════════════════════════════════════════

// "Who leads the Pulse Index?" drops "who" as a stop word and then never
// finds the verb "leads" in edition copy. Remaining tokens are pulse+index,
// so the wordiest blurb — often a lower rank that repeats "index" — fills
// the top 5 and the published leader falls off.
function asksWhoLeadsPulseIndex(queryTokens: string[]): boolean {
  return (
    queryTokens.includes("pulse") &&
    queryTokens.includes("index") &&
    queryTokens.some((token) => token.startsWith("lead"))
  );
}

function pinPulseIndexLeader(docs: SearchDocument[], scored: ScoredDocument[]): ScoredDocument[] {
  const leader = docs.find((doc) => doc.pulseLeader);
  if (!leader) return scored;
  const already = scored.find((row) => row.doc.id === leader.id);
  const rest = scored.filter((row) => row.doc.id !== leader.id);
  return [{ doc: leader, score: (already?.score ?? 0) + 1 }, ...rest];
}

function namedPulseCards(docs: SearchDocument[], queryTokens: string[]): SearchDocument[] {
  return docs.filter((doc) => {
    if (doc.type !== "player" || !doc.id.startsWith("pulse-")) return false;
    const nameTokens = doc.players.flatMap((player) => tokenize(player));
    return nameTokens.length > 0 && nameTokens.every((token) => queryTokens.includes(token));
  });
}

function pinNamedPulsePlayers(
  docs: SearchDocument[],
  scored: ScoredDocument[],
  queryTokens: string[],
): ScoredDocument[] {
  const named = namedPulseCards(docs, queryTokens);
  if (named.length === 0) return scored;
  const namedIds = new Set(named.map((doc) => doc.id));
  const pinned = named.map((doc) => {
    const already = scored.find((row) => row.doc.id === doc.id);
    return { doc, score: (already?.score ?? 0) + 1 };
  });
  return [...pinned, ...scored.filter((row) => !namedIds.has(row.doc.id))];
}

function search(query: string, topK: number = 5): ScoredDocument[] {
  const docs = buildDocuments();
  const queryTokens = tokenize(query);

  if (queryTokens.length === 0) return [];

  let scored: ScoredDocument[] = docs
    .map((doc) => ({ doc, score: scoreDocument(doc, queryTokens) }))
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score);

  scored = pinNamedPulsePlayers(docs, scored, queryTokens);

  if (asksWhoLeadsPulseIndex(queryTokens)) {
    scored = pinPulseIndexLeader(docs, scored);
  }

  return scored.slice(0, topK);
}

// ═══════════════════════════════════════════════════════════
// PUBLIC API
// ═══════════════════════════════════════════════════════════

export function searchContext(query: string): string {
  const results = search(query, 5);

  if (results.length === 0) {
    return `No specific context found for this query. Current edition: ${pulseEdition.date} (${pulseEdition.edition}).`;
  }

  const sections = results.map((r, i) => {
    const { doc } = r;
    // Truncate content to keep context manageable
    const truncated =
      doc.content.length > 800 ? doc.content.slice(0, 800) + "..." : doc.content;
    return `[${i + 1}] ${doc.type.toUpperCase()} — ${doc.title}${doc.date ? ` (${doc.date})` : ""}\n${truncated}`;
  });

  return `Current Edition: ${pulseEdition.date} (${pulseEdition.edition})\n\n${sections.join("\n\n")}`;
}

export function getSuggestedQuestions(): string[] {
  return contextualAskChips();
}
