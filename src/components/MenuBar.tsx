import { useEffect, useState } from "react";
import { SETTINGS } from "../content";
import { usePrefs } from "../hooks/usePrefs";
import { ArrowLeftIcon, MoonIcon, PauseIcon, PlayIcon, SunIcon } from "./Icons";
import styles from "./MenuBar.module.css";

/** Time in Nagoya, refreshed every 20 seconds (text only, no animation). */
function useNagoyaTime(lang: string): string {
  const fmt = () =>
    new Intl.DateTimeFormat(lang === "fr" ? "fr-FR" : "en-GB", { weekday: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Tokyo" }).format(new Date());
  const [time, setTime] = useState(fmt);
  useEffect(() => {
    setTime(fmt());
    const id = window.setInterval(() => setTime(fmt()), 20000);
    return () => window.clearInterval(id);
  }, [lang]);
  return time;
}

/** The thin menu bar of the desktop: monogram, app name, link back, language, theme, clock. */
export function MenuBar() {
  const { t, lang, theme, paused, toggleLang, toggleTheme, togglePaused } = usePrefs();
  const time = useNagoyaTime(lang);
  return (
    <header className={styles.bar}>
      <div className={styles.left}>
        <a className={styles.mono} href="#top" aria-label={t.appName}>
          RN
        </a>
        <span className={styles.app}>{t.appName}</span>
        <a className={styles.back} href={SETTINGS.portfolioUrl} aria-label={t.footer.back}>
          <ArrowLeftIcon />
          <span>{t.backToPortfolio}</span>
        </a>
      </div>
      <div className={styles.right}>
        <button
          className={styles.tool}
          type="button"
          onClick={togglePaused}
          aria-pressed={paused}
          aria-label={paused ? t.play : t.pause}
          title={paused ? t.play : t.pause}
        >
          {paused ? <PlayIcon /> : <PauseIcon />}
        </button>
        <button className={styles.tool} type="button" onClick={toggleLang} aria-label={t.langLabel}>
          {t.langButton}
        </button>
        <button
          className={styles.tool}
          type="button"
          onClick={toggleTheme}
          aria-label={theme === "dark" ? t.themeToLight : t.themeToDark}
          title={theme === "dark" ? t.themeToLight : t.themeToDark}
        >
          {theme === "dark" ? <SunIcon /> : <MoonIcon />}
        </button>
        <span className={styles.clock}>
          <span className={styles.city}>{t.clockCity}</span> <span className="num">{time}</span>
        </span>
      </div>
    </header>
  );
}
