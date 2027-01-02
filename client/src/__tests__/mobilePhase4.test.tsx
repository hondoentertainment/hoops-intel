import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import PickEm from "../components/PickEm";
import MobilePro from "../components/mobile/MobilePro";
import MobileTeam from "../components/mobile/MobileTeam";
import { teamShare } from "../lib/shareKit";
import {
  phoneArchiveItems,
  phoneConferenceRace,
  phoneDeskPickLine,
  phonePickProgress,
  phoneSplitOrDash,
  phoneTeamResult,
  type PhoneStandingSlice,
} from "../lib/mobileDesk";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "../../..");

function slice(partial: Partial<PhoneStandingSlice> & Pick<PhoneStandingSlice, "team" | "rank">): PhoneStandingSlice {
  return {
    conf: "west",
    wins: 10,
    losses: 2,
    pct: ".833",
    gb: "—",
    streak: "W2",
    last10: "8-2",
    ...partial,
  };
}

describe("phone team helpers", () => {
  it("builds a race from the rows it is given and skips a team that is not in the table", () => {
    const rows = [
      slice({ team: "SAS", rank: 1, wins: 11, losses: 2, streak: "W4" }),
      slice({ team: "LAL", rank: 2, gb: "1.5" }),
      slice({ team: "HOU", rank: 3, gb: "2" }),
      slice({ team: "POR", rank: 4, gb: "3" }),
      slice({ team: "DEN", rank: 5, gb: "4" }),
    ];
    const race = phoneConferenceRace(rows, "SAS");
    expect(race.map((row) => row.abbr)).toEqual(["SAS", "LAL", "HOU", "POR"]);
    expect(race[0]).toMatchObject({ current: true, record: "11-2", href: "/team/sas" });
    expect(phoneConferenceRace(rows, "NYK")).toEqual(race.map((row) => ({ ...row, current: false })));
    expect(phoneSplitOrDash(undefined)).toBe("—");
    expect(phoneSplitOrDash("6-0")).toBe("6-0");
  });

  it("fills mobile Home and Away from live standings splits", () => {
    render(
      <MobileTeam
        abbr="OKC"
        fullName="Oklahoma City Thunder"
        standing={slice({
          team: "OKC",
          rank: 9,
          wins: 15,
          losses: 13,
          pct: ".536",
          gb: "8",
          streak: "W1",
          last10: "5-5",
          home: "8-4",
          away: "7-9",
        })}
        conference={[]}
        recentGames={[]}
        previews={[]}
        editions={[]}
        injuries={[]}
        pulsePlayers={[]}
        playoff={null}
        unavailable={false}
        updatedLabel=""
        recordSourceLabel="Live ESPN · updated Dec 21, 12:13 PM PST"
        sharePayload={teamShare({ abbr: "OKC", name: "Oklahoma City Thunder", record: "15-13" })}
      />,
    );
    expect(screen.getByTestId("mobile-team-home")).toHaveTextContent("8-4");
    expect(screen.getByTestId("mobile-team-away")).toHaveTextContent("7-9");
    expect(screen.getByTestId("mobile-team-record-source")).toHaveTextContent("Live ESPN · updated");
    expect(screen.getByTestId("mobile-team-splits")).not.toHaveTextContent("Home—");
  });

  it("does not invent a final for a team that is not in the game", () => {
    expect(
      phoneTeamResult("SAS", { awayTeam: "BOS", homeTeam: "LAL", awayScore: 100, homeScore: 90, gameId: "BOS-LAL-20261214" }),
    ).toBeNull();
    const fixture = {
      gameId: "GSW-MEM-20261214",
      awayTeam: "GSW",
      homeTeam: "MEM",
      awayScore: 129,
      homeScore: 135,
      topPerformer: "Cedric Coward",
      topLine: "44 PTS · 6 REB",
      recap: "Cedric Coward erupted for 44. Memphis held on.",
    };
    expect(phoneTeamResult("MEM", fixture)).toMatchObject({
      result: "W",
      scoreLine: "MEM 135, GSW 129",
      href: "/game/GSW-MEM-20261214",
      leader: "Cedric Coward · 44 PTS · 6 REB",
    });
    expect(phoneTeamResult("SAS", fixture)).toBeNull();
  });

  it("puts the away team first on its own phone card and links the recap", () => {
    const memFinal = {
      awayTeam: "MEM",
      homeTeam: "LAL",
      awayScore: 112,
      homeScore: 108,
      gameId: "MEM-LAL-20261214",
      topPerformer: "Ja Morant",
      topLine: "28 PTS · 8 AST",
      recap: "Morant led Memphis past Los Angeles.",
    };
    expect(phoneTeamResult("MEM", memFinal)).toMatchObject({
      result: "W",
      scoreLine: "MEM 112, LAL 108",
      href: "/game/MEM-LAL-20261214",
      leader: "Ja Morant · 28 PTS · 8 AST",
    });
    expect(phoneTeamResult("LAL", memFinal)).toMatchObject({
      result: "L",
      scoreLine: "LAL 108, MEM 112",
      href: "/game/MEM-LAL-20261214",
    });
  });

  it("lists archive headlines that were passed in", () => {
    const items = phoneArchiveItems(
      [
        { id: "2026-12-01", displayDate: "December 1, 2026", headline: "A real headline" },
        { id: "skip", headline: "  " },
      ],
      2,
    );
    expect(items).toEqual([
      { id: "2026-12-01", when: "DEC 1, 2026", title: "A real headline", href: "/edition/2026-12-01" },
    ]);
  });
});

describe("phone pick helpers", () => {
  it("quotes desk winners from prediction copy and ignores a bare spread", () => {
    expect(phoneDeskPickLine(["SAS wins — talent", "POR -2.0", "DEN wins the glass"])).toBe(
      "The desk picked SAS and DEN. Lock yours to compare.",
    );
    expect(phoneDeskPickLine(["SAS -5.5", ""])).toMatch(/has not posted winners/);
    expect(phonePickProgress(1, 5)).toBe("1 of 5 picked");
  });

  it("locks a winner on the phone card without reading a spread", () => {
    render(
      <PickEm
        variant="phone"
        editionDate="2026-12-15"
        games={[
          {
            awayTeam: "DET",
            homeTeam: "MIA",
            awayRecord: "8-3",
            homeRecord: "7-6",
            time: "8:00 PM ET",
            tv: "NBA TV",
            spread: "MIA -1.5",
            storyline: "A fixture storyline that is not a wager.",
            prediction: "MIA wins — fixture",
            gameId: "DET-MIA-20261215",
          },
        ]}
      >
        <p>You vs. the desk</p>
      </PickEm>,
    );
    expect(screen.queryByText(/MIA -1\.5/)).toBeNull();
    expect(screen.queryByText(/-1\.5/)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Pick MIA/ }));
    expect(screen.getByRole("button", { name: /Selected MIA/ })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("1 of 1 picked")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Lock picks" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Lock picks" })).toHaveStyle({ minHeight: "44px" });
  });
});

describe("mobile team screen", () => {
  const conference = [
    slice({ team: "SAS", rank: 1, wins: 21, losses: 5, pct: ".808", streak: "W4", last10: "9-1" }),
    slice({ team: "LAL", rank: 2, wins: 19, losses: 6, pct: ".760", gb: "1.5", streak: "W3" }),
  ];

  it("stacks the profile, a real final, and the conference rows it is given", () => {
    render(
      <MobileTeam
        abbr="SAS"
        fullName="San Antonio Spurs"
        standing={conference[0]!}
        conference={conference}
        recentGames={[
          {
            gameId: "GSW-SAS-20261113",
            awayTeam: "GSW",
            homeTeam: "SAS",
            awayScore: 85,
            homeScore: 123,
            topPerformer: "Stephon Castle",
            topLine: "32 PTS · 5 REB · 6 AST",
            recap: "Castle poured in 32. Wembanyama anchored both ends.",
          },
        ]}
        previews={[]}
        editions={[{ id: "2026-11-14", displayDate: "November 14, 2026", headline: "Spurs rout the Warriors" }]}
        injuries={[]}
        pulsePlayers={[]}
        playoff={null}
        unavailable={false}
        updatedLabel=""
        sharePayload={teamShare({ abbr: "SAS", name: "San Antonio Spurs", record: "21-5" })}
      />,
    );
    expect(screen.getByRole("heading", { level: 1, name: "San Antonio Spurs" })).toBeInTheDocument();
    expect(screen.getByText("Western Conference · 1st")).toBeInTheDocument();
    expect(screen.getAllByText("21-5").length).toBeGreaterThan(0);
    expect(screen.getAllByText("—").length).toBeGreaterThan(0);
    expect(screen.queryByText("0-0")).toBeNull();
    expect(screen.getByRole("link", { name: /SAS 123, GSW 85/ })).toHaveAttribute("href", "/game/GSW-SAS-20261113");
    expect(screen.getByRole("link", { name: /LAL/ })).toHaveAttribute("href", "/team/lal");
    expect(screen.getByRole("tab", { name: "Overview" })).toHaveAttribute("aria-selected", "true");
    fireEvent.click(screen.getByRole("tab", { name: /Editions/ }));
    expect(screen.getByRole("tab", { name: /Editions/ })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("link", { name: /Spurs rout the Warriors/ })).toHaveAttribute("href", "/edition/2026-11-14");
    fireEvent.click(screen.getByRole("button", { name: "Follow SAS" }));
    expect(screen.getByRole("button", { name: "Unfollow SAS" })).toHaveAttribute("aria-pressed", "true");
  });

  it("shows tonight when the edition has a preview and no final", () => {
    const preview = {
      gameId: "SAS-TOR-20261216",
      awayTeam: "SAS",
      homeTeam: "TOR",
      time: "7:30 PM ET",
      tv: "DAZN SAS",
      storyline: "Fixture preview. Not a final.",
    };
    render(
      <MobileTeam
        abbr="SAS"
        fullName="San Antonio Spurs"
        standing={null}
        conference={[]}
        recentGames={[]}
        previews={[preview]}
        editions={[]}
        injuries={[]}
        pulsePlayers={[]}
        playoff={null}
        unavailable={false}
        updatedLabel=""
        sharePayload={teamShare({ abbr: "SAS", name: "San Antonio Spurs" })}
      />,
    );
    expect(screen.getByRole("heading", { name: "Tonight" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Last night" })).toBeNull();
    expect(screen.getByRole("link", { name: /SAS @ TOR/ })).toHaveAttribute("href", "/game/SAS-TOR-20261216");
    expect(screen.getByText("Fixture preview. Not a final.")).toBeInTheDocument();
    expect(screen.queryByText(/SAS 123/)).toBeNull();
  });
});

describe("mobile pro screen", () => {
  it("keeps checkout closed and does not start a charge from the phone plan cards", () => {
    const charges: string[] = [];
    render(
      <MobilePro
        features={[{ title: "Full Pulse Index + rationales" }, { title: "Ad-free desk" }]}
        annualPrice="$40"
        monthlyPrice="$5"
        checkoutReady={false}
        isPro={false}
        planLabel=""
        renewsLabel=""
        signedIn={false}
        error=""
        portalError=""
        checkoutLoading={null}
        portalLoading={false}
        onCheckout={(plan) => charges.push(plan)}
        onPortal={() => charges.push("portal")}
        onSignIn={() => charges.push("auth")}
      />,
    );
    expect(screen.getByRole("heading", { name: /Sharper basketball/ })).toBeInTheDocument();
    expect(screen.getByText("$40/year")).toBeInTheDocument();
    expect(screen.getByText("$5/month")).toBeInTheDocument();
    expect(screen.queryByText(/Checking checkout/)).toBeNull();
    expect(screen.getByText(/nothing is charged/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: /Monthly/ }));
    const pulse = screen.getByRole("link", { name: "Explore the free Pulse Index" });
    expect(pulse).toHaveAttribute("href", "/pulse");
    expect(pulse).toHaveStyle({ minHeight: "48px" });
    expect(charges).toEqual([]);
  });
});

describe("phase 4 page wiring", () => {
  it("keeps the desktop trees and only swaps below 768px", () => {
    const team = readFileSync(join(repoRoot, "client/src/pages/Team.tsx"), "utf8");
    const pickem = readFileSync(join(repoRoot, "client/src/pages/PickEm.tsx"), "utf8");
    const pro = readFileSync(join(repoRoot, "client/src/pages/Pro.tsx"), "utf8");
    const css = readFileSync(join(repoRoot, "client/src/styles/index.css"), "utf8");
    const pickWidget = readFileSync(join(repoRoot, "client/src/components/PickEm.tsx"), "utf8");
    expect(team).toContain("hi-narrow-only");
    expect(team).toContain("hi-wide-only");
    expect(team.indexOf("hi-wide-only")).toBeGreaterThan(team.indexOf("<MobileTeam"));
    expect(pickem).toContain("<MobilePickEm");
    expect(pickem).toContain("GuestNotice");
    expect(pickem).toContain("CampDeskEmpty");
    expect(pro).toContain("<MobilePro");
    expect(pro).toContain("Create an account");
    expect(pro).toContain('data-testid="pro-checkout-unavailable"');
    expect(pro).not.toContain("STRIPE_SECRET_KEY");
    expect(pickWidget).toContain('variant === "phone"');
    expect(css).toContain("main.hi-mobile-team");
    expect(css).toContain("main.hi-mobile-pickem");
    expect(css).toContain("main.hi-mobile-pro");
    expect(css).toMatch(/@media \(max-width: 767px\)[\s\S]*main\.hi-mobile-team/);
    expect(css).not.toMatch(/@media \(min-width: 768px\)[\s\S]{0,200}hi-mobile-team/);
  });
});
