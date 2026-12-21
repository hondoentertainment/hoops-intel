import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { TEAM_NAMES, canonicalTeamPath, resolveTeamAbbr, teamSlugRedirects } from "../lib/identity";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../../..");

describe("team slug normalization", () => {
  it("resolves abbreviations, full-name slugs, and common aliases", () => {
    expect(resolveTeamAbbr("min")).toBe("MIN");
    expect(resolveTeamAbbr("MIN")).toBe("MIN");
    expect(resolveTeamAbbr("minnesota-timberwolves")).toBe("MIN");
    expect(resolveTeamAbbr("wolves")).toBe("MIN");
    expect(resolveTeamAbbr("ny")).toBe("NYK");
    expect(resolveTeamAbbr("bkn")).toBe("BRK");
    expect(resolveTeamAbbr("xyz")).toBeNull();
    expect(canonicalTeamPath("minnesota-timberwolves")).toBe("/team/min");
    expect(canonicalTeamPath("not-a-team")).toBeNull();
  });

  it("emits a 301 source for every franchise full-name slug", () => {
    const redirects = teamSlugRedirects();
    for (const [abbr, name] of Object.entries(TEAM_NAMES)) {
      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      expect(redirects.find((row) => row.source === `/team/${slug}`)?.destination).toBe(`/team/${abbr.toLowerCase()}`);
    }
    expect(redirects.find((row) => row.source === "/team/wolves")?.destination).toBe("/team/min");
  });

  it("keeps those redirects in vercel.json and does not SPA-rewrite unknown team slugs", () => {
    const vercel = JSON.parse(readFileSync(join(ROOT, "vercel.json"), "utf8"));
    expect(vercel.redirects.find((row: { source: string }) => row.source === "/team/minnesota-timberwolves")).toMatchObject({
      destination: "/team/min",
      permanent: true,
    });
    expect(vercel.redirects.find((row: { source: string }) => row.source === "/team/wolves")?.destination).toBe("/team/min");
    const spaSources = (vercel.rewrites as { source: string; destination: string }[])
      .filter((row) => row.destination === "/spa.html")
      .map((row) => row.source);
    expect(spaSources).toContain("/team/min");
    expect(spaSources).not.toContain("/team/:abbr");
    expect(spaSources).not.toContain("/team/xyz");
    expect(vercel.rewrites.find((row: { source: string }) => row.source === "/team/:abbr/feed.xml")?.destination).toBe(
      "/api/team-feed?team=:abbr",
    );
    expect(vercel.rewrites.find((row: { source: string }) => row.source === "/team/:abbr/schedule.ics")?.destination).toBe(
      "/api/team-calendar?team=:abbr",
    );
    expect(vercel.rewrites.find((row: { source: string }) => row.source === "/schedule.ics")?.destination).toBe(
      "/api/team-calendar",
    );
    expect((vercel.headers || []).some((rule: { source: string }) => rule.source === "/assets/(.*)")).toBe(false);
    const calendarHeaders = (vercel.headers as { source: string; headers: { key: string; value: string }[] }[]).find(
      (rule) => rule.source === "/team/:abbr/schedule.ics",
    );
    expect(calendarHeaders?.headers.find((header) => header.key === "Content-Type")?.value).toBe(
      "text/calendar; charset=utf-8",
    );
  });
});
