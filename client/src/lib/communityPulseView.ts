import {
  communityPulseData as communityPulseRaw,
  type CommunityMVPRanking,
  type CommunityPulseData as CommunityPulseBase,
} from "./communityPulseData";
import { weeklyPageChrome } from "./weeklySnapshot";

export interface CommunityVoteRow {
  player: string;
  team: string;
  communityScore: number;
  aiScore: number;
  gap: number;
}

export interface CommunityBiggestDisagreement {
  player: string;
  communityRank: number;
  aiRank: number;
  direction: string;
}

export const MVP_LADDER_SCORE_NOTE = "Estimated from the MVP ladder";
export const NO_MEANINGFUL_DISAGREEMENT = "No meaningful disagreement this week.";
export const COMMUNITY_HOTTER = "Community is higher on this name than the AI composite.";
export const AI_HOTTER = "The AI composite is hotter on this name than the community average.";

export type CommunityPulseData = CommunityPulseBase & {
  votes: CommunityVoteRow[];
  biggestDisagreement: CommunityBiggestDisagreement | null;
  narrative: string;
};

function teamShortName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  return parts[parts.length - 1] ?? fullName;
}

function buildVotes(mvp: CommunityMVPRanking[]): CommunityVoteRow[] {
  return mvp.map((m) => {
    const aiScore = Math.min(99, Math.round(50 + m.supportPct * 1.4));
    // Ladder position, not a ballot. Rank 1 sits near 94 and each step drops 6.
    const communityScore = Math.max(38, Math.min(97, 94 - (m.rank - 1) * 6));
    return {
      player: m.player,
      team: teamShortName(m.team),
      communityScore,
      aiScore,
      gap: communityScore - aiScore,
    };
  });
}

export function voteKey(vote: { player: string; team: string }): string {
  return `${vote.player}\0${vote.team}`;
}

function byNameThenTeam(a: { player: string; team: string }, b: { player: string; team: string }): number {
  const name = a.player.localeCompare(b.player, "en", { sensitivity: "base" });
  if (name !== 0) return name;
  return a.team.localeCompare(b.team, "en", { sensitivity: "base" });
}

/**
 * Competition rank (1, 2, 2, 4). Tied scores share the best rank.
 * The next distinct score skips, so a tie cannot invent a unique order.
 */
export function scoreRanks(
  votes: readonly CommunityVoteRow[],
  score: "communityScore" | "aiScore",
): Map<string, number> {
  const ranks = new Map<string, number>();
  for (const vote of votes) {
    let ahead = 0;
    for (const other of votes) {
      if (other[score] > vote[score]) ahead += 1;
    }
    ranks.set(voteKey(vote), ahead + 1);
  }
  return ranks;
}

export function directionForRanks(communityRank: number, aiRank: number): string | null {
  if (communityRank === aiRank) return null;
  return aiRank < communityRank ? AI_HOTTER : COMMUNITY_HOTTER;
}

/**
 * Largest |community rank − AI rank|. Equal gaps break by player name, then team,
 * so the callout does not follow input order or the raw score gap.
 */
export function buildBiggestDisagreement(
  votes: readonly CommunityVoteRow[],
): CommunityBiggestDisagreement | null {
  if (votes.length === 0) return null;
  const communityRanks = scoreRanks(votes, "communityScore");
  const aiRanks = scoreRanks(votes, "aiScore");
  const ranked = votes.map((vote) => {
    const communityRank = communityRanks.get(voteKey(vote)) ?? 0;
    const aiRank = aiRanks.get(voteKey(vote)) ?? 0;
    return {
      vote,
      communityRank,
      aiRank,
      rankGap: Math.abs(communityRank - aiRank),
    };
  });
  ranked.sort((a, b) => {
    if (b.rankGap !== a.rankGap) return b.rankGap - a.rankGap;
    return byNameThenTeam(a.vote, b.vote);
  });
  const top = ranked[0];
  if (!top || top.rankGap === 0) return null;
  const direction = directionForRanks(top.communityRank, top.aiRank);
  if (!direction) return null;
  return {
    player: top.vote.player,
    communityRank: top.communityRank,
    aiRank: top.aiRank,
    direction,
  };
}

export function votesByCommunityRank(votes: readonly CommunityVoteRow[]): CommunityVoteRow[] {
  const ranks = scoreRanks(votes, "communityScore");
  return [...votes].sort((a, b) => {
    const rankDiff = (ranks.get(voteKey(a)) ?? 0) - (ranks.get(voteKey(b)) ?? 0);
    if (rankDiff !== 0) return rankDiff;
    return byNameThenTeam(a, b);
  });
}

const votes = buildVotes(communityPulseRaw.mvpRankings);

const communityChrome = weeklyPageChrome(communityPulseRaw.generatedDate, communityPulseRaw.weekLabel);

export const communityPulseData: CommunityPulseData = {
  ...communityPulseRaw,
  generatedDate: communityChrome.updatedDate,
  weekLabel: communityChrome.weekLabel,
  votes,
  biggestDisagreement: buildBiggestDisagreement(votes),
  narrative: communityPulseRaw.weeklyNarrative,
};
