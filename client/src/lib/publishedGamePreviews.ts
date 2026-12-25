// Generated pulseData deliberately permits an empty Christmas Eve/offseason
// slate. Give consumers a stable schema rather than TypeScript's inferred
// never[] for that edition. The generated export and its parsers stay intact.
import { gamePreviews as generatedGamePreviews } from "./pulseData";

export interface PublishedGamePreview {
  gameId?: string;
  awayTeam: string;
  homeTeam: string;
  awayRecord: string;
  homeRecord: string;
  time: string;
  tv: string;
  spread: string;
  openingSpread?: string;
  overUnder?: string;
  keyMatchup?: string;
  storyline?: string;
  prediction?: string;
  featured?: boolean;
}

export const publishedGamePreviews: PublishedGamePreview[] = generatedGamePreviews;
