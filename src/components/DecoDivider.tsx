import styles from "./DecoDivider.module.css";

/** Thin Art déco rule with a small fan and diamond, placed between sections. */
export function DecoDivider() {
  return (
    <div className={styles.divider} aria-hidden="true">
      <span className={styles.line} />
      <svg className={styles.fan} viewBox="0 0 120 40">
        <g fill="none" stroke="currentColor" strokeWidth="1">
          <path d="M20 36 A40 40 0 0 1 100 36" />
          <path d="M34 36 A26 26 0 0 1 86 36" />
          <path d="M48 36 A12 12 0 0 1 72 36" />
          <path d="M60 36 V4" />
          <path d="M60 36 L32 12" />
          <path d="M60 36 L88 12" />
        </g>
        <path d="M60 30 l5 6 -5 6 -5 -6z" fill="currentColor" />
      </svg>
      <span className={styles.line} />
    </div>
  );
}
