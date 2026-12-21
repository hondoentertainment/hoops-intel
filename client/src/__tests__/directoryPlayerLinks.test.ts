import { describe, expect, it } from "vitest";
import {
  directoryAvailabilityLabel,
  directoryPlayerHref,
  directoryPlayerMatchesAvailability,
  indexDirectoryHealth,
  matchDirectoryHealthPlayer,
} from "../lib/directoryPlayerLinks";
import { activeDirectoryPlayers } from "../lib/nbaDirectoryData";
import { findPlayerBySlug } from "../lib/playerIntel";
import { espnRosterProfile } from "../lib/espnRoster";
import { namesMatchLoosely, playerMatchKey } from "../lib/playerNameMatch";
import type { PlayerHealthPlayer } from "../lib/playerHealth";
import { playerProfileHref } from "../lib/playersIndex";

function healthPlayer(
  partial: Partial<PlayerHealthPlayer> & Pick<PlayerHealthPlayer, "id" | "name" | "slug" | "teamAbbr" | "status">,
): PlayerHealthPlayer {
  return {
    teamName: partial.teamAbbr,
    conference: "East",
    position: "G",
    injuryType: null,
    shortComment: null,
    returnDate: null,
    ...partial,
  };
}

const HEALTH: PlayerHealthPlayer[] = [
  healthPlayer({
    id: "4397183",
    name: "Aaron Wiggins",
    slug: "aaron-wiggins",
    teamAbbr: "ATL",
    status: "Out",
    injuryType: "Achilles",
    shortComment: "Wiggins is out.",
  }),
  healthPlayer({
    id: "5160992",
    name: "Alex Sarr",
    slug: "alex-sarr",
    teamAbbr: "WAS",
    status: "Healthy",
  }),
  healthPlayer({
    id: "4397475",
    name: "AJ Green",
    slug: "aj-green",
    teamAbbr: "MIL",
    status: "Day-to-Day",
    injuryType: "Ankle",
  }),
  healthPlayer({
    id: "1",
    name: "Cam Thomas",
    slug: "cam-thomas",
    teamAbbr: "BRK",
    status: "Healthy",
  }),
];

describe("directory player slug matching", () => {
  it("links Aaron Wiggins even when the browse index omits the one-mention profile", () => {
    const wiggins = activeDirectoryPlayers.find((row) => row.name === "Aaron Wiggins");
    expect(wiggins).toBeTruthy();
    expect(playerProfileHref("Aaron Wiggins")).toBeNull();
    expect(directoryPlayerHref(wiggins!)).toBe("/player/aaron-wiggins");
    expect(findPlayerBySlug("aaron-wiggins")?.name).toBe("Aaron Wiggins");
  });

  it("matches Alexandre Sarr to the existing Alex Sarr slug and AJ initials", () => {
    const sarr = activeDirectoryPlayers.find((row) => row.name === "Alexandre Sarr");
    const green = activeDirectoryPlayers.find((row) => row.name === "A.J. Green");
    expect(sarr).toBeTruthy();
    expect(green).toBeTruthy();
    expect(playerMatchKey("Alexandre Sarr")).toBe(playerMatchKey("Alex Sarr"));
    expect(playerMatchKey("A.J. Green")).toBe(playerMatchKey("AJ Green"));
    expect(namesMatchLoosely("Alperen Şengün", "Alperen Sengun")).toBe(true);
    expect(directoryPlayerHref(sarr!)).toBe("/player/alex-sarr");
    expect(directoryPlayerHref(green!)).toBe("/player/aj-green");
    expect(espnRosterProfile("Alex Sarr")?.team).toBe("WAS");
    expect(espnRosterProfile("AJ Green")?.espnId).toBe(4397475);
    expect(findPlayerBySlug("alex-sarr")).toBeTruthy();
    expect(findPlayerBySlug("aj-green")).toBeTruthy();
  });

  it("gives every active directory row a resolvable /player/:slug", () => {
    const health = indexDirectoryHealth(HEALTH);
    const missing: string[] = [];
    for (const player of activeDirectoryPlayers) {
      const live = matchDirectoryHealthPlayer(player, health);
      const href = directoryPlayerHref(player, live);
      const slug = href?.replace("/player/", "") ?? "";
      if (!href || !findPlayerBySlug(slug)) missing.push(`${player.name} -> ${href}`);
    }
    expect(missing).toEqual([]);
    expect(activeDirectoryPlayers.length).toBeGreaterThan(500);
  });

  it("falls back to the health-roster slug when no desk profile exists", () => {
    const health = indexDirectoryHealth([
      healthPlayer({
        id: "999",
        name: "Health Only Rookie",
        slug: "health-only-rookie",
        teamAbbr: "BOS",
        status: "Healthy",
      }),
    ]);
    const fake = {
      id: "espn:999",
      name: "Health Only Rookie",
      status: "active" as const,
      teams: ["BOS"],
    };
    expect(directoryPlayerHref(fake, matchDirectoryHealthPlayer(fake, health))).toBe("/player/health-only-rookie");
  });
});

describe("directory availability matching and filters", () => {
  it("matches live health by ESPN id and alias name", () => {
    const health = indexDirectoryHealth(HEALTH);
    const wiggins = activeDirectoryPlayers.find((row) => row.name === "Aaron Wiggins")!;
    const sarr = activeDirectoryPlayers.find((row) => row.name === "Alexandre Sarr")!;
    const green = activeDirectoryPlayers.find((row) => row.name === "A.J. Green")!;
    expect(matchDirectoryHealthPlayer(wiggins, health)?.status).toBe("Out");
    expect(matchDirectoryHealthPlayer(sarr, health)?.name).toBe("Alex Sarr");
    expect(matchDirectoryHealthPlayer(green, health)?.status).toBe("Day-to-Day");
  });

  it("filters Healthy, Day-to-Day, and Out without inventing a status", () => {
    const health = indexDirectoryHealth(HEALTH);
    const wiggins = matchDirectoryHealthPlayer(
      activeDirectoryPlayers.find((row) => row.name === "Aaron Wiggins")!,
      health,
    );
    const sarr = matchDirectoryHealthPlayer(
      activeDirectoryPlayers.find((row) => row.name === "Alexandre Sarr")!,
      health,
    );
    const green = matchDirectoryHealthPlayer(
      activeDirectoryPlayers.find((row) => row.name === "A.J. Green")!,
      health,
    );
    expect(directoryPlayerMatchesAvailability(wiggins, "Out")).toBe(true);
    expect(directoryPlayerMatchesAvailability(wiggins, "Healthy")).toBe(false);
    expect(directoryPlayerMatchesAvailability(sarr, "Healthy")).toBe(true);
    expect(directoryPlayerMatchesAvailability(green, "Day-to-Day")).toBe(true);
    expect(directoryPlayerMatchesAvailability(null, "Out")).toBe(false);
    expect(directoryPlayerMatchesAvailability(wiggins, "all")).toBe(true);
    expect(directoryAvailabilityLabel("Questionable")).toBe("Day-to-Day");
    expect(directoryPlayerMatchesAvailability(sarr, "Healthy", { injuryFeedIncomplete: true })).toBe(false);
    expect(directoryPlayerMatchesAvailability(wiggins, "Out", { injuryFeedIncomplete: true })).toBe(true);
  });

  it("does not treat suffix-stripped retired names as the active son", () => {
    expect(namesMatchLoosely("Gary Payton", "Gary Payton II")).toBe(false);
    expect(espnRosterProfile("Gary Payton")).toBeNull();
    expect(
      directoryPlayerHref({
        id: "Q309872",
        name: "Gary Payton",
        status: "retired",
        teams: ["SEA"],
      }),
    ).not.toBe("/player/gary-payton-ii");
    expect(
      directoryPlayerHref({
        id: "Q372180",
        name: "Ron Harper",
        status: "retired",
        teams: ["CHI"],
      }),
    ).not.toBe("/player/ron-harper-jr");
    expect(
      directoryPlayerHref({
        id: "Q1358452",
        name: "Larry Nance",
        status: "retired",
        teams: ["PHX"],
      }),
    ).not.toBe("/player/larry-nance-jr");
    const payton = activeDirectoryPlayers.find((row) => row.name === "Gary Payton II");
    expect(payton).toBeTruthy();
    expect(directoryPlayerHref(payton!)).toBe("/player/gary-payton-ii");
  });
});
