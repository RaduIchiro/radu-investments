import { useEffect, useRef, useState } from "react";
import { SECTION_ORDER, type SectionId } from "../content";
import { useActiveSection } from "../hooks/useActiveSection";
import { usePrefs } from "../hooks/usePrefs";
import { cx } from "../lib/css";
import { CloseIcon } from "./Icons";
import { AppIcon } from "./Objects";
import styles from "./SectionTip.module.css";

const IDS = SECTION_ORDER.map((s) => s.id);
const SHOW_MS = 7000;

/**
 * A short explanation, shown as a desktop notification the first time each section comes on
 * screen. It closes by itself (the timer waits while the pointer or keyboard focus is on it).
 */
export function SectionTip() {
  const { t } = usePrefs();
  const active = useActiveSection(IDS) as SectionId | null;
  const seen = useRef(new Set<string>());
  const [tip, setTip] = useState<SectionId | null>(null);
  const [visible, setVisible] = useState(false);
  const [hold, setHold] = useState(false);

  useEffect(() => {
    if (!active || seen.current.has(active)) return;
    seen.current.add(active);
    setTip(active);
    setVisible(true);
  }, [active]);

  useEffect(() => {
    if (!visible || hold) return;
    const id = window.setTimeout(() => setVisible(false), SHOW_MS);
    return () => window.clearTimeout(id);
  }, [visible, hold, tip]);

  return (
    <div className={styles.zone} aria-live="polite">
      {tip && (
        <div
          key={tip}
          className={cx(styles.tip, visible && styles.on)}
          role="status"
          onMouseEnter={() => setHold(true)}
          onMouseLeave={() => setHold(false)}
          onFocus={() => setHold(true)}
          onBlur={() => setHold(false)}
          hidden={!visible}
        >
          <AppIcon id={tip} className={styles.icon} />
          <div className={styles.text}>
            <p className={styles.head}>
              <strong>{t.sections[tip]}</strong>
              <span>{t.tipFrom}</span>
            </p>
            <p>{t.tips[tip]}</p>
          </div>
          <button type="button" className={styles.close} onClick={() => setVisible(false)} aria-label={t.tipClose}>
            <CloseIcon />
          </button>
        </div>
      )}
    </div>
  );
}
