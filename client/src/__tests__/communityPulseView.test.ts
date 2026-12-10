import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { communityPulseData as communityPulseRaw } from "../lib/communityPulseData";
import {
  AI_HOTTER,
  COMMUNITY_HOTTER,
  buildBiggestDisagreement,
  communityPulseData,
  scoreRanks,
  voteKey,
  type CommunityVoteRow,
} from "../lib/communityPulseView";

const srcDir = join(dirname(fileURLToPath(import.meta.url)), "..");

function row(
  player: string,
  communityScore: number,
  aiScore: number,
  team = "X",
): CommunityVoteRow {
  return {
    player,
    team,
    communityScore,
    aiScore,
    gap: communityScore - aiScore,
  };
}

describe("buildBiggestDisagreement", () => {
  it("picks the largest rank gap when the largest score gap is tied on both lists", () => {
    const votes = [
      row("Pat", 90, 88),
      row("Sam", 80, 70),
      row("Riley", 70, 75),
      row("Quinn", 40, 10),
    ];
    const pick = buildBiggestDisagreement(votes);
    expect(pick).toEqual({
      player: "Riley",
      communityRank: 3,
      aiRank: 2,
      direction: AI_HOTTER,
    });
    expect(Math.abs(votes.find((v) => v.player === "Quinn")!.gap)).toBeGreaterThan(
      Math.abs(votes.find((v) => v.player === "Riley")!.gap),
    );
  });

  it("says the community is hotter when its rank is better", () => {
    const pick = buildBiggestDisagreement([
      row("Ada", 90, 40),
      row("Bea", 50, 80),
      row("Cy", 40, 70),
    ]);
    expect(pick).toEqual({
      player: "Ada",
      communityRank: 1,
      aiRank: 3,
      direction: COMMUNITY_HOTTER,
    });
  });

  it("says the AI is hotter when its rank is better", () => {
    const pick = buildBiggestDisagreement([
      row("Ada", 90, 70),
      row("Bea", 40, 95),
      row("Cy", 50, 10),
    ]);
    expect(pick).toEqual({
      player: "Bea",
      communityRank: 3,
      aiRank: 1,
      direction: AI_HOTTER,
    });
  });

  it("shares a rank across tied scores and still follows the rank gap", () => {
    const votes = [
      row("Ada", 90, 50),
      row("Bob", 90, 50),
      row("Cara", 40, 80),
    ];
    const community = scoreRanks(votes, "communityScore");
    const ai = scoreRanks(votes, "aiScore");
    expect(community.get(voteKey(votes[0]))).toBe(1);
    expect(community.get(voteKey(votes[1]))).toBe(1);
    expect(community.get(voteKey(votes[2]))).toBe(3);
    expect(ai.get(voteKey(votes[2]))).toBe(1);
    expect(ai.get(voteKey(votes[0]))).toBe(2);
    expect(buildBiggestDisagreement(votes)).toEqual({
      player: "Cara",
      communityRank: 3,
      aiRank: 1,
      direction: AI_HOTTER,
    });
  });

  it("breaks equal rank gaps by player name, then team, independent of input order", () => {
    const votes = [
      row("Zoe", 30, 90, "Z"),
      row("Amy", 90, 30, "A"),
      row("Mid", 60, 60, "M"),
    ];
    const expected = {
      player: "Amy",
      communityRank: 1,
      aiRank: 3,
      direction: COMMUNITY_HOTTER,
    };
    expect(buildBiggestDisagreement(votes)).toEqual(expected);
    expect(buildBiggestDisagreement([...votes].reverse())).toEqual(expected);

    const sameName = [
      row("Alex", 40, 90, "NYK"),
      row("Alex", 90, 40, "BOS"),
    ];
    expect(buildBiggestDisagreement(sameName)).toEqual({
      player: "Alex",
      communityRank: 1,
      aiRank: 2,
      direction: COMMUNITY_HOTTER,
    });
    expect(buildBiggestDisagreement([...sameName].reverse())?.communityRank).toBe(1);
  });

  it("returns null when every rank gap is zero, including a large score gap", () => {
    expect(buildBiggestDisagreement([])).toBeNull();
    expect(buildBiggestDisagreement([row("Ada", 90, 10)])).toBeNull();
    expect(
      buildBiggestDisagreement([
        row("Ada", 90, 80),
        row("Bob", 40, 20),
      ]),
    ).toBeNull();
  });

  it("does not treat a clamped AI tie as a same-rank disagreement", () => {
    const ladder = (player: string, rank: number, supportPct: number): CommunityVoteRow => {
      const communityScore = Math.max(38, Math.min(97, 94 - (rank - 1) * 6));
      const aiScore = Math.min(99, Math.round(50 + supportPct * 1.4));
      return row(player, communityScore, aiScore);
    };
    const votes = [
      ladder("Ace", 1, 20),
      ladder("Bea", 2, 10),
      ladder("Cal", 3, 1),
      ladder("Dee", 4, 1),
    ];
    const cal = votes.find((v) => v.player === "Cal")!;
    const dee = votes.find((v) => v.player === "Dee")!;
    expect(Math.abs(cal.gap)).toBeGreaterThan(Math.abs(dee.gap));
    expect(buildBiggestDisagreement(votes)).toEqual({
      player: "Dee",
      communityRank: 4,
      aiRank: 3,
      direction: AI_HOTTER,
    });
  });
});

describe("community pulse ladder", () => {
  it("estimates community scores from MVP rank and does not publish a voter total", () => {
    expect(communityPulseData).not.toHaveProperty("totalVoters");
    expect(communityPulseData.votes).toHaveLength(communityPulseRaw.mvpRankings.length);
    for (const ranking of communityPulseRaw.mvpRankings) {
      const vote = communityPulseData.votes.find((v) => v.player === ranking.player);
      expect(vote?.communityScore).toBe(Math.max(38, Math.min(97, 94 - (ranking.rank - 1) * 6)));
    }
    const pick = communityPulseData.biggestDisagreement;
    expect(pick).toEqual(buildBiggestDisagreement(communityPulseData.votes));
    if (!pick) return;
    expect(pick.communityRank).not.toBe(pick.aiRank);
    expect(pick.direction).toBe(pick.aiRank < pick.communityRank ? AI_HOTTER : COMMUNITY_HOTTER);
    const community = scoreRanks(communityPulseData.votes, "communityScore");
    const ai = scoreRanks(communityPulseData.votes, "aiScore");
    const gaps = communityPulseData.votes.map((vote) => {
      const key = voteKey(vote);
      return Math.abs((community.get(key) ?? 0) - (ai.get(key) ?? 0));
    });
    expect(Math.abs(pick.communityRank - pick.aiRank)).toBe(Math.max(...gaps));
  });

  it("does not label the board as a counted electorate", () => {
    const page = readFileSync(join(srcDir, "pages/CommunityPulse.tsx"), "utf8");
    const view = readFileSync(join(srcDir, "lib/communityPulseView.ts"), "utf8");
    expect(page).toContain("MVP_LADDER_SCORE_NOTE");
    expect(page).toContain("NO_MEANINGFUL_DISAGREEMENT");
    expect(page).toContain("not from votes");
    expect(page).not.toContain("voters this week");
    expect(page).not.toContain("18_420");
    expect(page).not.toContain("18,420");
    expect(view).not.toContain("totalVoters");
    expect(view).not.toContain("18_420");
  });
});
