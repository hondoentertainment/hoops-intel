import { handleTeamCalendarRequest } from "./_lib/teamCalendar.js";

export const config = { runtime: "edge" };

export default function handler(req: Request): Promise<Response> {
  return handleTeamCalendarRequest(req);
}
