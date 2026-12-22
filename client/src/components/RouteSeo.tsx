import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import { useMetaTags } from "../lib/useMetaTags";
import { isPageLevelSeoRoute, playerHealthOgImage, resolveRouteSeo, toMetaTags } from "../lib/seoConfig";

function currentSearch(): string {
  return typeof window === "undefined" ? "" : window.location.search;
}

/** Applies route-level title, description, canonical, and JSON-LD for static pages. */
export default function RouteSeo() {
  const [location] = useLocation();
  const [search, setSearch] = useState(currentSearch);

  useEffect(() => {
    const sync = () => setSearch(currentSearch());
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, [location]);

  const meta = useMemo(() => {
    if (isPageLevelSeoRoute(location)) return null;
    const seo = resolveRouteSeo(location);
    if (!seo) return null;
    const tags = toMetaTags(seo);
    const path = location.split("?")[0]?.split("#")[0] || "/";
    if (path === "/player-health") {
      tags.ogImage = playerHealthOgImage(new URLSearchParams(search).get("date"));
    }
    return tags;
  }, [location, search]);

  useMetaTags({
    enabled: Boolean(meta),
    ...meta,
  });

  return null;
}
