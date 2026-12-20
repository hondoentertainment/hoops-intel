import { TEAM_NAMES } from "./identity";

const SITE_ORIGIN = "https://hoopsintel.net";

export function teamItemListJsonLd(name: string, url: string) {
  const teams = Object.entries(TEAM_NAMES);
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    url,
    numberOfItems: teams.length,
    itemListElement: teams.map(([abbr, teamName], index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: teamName,
      url: `${SITE_ORIGIN}/team/${abbr.toLowerCase()}`,
    })),
  };
}

export function awardRacesItemListJsonLd() {
  const items = [
    { name: "MVP race", url: `${SITE_ORIGIN}/awards` },
    { name: "Rookie of the Year race", url: `${SITE_ORIGIN}/awards` },
  ];
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "NBA MVP and Rookie of the Year races",
    url: `${SITE_ORIGIN}/awards`,
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      url: item.url,
    })),
  };
}
