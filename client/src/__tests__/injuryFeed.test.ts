import { describe, expect, it } from "vitest";
import { injuryCounts } from "../lib/enhancedDesk";
import { dedupeInjuryRows, overlayCanonicalNotes, pickCanonicalInjuryRow } from "../lib/injuryFeed";

const DUPLICATE_FIXTURE = [
  {
    player: "Chet Holmgren",
    team: "OKC",
    status: "Out",
    injury: "Right knee",
    timeline: "No return timetable; missed multiple games.",
    impact: "high",
  },
  {
    player: "Paolo Banchero",
    team: "ORL",
    status: "Out",
    injury: "Right ankle sprain",
    timeline: "No timetable announced; missed multiple consecutive games.",
    impact: "high",
  },
  {
    player: "Chet Holmgren",
    team: "OKC",
    status: "Out",
    injury: "Right knee stress reaction",
    timeline: "No timetable; Thunder managing his absence with Hartenstein and Mara.",
    impact: "high",
  },
];

describe("injury feed dedupe", () => {
  it("keeps the most specific and most recent note for a duplicated player", () => {
    const merged = dedupeInjuryRows(DUPLICATE_FIXTURE);
    expect(merged).toHaveLength(2);
    expect(merged.map((row) => row.player)).toEqual(["Chet Holmgren", "Paolo Banchero"]);
    expect(merged[0]).toMatchObject({
      player: "Chet Holmgren",
      team: "OKC",
      status: "Out",
      injury: "Right knee stress reaction",
      timeline: "No timetable; Thunder managing his absence with Hartenstein and Mara.",
    });
    expect(
      pickCanonicalInjuryRow(DUPLICATE_FIXTURE[0]!, DUPLICATE_FIXTURE[2]!, 0, 2).injury,
    ).toBe("Right knee stress reaction");
  });

  it("matches the same player by stable id even when the display name differs", () => {
    const merged = dedupeInjuryRows([
      {
        id: "4433255",
        player: "Chet Holmgren",
        team: "OKC",
        status: "Out",
        injury: "Knee",
        timeline: "Holmgren is out.",
        date: "2026-12-30T23:29Z",
      },
      {
        id: "4433255",
        player: "C. Holmgren",
        team: "OKC",
        status: "Out",
        injury: "Right knee stress reaction",
        timeline: "No timetable; Thunder managing his absence with Hartenstein and Mara.",
        date: "2027-01-01T12:00Z",
      },
    ]);
    expect(merged).toHaveLength(1);
    expect(merged[0]?.injury).toBe("Right knee stress reaction");
  });

  it("overlays the more specific morning note onto a live ESPN row for the same player", () => {
    const merged = overlayCanonicalNotes(
      [
        {
          id: "4433255",
          player: "Chet Holmgren",
          team: "OKC",
          status: "Out",
          injury: "Knee",
          timeline: "Holmgren (knee) is out for Thursday's game against the Heat.",
          updatedAt: "2026-12-30T23:29:00Z",
        },
      ],
      DUPLICATE_FIXTURE,
      { secondaryAsOf: "January 1, 2027" },
    );
    expect(merged).toHaveLength(1);
    expect(merged[0]).toMatchObject({
      player: "Chet Holmgren",
      status: "Out",
      injury: "Right knee stress reaction",
      timeline: "No timetable; Thunder managing his absence with Hartenstein and Mara.",
    });
  });

  it("counts header statuses from the deduped list", () => {
    const raw = injuryCounts(DUPLICATE_FIXTURE);
    expect(DUPLICATE_FIXTURE).toHaveLength(3);
    expect(raw).toEqual({ out: 2, dtd: 0, probable: 0, questionable: 0, all: 2 });
  });
});
