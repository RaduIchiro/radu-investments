import { useEffect, useState } from "react";
import { SETTINGS } from "../content";
import { usePrefs } from "../hooks/usePrefs";
import { ArrowLeftIcon, MoonIcon, SunIcon } from "./Icons";
import styles from "./Header.module.css";
import { cx } from "../lib/css";

export function Header() {
  const { t, theme, toggleLang, toggleTheme } = usePrefs();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={styles.header}>
      <div className={cx("wrap", styles.bar)}>
        <a className={styles.mono} href="#top" aria-label={t.hero.title}>
          R·N
        </a>
        <a className={styles.back} href={SETTINGS.portfolioUrl} aria-label={t.footer.back}>
          <ArrowLeftIcon />
          <span>{t.backToPortfolio}</span>
        </a>
        <nav id="site-nav" className={cx(styles.nav, open && styles.open)} onClick={() => setOpen(false)}>
          {t.nav.map((item) => (
            <a key={item.id} href={`#${item.id}`}>
              {item.label}
            </a>
          ))}
        </nav>
        <div className={styles.tools}>
          <div className={styles.group}>
            <button className={styles.seg} type="button" onClick={toggleLang} aria-label={t.langLabel}>
              {t.langButton}
            </button>
            <button
              className={styles.seg}
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? t.themeToLight : t.themeToDark}
              title={theme === "dark" ? t.themeToLight : t.themeToDark}
            >
              {theme === "dark" ? <SunIcon /> : <MoonIcon />}
            </button>
          </div>
          <button
            className={cx(styles.small, styles.menu)}
            type="button"
            aria-label={t.menu}
            aria-expanded={open}
            aria-controls="site-nav"
            onClick={() => setOpen((o) => !o)}
          >
            ☰
          </button>
        </div>
      </div>
    </header>
  );
}
