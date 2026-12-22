import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  attributionHtml,
  embedPageUrl,
  iframeEmbedSnippet,
  scriptEmbedSnippet,
} from "../lib/embedSnippets";
import { extrasFromSearch, rankDpoy, widgetsPageHref } from "../lib/seasonWidgetOptions";
import type { AwardPlayerInput } from "../lib/awardRaces";

describe("embed snippets", () => {
  it("includes a copyable script, the widget id, and an attribution link", () => {
    const script = scriptEmbedSnippet("pulse", "light", "medium");
    expect(script).toContain('data-hoops-intel="pulse"');
    expect(script).toContain('data-theme="light"');
    expect(script).toContain("https://hoopsintel.net/embed.js");
    expect(script).toContain(attributionHtml());
    expect(script).toContain('href="https://hoopsintel.net"');
  });

  it("sizes the iframe from the widget and keeps the same credit link", () => {
    const iframe = iframeEmbedSnippet("ticker", "dark", "large", "Hoops Intel Score ticker");
    expect(iframe).toContain('src="https://hoopsintel.net/embed/ticker?theme=dark&size=large"');
    expect(iframe).toContain('width="640"');
    expect(iframe).toContain('height="48"');
    expect(iframe).toContain('title="Hoops Intel Score ticker"');
    expect(iframe).toContain(attributionHtml());
  });

  it("carries season-card options and a flagship backlink", () => {
    const extras = { count: 15 as const, race: "dpoy" as const, category: "assists" as const, conference: "west" as const };
    const script = scriptEmbedSnippet("power-rankings", "light", "medium", { count: 15 });
    expect(script).toContain('data-hoops-intel="power-rankings"');
    expect(script).toContain('data-count="15"');
    expect(script).toContain('href="https://hoopsintel.net/power-rankings"');
    expect(script).toContain("Powered by Hoops Intel");

    const iframe = iframeEmbedSnippet("awards-ladder", "light", "small", "Hoops Intel Awards Ladder", { race: "roy" });
    expect(iframe).toContain("https://hoopsintel.net/embed/awards-ladder?theme=light&size=small&race=roy");
    expect(iframe).toContain('href="https://hoopsintel.net/awards"');

    expect(embedPageUrl("league-leaders", "dark", "large", { category: "blocks" })).toContain("category=blocks");
    expect(scriptEmbedSnippet("conference-standings", "light", "medium", { conference: "east" })).toContain('data-conference="east"');
    expect(attributionHtml("playoff-picture")).toContain("https://hoopsintel.net/tools/playoff-picture");
    expect(widgetsPageHref("conference-standings")).toBe("/widgets?widget=conference-standings");
    expect(extrasFromSearch("league-leaders", "?category=steals")).toEqual({ category: "steals" });
    expect(extras.count).toBe(15);
  });

  it("ships a player-health snippet with a desk backlink", () => {
    const script = scriptEmbedSnippet("player-health", "light", "medium");
    expect(script).toContain('data-hoops-intel="player-health"');
    expect(script).toContain("Powered by Hoops Intel");
    expect(script).toContain('href="https://hoopsintel.net/player-health"');
    const iframe = iframeEmbedSnippet("player-health", "dark", "large", "Hoops Intel Player Health");
    expect(iframe).toContain("https://hoopsintel.net/embed/player-health?theme=dark&size=large");
    expect(iframe).toContain('width="560"');
    expect(embedPageUrl("player-health", "light", "small")).toContain("/embed/player-health?");
    expect(widgetsPageHref("player-health")).toBe("/widgets?widget=player-health");
  });

  it("lets the script loader grow past the old 1200px cap for tall season cards", () => {
    const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "../../..");
    const loader = readFileSync(join(repoRoot, "public/embed.js"), "utf8");
    expect(loader).toContain("Math.min(Math.max(event.data.height, 40), 2400)");
    const migration = readFileSync(join(repoRoot, "supabase/migrations/20261220_embed_season_widget_ids.sql"), "utf8");
    for (const id of ["power-rankings", "awards-ladder", "league-leaders", "conference-standings", "playoff-picture"]) {
      expect(migration).toContain(`'${id}'`);
    }
    const healthMigration = readFileSync(join(repoRoot, "supabase/migrations/20261220_embed_player_health_widget.sql"), "utf8");
    expect(healthMigration).toContain("'player-health'");
    expect(loader).toContain('"player-health"');
  });
});

function player(partial: Partial<AwardPlayerInput> & Pick<AwardPlayerInput, "id" | "name" | "team">): AwardPlayerInput {
  return {
    games: 20,
    ppg: 12,
    rpg: 8,
    apg: 2,
    spg: 1,
    bpg: 1,
    tov: 2,
    experienceYears: 4,
    ...partial,
  };
}

describe("DPOY desk board", () => {
  it("ranks from ESPN rebounds, steals, and blocks without inventing a record", () => {
    const winPct = new Map<string, number>([
      ["SAS", 0.8],
      ["LAL", 0.4],
    ]);
    const ranked = rankDpoy(
      [
        player({ id: "1", name: "Rim Guard", team: "SAS", rpg: 11, spg: 1.2, bpg: 2.4 }),
        player({ id: "2", name: "Wing Stop", team: "LAL", rpg: 6, spg: 1.8, bpg: 0.6 }),
        player({ id: "3", name: "No Record", team: "BOS", rpg: 14, spg: 2, bpg: 3 }),
        player({ id: "4", name: "Short Sample", team: "SAS", games: 4, rpg: 15, spg: 2, bpg: 3 }),
      ],
      winPct,
    );
    expect(ranked.omittedTeam).toBe(1);
    expect(ranked.ranked.map((row) => row.name)).toEqual(["Rim Guard", "Wing Stop"]);
    expect(ranked.ranked[0]?.line).toContain("rebounds");
    expect(ranked.ranked[0]?.score).toBeGreaterThan(ranked.ranked[1]?.score ?? 0);
  });
});
