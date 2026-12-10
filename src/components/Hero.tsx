import { useRef } from "react";
import { PORTFOLIO } from "../data/portfolio";
import { useInView } from "../hooks/useInView";
import { usePrefs } from "../hooks/usePrefs";
import { longDate } from "../lib/format";
import { cx } from "../lib/css";
import { indexLevel } from "../lib/indexes";
import { Figure } from "./Figure";
import { Landscape } from "./Landscape";
import styles from "./Hero.module.css";

/**
 * Home: the title and the key figure in the sky, the paper landscape below (components/Landscape).
 * The key figure is a piece of paper taped on; the shortcuts are paper tags.
 */
export function Hero() {
  const { t, lang, index } = usePrefs();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { threshold: 0.3, once: true });
  const sectionRef = useRef<HTMLElement>(null);
  const live = useInView(sectionRef);
  const first = PORTFOLIO.series[0];
  const last = PORTFOLIO.series[PORTFOLIO.series.length - 1];
  const p = last && first ? (last.portfolio / first.portfolio - 1) * 100 : 0;
  const b = last && first ? (indexLevel(last, index) / indexLevel(first, index) - 1) * 100 : 0;

  return (
    <section ref={sectionRef} className={cx(styles.hero, live && "live")} aria-labelledby="hero-title">
      <div className={cx("wrap", styles.top)}>
        <div className={styles.copy}>
          {PORTFOLIO.sample && <p className={styles.sample}>{t.sampleBanner}</p>}
          <h1 id="hero-title" className={styles.title}>
            {t.hero.titleBefore}
            <span className={styles.taped}>{t.hero.titleSelected}</span>
            {t.hero.titleAfter}
          </h1>
          <p className={styles.lede}>{t.hero.lede}</p>
          <nav className={styles.tags} aria-label={t.hero.menuLabel}>
            {t.hero.menu.map((m) => (
              <a key={m.target} href={`#${m.target}`}>
                {m.label}
              </a>
            ))}
          </nav>
        </div>

        <div ref={ref} className={cx(styles.card, inView && styles.in)}>
          <span className={cx("tape", styles.tapeL)} aria-hidden="true" />
          <span className={cx("tape", styles.tapeR)} aria-hidden="true" />
          <div className={styles.cTop}>
            <span>{t.hero.widgetTitle}</span>
            <span className={styles.since}>
              {t.hero.since} {longDate(PORTFOLIO.inception, lang)}
            </span>
          </div>
          <div className={styles.label}>{t.hero.keyLabel}</div>
          <Figure className={styles.big} value={p} lang={lang} start={inView} />
          <dl className={styles.facts}>
            <div>
              <dt>{t.hero.benchLabel(t.performance.indexes[index])}</dt>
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
          </dl>
          <p className={styles.note}>{t.hero.keyNote}</p>
          <p className={styles.updated}>
            {t.hero.updated} <span className="num">{longDate(PORTFOLIO.updated, lang)}</span>
          </p>
        </div>
      </div>
      <Landscape className={styles.land} />
      {/* the page starts on a torn sheet of paper laid over the foot of the landscape */}
      <div className={cx("torn-top", styles.foot)} aria-hidden="true" />
    </section>
  );
}
