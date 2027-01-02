export type FoldRect = {
  top: number;
  bottom: number;
  width: number;
  height: number;
};

/** Extra scrollport inset that parks the first sliced control fully below the fold. */
export function tabbarFoldExtra(floor: number, rects: FoldRect[]): number {
  for (const rect of rects) {
    if (rect.width < 8 || rect.height < 8) continue;
    if (rect.top < floor - 1 && rect.bottom > floor + 1) {
      return Math.max(0, Math.ceil(floor - rect.top));
    }
  }
  return 0;
}

function shown(el: Element): boolean {
  const style = getComputedStyle(el);
  if (style.display === "none" || style.visibility === "hidden") return false;
  const rect = el.getBoundingClientRect();
  return rect.width >= 8 && rect.height >= 8;
}

export function applyMobileTabbarFoldClear(): void {
  const shell = document.querySelector(".hi-app-shell");
  if (!(shell instanceof HTMLElement) || shell.classList.contains("hi-app-shell--chromeless")) {
    return;
  }

  document.documentElement.style.removeProperty("--hi-tabbar-fold-extra");

  if (typeof window.matchMedia === "function" && !window.matchMedia("(max-width: 767px)").matches) {
    return;
  }

  const nav = document.querySelector(".mobile-bottom-nav");
  const scroller = document.querySelector(".hi-app-scroll");
  if (!(nav instanceof HTMLElement) || !(scroller instanceof HTMLElement)) return;

  const floor = Math.min(nav.getBoundingClientRect().top, scroller.getBoundingClientRect().bottom);
  const rects = [...document.querySelectorAll("main a, main button, h1")]
    .filter((el) => shown(el) && !nav.contains(el))
    .map((el) => el.getBoundingClientRect());
  const extra = tabbarFoldExtra(floor, rects);
  if (extra > 0) {
    document.documentElement.style.setProperty("--hi-tabbar-fold-extra", `${extra}px`);
  }
}
