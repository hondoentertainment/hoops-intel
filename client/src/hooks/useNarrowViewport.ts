import { useEffect, useState } from "react";

const NARROW = "(max-width: 767px)";

function narrowNow() {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia(NARROW).matches;
}

/** True on phone widths. One layout is mounted so a hidden twin is not in the tree. */
export function useNarrowViewport() {
  const [matches, setMatches] = useState(narrowNow);

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const media = window.matchMedia(NARROW);
    const apply = () => setMatches(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  return matches;
}
