import { useRef, type ReactNode } from "react";
import { useInView } from "../hooks/useInView";
import { cx } from "../lib/css";
import styles from "./Selection.module.css";

interface Props {
  children: ReactNode;
  className?: string;
  /** Re-select the words every few seconds while on screen */
  loop?: boolean;
}

/**
 * Words shown as selected text, with the blue highlight and the two drag handles of a text
 * selection. The highlight sweeps in from the left the first time it is seen (transform only).
 * The desk demo can drive it: data-demo="clear" empties it, data-demo="drag" sweeps it again over
 * --drag milliseconds, in step with the cursor dragging across the words.
 */
export function Selection({ children, className, loop = false }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { threshold: 0.6, once: true });
  const live = useInView(ref);
  return (
    <span ref={ref} className={cx(styles.sel, inView && styles.on, loop && live && "live", className)} data-selection="">
      <span className={cx(styles.bg, loop && inView && cx("loop", styles.reselect))} aria-hidden="true" />
      <span className={styles.text}>{children}</span>
      <span className={cx(styles.handle, styles.start)} aria-hidden="true" />
      <span className={cx(styles.handle, styles.end, loop && inView && cx("loop", styles.blink))} aria-hidden="true" />
    </span>
  );
}
