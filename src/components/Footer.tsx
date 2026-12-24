import { useEffect, useRef, useState } from "react";
import { SETTINGS } from "../content";
import { PORTFOLIO } from "../data/portfolio";
import { useInView } from "../hooks/useInView";
import { usePrefs } from "../hooks/usePrefs";
import { cx } from "../lib/css";
import { longDate } from "../lib/format";
import { indexFund } from "../lib/indexes";
import { ArrowLeftIcon } from "./Icons";
import { Birds, Cloud } from "./PaperSky";
import styles from "./Footer.module.css";

export function Footer() {
  const { t, lang, index, paused } = usePrefs();
  const sky = useRef<HTMLDivElement>(null);
  const live = useInView(sky);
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
      {/* the clouds follow the visitor out of the village */}
      <div ref={sky} className={cx(styles.sky, (paused || !live) && styles.still)} aria-hidden="true">
        <Cloud left="3%" top="16%" size={0.85} />
        <Cloud left="80%" top="38%" size={0.9} flip slow />
        <Birds left="84%" top="12%" />
      </div>
      <div className="wrap">
        <div className={styles.cta}>
          <p className={styles.big}>{t.footer.ask}</p>
          <p className={styles.text}>{t.footer.about}</p>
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
            {copied ? `✓ ${t.footer.copied(SETTINGS.email)}` : ""}
          </p>
        </div>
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
