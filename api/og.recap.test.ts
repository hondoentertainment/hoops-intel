import { describe, expect, it } from "vitest";
import handler from "./og";
import { gamePreviews, gameResults, pulseIndex, statLeaders } from "../client/src/lib/pulseData";

describe("recap open graph image", () => {
  it("draws the committed edition and leaves spreads off the card", async () => {
    const res = await handler(new Request("https://hoopsintel.net/api/og?type=recap"));
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("image/svg+xml");
    const svg = await res.text();
    expect(svg).toContain("LAST NIGHT IN 90 SECONDS");
    expect(svg).toContain('fill="#F6F4EF"');
    expect(svg).not.toContain("<script");
    if (gameResults.length === 0) {
      expect(svg).toContain("No finals in this edition.");
    } else {
      const first = gameResults[0]!;
      expect(svg).toContain(first.awayTeam);
      expect(svg).toContain(String(first.awayScore));
      expect(svg).toContain(String(first.homeScore));
    }
    const leader = pulseIndex[0];
    if (gameResults.length > 0 && leader?.player) expect(svg).toContain(leader.player);
    const stat = statLeaders[0];
    if (gameResults.length > 0 && stat?.value) expect(svg).toContain(stat.value);
    for (const preview of gamePreviews) {
      if (preview.spread) expect(svg).not.toContain(preview.spread);
      if (preview.overUnder) expect(svg).not.toContain(preview.overUnder);
    }
  });
});
