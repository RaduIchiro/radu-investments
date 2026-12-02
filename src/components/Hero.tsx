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
import { WanderingCursor } from "./WanderingCursor";
import styles from "./Hero.module.css";

/* stops of the wandering cursor (see WanderingCursor.tsx): order, and whether it clicks there */
const FOLDER_STOP: Record<number, Record<string, string>> = {
  0: { "data-waypoint": "1", "data-click": "", "data-wy": "0.35" },
  1: { "data-waypoint": "9", "data-wy": "0.35" },
  2: { "data-waypoint": "3", "data-wy": "0.35" },
  3: { "data-waypoint": "7", "data-click": "", "data-wy": "0.35" }
};
const MENU_STOP: Record<number, Record<string, string>> = {
  0: { "data-waypoint": "5", "data-wx": "0.6" },
  1: { "data-waypoint": "6", "data-wx": "0.45", "data-click": "" }
};

export function Hero() {
  const { t, lang } = usePrefs();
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
              <a href={`#${id}`} className={styles.folder} {...FOLDER_STOP[i]}>
                <FolderIcon className={cx("loop", styles.folderIcon)} />
                <span>{t.sections[id]}</span>
              </a>
            </li>
          ))}
        </ul>

        <div className={styles.center}>
          {PORTFOLIO.sample && <p className={styles.sample}>{t.sampleBanner}</p>}
          <h1 id="hero-title" className={styles.title} data-waypoint="2" data-wx="0.78" data-wy="0.28">
            {t.hero.titleBefore}
            <Selection loop>{t.hero.titleSelected}</Selection>
            {t.hero.titleAfter}
          </h1>
          <p className={styles.lede}>{t.hero.lede}</p>

          <div ref={ref} className={styles.stage}>
            {/* the key figure, as a desktop widget */}
            <div className={cx(styles.widget, inView && styles.in)} data-waypoint="4" data-wx="0.32" data-wy="0.36">
              <div className={styles.wTop}>
                <span>{t.hero.widgetTitle}</span>
                <span className={styles.wSince}>
                  {t.hero.since} {longDate(PORTFOLIO.inception, lang)}
                </span>
              </div>
              <div className={styles.wLabel}>{t.hero.keyLabel}</div>
              <Figure className={styles.big} value={p} lang={lang} start={inView} />
              <dl className={styles.facts} data-waypoint="8" data-wx="0.3" data-wy="0.6">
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
            <nav className={cx(styles.menu, inView && styles.in)} aria-label={t.hero.menuLabel}>
              <ul>
                {t.hero.menu.map((m, i) => (
                  <li key={m.target}>
                    <a href={`#${m.target}`} className={cx(i === 1 && styles.hot)} {...MENU_STOP[i]}>
                      {m.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
        <WanderingCursor deskRef={deskRef} layoutKey={lang} />
      </div>
    </section>
  );
}
