import { useLayoutEffect } from "react";
import { applyMobileTabbarFoldClear } from "../lib/mobileTabbarFold";

export function useMobileTabbarFoldClear(location: string, chromeless: boolean) {
  useLayoutEffect(() => {
    if (chromeless) return;

    let frame = 0;
    const run = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => applyMobileTabbarFoldClear());
    };

    applyMobileTabbarFoldClear();
    run();
    void document.fonts?.ready.then(run);

    window.addEventListener("resize", run);
    const scroller = document.querySelector(".hi-app-scroll");
    const resizeObserver = typeof ResizeObserver === "function" ? new ResizeObserver(run) : null;
    if (scroller) resizeObserver?.observe(scroller);
    const mutationObserver = typeof MutationObserver === "function" ? new MutationObserver(run) : null;
    if (scroller) mutationObserver?.observe(scroller, { childList: true, subtree: true });

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", run);
      resizeObserver?.disconnect();
      mutationObserver?.disconnect();
      document.documentElement.style.removeProperty("--hi-tabbar-fold-extra");
    };
  }, [location, chromeless]);
}
