import { useRef, useState } from "react";
import { PORTFOLIO } from "../data/portfolio";
import type { Position, ThesisPart } from "../data/types";
import { useInView } from "../hooks/useInView";
import { usePrefs } from "../hooks/usePrefs";
import { pct, signedPct } from "../lib/format";
import { cx } from "../lib/css";
import { clickOn, Hint } from "./Hint";
import { Window } from "./Window";
import styles from "./Receipt.module.css";

const PARTS: ThesisPart[] = ["why", "risk", "sell"];
/** Bar widths of the decorative barcode at the foot of the ticket */
const BARCODE = [2, 1, 1, 3, 1, 2, 1, 1, 2, 3, 1, 1, 2, 1, 3, 1, 2, 2, 1, 1, 3, 1, 2, 1, 1, 2, 1, 3, 2, 1, 1, 2, 1, 1, 3, 2, 1, 2];

function Thesis({ position }: { position: Position }) {
  const { t, lang } = usePrefs();
  const thesis = position.thesis;
  if (!thesis || !thesis.approved) return <p className={styles.pending}>{t.positions.pending}</p>;
  return (
    <div className={styles.thesis}>
      {PARTS.map((part) => (
        <div key={part}>
          <h4>{t.positions.parts[part]}</h4>
          <ul>
            {thesis.points
              .filter((p) => p.part === part)
              .map((p, i) => (
                <li key={i}>
                  <span className={cx(styles.kind, styles[p.kind])}>{t.positions.kinds[p.kind]}</span> {p.text[lang]}
                  {p.source && <span className={styles.source}> — {p.source}</span>}
                </li>
              ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function Receipt() {
  const { t, lang } = usePrefs();
  const [open, setOpen] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const printed = useInView(ref, { threshold: 0.15, once: true });
  const live = useInView(ref);
  const total = PORTFOLIO.positions.reduce((a, p) => a + p.weight, 0);
  const [y, m, d] = PORTFOLIO.updated.split("-");
  const date = lang === "fr" ? `${d}/${m}/${y}` : `${d}.${m}.${y}`;
  const firstWithThesis = PORTFOLIO.positions.find((p) => p.thesis)?.ticker;

  return (
    <Window id="positions" file={t.positions.file} title={t.positions.title} intro={t.positions.intro}>
      <div ref={ref} className={cx(styles.stage, live && "live")}>
        <div className={styles.slot} aria-hidden="true">
          <span className={cx("loop", styles.led)} />
        </div>
        <div className={styles.clip}>
          <div className={cx(styles.paper, printed && styles.printed)}>
            <header className={styles.head}>
              <p className={styles.shop}>{t.positions.shop}</p>
              <p>{t.positions.shopSub}</p>
              <p className="num">
                {t.positions.ticket} {y}-{m} · {date}
              </p>
            </header>

            <div className={cx(styles.line, styles.cols)} aria-hidden="true">
              <span>{t.positions.item}</span>
              <span>{t.positions.weight}</span>
              <span>{t.positions.performance}</span>
            </div>

            <ul className={styles.rows}>
              {PORTFOLIO.positions.map((p) => {
                const isOpen = open === p.ticker;
                const perf = p.performance;
                const cells = (
                  <>
                    <span className={styles.item}>
                      <span className={cx("num", styles.ticker)}>{p.ticker}</span>
                      <span className={styles.name}>
                        {p.name[lang]} · {t.positions.types[p.type]}
                      </span>
                    </span>
                    <span className={cx("num", styles.w)}>{pct(p.weight, lang)}</span>
                    <span className={cx("num", styles.p, perf !== null && (perf > 0 ? "up" : perf < 0 ? "down" : undefined))}>
                      {perf === null ? "—" : signedPct(perf, lang)}
                    </span>
                  </>
                );
                return (
                  <li key={p.ticker} className={cx(isOpen && styles.open)}>
                    {p.thesis ? (
                      <button
                        type="button"
                        className={styles.line}
                        aria-expanded={isOpen}
                        aria-controls={`thesis-${p.ticker}`}
                        aria-label={`${p.ticker}, ${p.name[lang]}: ${isOpen ? t.positions.close : t.positions.open}`}
                        onClick={() => setOpen(isOpen ? null : p.ticker)}
                      >
                        {cells}
                      </button>
                    ) : (
                      <div className={styles.line}>{cells}</div>
                    )}
                    {p.ticker === firstWithThesis && !isOpen && (
                      <Hint
                        id="receipt"
                        priority={8}
                        at={{ x: "26%", y: "62%" }}
                        text={t.hints.receipt.text}
                        action={{ label: t.hints.receipt.action, run: clickOn(`[aria-controls="thesis-${p.ticker}"]`) }}
                      />
                    )}
                    {p.thesis && (
                      <div id={`thesis-${p.ticker}`} className={styles.note} hidden={!isOpen}>
                        <Thesis position={p} />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>

            <div className={cx(styles.line, styles.total)}>
              <span>{t.positions.total}</span>
              <span className="num">{pct(total, lang)}</span>
            </div>
            <div className={styles.subs}>
              <span>{t.positions.subtotals}</span>
              {PORTFOLIO.allocation.type.map((s) => (
                <span key={s.key}>
                  {t.allocation.types[s.key]} <span className="num">{pct(s.weight, lang, 1)}</span>
                </span>
              ))}
            </div>

            <p className={styles.thanks}>{t.positions.thanks}</p>
            <svg className={styles.barcode} viewBox="0 0 120 26" preserveAspectRatio="none" aria-hidden="true">
              {BARCODE.reduce<{ x: number; els: JSX.Element[] }>(
                (acc, w, i) => {
                  if (i % 2 === 0) acc.els.push(<rect key={i} x={acc.x} y="0" width={w} height="26" />);
                  acc.x += w + 0.6;
                  return acc;
                },
                { x: 0, els: [] }
              ).els}
            </svg>
          </div>
        </div>
      </div>
      <p className="note">{t.positions.note}</p>
    </Window>
  );
}
