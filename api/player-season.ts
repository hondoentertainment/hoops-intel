import { handlePlayerSeasonRequest } from "./_lib/playerSeasonProxy.js";

export const config = { runtime: "edge" };

export default function handler(req: Request): Promise<Response> {
  return handlePlayerSeasonRequest(req);
}
