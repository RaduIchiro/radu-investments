import { useRef } from "react";
import { PORTFOLIO } from "../data/portfolio";
import type { Slice } from "../data/types";
import { useInView } from "../hooks/useInView";
import { usePrefs } from "../hooks/usePrefs";
import { pct } from "../lib/format";
import { cx, type CSSVars } from "../lib/css";
import { DecoDivider } from "./DecoDivider";
import { SectionHeading } from "./SectionHeading";
import styles from "./Allocation.module.css";

interface PanelProps<K extends string> {
  title: string;
  slices: Slice<K>[];
  label: (key: K) => string;
}

function Panel<K extends string>({ title, slices, label }: PanelProps<K>) {
  const { lang } = usePrefs();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { threshold: 0.3, once: true });
  /* the longest bar fills its track, so small weights stay readable */
  const max = Math.max(...slices.map((s) => s.weight), 1);
  return (
    <div ref={ref} className={cx(styles.panel, inView && styles.in)}>
      <h3>{title}</h3>
      <ul aria-label={title}>
        {slices.map((s, i) => (
          <li key={s.key} style={{ "--i": i } as CSSVars}>
            <span className={styles.name}>{label(s.key)}</span>
            <span className={cx("num", styles.value)}>{pct(s.weight, lang, 1)}</span>
            <span className={styles.track} aria-hidden="true">
              <span className={styles.fill} style={{ transform: inView ? `scaleX(${s.weight / max})` : "scaleX(0)" }} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Allocation() {
  const { t } = usePrefs();
  const a = PORTFOLIO.allocation;
  return (
    <section className="band" id="allocation" aria-labelledby="allocation-title">
      <DecoDivider />
      <div className="wrap">
        <SectionHeading id="allocation-title" kicker={t.allocation.kicker} title={t.allocation.title} intro={t.allocation.intro} align="left" />
        <div className={styles.grid}>
          <Panel title={t.allocation.byType} slices={a.type} label={(k) => t.allocation.types[k]} />
          <Panel title={t.allocation.byRegion} slices={a.region} label={(k) => t.allocation.regions[k]} />
          <Panel title={t.allocation.bySector} slices={a.sector} label={(k) => t.allocation.sectors[k]} />
        </div>
        <p className="note">{t.allocation.note}</p>
      </div>
    </section>
  );
}
