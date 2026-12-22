import { useRef, useState } from "react";
import { PORTFOLIO } from "../data/portfolio";
import type { AssetType, Position, ThesisPart, TypeBucket } from "../data/types";
import { useInView } from "../hooks/useInView";
import { usePrefs } from "../hooks/usePrefs";
import { dayMonth, pct, signedPct } from "../lib/format";
import { cx, type CSSVars } from "../lib/css";
import { clickOn, Hint } from "./Hint";
import { Window } from "./Window";
import styles from "./Receipt.module.css";

const PARTS: ThesisPart[] = ["why", "risk", "sell"];
/** Delay between two printed lines (ms) */
const LINE_MS = 85;
/** Highlighter colour of the ticker stroke, by type: ETFs blue, stocks yellow, money market and cash green */
const INK: Record<AssetType, string> = { etf: "hl-blue", stock: "hl-yellow", moneyMarket: "hl-green", cash: "hl-green" };
const BUCKET_INK: Record<TypeBucket, string> = { etf: "hl-blue", stock: "hl-yellow", cash: "hl-green" };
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
  const n = PORTFOLIO.positions.length;
  const totalLine = n + 2;
  const lines = n + 6;
  /** Style of the k-th printed line: it appears k × LINE_MS after printing starts */
  const at = (k: number): CSSVars => ({ "--n": k });
  const balanced = Math.abs(total - 100) <= 0.5;

  return (
    <Window id="positions" file={t.positions.file} title={t.positions.title}>
      <div ref={ref} className={cx(styles.stage, live && "live")}>
        <div className={styles.clip}>
          <div className={cx(styles.paper, printed && styles.printed)} style={{ "--feed": `${lines * LINE_MS + 500}ms`, "--step": `${LINE_MS}ms` } as CSSVars}>
            {/* a till receipt kept as a souvenir and taped into the collage */}
            <span className={cx("tape", styles.tapeL)} aria-hidden="true" />
            <span className={cx("tape", styles.tapeR)} aria-hidden="true" />
            <header className={cx(styles.head, styles.pl)} style={at(0)}>
              <p className={styles.shop}>{t.positions.shop}</p>
              <p>{t.positions.shopSub}</p>
              <p className="num">
                {t.positions.ticket} {y}-{m} · {date}
              </p>
            </header>

            <div className={cx(styles.line, styles.cols, styles.pl)} style={at(1)} aria-hidden="true">
              <span>{t.positions.item}</span>
              <span>{t.positions.weight}</span>
              <span>{t.positions.performance}</span>
            </div>

            <ul className={styles.rows}>
              {PORTFOLIO.positions.map((p, i) => {
                const isOpen = open === p.ticker;
                const perf = p.performance;
                const cells = (
                  <>
                    <span className={styles.item}>
                      {/* a highlighter swipe that fits the ticker exactly, coloured by type */}
                      <span className={cx("num", styles.ticker)}>
                        <span className={cx(styles.stroke, INK[p.type])} aria-hidden="true" />
                        <span className={styles.tickerText}>{p.ticker}</span>
                      </span>
                      <span className={styles.name}>
                        {p.name[lang]} · {t.positions.types[p.type]}
                      </span>
                      {p.dividends?.map((d) => (
                        <span key={d.exDate} className={cx(styles.div, d.status === "paid" && styles.divPaid)}>
                          {t.positions.dividend(signedPct(d.net, lang), d.status === "paid", dayMonth(d.payDate, lang, PORTFOLIO.updated))}
                        </span>
                      ))}
                    </span>
                    <span className={cx("num", styles.w)}>{pct(p.weight, lang)}</span>
                    <span className={cx("num", styles.p, perf !== null && (perf > 0 ? "up" : perf < 0 ? "down" : undefined))}>
                      {perf === null ? "—" : signedPct(perf, lang)}
                    </span>
                  </>
                );
                return (
                  <li key={p.ticker} className={cx(styles.pl, isOpen && styles.open)} style={at(i + 2)}>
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
                        priority={3}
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

            <div className={cx(styles.line, styles.total, styles.pl)} style={at(totalLine)}>
              <span>{t.positions.total}</span>
              <span className="num">{pct(total, lang)}</span>
              {/* stamp, struck once the total is printed; only when the weights really add up to 100 % */}
              {balanced && (
                <span className={styles.stamp} style={at(lines)} aria-hidden="true">
                  {t.positions.stamp}
                </span>
              )}
            </div>
            <div className={cx(styles.subs, styles.pl)} style={at(totalLine + 1)}>
              <span>{t.positions.subtotals}</span>
              {PORTFOLIO.allocation.type.map((s) => (
                <span key={s.key}>
                  <span className={cx(styles.chip, BUCKET_INK[s.key])} aria-hidden="true" />
                  {t.allocation.types[s.key]} <span className="num">{pct(s.weight, lang, 1)}</span>
                </span>
              ))}
            </div>

            <p className={cx(styles.thanks, styles.pl)} style={at(totalLine + 2)}>
              {t.positions.thanks}
            </p>
            <svg className={cx(styles.barcode, styles.pl)} style={at(totalLine + 3)} viewBox="0 0 120 26" preserveAspectRatio="none" aria-hidden="true">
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
