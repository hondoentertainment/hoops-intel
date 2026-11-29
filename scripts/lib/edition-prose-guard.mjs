/**
 * Recap and ticker prose can name a real player and still publish the wrong
 * line. Structured guards already abort on topLine, Pulse, and statLeaders.
 * A single bad sentence must not abort the edition: rewrite the claim from
 * that game's ESPN box, or drop the sentence. Every replacement number is
 * copied from the box. Missing attempts stay missing.
 */

import { canonicalNbaAbbrev } from "./content-quality-constants.mjs";
import { playerNameTokens, playerSurname } from "./edition-box-guard.mjs";
import { extractExportLiteral } from "./pulse-export-parse.mjs";

const WORD_NUM = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16,
  seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20,
};

const NUM_SRC = Object.keys(WORD_NUM).join("|") + "|\\d+";

const STAT_WORD = {
  point: "pts", points: "pts", pts: "pts",
  rebound: "reb", rebounds: "reb", board: "reb", boards: "reb", reb: "reb",
  assist: "ast", assists: "ast", dime: "ast", dimes: "ast", ast: "ast",
  threes: "tpm", "three-pointer": "tpm", "three-pointers": "tpm", triple: "tpm", triples: "tpm",
  "3pm": "tpm", "3s": "tpm",
  "3pa": "tpa",
};

const STAT_LABEL = { pts: "points", reb: "rebounds", ast: "assists", tpm: "threes", tpa: "3PA" };

const TEAM_WORDS = {
  atl: "ATL", atlanta: "ATL", hawks: "ATL",
  bos: "BOS", boston: "BOS", celtics: "BOS",
  brk: "BRK", bkn: "BRK", brooklyn: "BRK", nets: "BRK",
  cha: "CHA", charlotte: "CHA", hornets: "CHA",
  chi: "CHI", chicago: "CHI", bulls: "CHI",
  cle: "CLE", cleveland: "CLE", cavs: "CLE", cavaliers: "CLE",
  dal: "DAL", dallas: "DAL", mavericks: "DAL", mavs: "DAL",
  den: "DEN", denver: "DEN", nuggets: "DEN",
  det: "DET", detroit: "DET", pistons: "DET",
  gsw: "GSW", warriors: "GSW",
  hou: "HOU", houston: "HOU", rockets: "HOU",
  ind: "IND", indiana: "IND", pacers: "IND",
  lac: "LAC", clippers: "LAC",
  lal: "LAL", lakers: "LAL",
  mem: "MEM", memphis: "MEM", grizzlies: "MEM",
  mia: "MIA", miami: "MIA", heat: "MIA",
  mil: "MIL", milwaukee: "MIL", bucks: "MIL",
  min: "MIN", minnesota: "MIN", wolves: "MIN", timberwolves: "MIN",
  nop: "NOP", pelicans: "NOP",
  nyk: "NYK", knicks: "NYK",
  okc: "OKC", thunder: "OKC",
  orl: "ORL", orlando: "ORL", magic: "ORL",
  phi: "PHI", philadelphia: "PHI", sixers: "PHI",
  phx: "PHX", phoenix: "PHX", suns: "PHX",
  por: "POR", portland: "POR", blazers: "POR",
  sac: "SAC", sacramento: "SAC", kings: "SAC",
  sas: "SAS", spurs: "SAS",
  tor: "TOR", toronto: "TOR", raptors: "TOR",
  uta: "UTA", utah: "UTA", jazz: "UTA",
  was: "WAS", washington: "WAS", wizards: "WAS",
};

const TEAM_PHRASES = [
  ["golden state", "GSW"],
  ["san antonio", "SAS"],
  ["new orleans", "NOP"],
  ["oklahoma city", "OKC"],
  ["trail blazers", "POR"],
  ["los angeles lakers", "LAL"],
  ["los angeles clippers", "LAC"],
  ["new york", "NYK"],
];

const SCOPE_STOP = new Set([
  "all", "scoring", "scorers", "everyone", "way", "game", "night", "slate",
  "both", "his", "her", "their", "team", "teams", "offense", "defense",
]);

const TEAM_GAP = new RegExp(
  `\\b(${Object.keys(TEAM_WORDS).sort((a, b) => b.length - a.length).join("|")}|golden state|san antonio|new orleans|oklahoma city|trail blazers|los angeles|new york)\\b`,
  "i",
);

function fold(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/['’.]/g, "");
}

function foldMap(text) {
  let folded = "";
  const map = [];
  for (let i = 0; i < text.length; i++) {
    const ch = fold(text[i]);
    for (const c of ch) {
      folded += c;
      map.push(i);
    }
  }
  return { folded, map };
}

function parseNum(token) {
  if (/^\d+$/.test(token)) return Number(token);
  return WORD_NUM[token.toLowerCase()] ?? null;
}

function teamFromScope(raw) {
  const folded = fold(raw).replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
  const withoutThe = folded.replace(/\bthe\b/g, " ").replace(/\s+/g, " ").trim();
  if (!withoutThe) return null;
  for (const [phrase, abbr] of TEAM_PHRASES) {
    if (withoutThe.includes(phrase)) return abbr;
  }
  let found = null;
  for (const word of withoutThe.split(" ")) {
    if (SCOPE_STOP.has(word)) continue;
    if (TEAM_WORDS[word]) found = TEAM_WORDS[word];
  }
  return found;
}

function isTeamPhrase(name) {
  return teamFromScope(name) != null;
}

function locate(folded, map, needle, line, into) {
  if (!needle || needle.length < 3) return;
  let from = 0;
  while (from < folded.length) {
    const at = folded.indexOf(needle, from);
    if (at < 0) break;
    const beforeOk = at === 0 || !/[a-z0-9]/.test(folded[at - 1]);
    const afterAt = at + needle.length;
    const afterOk = afterAt >= folded.length || !/[a-z0-9]/.test(folded[afterAt]);
    if (beforeOk && afterOk && map[at] != null && map[afterAt - 1] != null) {
      into.push({ start: map[at], end: map[afterAt - 1] + 1, player: line });
    }
    from = at + needle.length;
  }
}

function playerSpans(text, lines) {
  const { folded, map } = foldMap(text);
  const candidates = [];
  for (const line of lines ?? []) {
    locate(folded, map, fold(line.player), line, candidates);
    const surname = playerSurname(line.player);
    const surnameHits = (lines ?? []).filter((row) => playerSurname(row.player) === surname);
    if (surnameHits.length === 1) locate(folded, map, surname, line, candidates);
    const first = playerNameTokens(line.player)[0];
    const firstHits = (lines ?? []).filter((row) => playerNameTokens(row.player)[0] === first);
    if (first && first.length > 3 && firstHits.length === 1) locate(folded, map, first, line, candidates);
  }
  candidates.sort((a, b) => (b.end - b.start) - (a.end - a.start) || a.start - b.start);
  const kept = [];
  for (const span of candidates) {
    if (kept.some((other) => span.start < other.end && span.end > other.start)) continue;
    kept.push(span);
  }
  kept.sort((a, b) => a.start - b.start);
  return kept;
}

function execAll(pattern, text, flags = "gd") {
  const re = new RegExp(pattern, flags);
  const out = [];
  let match;
  while ((match = re.exec(text))) {
    if (match[0].length === 0) {
      re.lastIndex += 1;
      continue;
    }
    out.push(match);
  }
  return out;
}

function splitSentences(text) {
  const masked = String(text ?? "")
    .replace(/(\d)\.(\d)/g, "$1\u0000$2")
    .replace(/\b([A-Z])\./g, "$1\u0000")
    .replace(/\b(Jr|Sr|Dr|Mr|Mrs|Ms|St|vs)\./g, "$1\u0000");
  const parts = masked.match(/[^.!?]+(?:[.!?]+|$)/g) ?? [];
  return parts.map((part) => part.replace(/\u0000/g, "."));
}

const PERIOD_SCOPE = /\b(?:first|second|third|fourth|1st|2nd|3rd|4th)\s+quarter\b|\b(?:first|second)\s+half\b|\bovertime\b|\bin\s+OT\b/i;

function isPeriodScoped(sentence) {
  return PERIOD_SCOPE.test(sentence);
}

function isHistorical(sentence) {
  return /\b(last\s+(?:week|month|season|game)|earlier this|career|season average|averaging|per game|\d+\s+ago)\b/i.test(sentence);
}

function leadersFor(lines, stat, team) {
  const pool = (lines ?? []).filter((row) => Number.isFinite(row[stat]) && (!team || row.team === team));
  if (!pool.length) return [];
  const max = Math.max(...pool.map((row) => row[stat]));
  return pool.filter((row) => row[stat] === max);
}

function subjectBefore(spans, index) {
  const hits = spans.filter((span) => span.end <= index && index - span.end <= 2);
  return hits.sort((a, b) => b.end - a.end)[0] ?? null;
}

function unknownNameBefore(sentence, index) {
  const before = sentence.slice(0, index);
  // One token may be a nickname the box lists under another name (Wemby).
  // A full name that is not in the box is unverifiable, so that sentence can be dropped.
  const match = before.match(/(?:^|[\s,(])([A-Z][\w'’.-]+\s+[A-Z][\w'’.-]+(?:\s+[A-Z][\w'’.-]+)*)\s+$/);
  if (!match) return null;
  const name = match[1];
  if (isTeamPhrase(name)) return null;
  const start = before.lastIndexOf(name);
  return { name, start, end: start + name.length };
}

function applyEdits(text, edits) {
  let out = text;
  for (const edit of [...edits].sort((a, b) => b.start - a.start)) {
    out = out.slice(0, edit.start) + edit.replacement + out.slice(edit.end);
  }
  return out;
}

function snippet(text, edits) {
  const start = Math.min(...edits.map((edit) => edit.start));
  const end = Math.max(...edits.map((edit) => edit.end));
  const local = edits.map((edit) => ({ ...edit, start: edit.start - start, end: edit.end - start }));
  return { before: text.slice(start, end), after: applyEdits(text.slice(start, end), local) };
}

function gapBlocksPlayer(sentence, span, claimStart) {
  const gap = sentence.slice(span.end, claimStart);
  return TEAM_GAP.test(gap);
}

function unknownBetween(sentence, from, to, spans) {
  const gap = sentence.slice(from, to);
  const re = /\b([A-Z][\w'’.-]+\s+[A-Z][\w'’.-]+(?:\s+[A-Z][\w'’.-]+)*)\b/g;
  let match;
  while ((match = re.exec(gap))) {
    const start = from + match.index;
    const end = start + match[1].length;
    const known = spans.some((span) => span.start < end && span.end > start);
    if (!known && !isTeamPhrase(match[1])) return { name: match[1], start, end };
  }
  return null;
}

function unknownAheadOfClaim(sentence, spans, claimStart) {
  const before = spans.filter((span) => span.end <= claimStart && claimStart - span.end <= 80);
  if (!before.length) return null;
  const nearest = before.sort((a, b) => b.end - a.end)[0];
  return unknownBetween(sentence, nearest.end, claimStart, spans);
}

function playerForClaim(sentence, spans, start, end) {
  const overlapping = spans.filter((span) => span.start < end && span.end > start);
  if (overlapping.length) {
    return overlapping.sort((a, b) => (b.end - b.start) - (a.end - a.start))[0];
  }
  const before = spans.filter((span) => span.end <= start && start - span.end <= 80);
  if (!before.length) return null;
  const nearest = before.sort((a, b) => b.end - a.end)[0];
  if (spans.some((span) => span !== nearest && span.start >= nearest.end && span.end <= start)) return null;
  if (gapBlocksPlayer(sentence, nearest, start)) return null;
  if (unknownBetween(sentence, nearest.end, start, spans)) return null;
  return nearest;
}

function withinStatRange(stat, value) {
  const cap = { pts: 150, reb: 60, ast: 40, tpm: 25, tpa: 40 };
  return value >= 0 && value <= (cap[stat] ?? 150);
}

function leaderIssue(sentence, game) {
  const lines = game.playerLines ?? [];
  const spans = playerSpans(sentence, lines);
  const leaderPattern = `\\bled\\b([\\s\\S]{0,48}?)\\bwith\\s+(${NUM_SRC})\\b(?:\\s+(points|point|pts|rebounds|rebound|boards|assists|assist|threes|three-pointers|three-pointer))?`;
  for (const match of execAll(leaderPattern, sentence, "gid")) {
    const claimed = parseNum(match[2]);
    if (claimed == null) continue;
    if (!/^\d+$/.test(match[2]) && sentence[match.indices[2][1]] === "-") continue;
    const stat = STAT_WORD[(match[3] ?? "points").toLowerCase()] ?? "pts";
    if (!withinStatRange(stat, claimed)) continue;
    const scopeTeam = teamFromScope(match[1]);
    const leaders = leadersFor(lines, stat, scopeTeam);
    if (!leaders.length) continue;
    const known = subjectBefore(spans, match.index);
    const subject = known ?? unknownNameBefore(sentence, match.index);
    const subjectLine = known?.player;
    const isLeader = subjectLine && leaders.some((row) => row.player === subjectLine.player);
    if (isLeader && claimed === subjectLine[stat]) continue;
    const scopeLabel = scopeTeam ? `${scopeTeam} ${STAT_LABEL[stat]}` : `game ${STAT_LABEL[stat]}`;
    if (!subject) {
      if (claimed === leaders[0][stat]) continue;
      return {
        action: "drop",
        detail: `unverified ${scopeLabel} leader claim "${match[0].trim()}" does not match ESPN ${leaders[0].player} ${leaders[0][stat]}`,
      };
    }
    if (isLeader) {
      const edits = [{ start: match.indices[2][0], end: match.indices[2][1], replacement: String(subjectLine[stat]) }];
      const snip = snippet(sentence, edits);
      return {
        action: "rewrite",
        edits,
        detail: `${subjectLine.player} ${STAT_LABEL[stat]} is ${subjectLine[stat]} in the ESPN box; prose said ${claimed}`,
        ...snip,
      };
    }
    const leader = leaders[0];
    const edits = [
      { start: subject.start, end: subject.end, replacement: leader.player },
      { start: match.indices[2][0], end: match.indices[2][1], replacement: String(leader[stat]) },
    ];
    const snip = snippet(sentence, edits);
    const who = subjectLine?.player ?? subject.name;
    return {
      action: "rewrite",
      edits,
      detail: `${scopeLabel} leader is ${leader.player} with ${leader[stat]} (ESPN); prose said ${who} with ${claimed}`,
      ...snip,
    };
  }
  return null;
}

function shootingIssue(sentence, game) {
  const lines = game.playerLines ?? [];
  const spans = playerSpans(sentence, lines);
  const pattern = `\\b(${NUM_SRC})\\s*(?:[-–—]\\s*)?(?:for|of)\\s*(?:[-–—]\\s*)?(${NUM_SRC})\\s+from\\s+(?:deep|three|beyond(?:\\s+the\\s+arc)?|downtown|3\\b)`;
  for (const match of execAll(pattern, sentence, "gid")) {
    const made = parseNum(match[1]);
    const att = parseNum(match[2]);
    if (made == null || att == null) continue;
    const blocked = unknownAheadOfClaim(sentence, spans, match.index);
    if (blocked) {
      return { action: "drop", detail: `dropped shooting claim for ${blocked.name}; player is not in the ESPN box` };
    }
    const span = playerForClaim(sentence, spans, match.index, match.index + match[0].length);
    if (!span) {
      const unknown = unknownNameBefore(sentence, match.index);
      if (unknown) {
        return { action: "drop", detail: `dropped shooting claim for ${unknown.name}; player is not in the ESPN box` };
      }
      continue;
    }
    const line = span.player;
    if (!Number.isFinite(line.tpm) || line.tpa == null || !Number.isFinite(line.tpa)) {
      return {
        action: "drop",
        detail: `dropped ${line.player} shooting claim; ESPN box has no three-point attempts to check against`,
      };
    }
    if (made === line.tpm && att === line.tpa) continue;
    const edits = [];
    if (made !== line.tpm) edits.push({ start: match.indices[1][0], end: match.indices[1][1], replacement: String(line.tpm) });
    if (att !== line.tpa) edits.push({ start: match.indices[2][0], end: match.indices[2][1], replacement: String(line.tpa) });
    const snip = snippet(sentence, edits);
    return {
      action: "rewrite",
      edits,
      detail: `${line.player} 3PT is ${line.tpm}-for-${line.tpa} in the ESPN box; prose said ${made}-for-${att}`,
      ...snip,
    };
  }
  return null;
}

function countingIssue(sentence, game) {
  const lines = game.playerLines ?? [];
  const spans = playerSpans(sentence, lines);
  const ci = (word) => word.replace(/[A-Za-z]/g, (ch) => `[${ch.toUpperCase()}${ch.toLowerCase()}]`);
  const numAlt = `${Object.keys(WORD_NUM).map(ci).join("|")}|\\d+`;
  const statAlt = Object.keys(STAT_WORD).map(ci).join("|");
  // The name gap stays case-sensitive. An `i` flag would let "points" count as a name and bind 30 to "assists".
  const nameGap = `(?:\\s+(?!(?:${numAlt})\\b|(?:${statAlt})\\b)[A-Z][\\w'’.-]+){0,3}`;
  const patterns = [
    { source: `\\bscored\\s+(${NUM_SRC})\\b`, stat: "pts", group: 1, flags: "gid" },
    { source: `\\bgrabbed\\s+(${NUM_SRC})\\b`, stat: "reb", group: 1, flags: "gid" },
    { source: `\\bdish(?:ed)?\\s+(${NUM_SRC})\\b`, stat: "ast", group: 1, flags: "gid" },
    { source: `\\b(${numAlt})\\b${nameGap}\\s+(${statAlt})\\b`, stat: null, group: 1, flags: "gd" },
  ];
  for (const pattern of patterns) {
    for (const match of execAll(pattern.source, sentence, pattern.flags)) {
      const token = match[pattern.group];
      const claimed = parseNum(token);
      if (claimed == null) continue;
      if (!/^\d+$/.test(token) && sentence[match.indices[pattern.group][1]] === "-") continue;
      const stat = pattern.stat ?? STAT_WORD[match[2].toLowerCase()];
      if (!stat || !withinStatRange(stat, claimed)) continue;
      const numStart = match.indices[pattern.group][0];
      const numEnd = match.indices[pattern.group][1];
      const blocked = unknownAheadOfClaim(sentence, spans, numStart);
      if (blocked) {
        return { action: "drop", detail: `dropped ${STAT_LABEL[stat]} claim for ${blocked.name}; player is not in the ESPN box` };
      }
      const span = playerForClaim(sentence, spans, numStart, match.index + match[0].length);
      if (!span) {
        const unknown = unknownNameBefore(sentence, numStart) ?? unknownNameBefore(sentence, match.index);
        if (unknown && !spans.some((item) => item.start < unknown.end && item.end > unknown.start)) {
          return { action: "drop", detail: `dropped ${STAT_LABEL[stat]} claim for ${unknown.name}; player is not in the ESPN box` };
        }
        continue;
      }
      const actual = span.player[stat];
      if (!Number.isFinite(actual)) {
        return { action: "drop", detail: `dropped ${span.player.player} ${STAT_LABEL[stat]} claim; ESPN box has no ${STAT_LABEL[stat]}` };
      }
      if (claimed === actual) continue;
      const edits = [{ start: numStart, end: numEnd, replacement: String(actual) }];
      const snip = snippet(sentence, edits);
      return {
        action: "rewrite",
        edits,
        detail: `${span.player.player} ${STAT_LABEL[stat]} is ${actual} in the ESPN box; prose said ${claimed}`,
        ...snip,
      };
    }
  }
  return null;
}

function scoreIssue(sentence, game) {
  if (!Number.isFinite(game.awayScore) || !Number.isFinite(game.homeScore)) return null;
  const away = game.awayScore;
  const home = game.homeScore;
  for (const match of execAll("\\b(\\d{2,3})\\s*[-–—]\\s*(\\d{2,3})\\b", sentence)) {
    const a = Number(match[1]);
    const b = Number(match[2]);
    // Records (8-4) and quarter splits sit under a made final. Both sides of a final clear 70.
    if (a < 70 || b < 70) continue;
    if ((a === away && b === home) || (a === home && b === away)) continue;
    const before = sentence.slice(Math.max(0, match.index - 48), match.index);
    const won = /\b(won|wins|win|beat|beats|defeated|routed|topped|outlasted|held off)\b/i.test(before);
    const lost = /\b(fell|lost|loss|dropped)\b/i.test(before);
    const hi = Math.max(away, home);
    const lo = Math.min(away, home);
    const replacement = won ? `${hi}-${lo}` : lost ? `${lo}-${hi}` : `${away}-${home}`;
    const edits = [{ start: match.indices[1][0], end: match.indices[2][1], replacement }];
    const snip = snippet(sentence, edits);
    return {
      action: "rewrite",
      edits,
      detail: `final score is ${away}-${home} in the ESPN box; prose said ${a}-${b}`,
      ...snip,
    };
  }
  return null;
}

function firstIssue(sentence, game) {
  if (!sentence || isHistorical(sentence)) return null;
  // Quarter and half totals are not the full-game box line. Leave them in place.
  if (isPeriodScoped(sentence)) return scoreIssue(sentence, game);
  return leaderIssue(sentence, game) ?? shootingIssue(sentence, game) ?? countingIssue(sentence, game) ?? scoreIssue(sentence, game);
}

function verifiedFinal(text, game) {
  const match = text.match(/FINAL:\s*[A-Za-z]{2,3}\s+\d+,\s*[A-Za-z]{2,3}\s+\d+/i);
  if (!match) return null;
  if (firstIssue(match[0], game)) return null;
  return match[0];
}

function correctSentence(original, game) {
  let current = original;
  const edits = [];
  for (let pass = 0; pass < 8; pass++) {
    const issue = firstIssue(current, game);
    if (!issue) return { text: current.trim(), edits };
    if (issue.action === "drop") {
      const kept = verifiedFinal(current, game);
      if (kept) {
        return {
          text: kept,
          edits: [...edits, { action: "rewrite", before: current.trim(), after: kept, detail: issue.detail }],
        };
      }
      return {
        text: null,
        edits: [{ action: "drop-sentence", before: original.trim(), after: "", detail: issue.detail }],
      };
    }
    const next = applyEdits(current, issue.edits);
    if (next === current) {
      return {
        text: null,
        edits: [{ action: "drop-sentence", before: original.trim(), after: "", detail: "could not rewrite a mismatched stat claim from the ESPN box" }],
      };
    }
    edits.push({ action: "rewrite", before: issue.before, after: issue.after, detail: issue.detail });
    current = next;
  }
  return {
    text: null,
    edits: [{ action: "drop-sentence", before: original.trim(), after: "", detail: "stat claims still disagreed with the ESPN box after rewrite" }],
  };
}

export function boxRecap(game) {
  const lines = (game?.playerLines ?? []).filter((row) => Number.isFinite(row.pts));
  if (!lines.length) return "";
  const leader = lines.reduce((best, row) => (row.pts > best.pts ? row : best));
  const parts = [`${leader.pts} points`];
  if (Number.isFinite(leader.reb)) parts.push(`${leader.reb} rebounds`);
  if (Number.isFinite(leader.ast)) parts.push(`${leader.ast} assists`);
  const stats = parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
  let three = "";
  if (Number.isFinite(leader.tpm) && leader.tpa != null && Number.isFinite(leader.tpa)) {
    three = ` (${leader.tpm}-for-${leader.tpa} from three)`;
  } else if (Number.isFinite(leader.tpm)) {
    three = ` (${leader.tpm} threes)`;
  }
  const score = Number.isFinite(game.awayScore) && Number.isFinite(game.homeScore)
    ? ` Final: ${game.awayScore}-${game.homeScore}.`
    : "";
  return `${leader.player} led with ${stats}${three}.${score}`;
}

export function correctProseText(text, game, { regenerate = false } = {}) {
  const changes = [];
  const original = String(text ?? "");
  const parts = splitSentences(original);
  const kept = [];
  for (const part of parts) {
    const piece = part.trim();
    if (!piece) continue;
    const result = correctSentence(piece, game);
    changes.push(...result.edits);
    if (result.text) kept.push(result.text);
  }
  let textOut = kept.join(" ").replace(/\s{2,}/g, " ").trim();
  if (!textOut && regenerate) {
    textOut = boxRecap(game);
    changes.push({
      action: "regenerate",
      before: original.trim(),
      after: textOut,
      detail: "recap had no verifiable sentences left; replaced with the ESPN scoring leader and final score",
    });
  } else if (regenerate && textOut && splitSentences(textOut).some((sentence) => firstIssue(sentence.trim(), game))) {
    const regen = boxRecap(game);
    changes.push({
      action: "regenerate",
      before: textOut,
      after: regen,
      detail: "recap still disagreed with the ESPN box; replaced with the scoring leader and final score",
    });
    textOut = regen;
  }
  return { text: textOut, changes };
}

export function proseIssues(text, game) {
  const issues = [];
  for (const part of splitSentences(text)) {
    const issue = firstIssue(part.trim(), game);
    if (issue) issues.push(issue.detail);
  }
  return issues;
}

function correctTickerFinal(text, game, changes) {
  if (!game) return text;
  const match = text.match(/FINAL:\s*([A-Za-z]{2,3})\s+(\d+)\s*,\s*([A-Za-z]{2,3})\s+(\d+)/);
  if (!match) return text;
  const left = canonicalNbaAbbrev(match[1].toUpperCase());
  const right = canonicalNbaAbbrev(match[3].toUpperCase());
  const away = canonicalNbaAbbrev(game.awayTeam);
  const home = canonicalNbaAbbrev(game.homeTeam);
  let leftScore;
  let rightScore;
  if (left === away && right === home) {
    leftScore = game.awayScore;
    rightScore = game.homeScore;
  } else if (left === home && right === away) {
    leftScore = game.homeScore;
    rightScore = game.awayScore;
  } else {
    return text;
  }
  if (Number(match[2]) === leftScore && Number(match[4]) === rightScore) return text;
  const fixed = `FINAL: ${match[1]} ${leftScore}, ${match[3]} ${rightScore}`;
  changes.push({
    action: "rewrite",
    before: match[0],
    after: fixed,
    detail: `final score is ${away}-${home} in the ESPN box; ticker said ${match[2]}-${match[4]}`,
  });
  return text.slice(0, match.index) + fixed + text.slice(match.index + match[0].length);
}

function gameForTicker(text, finals) {
  const tagged = text.match(/FINAL:\s*([A-Za-z]{2,3})\s+\d+\s*,\s*([A-Za-z]{2,3})\s+\d+/);
  if (tagged) {
    const a = canonicalNbaAbbrev(tagged[1].toUpperCase());
    const b = canonicalNbaAbbrev(tagged[2].toUpperCase());
    const game = (finals ?? []).find((row) => {
      const away = canonicalNbaAbbrev(row.awayTeam);
      const home = canonicalNbaAbbrev(row.homeTeam);
      return (away === a && home === b) || (away === b && home === a);
    });
    if (game) return game;
  }
  const hits = (finals ?? []).filter((row) => playerSpans(text, row.playerLines ?? []).length > 0);
  return hits.length === 1 ? hits[0] : null;
}

function matchFinal(result, finals) {
  return (finals ?? []).find((game) =>
    canonicalNbaAbbrev(game.awayTeam) === canonicalNbaAbbrev(result.awayTeam)
    && canonicalNbaAbbrev(game.homeTeam) === canonicalNbaAbbrev(result.homeTeam));
}

function exportRegion(src, name) {
  const found = new RegExp(`export\\s+const\\s+${name}\\b(?:\\s*:\\s*[A-Za-z_][\\w]*)?\\s*=\\s*`).exec(src);
  if (!found) return null;
  const valueStart = found.index + found[0].length;
  let depth = 0;
  let inStr = false;
  let strCh = "";
  let esc = false;
  for (let i = valueStart; i < src.length; i++) {
    const ch = src[i];
    if (esc) {
      esc = false;
      continue;
    }
    if (inStr) {
      if (ch === "\\") esc = true;
      else if (ch === strCh) inStr = false;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      inStr = true;
      strCh = ch;
      continue;
    }
    if (ch === "{" || ch === "[" || ch === "(") depth++;
    else if (ch === "}" || ch === "]" || ch === ")") depth--;
    else if (ch === ";" && depth === 0) return { start: found.index, end: i + 1, valueStart };
  }
  return null;
}

function readJsString(src, quoteIndex) {
  const quote = src[quoteIndex];
  let out = "";
  for (let i = quoteIndex + 1; i < src.length; i++) {
    const ch = src[i];
    if (ch === "\\") {
      const next = src[i + 1] ?? "";
      out += next === "n" ? "\n" : next === "t" ? "\t" : next;
      i++;
      continue;
    }
    if (ch === quote) return { value: out, end: i + 1 };
    out += ch;
  }
  return null;
}

function replaceStringField(source, exportName, field, oldValue, newValue) {
  const region = exportRegion(source, exportName);
  if (!region) return null;
  const slice = source.slice(region.start, region.end);
  const key = `${field}:`;
  let from = 0;
  while (from < slice.length) {
    const at = slice.indexOf(key, from);
    if (at < 0) return null;
    let j = at + key.length;
    while (slice[j] === " " || slice[j] === "\n" || slice[j] === "\t") j++;
    if (slice[j] !== '"' && slice[j] !== "'") {
      from = at + key.length;
      continue;
    }
    const parsed = readJsString(slice, j);
    if (parsed && parsed.value === oldValue) {
      const next = slice.slice(0, j) + JSON.stringify(newValue) + slice.slice(parsed.end);
      return source.slice(0, region.start) + next + source.slice(region.end);
    }
    from = parsed ? parsed.end : at + key.length;
  }
  return null;
}

function removeObjectWithField(source, exportName, field, value) {
  const region = exportRegion(source, exportName);
  if (!region) return null;
  const slice = source.slice(region.start, region.end);
  const key = `${field}:`;
  let from = 0;
  while (from < slice.length) {
    const at = slice.indexOf(key, from);
    if (at < 0) return null;
    let j = at + key.length;
    while (slice[j] === " " || slice[j] === "\n" || slice[j] === "\t") j++;
    if (slice[j] !== '"' && slice[j] !== "'") {
      from = at + key.length;
      continue;
    }
    const parsed = readJsString(slice, j);
    if (!parsed || parsed.value !== value) {
      from = parsed ? parsed.end : at + key.length;
      continue;
    }
    const objStart = slice.lastIndexOf("{", at);
    const objEnd = slice.indexOf("}", parsed.end);
    if (objStart < 0 || objEnd < 0) return null;
    let cutStart = objStart;
    let cutEnd = objEnd + 1;
    let left = cutStart - 1;
    while (left >= 0 && /\s/.test(slice[left])) left--;
    if (slice[left] === ",") cutStart = left;
    else {
      let right = cutEnd;
      while (right < slice.length && /\s/.test(slice[right])) right++;
      if (slice[right] === ",") cutEnd = right + 1;
    }
    const next = slice.slice(0, cutStart) + slice.slice(cutEnd);
    return source.slice(0, region.start) + next + source.slice(region.end);
  }
  return null;
}

function gameLabel(game, result) {
  return result?.gameId ?? game?.gameId ?? (game ? `${game.awayTeam}-${game.homeTeam}` : null);
}

function tag(changes, surface, gameId) {
  return changes.map((change) => ({ surface, gameId, ...change }));
}

/**
 * Rewrite recap and ticker claims in a pulseData source. Returns the
 * original source when the exports cannot be parsed. Does not throw on a
 * stat mismatch.
 */
export function correctEditionProse(source, finals) {
  const changes = [];
  let src = String(source ?? "");
  let gameResults = [];
  let tickerItems = [];
  try {
    gameResults = extractExportLiteral(src, "gameResults");
    tickerItems = extractExportLiteral(src, "tickerItems");
  } catch (err) {
    return {
      source: src,
      changes: [{
        surface: "edition",
        gameId: null,
        action: "skip",
        before: "",
        after: "",
        detail: `gameResults or tickerItems could not be parsed (${err.message}); prose left unchanged`,
      }],
    };
  }

  for (const result of gameResults ?? []) {
    const game = matchFinal(result, finals);
    if (!game || !result.recap) continue;
    const fixed = correctProseText(result.recap, game, { regenerate: true });
    if (fixed.text === result.recap) continue;
    const replaced = replaceStringField(src, "gameResults", "recap", result.recap, fixed.text);
    if (!replaced) {
      changes.push({
        surface: "recap",
        gameId: gameLabel(game, result),
        action: "skip",
        before: result.recap,
        after: result.recap,
        detail: "could not locate recap string in source; left unchanged",
      });
      continue;
    }
    src = replaced;
    changes.push(...tag(fixed.changes, "recap", gameLabel(game, result)));
  }

  for (const item of tickerItems ?? []) {
    const original = String(item?.text ?? "");
    if (!original) continue;
    const game = gameForTicker(original, finals);
    const local = [];
    const scored = correctTickerFinal(original, game, local);
    const fixed = correctProseText(scored, game ?? { playerLines: [] }, { regenerate: false });
    local.push(...fixed.changes);
    const next = fixed.text;
    if (next === original) continue;
    const label = gameLabel(game, null);
    if (!next.trim()) {
      const removed = removeObjectWithField(src, "tickerItems", "text", original);
      if (!removed) {
        changes.push({ surface: "ticker", gameId: label, action: "skip", before: original, after: original, detail: "could not remove ticker item" });
        continue;
      }
      src = removed;
      changes.push(...tag(local, "ticker", label));
      changes.push({
        surface: "ticker",
        gameId: label,
        action: "drop-ticker",
        before: original,
        after: "",
        detail: "dropped ticker item after removing unverifiable stat claims",
      });
      continue;
    }
    const replaced = replaceStringField(src, "tickerItems", "text", original, next);
    if (!replaced) {
      changes.push({ surface: "ticker", gameId: label, action: "skip", before: original, after: original, detail: "could not locate ticker string in source; left unchanged" });
      continue;
    }
    src = replaced;
    changes.push(...tag(local, "ticker", label));
  }

  return { source: src, changes };
}
