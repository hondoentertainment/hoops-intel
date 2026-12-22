import { handleTeamFeedRequest } from "./_lib/teamFeed.js";

export const config = { runtime: "edge" };

export default function handler(req: Request): Promise<Response> {
  return handleTeamFeedRequest(req);
}
