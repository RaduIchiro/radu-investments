import { SETTINGS } from "../content";
import { PORTFOLIO } from "../data/portfolio";
import { usePrefs } from "../hooks/usePrefs";
import { longDate } from "../lib/format";
import { ArrowLeftIcon } from "./Icons";
import styles from "./Footer.module.css";
import { cx } from "../lib/css";

export function Footer() {
  const { t, lang } = usePrefs();
  const b = PORTFOLIO.benchmark;
  return (
    <footer className={styles.footer}>
      <div className="wrap">
        <div className="rule" />
        <div className={styles.grid}>
          <p className={styles.disclaimer}>{t.footer.disclaimer}</p>
          <p>
            {t.footer.source(PORTFOLIO.source, longDate(PORTFOLIO.updated, lang), `${b.name} (${b.ticker}, ${b.exchange})`)}
            {PORTFOLIO.sample && <strong className={styles.sample}> {t.footer.sample}.</strong>}
          </p>
          <a className={cx("btn", styles.back)} href={SETTINGS.portfolioUrl}>
            <ArrowLeftIcon />
            {t.footer.back}
          </a>
        </div>
        <p className={styles.sign}>
          © {new Date().getFullYear()} {SETTINGS.name1} {SETTINGS.name2}
        </p>
      </div>
    </footer>
  );
}
