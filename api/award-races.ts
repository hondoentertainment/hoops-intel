import { handleAwardRacesRequest } from "./_lib/awardRacesProxy.js";

export const config = { runtime: "edge" };

export default function handler(req: Request): Promise<Response> {
  return handleAwardRacesRequest(req);
}
