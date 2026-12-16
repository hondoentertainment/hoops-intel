import { handleSeasonScheduleRequest } from "./_lib/seasonScheduleProxy.js";

export const config = { runtime: "edge" };

export default function handler(req: Request): Promise<Response> {
  return handleSeasonScheduleRequest(req);
}