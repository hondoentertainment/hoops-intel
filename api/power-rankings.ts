import { handlePowerRankingsRequest } from "./_lib/powerRankingsProxy.js";

export const config = { runtime: "edge" };

export default function handler(req: Request): Promise<Response> {
  return handlePowerRankingsRequest(req);
}
