import { describe, expect, it } from "vitest";
import { buildTeamRssXml, editionMentionsTeam, teamRssEditions } from "../lib/teamRss";

const editions = [
  {
    id: "2026-12-20",
    date: "2026-12-20",
    displayDate: "December 20, 2026",
    headline: "Lakers Win at Denver",
    subheadline: "Reaves and Grimes combine for 52",
    topStory: "Los Angeles moved to 22-6.",
    teams: ["LAL", "Los Angeles Lakers", "DEN"],
  },
  {
    id: "2026-12-19",
    date: "2026-12-19",
    headline: "Suggs Erupts",
    subheadline: "Orlando stuns Brooklyn",
    topStory: "Magic road win.",
    teams: ["ORL", "BRK"],
  },
];

describe("team RSS", () => {
  it("keeps archive editions that mention the club", () => {
    expect(editionMentionsTeam(editions[0]!, "LAL")).toBe(true);
    expect(editionMentionsTeam(editions[1]!, "LAL")).toBe(false);
    expect(teamRssEditions("lal", editions).map((row) => row.date)).toEqual(["2026-12-20"]);
  });

  it("emits valid RSS 2.0 for a real abbreviation and rejects unknown slugs", () => {
    const xml = buildTeamRssXml("MIN");
    expect(xml).toContain('<rss version="2.0"');
    expect(xml).toContain("<title>Minnesota Timberwolves on Hoops Intel</title>");
    expect(xml).toContain('href="https://hoopsintel.net/team/min/feed.xml"');
    expect(xml).toContain("<item>");
    expect(buildTeamRssXml("xyz")).toBeNull();
    expect(buildTeamRssXml("minnesota-timberwolves")).toContain("/team/min/feed.xml");
  });
});
