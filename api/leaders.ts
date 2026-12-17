import { handleLeadersRequest } from "./_lib/leadersProxy.js";

export const config = { runtime: "edge" };

export default function handler(req: Request): Promise<Response> {
  return handleLeadersRequest(req);
}
