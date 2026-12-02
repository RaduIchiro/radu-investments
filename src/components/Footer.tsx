import { SETTINGS } from "../content";
import { PORTFOLIO } from "../data/portfolio";
import { usePrefs } from "../hooks/usePrefs";
import { longDate } from "../lib/format";
import { ArrowLeftIcon } from "./Icons";
import { Reveal } from "./Reveal";
import { Selection } from "./Selection";
import styles from "./Footer.module.css";

export function Footer() {
  const { t, lang } = usePrefs();
  const b = PORTFOLIO.benchmark;
  return (
    <footer className={styles.footer}>
      <div className="wrap">
        <Reveal className={styles.cta}>
          <p className={styles.big}>
            {t.footer.ctaBefore}
            <Selection loop>{t.footer.ctaSelected}</Selection>
            {t.footer.ctaAfter}
          </p>
          <p className={styles.text}>{t.footer.ctaText}</p>
          <div className={styles.pills}>
            <a href={SETTINGS.portfolioUrl}>
              <ArrowLeftIcon />
              {t.footer.back}
            </a>
            <a href={SETTINGS.linkedin}>{t.footer.linkedin}</a>
          </div>
        </Reveal>
        <div className={styles.legal}>
          <p className={styles.disclaimer}>{t.footer.disclaimer}</p>
          <p>
            {t.footer.source(PORTFOLIO.source, longDate(PORTFOLIO.updated, lang), `${b.name} (${b.ticker}, ${b.exchange})`)}
            {PORTFOLIO.sample && <strong> {t.footer.sample}.</strong>}
          </p>
          <p>
            © {new Date().getFullYear()} {SETTINGS.name1} {SETTINGS.name2}
          </p>
        </div>
      </div>
    </footer>
  );
}
