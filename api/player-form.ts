import { handlePlayerFormRequest } from "./_lib/playerFormProxy.js";

export const config = { runtime: "edge" };

export default function handler(req: Request): Promise<Response> {
  return handlePlayerFormRequest(req);
}
