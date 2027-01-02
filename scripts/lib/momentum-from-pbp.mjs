// Deterministic momentum from ESPN play-by-play. No model calls.
// Every swing, clutch play, and narrative sentence is taken from the
// official summary: scoring plays, win probability, and box-score points.

import { canonicalNbaAbbrev } from "./content-quality-constants.mjs";

function competitorsFromSummary(summary) {
  const header = summary?.header?.competitions?.[0];
  const competitors = header?.competitors ?? [];
  const home = competitors.find((row) => row.homeAway === "home");
  const away = competitors.find((row) => row.homeAway === "away");
  if (!home || !away) return null;
  return {
    homeId: String(home.id ?? home.team?.id ?? ""),
    awayId: String(away.id ?? away.team?.id ?? ""),
    homeTeam: canonicalNbaAbbrev(home.team?.abbreviation ?? ""),
    awayTeam: canonicalNbaAbbrev(away.team?.abbreviation ?? ""),
    homeScore: Number(home.score),
    awayScore: Number(away.score),
  };
}

function scoringPlays(summary) {
  return (summary?.plays ?? []).filter(
    (play) => play?.scoringPlay && Number(play.scoreValue) > 0 && play.team?.id != null,
  );
}

function playerFromPlay(play) {
  const text = String(play?.text ?? "").trim();
  const match = text.match(/^(.+?)\s+(makes|misses)\b/i);
  return match ? match[1].trim() : "";
}

function quarterLabel(period) {
  const n = Number(period?.number);
  if (!Number.isFinite(n) || n < 1) return period?.displayValue || "";
  if (n <= 4) return `Q${n}`;
  return n === 5 ? "OT" : `${n - 4}OT`;
}

function clockSeconds(clock) {
  const raw = String(clock?.displayValue ?? clock ?? "");
  const parts = raw.split(":");
  if (parts.length === 2) return Number(parts[0]) * 60 + Number(parts[1]);
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}

function wpByPlayId(summary) {
  const map = new Map();
  for (const row of summary?.winprobability ?? []) {
    if (row?.playId == null || !Number.isFinite(Number(row.homeWinPercentage))) continue;
    map.set(String(row.playId), Number(row.homeWinPercentage));
  }
  return map;
}

function pointsInRun(plays, teamId) {
  return plays.reduce((sum, play) => sum + (String(play.team?.id) === teamId ? Number(play.scoreValue) : 0), 0);
}

function keyPlayerForRun(plays, teamId) {
  const points = new Map();
  for (const play of plays) {
    if (String(play.team?.id) !== teamId) continue;
    const player = playerFromPlay(play);
    if (!player) continue;
    points.set(player, (points.get(player) ?? 0) + Number(play.scoreValue));
  }
  return [...points.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0] ?? "";
}

function impactForRun(net, leadChanged) {
  if (leadChanged || net >= 10) return "game-changing";
  if (net >= 7) return "significant";
  return "notable";
}

function leadSide(homeScore, awayScore) {
  if (homeScore === awayScore) return "tie";
  return homeScore > awayScore ? "home" : "away";
}

function collectRuns(plays, homeId, awayId) {
  const runs = [];
  for (let start = 0; start < plays.length; start++) {
    let homePts = 0;
    let awayPts = 0;
    for (let end = start; end < Math.min(plays.length, start + 10); end++) {
      const play = plays[end];
      if (String(play.team.id) === homeId) homePts += Number(play.scoreValue);
      else if (String(play.team.id) === awayId) awayPts += Number(play.scoreValue);
      const homeLeads = homePts - awayPts;
      const awayLeads = awayPts - homePts;
      const leaderId = homeLeads >= awayLeads ? homeId : awayId;
      const leaderPts = leaderId === homeId ? homePts : awayPts;
      const trailerPts = leaderId === homeId ? awayPts : homePts;
      const net = leaderPts - trailerPts;
      if (leaderPts >= 8 && net >= 6) {
        const before = start === 0 ? { home: 0, away: 0 } : { home: plays[start - 1].homeScore, away: plays[start - 1].awayScore };
        const after = { home: play.homeScore, away: play.awayScore };
        runs.push({
          start,
          end,
          teamId: leaderId,
          leaderPts,
          trailerPts,
          net,
          leadChanged: leadSide(before.home, before.away) !== leadSide(after.home, after.away),
          plays: plays.slice(start, end + 1),
          lastPlay: play,
        });
      }
    }
  }

  runs.sort((a, b) => b.net - a.net || b.leaderPts - a.leaderPts || a.start - b.start);
  const picked = [];
  for (const run of runs) {
    if (picked.some((kept) => !(run.end < kept.start || run.start > kept.end))) continue;
    picked.push(run);
    if (picked.length === 5) break;
  }
  picked.sort((a, b) => a.start - b.start);
  if (picked.length > 0) return picked;

  // A real final can finish without an 8-point, net-6 burst. Keep the largest
  // actual scoring stretch so the game still publishes from play-by-play.
  let best = null;
  for (let start = 0; start < plays.length; start++) {
    let homePts = 0;
    let awayPts = 0;
    for (let end = start; end < Math.min(plays.length, start + 10); end++) {
      const play = plays[end];
      if (String(play.team.id) === homeId) homePts += Number(play.scoreValue);
      else if (String(play.team.id) === awayId) awayPts += Number(play.scoreValue);
      const homeLeads = homePts - awayPts;
      const awayLeads = awayPts - homePts;
      const leaderId = homeLeads >= awayLeads ? homeId : awayId;
      const leaderPts = leaderId === homeId ? homePts : awayPts;
      const trailerPts = leaderId === homeId ? awayPts : homePts;
      const net = leaderPts - trailerPts;
      if (leaderPts <= 0 || net <= 0) continue;
      if (!best || net > best.net || (net === best.net && leaderPts > best.leaderPts)) {
        const before = start === 0 ? { home: 0, away: 0 } : { home: plays[start - 1].homeScore, away: plays[start - 1].awayScore };
        const after = { home: play.homeScore, away: play.awayScore };
        best = {
          start,
          end,
          teamId: leaderId,
          leaderPts,
          trailerPts,
          net,
          leadChanged: leadSide(before.home, before.away) !== leadSide(after.home, after.away),
          plays: plays.slice(start, end + 1),
          lastPlay: play,
        };
      }
    }
  }
  return best ? [best] : [];
}

function boxLeaders(summary, homeTeam, awayTeam) {
  const leaders = [];
  for (const team of summary?.boxscore?.players ?? []) {
    const abbr = canonicalNbaAbbrev(team?.team?.abbreviation ?? "");
    const stats = team?.statistics?.[0];
    const labels = stats?.labels ?? [];
    const ptsIdx = labels.indexOf("PTS");
    for (const athlete of stats?.athletes ?? []) {
      const pts = Number(athlete?.stats?.[ptsIdx >= 0 ? ptsIdx : 1]);
      const player = athlete?.athlete?.displayName;
      if (!player || !Number.isFinite(pts)) continue;
      leaders.push({ player, team: abbr || (athlete.team ?? ""), pts });
    }
  }
  leaders.sort((a, b) => b.pts - a.pts || a.player.localeCompare(b.player));
  return {
    home: leaders.find((row) => row.team === homeTeam) ?? null,
    away: leaders.find((row) => row.team === awayTeam) ?? null,
    top: leaders[0] ?? null,
  };
}

function winnerName(final) {
  return final.awayScore > final.homeScore ? final.awayTeam : final.homeTeam;
}

export function momentumGameFromSummary(summary, final, slateEspnDate) {
  const sides = competitorsFromSummary(summary);
  if (!sides) return null;
  if (sides.homeTeam !== final.homeTeam || sides.awayTeam !== final.awayTeam) return null;
  if (sides.homeScore !== final.homeScore || sides.awayScore !== final.awayScore) return null;

  const plays = scoringPlays(summary);
  if (plays.length === 0) return null;

  const runs = collectRuns(plays, sides.homeId, sides.awayId);
  if (runs.length === 0) return null;

  const swings = runs.map((run) => {
    const momentum = run.teamId === sides.homeId ? "home" : "away";
    const team = momentum === "home" ? sides.homeTeam : sides.awayTeam;
    const keyPlayer = keyPlayerForRun(run.plays, run.teamId);
    const lastText = String(run.lastPlay?.text ?? "").trim();
    return {
      quarter: quarterLabel(run.lastPlay?.period),
      timestamp: String(run.lastPlay?.clock?.displayValue ?? ""),
      description: `${team} scored a ${run.leaderPts}-${run.trailerPts} run. ${lastText}`.trim(),
      runScore: `${run.leaderPts}-${run.trailerPts}`,
      momentum,
      keyPlayer,
      impact: impactForRun(run.net, run.leadChanged),
    };
  });

  const wp = wpByPlayId(summary);
  const winnerIsHome = final.homeScore > final.awayScore;
  const allPlays = summary?.plays ?? [];
  const playIndex = new Map(allPlays.map((play, index) => [String(play.id), index]));
  const lastFiveStart = plays.findIndex((play) => {
    const period = Number(play.period?.number);
    const clock = clockSeconds(play.clock);
    return period >= 4 && clock != null && clock <= 300;
  });
  const clutchWindow = lastFiveStart >= 0 ? plays.slice(lastFiveStart) : [];
  const closeEnough = clutchWindow.some((play) => Math.abs(Number(play.homeScore) - Number(play.awayScore)) <= 10);
  const clutchPlays = [];
  if (closeEnough) {
    for (const play of clutchWindow) {
      const current = wp.get(String(play.id));
      const index = playIndex.get(String(play.id));
      const previousPlay = Number.isInteger(index) && index > 0 ? allPlays[index - 1] : null;
      const previous = previousPlay ? wp.get(String(previousPlay.id)) : null;
      if (!Number.isFinite(current) || !Number.isFinite(previous)) continue;
      const homeShift = Math.round((current - previous) * 100);
      const winProbabilityShift = winnerIsHome ? homeShift : -homeShift;
      if (winProbabilityShift === 0) continue;
      const teamId = String(play.team?.id);
      const player = playerFromPlay(play);
      if (!player) continue;
      clutchPlays.push({
        player,
        team: teamId === sides.homeId ? sides.homeTeam : sides.awayTeam,
        description: String(play.text ?? "").trim(),
        timeRemaining: String(play.clock?.displayValue ?? ""),
        winProbabilityShift,
      });
    }
    const featured = new Set(
      [...clutchPlays]
        .sort((a, b) => Math.abs(b.winProbabilityShift) - Math.abs(a.winProbabilityShift))
        .slice(0, 4),
    );
    clutchPlays.splice(0, clutchPlays.length, ...clutchPlays.filter((play) => featured.has(play)));
  }

  const leaders = boxLeaders(summary, sides.homeTeam, sides.awayTeam);
  const winner = winnerName(final);
  const loser = winner === final.homeTeam ? final.awayTeam : final.homeTeam;
  const winScore = Math.max(final.homeScore, final.awayScore);
  const loseScore = Math.min(final.homeScore, final.awayScore);
  const biggest = [...runs].sort((a, b) => b.net - a.net)[0];
  const biggestTeam = biggest.teamId === sides.homeId ? sides.homeTeam : sides.awayTeam;
  const topLine = leaders.top
    ? `${leaders.top.player} led all scorers with ${leaders.top.pts} points.`
    : "";
  const narrative = [
    `${winner} beat ${loser} ${winScore}-${loseScore}.`,
    `The largest swing was a ${biggest.leaderPts}-${biggest.trailerPts} ${biggestTeam} run in ${quarterLabel(biggest.lastPlay?.period)}.`,
    topLine,
  ]
    .filter(Boolean)
    .join(" ");

  return {
    gameId: `${final.awayTeam}-${final.homeTeam}-${slateEspnDate}`,
    teams: { home: final.homeTeam, away: final.awayTeam },
    finalScore: { home: final.homeScore, away: final.awayScore },
    swings,
    clutchPlays,
    narrative,
  };
}

export async function fetchEspnSummary(eventId, fetchImpl = fetch) {
  const url = `https://site.api.espn.com/apis/site/v2/sports/basketball/nba/summary?event=${eventId}`;
  const res = await fetchImpl(url);
  if (!res.ok) throw new Error(`ESPN summary ${url} returned ${res.status}`);
  return res.json();
}

export function eventIdForFinal(final, espnEvents) {
  const match = (espnEvents ?? []).find(
    (event) => event.homeTeam === final.homeTeam && event.awayTeam === final.awayTeam,
  );
  return match?.eventId ? String(match.eventId) : null;
}

export function parseEspnEventIndex(espnData) {
  return (espnData?.events ?? [])
    .map((event) => {
      const comp = event.competitions?.[0];
      if (!comp) return null;
      const home = comp.competitors?.find((row) => row.homeAway === "home");
      const away = comp.competitors?.find((row) => row.homeAway === "away");
      const homeTeam = canonicalNbaAbbrev(home?.team?.abbreviation ?? "");
      const awayTeam = canonicalNbaAbbrev(away?.team?.abbreviation ?? "");
      if (!homeTeam || !awayTeam) return null;
      return {
        eventId: String(event.id ?? ""),
        homeTeam,
        awayTeam,
        // ESPN event.date is UTC. Night games after 7 PM ET land on the next
        // UTC day, so the slate stamp comes from the scoreboard `dates=` query.
        utcDate: event.date ?? "",
      };
    })
    .filter((row) => row?.eventId);
}

export async function deriveMomentumFromPlayByPlay({
  finals,
  espnEvents,
  slateEspnDate,
  generatedDate,
  displayDate,
  fetchImpl = fetch,
} = {}) {
  const games = [];
  const missing = [];
  for (const final of finals ?? []) {
    const eventId = eventIdForFinal(final, espnEvents);
    if (!eventId) {
      missing.push(final.gameId);
      continue;
    }
    try {
      const summary = await fetchEspnSummary(eventId, fetchImpl);
      const game = momentumGameFromSummary(summary, final, slateEspnDate);
      if (game) games.push(game);
      else missing.push(final.gameId);
    } catch (err) {
      missing.push(final.gameId);
      console.warn(`⚠  Play-by-play unavailable for ${final.gameId}: ${err.message}`);
    }
  }

  if (missing.length > 0 || games.length !== (finals ?? []).length) {
    return {
      generatedDate,
      date: displayDate,
      games: [],
      gameOfTheNight: "",
      topClutchPerformer: null,
      unavailable: true,
      unavailableReason: "Momentum unavailable for this slate.",
      incomplete: true,
      missing,
    };
  }

  const closest = [...games].sort((a, b) => {
    const marginA = Math.abs(a.finalScore.home - a.finalScore.away);
    const marginB = Math.abs(b.finalScore.home - b.finalScore.away);
    return marginA - marginB;
  })[0];

  return {
    generatedDate,
    date: displayDate,
    games,
    gameOfTheNight: closest.gameId,
    topClutchPerformer: null,
    unavailable: false,
  };
}
