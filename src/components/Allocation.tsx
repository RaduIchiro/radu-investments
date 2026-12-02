import { useRef } from "react";
import { PORTFOLIO } from "../data/portfolio";
import type { Slice } from "../data/types";
import { useInView } from "../hooks/useInView";
import { usePrefs } from "../hooks/usePrefs";
import { pct } from "../lib/format";
import { cx, type CSSVars } from "../lib/css";
import { Window } from "./Window";
import styles from "./Allocation.module.css";

/** Segment colours, in order of size. Soft, distinct, readable in both themes. */
const SWATCH = ["#2f6feb", "#2c9a5c", "#f2b532", "#e9679a", "#8b7cf6", "#2bb3a6", "#ef7d57", "#7fb3f5", "#a3a3ab"];

interface BarProps<K extends string> {
  title: string;
  slices: Slice<K>[];
  label: (key: K) => string;
}

/** One "storage" bar: the whole portfolio, split into coloured segments, with its legend. */
function StorageBar<K extends string>({ title, slices, label }: BarProps<K>) {
  const { lang } = usePrefs();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { threshold: 0.4, once: true });
  const live = useInView(ref);
  return (
    <div ref={ref} className={cx(styles.row, inView && styles.in, live && "live")}>
      <h3>{title}</h3>
      <div className={styles.track} aria-hidden="true">
        <div className={styles.fill}>
          {slices.map((s, i) => (
            <span key={s.key} style={{ width: `${s.weight}%`, background: SWATCH[i % SWATCH.length] }} />
          ))}
          <span className={cx("loop", styles.sheen)} />
        </div>
      </div>
      <ul className={styles.legend}>
        {slices.map((s, i) => (
          <li key={s.key} style={{ "--c": SWATCH[i % SWATCH.length] } as CSSVars}>
            <span className={styles.dot} aria-hidden="true" />
            <span className={styles.name}>{label(s.key)}</span>
            <span className={cx("num", styles.value)}>{pct(s.weight, lang, 1)}</span>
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
    <Window id="allocation" file={t.allocation.file} title={t.allocation.title} intro={t.allocation.intro}>
      <div className={styles.rows}>
        <StorageBar title={t.allocation.byType} slices={a.type} label={(k) => t.allocation.types[k]} />
        <StorageBar title={t.allocation.byRegion} slices={a.region} label={(k) => t.allocation.regions[k]} />
        <StorageBar title={t.allocation.bySector} slices={a.sector} label={(k) => t.allocation.sectors[k]} />
      </div>
      <p className="note">{t.allocation.note}</p>
    </Window>
  );
}
