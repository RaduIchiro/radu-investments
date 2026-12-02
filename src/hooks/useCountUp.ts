import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "./useMediaQuery";

const ease = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * Rolls a number from 0 to `target` once `start` is true. Only the text changes: no layout
 * property is animated. With "reduce motion" the final value shows at once.
 */
export function useCountUp(target: number, start: boolean, duration = 1100): number {
  const reduced = useReducedMotion();
  const [value, setValue] = useState(reduced ? target : 0);
  const done = useRef(false);

  useEffect(() => {
    if (reduced || done.current) {
      setValue(target);
      return;
    }
    if (!start) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / duration);
      setValue(target * ease(t));
      if (t < 1) raf = requestAnimationFrame(tick);
      else done.current = true;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, start, duration, reduced]);

  return value;
}
