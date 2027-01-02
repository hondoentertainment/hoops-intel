import { useLayoutEffect } from "react";
import { applyMobileTabbarFoldClear } from "../lib/mobileTabbarFold";

export function useMobileTabbarFoldClear(location: string, chromeless: boolean) {
  useLayoutEffect(() => {
    if (chromeless) return;

    let frame = 0;
    const scroller = document.querySelector(".hi-app-scroll");
    const run = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => applyMobileTabbarFoldClear());
    };
    const remeasureIfAtTop = () => {
      if ((scroller?.scrollTop ?? 0) > 1) return;
      run();
    };

    // Route entry measures even with a leftover scroll offset; later updates wait until the reader is back at the top.
    applyMobileTabbarFoldClear();
    run();
    void document.fonts?.ready.then(remeasureIfAtTop);

    window.addEventListener("resize", remeasureIfAtTop);
    const mutationObserver = typeof MutationObserver === "function" ? new MutationObserver(remeasureIfAtTop) : null;
    if (scroller) mutationObserver?.observe(scroller, { childList: true, subtree: true });
    scroller?.addEventListener("scroll", remeasureIfAtTop, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", remeasureIfAtTop);
      scroller?.removeEventListener("scroll", remeasureIfAtTop);
      mutationObserver?.disconnect();
      document.documentElement.style.removeProperty("--hi-tabbar-fold-extra");
    };
  }, [location, chromeless]);
}
