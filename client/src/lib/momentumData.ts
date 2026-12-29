// Momentum Engine — Real-time narrative momentum shifts
// Last updated: December 28, 2026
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
  topClutchPerformer: { player: string; team: string; clutchRating: number; description: string } | null;
  unavailable?: boolean;
  unavailableReason?: string;
}

export const momentumData: MomentumData = {
  generatedDate: "2026-12-29",
  date: "December 28, 2026",
  gameOfTheNight: "",
  topClutchPerformer: null,
  games: [],
  unavailable: true,
  unavailableReason: "Momentum unavailable for this slate.",
};
