import { useEffect, useState } from "react";
import { SECTION_ORDER, SETTINGS } from "../content";
import { useActiveSection } from "../hooks/useActiveSection";
import { usePrefs } from "../hooks/usePrefs";
import { cx } from "../lib/css";
import { Hint } from "./Hint";
import { AppIcon } from "./Objects";
import styles from "./Dock.module.css";

const IDS = SECTION_ORDER.map((s) => s.id);

/** The dock: the site's navigation. A dot shows the section on screen, like a running app. */
export function Dock() {
  const { t } = usePrefs();
  const active = useActiveSection(IDS);
  /* the icon of the section just reached bounces once, like an app opening */
  const [bounce, setBounce] = useState<string | null>(null);
  useEffect(() => setBounce(active), [active]);
  return (
    <nav className={styles.dock} aria-label={t.dockLabel}>
      {SECTION_ORDER.map(({ id }) => (
        <a key={id} className={cx(styles.app, active === id && styles.active)} href={`#${id}`} aria-current={active === id ? "true" : undefined}>
          <AppIcon id={id} className={cx(styles.icon, bounce === id && styles.bounce)} />
          <span className={styles.tip}>{t.sections[id]}</span>
        </a>
      ))}
      <span className={styles.sep} aria-hidden="true" />
      <a className={styles.app} href={SETTINGS.portfolioUrl}>
        <AppIcon id="home" className={styles.icon} />
        <span className={styles.tip}>{t.footer.back}</span>
      </a>
      <Hint id="dock" priority={2} delay={5500} placement="above" align="center" at={{ x: "34%", y: "-4px" }} text={t.hints.dock.text} />
    </nav>
  );
}
