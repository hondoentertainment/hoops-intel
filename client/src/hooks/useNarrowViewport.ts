import { useSyncExternalStore } from "react";

const NARROW = "(max-width: 767px)";

function subscribe(onChange: () => void) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return () => {};
  const media = window.matchMedia(NARROW);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function snapshot() {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia(NARROW).matches
    : false;
}

/** Phone widths. The server snapshot stays false so hydration matches prerender. */
export function useNarrowViewport() {
  return useSyncExternalStore(subscribe, snapshot, () => false);
}
