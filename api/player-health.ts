import { handlePlayerHealthRequest } from "./_lib/playerHealthProxy.js";

export const config = { runtime: "edge" };

export default function handler(req: Request): Promise<Response> {
  return handlePlayerHealthRequest(req);
}

export { mergePlayerHealth } from "../client/src/lib/playerHealth.js";
