import { useMemo, useRef } from "react";
import { PORTFOLIO } from "../data/portfolio";
import { useInView } from "../hooks/useInView";
import { usePrefs } from "../hooks/usePrefs";
import { signedPct } from "../lib/format";
import { cx, type CSSVars } from "../lib/css";
import { indexLevel } from "../lib/indexes";
import type { IndexId } from "../data/types";
import styles from "./River.module.css";

interface Month {
  key: string;
  label: string;
  partial: boolean;
  p: number;
  b: number;
}

/** Calendar-month returns from the daily series: each month from the previous month's last point. */
function months(lang: string, index: IndexId): Month[] {
  const s = PORTFOLIO.series;
  const ends = new Map<string, number>();
  s.forEach((pt, i) => ends.set(pt.date.slice(0, 7), i));
  const out: Month[] = [];
  let prev = 0;
  for (const [key, i] of ends) {
    if (i === 0) continue;
    const a = s[prev]!;
    const z = s[i]!;
    const [y, m] = key.split("-").map(Number);
    const label = new Intl.DateTimeFormat(lang === "fr" ? "fr-FR" : "en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(y!, m! - 1, 15)));
    const partial = i === s.length - 1 && Number(z.date.slice(8)) < 28;
    out.push({ key, label, partial, p: (z.portfolio / a.portfolio - 1) * 100, b: (indexLevel(z, index) / indexLevel(a, index) - 1) * 100 });
    prev = i;
  }
  return out;
}

/**
 * The months as stepping stones along a winding river (the river of the landscape): one stone per
 * calendar month, newest last. The river flows (a slow moving shine), and the stones settle in one
 * after the other the first time they are seen.
 */
export function River() {
  const { t, lang, index } = usePrefs();
  const list = useMemo(() => months(lang, index), [lang, index]);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { threshold: 0.2, once: true });
  const live = useInView(ref);
  if (!list.length) return null;
  const rows = list.length;
  /* the river's centre line, swinging left and right of the middle, one bend per stone */
  const d = Array.from({ length: rows + 1 }, (_, k) => {
    const y = k * 100;
    const x = 50 + (k % 2 ? 14 : -14);
    return k === 0 ? `M${x} 0` : `S${x} ${y - 40} ${x} ${y}`;
  }).join(" ");

  return (
    <div ref={ref} className={cx(styles.river, inView && styles.in, live && "live")}>
      <h3 className={styles.title}>{t.performance.riverTitle}</h3>
      <div className={styles.bed}>
        <svg className={styles.water} viewBox={`0 0 100 ${rows * 100}`} preserveAspectRatio="none" aria-hidden="true">
          <path d={d} className={styles.rim} />
          <path d={d} className={styles.flow} />
          <path d={d} className={cx("loop", styles.shine)} />
        </svg>
        <ol className={styles.stones}>
          {list.map((m, i) => (
            <li key={m.key} className={i % 2 ? styles.right : styles.left} style={{ "--i": i } as CSSVars}>
              <div className={styles.stone}>
                <span className={styles.month}>{t.performance.monthLabel(m.label, m.partial)}</span>
                <span className={cx("num", styles.p, m.p > 0 ? "up" : m.p < 0 ? "down" : undefined)}>{signedPct(m.p, lang)}</span>
                <span className={styles.b}>
                  {t.performance.indexes[index]} <span className="num">{signedPct(m.b, lang)}</span>
                </span>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <p className="note">{t.performance.riverNote(t.performance.indexes[index])}</p>
    </div>
  );
}
