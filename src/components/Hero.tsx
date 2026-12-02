import { useRef } from "react";
import { PORTFOLIO } from "../data/portfolio";
import { useInView } from "../hooks/useInView";
import { usePrefs } from "../hooks/usePrefs";
import { longDate } from "../lib/format";
import { cx } from "../lib/css";
import { Figure } from "./Figure";
import styles from "./Hero.module.css";

export function Hero() {
  const { t, lang } = usePrefs();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { threshold: 0.3, once: true });
  const first = PORTFOLIO.series[0];
  const last = PORTFOLIO.series[PORTFOLIO.series.length - 1];
  const p = last && first ? (last.portfolio / first.portfolio - 1) * 100 : 0;
  const b = last && first ? (last.benchmark / first.benchmark - 1) * 100 : 0;

  return (
    <section className={cx("band", styles.hero)} aria-labelledby="hero-title">
      <div className="wrap">
        {PORTFOLIO.sample && <p className={styles.sample}>{t.sampleBanner}</p>}
        <div className={styles.masthead}>
          <div className="eyebrow">{t.hero.eyebrow}</div>
          <h1 id="hero-title">{t.hero.title}</h1>
          <div className="rule" />
          <p className={styles.lede}>{t.hero.lede}</p>
        </div>

        <div ref={ref} className={styles.sheet}>
          <div className={styles.key}>
            <div className={styles.label}>
              {t.hero.keyLabel} <span className={styles.since}>({t.hero.since} {longDate(PORTFOLIO.inception, lang)})</span>
            </div>
            <Figure className={styles.big} value={p} lang={lang} start={inView} />
            <p className="note">{t.hero.keyNote}</p>
          </div>
          <dl className={styles.facts}>
            <div>
              <dt>{t.hero.benchLabel}</dt>
              <dd>
                <Figure value={b} lang={lang} start={inView} />
              </dd>
            </div>
            <div>
              <dt>{t.hero.diffLabel}</dt>
              <dd>
                <Figure value={p - b} lang={lang} start={inView} />
              </dd>
            </div>
            <div>
              <dt>{t.hero.updated}</dt>
              <dd className="num">{longDate(PORTFOLIO.updated, lang)}</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
