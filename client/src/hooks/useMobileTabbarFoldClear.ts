import { useLayoutEffect } from "react";
import { applyMobileTabbarFoldClear } from "../lib/mobileTabbarFold";

const SETTLE_MS = 800;
const READY_POLL_MS = 100;

function routeContentReady() {
  const loader = document.querySelector('[role="status"]');
  if (loader && /Loading /.test(loader.textContent || "")) return false;
  return Boolean(document.querySelector("main"));
}

export function useMobileTabbarFoldClear(location: string, chromeless: boolean) {
  useLayoutEffect(() => {
    if (chromeless) return;

    let frame = 0;
    let settleTimer = 0;
    let frozen = false;
    let contentReadyAt = 0;

    const measure = () => {
      if (frozen) return;
      applyMobileTabbarFoldClear();
    };

    const run = () => {
      if (frozen) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };

    const tick = () => {
      if (frozen) return;
      if (!routeContentReady()) {
        contentReadyAt = 0;
        measure();
        settleTimer = window.setTimeout(tick, READY_POLL_MS);
        return;
      }
      if (!contentReadyAt) contentReadyAt = Date.now();
      measure();
      if (Date.now() - contentReadyAt < SETTLE_MS) {
        settleTimer = window.setTimeout(tick, READY_POLL_MS);
        return;
      }
      frozen = true;
    };

    const startSettle = () => {
      frozen = false;
      contentReadyAt = 0;
      measure();
      run();
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(tick, READY_POLL_MS);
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
