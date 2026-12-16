import { beforeEach, describe, expect, it } from "vitest";
import {
  addSlip,
  createLeague,
  decodeInvite,
  decodeSlip,
  emptyLeagueBook,
  encodeInvite,
  encodeSlip,
  formatSeasonRecord,
  inviteCodeFromSearch,
  inviteLink,
  inviteShareText,
  joinLeague,
  loadLeagueBook,
  rankLeagueMembers,
  refreshSelf,
  saveLeagueBook,
  seasonAccuracy,
  slipShareText,
  type LeagueMember,
} from "../lib/privateLeague";

const record = { wins: 4, losses: 2, streak: 1 };

describe("private league board", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("starts empty and ignores corrupt storage", () => {
    expect(loadLeagueBook()).toEqual(emptyLeagueBook());
    localStorage.setItem("hoops-intel-private-leagues", "nope");
    expect(loadLeagueBook()).toEqual(emptyLeagueBook());
  });

  it("creates a local league and round-trips an invite", () => {
    const created = createLeague(emptyLeagueBook(), {
      leagueName: "Tuesday desk",
      youName: "Ada",
      record,
      asOf: "2026-12-16",
      id: "ABCD2345",
    });
    expect(created.error).toBeUndefined();
    saveLeagueBook(created.book);
    const loaded = loadLeagueBook();
    expect(loaded.activeId).toBe("ABCD2345");
    expect(loaded.leagues[0]?.members[0]).toMatchObject({ name: "Ada", wins: 4, self: true });

    const code = encodeInvite({ id: "ABCD2345", name: "Tuesday desk" });
    expect(decodeInvite(code)).toEqual({ id: "ABCD2345", name: "Tuesday desk" });
    expect(inviteCodeFromSearch(`?league=${encodeURIComponent(code)}`)).toBe(code);
    expect(inviteShareText("Tuesday desk", "https://hoopsintel.net/pick-em?league=x")).toContain("for fun");
    const sharedInvite = inviteShareText("Tuesday desk", inviteLink(code));
    expect(decodeInvite(sharedInvite)).toEqual({ id: "ABCD2345", name: "Tuesday desk" });
    expect(decodeInvite("not-a-code")).toBeNull();
  });

  it("joins from an invite without inventing friends", () => {
    const code = encodeInvite({ id: "ZYXW9876", name: "West desk" });
    const joined = joinLeague(emptyLeagueBook(), code, "Bea", { wins: 0, losses: 0, streak: 0 }, "2026-12-16");
    expect(joined.error).toBeUndefined();
    expect(joined.book.leagues[0]?.members).toHaveLength(1);
    expect(joined.book.leagues[0]?.name).toBe("West desk");
  });

  it("adds and replaces a pasted slip, and refuses your own name", () => {
    const created = createLeague(emptyLeagueBook(), {
      leagueName: "Desk",
      youName: "Ada",
      record: { wins: 0, losses: 0, streak: 0 },
      asOf: "2026-12-16",
      id: "ABCD2345",
    });
    const league = created.book.leagues[0]!;
    const slip = encodeSlip({ name: "Bea", wins: 8, losses: 2, streak: 3, asOf: "2026-12-16" });
    const added = addSlip(league, `  ${slip}  `);
    expect(added.error).toBeUndefined();
    expect(added.league.members.map((member) => member.name)).toEqual(["Ada", "Bea"]);

    const replaced = addSlip(added.league, encodeSlip({ name: "Bea", wins: 9, losses: 2, streak: 4, asOf: "2026-12-16" }));
    expect(replaced.league.members.find((member) => member.name === "Bea")?.wins).toBe(9);

    const own = addSlip(league, encodeSlip({ name: "Ada", wins: 20, losses: 0, streak: 9, asOf: "2026-12-16" }));
    expect(own.error).toMatch(/your row/i);
    expect(decodeSlip("HIS1.not-valid")).toBeNull();

    const shared = slipShareText(
      { name: "Bea", wins: 9, losses: 2, streak: 4, asOf: "2026-12-16" },
      encodeSlip({ name: "Bea", wins: 9, losses: 2, streak: 4, asOf: "2026-12-16" }),
    );
    const fromShare = addSlip(league, shared);
    expect(fromShare.error).toBeUndefined();
    expect(fromShare.league.members.find((member) => member.name === "Bea")?.wins).toBe(9);
  });

  it("ranks settled rows by accuracy and leaves 0–0 at the bottom", () => {
    const members: LeagueMember[] = [
      { name: "Ada", wins: 0, losses: 0, streak: 0, asOf: "", self: true },
      { name: "Bea", wins: 3, losses: 1, streak: 2, asOf: "2026-12-16", self: false },
      { name: "Cy", wins: 8, losses: 8, streak: 0, asOf: "2026-12-16", self: false },
    ];
    expect(seasonAccuracy(3, 1)).toBe(75);
    expect(seasonAccuracy(0, 0)).toBeNull();
    expect(formatSeasonRecord(3, 1)).toBe("3–1");
    expect(rankLeagueMembers(members).map((member) => member.name)).toEqual(["Bea", "Cy", "Ada"]);
  });

  it("refreshes your row in every saved league and leaves friends alone", () => {
    const created = createLeague(emptyLeagueBook(), {
      leagueName: "Desk",
      youName: "Ada",
      record: { wins: 1, losses: 0, streak: 1 },
      asOf: "2026-12-15",
      id: "ABCD2345",
    });
    const second = createLeague(created.book, {
      leagueName: "Other desk",
      youName: "Ada",
      record: { wins: 1, losses: 0, streak: 1 },
      asOf: "2026-12-15",
      id: "ZYXW9876",
    });
    const withFriend = {
      ...second.book,
      activeId: "ZYXW9876",
      leagues: second.book.leagues.map((league) => (
        league.id === "ABCD2345"
          ? {
              ...league,
              members: [
                ...league.members,
                { name: "Bea", wins: 2, losses: 2, streak: 0, asOf: "2026-12-15", self: false },
              ],
            }
          : league
      )),
    };
    const next = refreshSelf(withFriend, { wins: 5, losses: 1, streak: 2 }, "2026-12-16");
    const first = next.leagues.find((league) => league.id === "ABCD2345");
    const other = next.leagues.find((league) => league.id === "ZYXW9876");
    expect(first?.members.find((member) => member.self)).toMatchObject({ wins: 5, losses: 1, streak: 2, asOf: "2026-12-16" });
    expect(other?.members.find((member) => member.self)).toMatchObject({ wins: 5, losses: 1, streak: 2, asOf: "2026-12-16" });
    expect(first?.members.find((member) => member.name === "Bea")?.wins).toBe(2);
    expect(refreshSelf(next, { wins: 5, losses: 1, streak: 2 }, "2026-12-16")).toBe(next);
  });

  it("rejects a blank name", () => {
    const created = createLeague(emptyLeagueBook(), {
      leagueName: "   ",
      youName: "Ada",
      record,
      asOf: "2026-12-16",
    });
    expect(created.error).toBeTruthy();
    expect(created.book.leagues).toHaveLength(0);
  });
});
