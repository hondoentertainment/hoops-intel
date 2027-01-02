import { useLayoutEffect } from "react";
import { applyMobileTabbarFoldClear } from "../lib/mobileTabbarFold";

const SETTLE_MS = 800;

export function useMobileTabbarFoldClear(location: string, chromeless: boolean) {
  useLayoutEffect(() => {
    if (chromeless) return;

    let frame = 0;
    let settleTimer = 0;
    let frozen = false;

    const measure = () => {
      if (frozen) return;
      applyMobileTabbarFoldClear();
    };

    const run = () => {
      if (frozen) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };

    const startSettle = () => {
      frozen = false;
      measure();
      run();
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => {
        measure();
        frozen = true;
      }, SETTLE_MS);
    };

    startSettle();
    void document.fonts?.ready.then(run);

    const onResize = () => startSettle();
    window.addEventListener("resize", onResize);
    const scroller = document.querySelector(".hi-app-scroll");
    const mutationObserver = typeof MutationObserver === "function" ? new MutationObserver(run) : null;
    if (scroller) mutationObserver?.observe(scroller, { childList: true, subtree: true });

    return () => {
      frozen = true;
      cancelAnimationFrame(frame);
      window.clearTimeout(settleTimer);
      window.removeEventListener("resize", onResize);
      mutationObserver?.disconnect();
      document.documentElement.style.removeProperty("--hi-tabbar-fold-extra");
    };
  }, [location, chromeless]);
}
