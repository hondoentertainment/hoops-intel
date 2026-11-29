import { handleStandingsRequest } from "./_lib/standingsProxy.js";

export const config = { runtime: "edge" };

export default function handler(req: Request): Promise<Response> {
  return handleStandingsRequest(req);
}
