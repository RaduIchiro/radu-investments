import { useRef } from "react";
import { PORTFOLIO } from "../data/portfolio";
import type { Slice } from "../data/types";
import { useInView } from "../hooks/useInView";
import { usePrefs } from "../hooks/usePrefs";
import { pct } from "../lib/format";
import { cx, type CSSVars } from "../lib/css";
import { Window } from "./Window";
import styles from "./Allocation.module.css";

/** Strata colours, from the landscape (they follow the theme), largest layer first */
const SWATCH = ["var(--s1)", "var(--s2)", "var(--s3)", "var(--s4)", "var(--s5)", "var(--s6)", "var(--s7)", "var(--s8)", "var(--s9)"];

interface BarProps<K extends string> {
  title: string;
  slices: Slice<K>[];
  label: (key: K) => string;
}

/** a wavy boundary between two layers, left to right, at height y (view box 0–100 wide) */
function wave(y: number, amp: number, seed: number): string {
  let d = "";
  for (let k = 0; k <= 10; k++) {
    const x = k * 10;
    const yy = y + Math.sin(k * 1.3 + seed * 2.1) * amp;
    d += k ? ` L${x} ${yy.toFixed(2)}` : `${x} ${yy.toFixed(2)}`;
  }
  return d;
}

/**
 * One breakdown as a cliff face of rock strata: each layer as thick as its share of the portfolio,
 * largest at the top, with wavy boundaries like sediment. The layers settle in from below, one
 * after the other. The legend beside it gives the exact figures.
 */
function Strata<K extends string>({ title, slices, label }: BarProps<K>) {
  const { lang } = usePrefs();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { threshold: 0.35, once: true });
  const H = 100;
  let acc = 0;
  const layers = slices.map((s, i) => {
    const top = (acc / 100) * H;
    acc += s.weight;
    const bottom = i === slices.length - 1 ? H : (acc / 100) * H;
    return { s, i, top, bottom };
  });
  return (
    <div ref={ref} className={cx(styles.row, inView && styles.in)}>
      <h3>{title}</h3>
      <div className={styles.cliff} aria-hidden="true">
        <svg viewBox="0 -4 100 108" preserveAspectRatio="none">
          {layers.map(({ s, i, top, bottom }) => {
            const ampT = i === 0 ? 2.2 : Math.min(1.6, (bottom - top) / 3);
            const ampB = Math.min(1.6, (bottom - top) / 3);
            const upper = i === 0 ? wave(top, ampT, 0.5) : wave(top, ampT, i);
            const lower = i === slices.length - 1 ? "100 104 L0 104" : wave(bottom, ampB, i + 1).split(" L").reverse().join(" L");
            return (
              <path
                key={s.key}
                d={`M${upper} L${lower} Z`}
                className={styles.layer}
                style={{ fill: SWATCH[i % SWATCH.length], "--i": i } as CSSVars}
              />
            );
          })}
        </svg>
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
    <Window id="allocation" file={t.allocation.file} title={t.allocation.title}>
      <div className={styles.rows}>
        <Strata title={t.allocation.byType} slices={a.type} label={(k) => t.allocation.types[k]} />
        <Strata title={t.allocation.byRegion} slices={a.region} label={(k) => t.allocation.regions[k]} />
        <Strata title={t.allocation.bySector} slices={a.sector} label={(k) => t.allocation.sectors[k]} />
      </div>
      <p className="note">{t.allocation.note}</p>
    </Window>
  );
}
