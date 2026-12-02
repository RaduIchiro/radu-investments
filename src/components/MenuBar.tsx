import { useEffect, useState } from "react";
import { SETTINGS } from "../content";
import { usePrefs } from "../hooks/usePrefs";
import { clickOn, Hint } from "./Hint";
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
        <span className={styles.slot}>
          <a className={styles.back} href={SETTINGS.portfolioUrl} aria-label={t.footer.back} data-control="back">
            <ArrowLeftIcon />
            <span>{t.backToPortfolio}</span>
          </a>
          <Hint id="back" priority={9} whenSection="method" text={t.hints.back.text} action={{ label: t.hints.back.action, run: clickOn('[data-control="back"]') }} />
        </span>
      </div>
      <div className={styles.right}>
        <span className={styles.slot}>
        <button
          className={styles.tool}
          type="button"
          data-control="pause"
          onClick={togglePaused}
          aria-pressed={paused}
          aria-label={paused ? t.play : t.pause}
          title={paused ? t.play : t.pause}
        >
          {paused ? <PlayIcon /> : <PauseIcon />}
        </button>
          {!paused && (
            <Hint id="pause" priority={4} whenSection="performance" align="end" text={t.hints.pause.text} action={{ label: t.hints.pause.action, run: clickOn('[data-control="pause"]') }} />
          )}
        </span>
        <span className={styles.slot}>
          <button className={styles.tool} type="button" onClick={toggleLang} aria-label={t.langLabel} data-control="lang">
            {t.langButton}
          </button>
          <Hint id="lang" priority={1} delay={2200} align="end" text={t.hints.lang.text} action={{ label: t.hints.lang.action, run: clickOn('[data-control="lang"]') }} />
        </span>
        <span className={styles.slot}>
        <button
          data-control="theme"
          className={styles.tool}
          type="button"
          onClick={toggleTheme}
          aria-label={theme === "dark" ? t.themeToLight : t.themeToDark}
          title={theme === "dark" ? t.themeToLight : t.themeToDark}
        >
          {theme === "dark" ? <SunIcon /> : <MoonIcon />}
        </button>
          <Hint
            id="theme"
            priority={6}
            whenSection="allocation"
            align="end"
            text={theme === "dark" ? t.hints.themeToLight.text : t.hints.themeToDark.text}
            action={{ label: (theme === "dark" ? t.hints.themeToLight : t.hints.themeToDark).action, run: clickOn('[data-control="theme"]') }}
          />
        </span>
        <span className={styles.clock}>
          <span className={styles.city}>{t.clockCity}</span> <span className="num">{time}</span>
        </span>
      </div>
    </header>
  );
}
