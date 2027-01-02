import { describe, expect, it } from "vitest";
import { dedupeInjuryRows, stampUniqueInjuryUpdates } from "../lib/injury-feed.mjs";

const SOURCE = `export const injuryUpdates = [
  {player:"Chet Holmgren",team: "OKC",status:"Out",injury:"Right knee",timeline:"No return timetable; missed multiple games.",impact:"high"},
  {player:"Paolo Banchero",team: "ORL",status:"Out",injury:"Right ankle sprain",timeline:"No timetable announced; missed multiple consecutive games.",impact:"high"},
  {player:"Chet Holmgren",team: "OKC",status:"Out",injury:"Right knee stress reaction",timeline:"No timetable; Thunder managing his absence with Hartenstein and Mara.",impact:"high"}
];
`;

describe("injury feed pipeline stamp", () => {
  it("collapses duplicate player rows to the specific later note", () => {
    const unique = dedupeInjuryRows([
      { player: "Chet Holmgren", team: "OKC", status: "Out", injury: "Right knee", timeline: "No return timetable; missed multiple games." },
      { player: "Chet Holmgren", team: "OKC", status: "Out", injury: "Right knee stress reaction", timeline: "No timetable; Thunder managing his absence with Hartenstein and Mara." },
    ]);
    expect(unique).toHaveLength(1);
    expect(unique[0].injury).toBe("Right knee stress reaction");

    const stamped = stampUniqueInjuryUpdates(SOURCE);
    expect(stamped.match(/Chet Holmgren/g)).toHaveLength(1);
    expect(stamped).toContain("Right knee stress reaction");
    expect(stamped).not.toContain("No return timetable; missed multiple games.");
    expect(stamped).toContain("Paolo Banchero");
  });
});
