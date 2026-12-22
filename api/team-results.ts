import { handleTeamResultsRequest } from "./_lib/teamResultsProxy.js";

export const config = { runtime: "edge" };

export default function handler(req: Request): Promise<Response> {
  return handleTeamResultsRequest(req);
}
