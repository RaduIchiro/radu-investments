import { useEffect, useState, type RefObject } from "react";

interface Options {
  /** Share of the element that must be visible to count as "in view". */
  threshold?: number;
  /** Stop observing after the first time the element is visible. */
  once?: boolean;
}

/**
 * True once `threshold` of the element is visible. It only turns false again when the element has
 * completely left the screen, so replayed animations never reset while still partly visible.
 */
export function useInView(ref: RefObject<Element>, { threshold = 0, once = false }: Options = {}): boolean {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.isIntersecting && entry.intersectionRatio >= threshold) {
          setInView(true);
          if (once) io.disconnect();
        } else if (!entry.isIntersecting) {
          setInView(false);
        }
      },
      { threshold: threshold > 0 ? [0, threshold] : [0] }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, threshold, once]);

  return inView;
}
