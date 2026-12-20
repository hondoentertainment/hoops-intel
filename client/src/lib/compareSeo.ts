import { compareCandidateBySlug } from "./compareCatalog";
import { playerSlug } from "./identity";
import { readCompareSlugs, writeCompareSearch } from "./playerSeasonStats";
import { pulseIndex } from "./pulseData";
import { defaultPulseCompareIndexes } from "./pulseCompare";
import { SITE_ORIGIN, type PageSeo } from "./seoConfig";

export const COMPARE_OG_HUB = `${SITE_ORIGIN}/api/og?type=compare`;

export function compareOgImageUrl(a?: string | null, b?: string | null): string {
  const left = String(a ?? "").trim().toLowerCase();
  const right = String(b ?? "").trim().toLowerCase();
  if (!left || !right || left === right) return COMPARE_OG_HUB;
  return `${SITE_ORIGIN}/api/og?type=compare&a=${encodeURIComponent(left)}&b=${encodeURIComponent(right)}`;
}

export function seasonCompareShareRoute(a: string, b: string): string {
  return `/tools/compare${writeCompareSearch(a, b)}`;
}

export function seasonComparePageSeo(search = ""): PageSeo {
  const slugs = readCompareSlugs(search.startsWith("?") || search === "" ? search : `?${search}`);
  const left = slugs.a ? compareCandidateBySlug(slugs.a) : null;
  const right = slugs.b ? compareCandidateBySlug(slugs.b) : null;
  if (left && right && left.slug !== right.slug) {
    return {
      title: `${left.name} vs ${right.name} Season Stats | Hoops Intel`,
      description: `${left.name} and ${right.name} side by side on ESPN regular-season averages, including points, rebounds, assists, and shooting splits.`,
      canonicalPath: seasonCompareShareRoute(left.slug, right.slug),
      ogImage: compareOgImageUrl(left.slug, right.slug),
    };
  }
  return {
    title: "Compare NBA Season Stats | Hoops Intel",
    description:
      "Compare any two current NBA players on ESPN regular-season averages, with a shareable link for the pairing.",
    canonicalPath: "/tools/compare",
    ogImage: COMPARE_OG_HUB,
  };
}

export function pulseCompareShareRoute(aName: string, bName: string): string {
  const params = new URLSearchParams();
  if (aName) params.set("a", aName);
  if (bName) params.set("b", bName);
  const query = params.toString();
  return query ? `/compare-players?${query}` : "/compare-players";
}

export function pulseComparePageSeo(search = ""): PageSeo {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const queryA = (params.get("a") || params.get("player") || "").trim();
  const queryB = (params.get("b") || "").trim();
  const pair = defaultPulseCompareIndexes(pulseIndex, queryA, queryB);
  const left = pulseIndex[pair.aIdx];
  const right = pulseIndex[pair.bIdx];
  if (left && right && left.player !== right.player) {
    const aSlug = playerSlug(left.player);
    const bSlug = playerSlug(right.player);
    const useQuery = Boolean(queryA || queryB);
    return {
      title: `${left.player} vs ${right.player} Pulse Compare | Hoops Intel`,
      description: `${left.player} and ${right.player} side by side on today's Pulse Index rankings, signals, and desk notes.`,
      canonicalPath: useQuery ? pulseCompareShareRoute(left.player, right.player) : "/compare-players",
      ogImage: compareOgImageUrl(aSlug, bSlug),
    };
  }
  return {
    title: "Compare Players — Pulse Index | Hoops Intel",
    description: "Side-by-side Pulse Index™ comparisons for NBA players.",
    canonicalPath: "/compare-players",
    ogImage: COMPARE_OG_HUB,
  };
}

export function pulseCompareSeoFromNames(aName: string, bName: string, queryPresent: boolean): PageSeo {
  if (aName && bName && aName !== bName) {
    return {
      title: `${aName} vs ${bName} Pulse Compare | Hoops Intel`,
      description: `${aName} and ${bName} side by side on today's Pulse Index rankings, signals, and desk notes.`,
      canonicalPath: queryPresent ? pulseCompareShareRoute(aName, bName) : "/compare-players",
      ogImage: compareOgImageUrl(playerSlug(aName), playerSlug(bName)),
    };
  }
  return pulseComparePageSeo("");
}

export function seasonCompareSeoFromSlugs(a: string, b: string): PageSeo {
  return seasonComparePageSeo(writeCompareSearch(a, b));
}
