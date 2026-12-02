import { useRef } from "react";
import { SECTION_ORDER } from "../content";
import { PORTFOLIO } from "../data/portfolio";
import { useInView } from "../hooks/useInView";
import { usePrefs } from "../hooks/usePrefs";
import { longDate } from "../lib/format";
import { cx, type CSSVars } from "../lib/css";
import { Figure } from "./Figure";
import { FolderIcon } from "./Objects";
import { Selection } from "./Selection";
import { DeskDemo } from "./DeskDemo";
import styles from "./Hero.module.css";

export function Hero() {
  const { t, lang, paused } = usePrefs();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { threshold: 0.3, once: true });
  const sectionRef = useRef<HTMLElement>(null);
  const live = useInView(sectionRef);
  const deskRef = useRef<HTMLDivElement>(null);
  const first = PORTFOLIO.series[0];
  const last = PORTFOLIO.series[PORTFOLIO.series.length - 1];
  const p = last && first ? (last.portfolio / first.portfolio - 1) * 100 : 0;
  const b = last && first ? (last.benchmark / first.benchmark - 1) * 100 : 0;

  return (
    <section ref={sectionRef} className={cx(styles.hero, live && "live")} aria-labelledby="hero-title">
      <div ref={deskRef} className={cx("wrap", styles.desk)}>
        {/* desktop folders, one per section */}
        <ul className={styles.folders}>
          {SECTION_ORDER.map(({ id }, i) => (
            <li key={id} className={styles[`f${i}`]} style={{ "--i": i } as CSSVars}>
              <a href={`#${id}`} className={styles.folder} data-folder={id}>
                <FolderIcon className={cx("loop", styles.folderIcon)} />
                <span>{t.sections[id]}</span>
              </a>
            </li>
          ))}
        </ul>

        <div className={styles.center}>
          {PORTFOLIO.sample && <p className={styles.sample}>{t.sampleBanner}</p>}
          <h1 id="hero-title" className={styles.title}>
            {t.hero.titleBefore}
            <Selection>{t.hero.titleSelected}</Selection>
            {t.hero.titleAfter}
          </h1>
          <p className={styles.lede}>{t.hero.lede}</p>

          <div ref={ref} className={styles.stage}>
            {/* the key figure, as a desktop widget */}
            <div className={cx(styles.widget, inView && styles.in)} data-demo="widget">
              <div className={styles.wTop}>
                <span>{t.hero.widgetTitle}</span>
                <span className={styles.wSince}>
                  {t.hero.since} {longDate(PORTFOLIO.inception, lang)}
                </span>
              </div>
              <div className={styles.wLabel}>{t.hero.keyLabel}</div>
              <span className={styles.figure} data-demo="figure">
                <Figure className={styles.big} value={p} lang={lang} start={inView} />
              </span>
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
              </dl>
              <p className={styles.wNote}>{t.hero.keyNote}</p>
              <p className={styles.wUpdated}>
                {t.hero.updated} <span className="num">{longDate(PORTFOLIO.updated, lang)}</span>
              </p>
            </div>

            {/* a right-click menu, opened on the widget: real shortcuts */}
            <nav className={cx(styles.menu, inView && styles.in)} aria-label={t.hero.menuLabel} data-demo="menu">
              <ul>
                {t.hero.menu.map((m) => (
                  <li key={m.target}>
                    <a href={`#${m.target}`}>
                      {m.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
        <DeskDemo deskRef={deskRef} active={live && !paused} />
      </div>
    </section>
  );
}
