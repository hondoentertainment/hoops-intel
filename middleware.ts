import {
  COMPARE_SHARE_SHELL_HEADER,
  applyCompareShareHtml,
  compareSharePath,
  hasCompareShareQuery,
} from "./client/src/lib/compareShareHtml";

export const config = {
  matcher: ["/tools/compare", "/compare-players"],
};

export default async function middleware(request: Request) {
  if (request.headers.get(COMPARE_SHARE_SHELL_HEADER) === "1") return;
  const url = new URL(request.url);
  const path = compareSharePath(url.pathname);
  if (!path || !hasCompareShareQuery(url.search)) return;

  const shell = new URL(path, url.origin);
  const headers = new Headers(request.headers);
  headers.set(COMPARE_SHARE_SHELL_HEADER, "1");
  const response = await fetch(shell, { headers });
  const html = await response.text();
  return new Response(applyCompareShareHtml(html, path, url.search), {
    status: response.ok ? 200 : response.status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-cache",
    },
  });
}
