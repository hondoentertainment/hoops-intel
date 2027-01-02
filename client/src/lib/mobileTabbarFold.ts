export type FoldRect = {
  top: number;
  bottom: number;
  width: number;
  height: number;
};

const SHORT_CONTROL_MAX = 72;

function flagsOverlap(floor: number, rect: FoldRect): boolean {
  if (rect.width < 8 || rect.height < 8) return false;
  const visibleTop = Math.max(rect.top, 0);
  const visibleBottom = Math.min(rect.bottom, floor);
  const visibleHeight = visibleBottom - visibleTop;
  if (visibleHeight < Math.min(24, rect.height * 0.5)) return false;
  return rect.top < floor - 1 && rect.bottom > floor + 8;
}

/** Extra scrollport inset that parks the first sliced short control below the fold. */
export function tabbarFoldExtra(floor: number, rects: FoldRect[]): number {
  for (const rect of rects) {
    if (rect.height > SHORT_CONTROL_MAX) continue;
    if (!flagsOverlap(floor, rect)) continue;
    return Math.max(0, Math.ceil(floor - rect.top));
  }
  return 0;
}

function shown(el: Element): boolean {
  const style = getComputedStyle(el);
  if (style.display === "none" || style.visibility === "hidden") return false;
  const rect = el.getBoundingClientRect();
  return rect.width >= 8 && rect.height >= 8;
}

function isPinned(el: Element): boolean {
  let node: Element | null = el;
  while (node && node !== document.body) {
    const position = getComputedStyle(node).position;
    if (position === "sticky" || position === "fixed") return true;
    node = node.parentElement;
  }
  return false;
}

function firstPaintRect(el: Element, scroller: HTMLElement): FoldRect {
  const rect = el.getBoundingClientRect();
  const root = scroller.getBoundingClientRect();
  // Sticky and fixed controls stay in the viewport, so scrollTop is not their first-paint offset.
  const shift = isPinned(el) ? 0 : scroller.scrollTop;
  return {
    top: rect.top - root.top + shift,
    bottom: rect.bottom - root.top + shift,
    width: rect.width,
    height: rect.height,
  };
}

function currentFoldExtra(): number {
  const raw = getComputedStyle(document.documentElement).getPropertyValue("--hi-tabbar-fold-extra").trim();
  const value = Number.parseFloat(raw);
  return Number.isFinite(value) ? value : 0;
}

function writeFoldExtra(extra: number): void {
  const next = extra > 0 ? `${extra}px` : "";
  const current = document.documentElement.style.getPropertyValue("--hi-tabbar-fold-extra").trim();
  if (next === current) return;
  if (next) document.documentElement.style.setProperty("--hi-tabbar-fold-extra", next);
  else document.documentElement.style.removeProperty("--hi-tabbar-fold-extra");
}

export function applyMobileTabbarFoldClear(): void {
  const shell = document.querySelector(".hi-app-shell");
  if (!(shell instanceof HTMLElement) || shell.classList.contains("hi-app-shell--chromeless")) {
    return;
  }

  if (typeof window.matchMedia === "function" && !window.matchMedia("(max-width: 767px)").matches) {
    writeFoldExtra(0);
    return;
  }

  const nav = document.querySelector(".mobile-bottom-nav");
  const scroller = document.querySelector(".hi-app-scroll");
  if (!(nav instanceof HTMLElement) || !(scroller instanceof HTMLElement)) return;

  // A scrolled reader keeps an already applied inset so the scrollport does not jump.
  // Route entry clears the inset first, so a leftover scroll offset must still measure.
  if (scroller.scrollTop > 1 && currentFoldExtra() > 0) return;

  const floor = scroller.clientHeight + currentFoldExtra();
  const rects = [...document.querySelectorAll("main a, main button, h1")]
    .filter((el) => shown(el) && !nav.contains(el))
    .map((el) => firstPaintRect(el, scroller));
  writeFoldExtra(tabbarFoldExtra(floor, rects));
}
