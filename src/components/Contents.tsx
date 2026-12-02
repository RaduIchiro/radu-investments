import { useRef } from "react";
import { SECTION_ORDER } from "../content";
import { useInView } from "../hooks/useInView";
import { usePrefs } from "../hooks/usePrefs";
import { cx, type CSSVars } from "../lib/css";
import { DESK_OBJECT } from "./Objects";
import { Reveal } from "./Reveal";
import styles from "./Contents.module.css";

/** Table of contents: one object on the desk per section, each with a highlighter label. */
export function Contents() {
  const { t } = usePrefs();
  const ref = useRef<HTMLOListElement>(null);
  const live = useInView(ref);
  return (
    <section className="band" aria-labelledby="contents-title">
      <div className="wrap">
        <Reveal>
          <h2 id="contents-title" className={styles.title}>
            {t.contents.title}
          </h2>
          <p className={styles.intro}>{t.contents.intro}</p>
        </Reveal>
        <ol ref={ref} className={cx(styles.grid, live && "live")}>
          {SECTION_ORDER.map(({ id, ink }, i) => {
            const Obj = DESK_OBJECT[id];
            return (
              <li key={id} style={{ "--i": i } as CSSVars}>
                <Reveal>
                  <a href={`#${id}`} className={styles.item}>
                    <span className={styles.n}>({String(i + 1).padStart(2, "0")})</span>
                    <span className={cx("loop", styles.tile)}>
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
