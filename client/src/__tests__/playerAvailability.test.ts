import { afterEach, describe, expect, it, vi } from "vitest";
import {
  CLEAR_AVAILABILITY_LABEL,
  findLiveHealthPlayer,
  LIVE_HEALTHY_LABEL,
  MORNING_WIRE_LABEL,
  playerAvailability,
  playerHealthHref,
  resolveGameInjuries,
  resolvePlayerAvailability,
  resolveTeamInjuries,
} from "../lib/playerAvailability";
import type { PlayerHealthPayload, PlayerHealthPlayer } from "../lib/playerHealth";
import { injuryUpdates, pulseEdition, pulseIndex } from "../lib/pulseData";
import { loadPlayerHealth, resetPlayerHealthCache } from "../lib/usePlayerHealth";

// Keep the injury fallback contract independent of who appears on today's wire.
vi.mock("../lib/pulseData", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../lib/pulseData")>();
  return {
    ...actual,
    injuryUpdates: [
      { player: "Cooper Flagg", team: "DAL", status: "Questionable", injury: "Ankle", timeline: "Re-evaluate", impact: "medium" },
      { player: "Anthony Edwards", team: "MIN", status: "Out", injury: "Knee", timeline: "Re-evaluate", impact: "high" },
    ],
  };
});

function player(
  partial: Partial<PlayerHealthPlayer> & Pick<PlayerHealthPlayer, "id" | "name" | "teamAbbr" | "status">,
): PlayerHealthPlayer {
  return {
    slug: partial.name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, ""),
    teamName: partial.teamAbbr,
    conference: "West",
    position: "G",
    injuryType: null,
    shortComment: null,
    returnDate: null,
    ...partial,
  };
}

const edwards = player({
  id: "4594268",
  name: "Anthony Edwards",
  teamAbbr: "MIN",
  status: "Out",
  injuryType: "Knee",
  shortComment: "Edwards underwent a knee procedure.",
  returnDate: "2026-12-21",
});
const doncic = player({
  id: "3945274",
  name: "Luka Doncic",
  teamAbbr: "LAL",
  status: "Day-to-Day",
  injuryType: "Calf",
  shortComment: "Doncic is day-to-day with a calf contusion.",
  returnDate: "2026-12-21",
});
const flagg = player({
  id: "5041939",
  name: "Cooper Flagg",
  teamAbbr: "DAL",
  status: "Healthy",
});
const shannon = player({
  id: "1630545",
  name: "Terrence Shannon Jr.",
  teamAbbr: "MIN",
  status: "Out",
  injuryType: "Wrist",
  returnDate: "2026-12-21",
});

const PAYLOAD: PlayerHealthPayload = {
  updatedAt: "2026-12-20T22:25:49.786Z",
  requestedDate: "20261220",
  slateDate: "20261220",
  slateNotice: null,
  warnings: [],
  summary: {
    totalActive: 4,
    healthy: 1,
    listed: 3,
    out: 2,
    dayToDay: 1,
    statusCounts: { Healthy: 1, Out: 2, "Day-to-Day": 1 },
    injuryTypeCounts: { Knee: 1, Calf: 1, Wrist: 1 },
  },
  teams: [],
  players: [edwards, doncic, flagg, shannon],
  games: [],
};

describe("live availability matching", () => {
  it("matches by ESPN id, slug, and normalized name", () => {
    expect(findLiveHealthPlayer(PAYLOAD, { name: "Someone Else", espnId: 4594268 })?.name).toBe("Anthony Edwards");
    expect(findLiveHealthPlayer(PAYLOAD, { name: "Anthony Edwards", slug: "anthony-edwards" })?.status).toBe("Out");
    expect(findLiveHealthPlayer(PAYLOAD, { name: "Luka Dončić" })?.status).toBe("Day-to-Day");
    expect(findLiveHealthPlayer(PAYLOAD, { name: "Luka Doncic", team: "LAL" })?.id).toBe("3945274");
    expect(findLiveHealthPlayer(PAYLOAD, { name: "Gary Payton" })).toBeNull();
  });

  it("prefers live ESPN status over the morning injury wire", () => {
    const edwardsLive = resolvePlayerAvailability({
      name: "Anthony Edwards",
      slug: "anthony-edwards",
      onLiveDesk: true,
      live: PAYLOAD,
    });
    expect(edwardsLive).toMatchObject({
      kind: "listed",
      label: "Out",
      injury: "Knee",
      returnDate: "2026-12-21",
      source: "live",
    });
    expect(edwardsLive?.healthHref).toBe("/player-health?team=MIN");
    expect(edwardsLive?.note).toContain("knee procedure");
    expect(edwardsLive?.timeline).toBe("Expected return 2026-12-21");

    const doncicLive = resolvePlayerAvailability({
      name: "Luka Dončić",
      onLiveDesk: true,
      live: PAYLOAD,
    });
    expect(doncicLive?.label).toBe("Day-to-Day");
    expect(doncicLive?.injury).toBe("Calf");

    const flaggLive = resolvePlayerAvailability({
      name: "Cooper Flagg",
      onLiveDesk: true,
      live: PAYLOAD,
    });
    expect(flaggLive).toMatchObject({
      kind: "clear",
      label: LIVE_HEALTHY_LABEL,
      source: "live",
    });
    expect(playerAvailability("Cooper Flagg", true)?.label).toBe(
      injuryUpdates.find((row) => row.player === "Cooper Flagg")?.status ?? CLEAR_AVAILABILITY_LABEL,
    );
  });

  it("falls back to the morning wire and labels it when live health is unavailable", () => {
    const wired = injuryUpdates[0]!;
    const listed = resolvePlayerAvailability({
      name: wired.player,
      onLiveDesk: true,
      live: null,
      liveFailed: true,
    });
    expect(listed).toMatchObject({
      kind: "listed",
      label: wired.status,
      injury: wired.injury,
      asOf: pulseEdition.date,
      source: "morning-wire",
      sourceLabel: MORNING_WIRE_LABEL,
    });

    const clearName = pulseIndex.find((row) => !injuryUpdates.some((injury) => injury.player === row.player))?.player;
    expect(clearName).toBeTruthy();
    expect(
      resolvePlayerAvailability({
        name: clearName!,
        onLiveDesk: true,
        live: null,
        liveFailed: true,
      }),
    ).toMatchObject({
      kind: "clear",
      label: CLEAR_AVAILABILITY_LABEL,
      sourceLabel: MORNING_WIRE_LABEL,
    });
  });

  it("does not invent a live status for archive profiles missing from the ESPN roster", () => {
    expect(
      resolvePlayerAvailability({
        name: "Not On The Injury Wire",
        onLiveDesk: false,
        live: PAYLOAD,
      }),
    ).toBeNull();
  });

  it("waits for the live request before labeling a desk player from the morning wire", () => {
    expect(
      resolvePlayerAvailability({
        name: "Anthony Edwards",
        onLiveDesk: true,
        live: null,
        liveLoading: true,
      }),
    ).toBeNull();
  });
});

describe("team and game injury resolution", () => {
  it("lists every live Timberwolves injury instead of the short morning wire", () => {
    const live = resolveTeamInjuries({
      team: "MIN",
      morning: injuryUpdates,
      live: PAYLOAD,
    });
    expect(live.source).toBe("live");
    expect(live.rows.map((row) => row.player)).toEqual(["Anthony Edwards", "Terrence Shannon Jr."]);
    expect(live.healthHref).toBe("/player-health?team=MIN");

    const fallback = resolveTeamInjuries({
      team: "MIN",
      morning: injuryUpdates,
      live: null,
      liveFailed: true,
    });
    expect(fallback.sourceLabel).toBe(MORNING_WIRE_LABEL);
    expect(fallback.rows.every((row) => row.team === "MIN")).toBe(true);
  });

  it("dedupes a repeated morning-wire player on team and game fallbacks", () => {
    const morning = [
      { player: "Chet Holmgren", team: "OKC", status: "Out", injury: "Right knee", timeline: "No return timetable; missed multiple games." },
      { player: "Chet Holmgren", team: "OKC", status: "Out", injury: "Right knee stress reaction", timeline: "No timetable; Thunder managing his absence with Hartenstein and Mara." },
    ];
    const team = resolveTeamInjuries({
      team: "OKC",
      morning,
      live: null,
      liveFailed: true,
    });
    expect(team.rows).toHaveLength(1);
    expect(team.rows[0]).toMatchObject({
      player: "Chet Holmgren",
      injury: "Right knee stress reaction",
    });

    const game = resolveGameInjuries({
      away: "MIA",
      home: "OKC",
      morning,
      live: null,
      liveFailed: true,
    });
    expect(game.rows.map((row) => row.player)).toEqual(["Chet Holmgren"]);
  });

  it("overlays the more specific morning note onto a live game injury row", () => {
    const live = {
      ...PAYLOAD,
      updatedAt: "2027-01-02T00:50:00.000Z",
      players: [
        player({
          id: "4433255",
          name: "Chet Holmgren",
          teamAbbr: "OKC",
          status: "Out",
          injuryType: "Knee",
          shortComment: "Holmgren (knee) is out for Thursday's game against the Heat.",
          returnDate: "2027-01-07",
        }),
      ],
    };
    const game = resolveGameInjuries({
      away: "MIA",
      home: "OKC",
      morning: [
        {
          player: "Chet Holmgren",
          team: "OKC",
          status: "Out",
          injury: "Right knee stress reaction",
          timeline: "No timetable; Thunder managing his absence with Hartenstein and Mara.",
        },
      ],
      live,
    });
    expect(game.rows).toHaveLength(1);
    expect(game.rows[0]).toMatchObject({
      player: "Chet Holmgren",
      injury: "Right knee stress reaction",
      note: "No timetable; Thunder managing his absence with Hartenstein and Mara.",
    });
  });

  it("uses live listed players for both clubs in a game", () => {
    const live = resolveGameInjuries({
      away: "MIN",
      home: "LAL",
      gameId: "MIN-LAL-20261220",
      morning: injuryUpdates,
      live: PAYLOAD,
    });
    expect(live.rows.map((row) => row.player).sort()).toEqual(["Anthony Edwards", "Luka Doncic", "Terrence Shannon Jr."]);
    expect(live.healthHref).toBe("/player-health?game=MIN-LAL-20261220");
    expect(playerHealthHref({ team: "min" })).toBe("/player-health?team=MIN");
  });

  it("does not treat an incomplete injury feed as a confirmed healthy override", () => {
    const incomplete = { ...PAYLOAD, warnings: ["Injury feed unavailable"], players: PAYLOAD.players.map((player) => ({ ...player, status: "Healthy" as const, injuryType: null, shortComment: null, returnDate: null })) };
    const flagg = resolvePlayerAvailability({
      name: "Cooper Flagg",
      onLiveDesk: true,
      live: incomplete,
    });
    expect(flagg?.source).toBe("morning-wire");
    expect(flagg).toMatchObject({ kind: "listed", label: "Questionable", source: "morning-wire", injury: "Ankle" });

    const team = resolveTeamInjuries({
      team: "DAL",
      morning: injuryUpdates,
      live: incomplete,
    });
    expect(team.sourceLabel).toBe(MORNING_WIRE_LABEL);
    expect(team.rows).toEqual([expect.objectContaining({
      player: "Cooper Flagg", team: "DAL", status: "Questionable", injury: "Ankle",
    })]);
    const noMorningListing = resolveTeamInjuries({ team: "DAL", morning: [], live: incomplete });
    expect(noMorningListing).toMatchObject({ rows: [], source: "morning-wire", sourceLabel: MORNING_WIRE_LABEL });
    const completeFeed = resolveTeamInjuries({ team: "DAL", morning: injuryUpdates, live: PAYLOAD });
    expect(completeFeed).toMatchObject({ rows: [], source: "live" });
  });
});

describe("player health loader cache", () => {
  afterEach(() => {
    resetPlayerHealthCache();
    vi.unstubAllGlobals();
  });

  it("deduplicates in-flight requests and reuses the cached payload", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => PAYLOAD,
    });
    vi.stubGlobal("fetch", fetchMock);

    const [first, second] = await Promise.all([loadPlayerHealth(), loadPlayerHealth()]);
    expect(first.players).toHaveLength(4);
    expect(second).toBe(first);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const third = await loadPlayerHealth();
    expect(third).toBe(first);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
