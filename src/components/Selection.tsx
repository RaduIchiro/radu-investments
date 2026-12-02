import { useRef, type ReactNode } from "react";
import { useInView } from "../hooks/useInView";
import { cx } from "../lib/css";
import styles from "./Selection.module.css";

interface Props {
  children: ReactNode;
  className?: string;
}

/**
 * Words shown as selected text, with the blue highlight and the two drag handles of a text
 * selection. The highlight sweeps in from the left the first time it is seen (transform only).
 */
export function Selection({ children, className }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { threshold: 0.6, once: true });
  return (
    <span ref={ref} className={cx(styles.sel, inView && styles.on, className)}>
      <span className={styles.bg} aria-hidden="true" />
      <span className={styles.text}>{children}</span>
      <span className={cx(styles.handle, styles.start)} aria-hidden="true" />
      <span className={cx(styles.handle, styles.end)} aria-hidden="true" />
    </span>
  );
}
