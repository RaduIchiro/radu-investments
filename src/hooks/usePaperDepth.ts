import { useEffect, type RefObject } from "react";

/**
 * Moves the paper layers of a scene while the page scrolls, as in the landscape at the top:
 * - `data-rise`: a cut-out that stands up like a pop-up book. It is folded behind the layer in front
 *   when the scene comes in, upright in the middle of the screen, and sinks again on the way out.
 * - `data-lag`: something far away (clouds, birds), slower than the page.
 * The value is the travel, as a share of the scene's height. Positions are read when the page changes
 * size, never while scrolling.
 */
export function usePaperDepth(ref: RefObject<HTMLElement>): void {
  useEffect(() => {
    const scene = ref.current;
    if (!scene || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const layers = [...scene.querySelectorAll<HTMLElement | SVGSVGElement>("[data-rise], [data-lag]")].map((el) => ({
      el,
      rise: Number(el.dataset.rise ?? 0),
      lag: Number(el.dataset.lag ?? 0)
    }));
    let raf = 0;
    let mid = 0;
    let h = 0;
    let last = NaN;
    const frame = () => {
      raf = 0;
      const vh = window.innerHeight;
      // 1: about to come in from below, 0: middle of the screen, -1: gone above
      const p = Math.max(-1, Math.min(1, (mid - window.scrollY - vh / 2) / ((vh + h) / 2)));
      if (p === last) return;
      last = p;
      for (const { el, rise, lag } of layers) el.style.transform = `translate3d(0, ${((rise * p * p - lag * p) * h).toFixed(1)}px, 0)`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const measure = () => {
      const r = scene.getBoundingClientRect();
      h = r.height;
      mid = r.top + window.scrollY + h / 2;
      last = NaN;
      onScroll();
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      cancelAnimationFrame(raf);
    };
  }, [ref]);
}
