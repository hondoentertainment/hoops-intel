export const TEAM_NAMES: Record<string, string> = {
  ATL: "Atlanta Hawks",
  BOS: "Boston Celtics",
  BRK: "Brooklyn Nets",
  CHA: "Charlotte Hornets",
  CHI: "Chicago Bulls",
  CLE: "Cleveland Cavaliers",
  DAL: "Dallas Mavericks",
  DEN: "Denver Nuggets",
  DET: "Detroit Pistons",
  GSW: "Golden State Warriors",
  HOU: "Houston Rockets",
  IND: "Indiana Pacers",
  LAC: "LA Clippers",
  LAL: "Los Angeles Lakers",
  MEM: "Memphis Grizzlies",
  MIA: "Miami Heat",
  MIL: "Milwaukee Bucks",
  MIN: "Minnesota Timberwolves",
  NOP: "New Orleans Pelicans",
  NYK: "New York Knicks",
  OKC: "Oklahoma City Thunder",
  ORL: "Orlando Magic",
  PHI: "Philadelphia 76ers",
  PHX: "Phoenix Suns",
  POR: "Portland Trail Blazers",
  SAC: "Sacramento Kings",
  SAS: "San Antonio Spurs",
  TOR: "Toronto Raptors",
  UTA: "Utah Jazz",
  WAS: "Washington Wizards",
};

const TEAM_ALIASES: Record<string, string> = {
  BKN: "BRK",
  BK: "BRK",
  GS: "GSW",
  GSW: "GSW",
  LA: "LAL",
  NO: "NOP",
  NY: "NYK",
  SA: "SAS",
  WSH: "WAS",
};

const PLAYER_ALIASES: Record<string, string> = {
  "alperen-eng-n": "Alperen Sengun",
  "alperen-sengun": "Alperen Sengun",
  "brandon-podziemski": "Brandin Podziemski",
  "brandin-podziemski": "Brandin Podziemski",
  "cam-thomas": "Cam Thomas",
  "cameron-thomas": "Cam Thomas",
  "luka-doncic": "Luka Doncic",
  "luka-doncic-": "Luka Doncic",
  "nikola-jokic": "Nikola Jokic",
  "nikola-jokic-": "Nikola Jokic",
  "o-g-anunoby": "OG Anunoby",
  "og-anunoby": "OG Anunoby",
};

export function slugifyName(name: string): string {
  if (!name) return "";
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function canonicalizePlayerName(name: string): string {
  const slug = slugifyName(name);
  return PLAYER_ALIASES[slug] ?? name;
}

export function playerSlug(name: string): string {
  return slugifyName(canonicalizePlayerName(name));
}

/** Nickname and city slugs that fans type instead of the 3-letter desk code. */
export const TEAM_SLUG_ALIASES: Record<string, string> = {
  hawks: "ATL",
  celtics: "BOS",
  nets: "BRK",
  hornets: "CHA",
  bulls: "CHI",
  cavs: "CLE",
  cavaliers: "CLE",
  mavs: "DAL",
  mavericks: "DAL",
  nuggets: "DEN",
  pistons: "DET",
  warriors: "GSW",
  dubs: "GSW",
  rockets: "HOU",
  pacers: "IND",
  clippers: "LAC",
  clips: "LAC",
  lakers: "LAL",
  grizzlies: "MEM",
  grizz: "MEM",
  heat: "MIA",
  bucks: "MIL",
  wolves: "MIN",
  timberwolves: "MIN",
  twolves: "MIN",
  pelicans: "NOP",
  pels: "NOP",
  knicks: "NYK",
  thunder: "OKC",
  magic: "ORL",
  sixers: "PHI",
  "76ers": "PHI",
  suns: "PHX",
  blazers: "POR",
  "trail-blazers": "POR",
  kings: "SAC",
  spurs: "SAS",
  raptors: "TOR",
  raps: "TOR",
  jazz: "UTA",
  wizards: "WAS",
  wiz: "WAS",
  "los-angeles-clippers": "LAC",
  "la-lakers": "LAL",
};

export function canonicalizeTeamCode(value: string): string {
  const raw = String(value || "").trim();
  const upper = raw.toUpperCase();
  if (TEAM_NAMES[upper]) return upper;
  if (TEAM_ALIASES[upper]) return TEAM_ALIASES[upper];
  const byName = Object.entries(TEAM_NAMES).find(([, fullName]) => fullName.toUpperCase() === upper);
  return byName?.[0] ?? upper;
}

/** Resolve a URL slug, alias, or abbreviation to a canonical 3-letter code. */
export function resolveTeamAbbr(value: string): string | null {
  const raw = String(value || "").trim();
  if (!raw) return null;
  const upper = raw.toUpperCase();
  if (TEAM_NAMES[upper]) return upper;
  if (TEAM_ALIASES[upper]) return TEAM_ALIASES[upper];
  const slug = slugifyName(raw);
  if (!slug) return null;
  const slugUpper = slug.toUpperCase();
  if (TEAM_NAMES[slugUpper]) return slugUpper;
  if (TEAM_ALIASES[slugUpper]) return TEAM_ALIASES[slugUpper];
  if (TEAM_SLUG_ALIASES[slug]) return TEAM_SLUG_ALIASES[slug];
  const byName = Object.entries(TEAM_NAMES).find(([, fullName]) => slugifyName(fullName) === slug);
  return byName?.[0] ?? null;
}

export function canonicalTeamPath(value: string): string | null {
  const abbr = resolveTeamAbbr(value);
  return abbr ? `/team/${abbr.toLowerCase()}` : null;
}

export function teamSlugRedirects(): { source: string; destination: string }[] {
  const seen = new Set<string>();
  const rows: { source: string; destination: string }[] = [];
  const add = (slug: string, abbr: string) => {
    const clean = slugifyName(slug);
    const dest = `/team/${abbr.toLowerCase()}`;
    if (!clean || clean === abbr.toLowerCase()) return;
    const source = `/team/${clean}`;
    if (seen.has(source)) return;
    seen.add(source);
    rows.push({ source, destination: dest });
  };
  for (const [abbr, name] of Object.entries(TEAM_NAMES)) {
    add(name, abbr);
    add(abbr, abbr);
    const upperSource = `/team/${abbr}`;
    if (!seen.has(upperSource) && abbr !== abbr.toLowerCase()) {
      seen.add(upperSource);
      rows.push({ source: upperSource, destination: `/team/${abbr.toLowerCase()}` });
    }
  }
  for (const [alias, abbr] of Object.entries(TEAM_ALIASES)) add(alias, abbr);
  for (const [alias, abbr] of Object.entries(TEAM_SLUG_ALIASES)) add(alias, abbr);
  return rows.sort((a, b) => a.source.localeCompare(b.source));
}

export function isCanonicalTeamCode(value: string): boolean {
  return Boolean(TEAM_NAMES[canonicalizeTeamCode(value)]);
}

export function teamSlug(value: string): string {
  return canonicalizeTeamCode(value).toLowerCase();
}

export function teamName(value: string): string {
  const code = canonicalizeTeamCode(value);
  return TEAM_NAMES[code] ?? code;
}
