import { handleRestContextRequest } from "./_lib/restContextProxy.js";

export const config = { runtime: "edge" };

export default function handler(req: Request): Promise<Response> {
  return handleRestContextRequest(req);
}
