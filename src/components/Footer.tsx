import { useEffect, useState } from "react";
import { SETTINGS } from "../content";
import { PORTFOLIO } from "../data/portfolio";
import { usePrefs } from "../hooks/usePrefs";
import { longDate } from "../lib/format";
import { indexFund } from "../lib/indexes";
import { ArrowLeftIcon } from "./Icons";
import { Reveal } from "./Reveal";
import styles from "./Footer.module.css";

export function Footer() {
  const { t, lang, index } = usePrefs();
  const b = indexFund(index);
  /* a mailto link does nothing when no mail app is set up: the address is also copied, and said so */
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 3500);
    return () => clearTimeout(id);
  }, [copied]);
  const copy = () => {
    navigator.clipboard?.writeText(SETTINGS.email).then(() => setCopied(true), () => {});
  };
  return (
    <footer className={styles.footer}>
      <div className="wrap">
        <Reveal className={styles.cta}>
          <p className={styles.big}>
            {t.footer.ctaBefore}
            <span className="taped">{t.footer.ctaSelected}</span>
            {t.footer.ctaAfter}
          </p>
          <p className={styles.text}>{t.footer.ctaText}</p>
          <div className={styles.pills}>
            <a href={SETTINGS.portfolioUrl}>
              <ArrowLeftIcon />
              {t.footer.back}
            </a>
            <a href={SETTINGS.linkedin} target="_blank" rel="noopener noreferrer">
              {t.footer.linkedin}
            </a>
            <a href={`mailto:${SETTINGS.email}`} onClick={copy}>
              {t.footer.mail}
            </a>
          </div>
          <p className={styles.copied} data-show={copied || undefined} role="status">
            {copied ? `✓ ${t.footer.copied} · ${SETTINGS.email}` : ""}
          </p>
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
