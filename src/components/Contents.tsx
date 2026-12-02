import { SECTION_ORDER } from "../content";
import { usePrefs } from "../hooks/usePrefs";
import { type CSSVars } from "../lib/css";
import { DESK_OBJECT } from "./Objects";
import { Reveal } from "./Reveal";
import styles from "./Contents.module.css";

/** Table of contents: one object on the desk per section, each with a highlighter label. */
export function Contents() {
  const { t } = usePrefs();
  return (
    <section className="band" aria-labelledby="contents-title">
      <div className="wrap">
        <Reveal>
          <h2 id="contents-title" className={styles.title}>
            {t.contents.title}
          </h2>
          <p className={styles.intro}>{t.contents.intro}</p>
        </Reveal>
        <ol className={styles.grid}>
          {SECTION_ORDER.map(({ id, ink }, i) => {
            const Obj = DESK_OBJECT[id];
            return (
              <li key={id} style={{ "--i": i } as CSSVars}>
                <Reveal>
                  <a href={`#${id}`} className={styles.item}>
                    <span className={styles.n}>({String(i + 1).padStart(2, "0")})</span>
                    <span className={styles.tile}>
                      <Obj className={styles.obj} />
                    </span>
                    <span className={`hl hl-${ink} ${styles.label}`}>{t.sections[id]}</span>
                  </a>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
