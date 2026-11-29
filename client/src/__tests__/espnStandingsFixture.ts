const EAST = ["BOS", "PHI", "DET", "ATL", "MIA", "NY", "CLE", "TOR", "ORL", "IND", "CHA", "WSH", "BKN", "CHI", "MIL"];
const WEST = ["SA", "LAL", "HOU", "POR", "MIN", "MEM", "GS", "OKC", "DEN", "DAL", "PHX", "NO", "LAC", "SAC", "UTAH"];

function entry(abbr: string, seed: number) {
  const wins = seed;
  const losses = 16 - seed;
  const pct = wins / (wins + losses);
  return {
    team: { abbreviation: abbr, displayName: `${abbr} Full`, shortDisplayName: abbr },
    stats: [
      { name: "wins", displayValue: String(wins), value: wins },
      { name: "losses", displayValue: String(losses), value: losses },
      { name: "winPercent", displayValue: pct.toFixed(3).replace(/^0/, ""), value: pct },
      { name: "gamesBehind", displayValue: seed === 1 ? "-" : String((seed - 1) / 2), value: seed === 1 ? 0 : (seed - 1) / 2 },
      { name: "streak", displayValue: seed % 2 ? "W3" : "L2", value: seed % 2 ? 3 : -2 },
      { name: "playoffSeed", displayValue: String(seed), value: seed },
      { name: "Last Ten Games", displayValue: "6-4" },
      { name: "Home", displayValue: "4-2" },
      { name: "Road", displayValue: "3-3" },
    ],
  };
}

export function espnStandingsPayload(east = EAST, west = WEST) {
  return {
    season: { displayName: "2026-27" },
    children: [
      {
        name: "Eastern Conference",
        abbreviation: "East",
        isConference: true,
        standings: { entries: [...east].reverse().map((abbr, index) => entry(abbr, east.length - index)) },
      },
      {
        name: "Western Conference",
        abbreviation: "West",
        isConference: true,
        standings: { entries: west.map((abbr, index) => entry(abbr, index + 1)) },
      },
    ],
  };
}

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}
