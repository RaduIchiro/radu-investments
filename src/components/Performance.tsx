import { useMemo, useRef, useState, type PointerEvent } from "react";
import type { PeriodId } from "../content";
import { PORTFOLIO } from "../data/portfolio";
import { useInView } from "../hooks/useInView";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { usePrefs } from "../hooks/usePrefs";
import { useWidth } from "../hooks/useWidth";
import { linePath, niceTicks, periodWindow } from "../lib/chart";
import { longDate, num, shortDate, signedPct } from "../lib/format";
import { cx } from "../lib/css";
import { indexFund, indexLevel } from "../lib/indexes";
import { INDEX_IDS } from "../data/types";
import { Hint } from "./Hint";
import { River } from "./River";
import { Window } from "./Window";
import styles from "./Performance.module.css";

const PERIODS: PeriodId[] = ["1m", "3m", "all"];
const M = { top: 18, right: 58, bottom: 30, left: 8 };

export function Performance() {
  const { t, lang, index, setIndex } = usePrefs();
  const indexName = t.performance.indexes[index];
  const fund = indexFund(index);
  const lvl = (p: (typeof PORTFOLIO.series)[number]) => indexLevel(p, index);
  const [period, setPeriod] = useState<PeriodId>("all");
  const [hover, setHover] = useState<number | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const width = useWidth(boxRef);
  /* the lines draw themselves again when the visitor picks a period or an index, not on arrival */
  const [picked, setPicked] = useState(false);
  const live = useInView(boxRef);
  const narrow = useMediaQuery("(max-width: 640px)");
  const height = narrow ? 260 : 360;

  const { points, truncated } = useMemo(() => periodWindow(PORTFOLIO.series, period), [period]);
  const last = points[points.length - 1];
  const first = points[0];

  const geo = useMemo(() => {
    if (!width || points.length < 2) return null;
    const values = points.flatMap((p) => [p.portfolio, lvl(p)]);
    const lo = Math.min(...values);
    const hi = Math.max(...values);
    const pad = Math.max(0.5, (hi - lo) * 0.12);
    const yMin = lo - pad;
    const yMax = hi + pad;
    const iw = width - M.left - M.right;
    const ih = height - M.top - M.bottom;
    const x = (i: number) => M.left + (i / (points.length - 1)) * iw;
    const y = (v: number) => M.top + (1 - (v - yMin) / (yMax - yMin)) * ih;
    const xs = points.map((_, i) => x(i));
    const xTickCount = narrow ? 3 : 5;
    const xTicks = Array.from({ length: xTickCount }, (_, k) => Math.round((k * (points.length - 1)) / (xTickCount - 1)));
    return {
      xs,
      y,
      yTicks: niceTicks(yMin, yMax, narrow ? 4 : 5),
      xTicks: [...new Set(xTicks)],
      pPath: linePath(xs, points.map((p) => y(p.portfolio))),
      bPath: linePath(xs, points.map((p) => y(lvl(p)))),
      /* the same lines closed down to the axis: two ridges of cut paper */
      pArea: `${linePath(xs, points.map((p) => y(p.portfolio)))}L${(xs[xs.length - 1] ?? 0).toFixed(1)} ${height - M.bottom}L${(xs[0] ?? 0).toFixed(1)} ${height - M.bottom}Z`,
      bArea: `${linePath(xs, points.map((p) => y(lvl(p))))}L${(xs[xs.length - 1] ?? 0).toFixed(1)} ${height - M.bottom}L${(xs[0] ?? 0).toFixed(1)} ${height - M.bottom}Z`,
      iw
    };
  }, [width, height, points, narrow, index]);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!geo) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const rel = (e.clientX - rect.left - M.left) / geo.iw;
    setHover(Math.max(0, Math.min(points.length - 1, Math.round(rel * (points.length - 1)))));
  };

  const pRet = last ? last.portfolio - 100 : 0;
  const bRet = last ? lvl(last) - 100 : 0;
  const summary =
    first && last ? t.performance.summary(t.performance.periods[period], longDate(first.date, lang), longDate(last.date, lang), signedPct(pRet, lang), signedPct(bRet, lang)) : "";
  const hp = hover !== null ? points[hover] : undefined;

  return (
    <Window id="performance" file={t.performance.file} title={t.performance.title}>

        <div className={styles.toolbar}>
          <ul className={styles.legend}>
            <li>
              <span className={cx(styles.swatch, styles.swP)} aria-hidden="true" />
              {t.performance.portfolio} <strong className={cx("num", pRet > 0 ? "up" : pRet < 0 ? "down" : undefined)}>{signedPct(pRet, lang)}</strong>
            </li>
            <li>
              <span className={cx(styles.swatch, styles.swB)} aria-hidden="true" />
              {indexName} <strong className={cx("num", bRet > 0 ? "up" : bRet < 0 ? "down" : undefined)}>{signedPct(bRet, lang)}</strong>
            </li>
          </ul>
          <div className={styles.compare} role="group" aria-label={t.performance.compareLabel}>
            <span className={styles.compareLabel}>{t.performance.compareLabel}</span>
            <div className={styles.periods}>
              {INDEX_IDS.map((id) => (
                <button key={id} type="button" data-index={id} aria-pressed={index === id} className={cx(styles.period, index === id && styles.active)} onClick={() => (setIndex(id), setPicked(true))}>
                  {t.performance.indexes[id]}
                </button>
              ))}
            </div>
          </div>
          <div className={styles.periods} role="group" aria-label={t.performance.periodsLabel}>
            {PERIODS.map((id) => (
              <button key={id} type="button" data-period={id} aria-pressed={period === id} className={cx(styles.period, period === id && styles.active)} onClick={() => (setPeriod(id), setPicked(true))}>
                {t.performance.periods[id]}
              </button>
            ))}
          </div>
        </div>

        <figure className={styles.figure} aria-describedby="perf-summary">
          <div ref={boxRef} className={styles.box} style={{ height }} onPointerMove={onMove} onPointerLeave={() => setHover(null)}>
            <Hint id="chart" priority={2} at={{ x: "58%", y: "38%" }} text={t.hints.chart.text} />
            {geo && (
              <>
                {/* grid, axes and labels stay put */}
                <svg className={styles.svg} width={width} height={height} aria-hidden="true">
                  {geo.yTicks.map((v) => (
                    <g key={v}>
                      <line x1={M.left} x2={width - M.right} y1={geo.y(v)} y2={geo.y(v)} className={v === 100 ? styles.base : styles.grid} />
                      <text x={width - M.right + 8} y={geo.y(v) + 4} className={styles.tick}>
                        {num(v, lang, v % 1 ? 1 : 0)}
                      </text>
                    </g>
                  ))}
                  {geo.xTicks.map((i) => {
                    const p = points[i];
                    const x = geo.xs[i] ?? 0;
                    const anchor = i === 0 ? "start" : i === points.length - 1 ? "end" : "middle";
                    return p ? (
                      <text key={i} x={x} y={height - 8} textAnchor={anchor} className={styles.tick}>
                        {shortDate(p.date, lang)}
                      </text>
                    ) : null;
                  })}
                  <line x1={M.left} x2={width - M.right} y1={height - M.bottom} y2={height - M.bottom} className={styles.axis} />
                </svg>

                {/* after a choice of period or index, the two lines draw themselves from left to right (transform only) */}
                <div key={`${period}-${index}`} className={cx(styles.wipe, picked && styles.play)} aria-hidden="true">
                  <div className={styles.wipeInner}>
                    <svg className={styles.svg} width={width} height={height}>
                      <defs>
                        <linearGradient id="ridge" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0" className={styles.ridgeTop} />
                          <stop offset="1" className={styles.ridgeFoot} />
                        </linearGradient>
                      </defs>
                      <path d={geo.bArea} className={styles.bArea} />
                      <path d={geo.pArea} className={styles.pArea} />
                      <path d={geo.bPath} className={styles.bLine} />
                      <path d={geo.pPath} className={styles.pLine} />
                    </svg>
                  </div>
                </div>

                {last && (
                  <div className={cx(styles.ends, live && "live")} aria-hidden="true">
                    <span className={styles.dotB} style={{ transform: `translate(${(geo.xs[geo.xs.length - 1] ?? 0) - 3.5}px, ${geo.y(lvl(last)) - 3.5}px)` }} />
                    {/* the hiker on today's summit, planting a flag */}
                    <span className={styles.hiker} style={{ transform: `translate(${(geo.xs[geo.xs.length - 1] ?? 0) - 9}px, ${geo.y(last.portfolio) - 26}px)` }}>
                      <svg viewBox="-9 -26 18 26" width="18" height="26">
                        <g className={styles.flagPole}>
                          <path d="M5 -25 L5 -6" />
                          <path className={cx("loop", styles.flag)} d="M5 -25 L12 -22.5 L5 -20 Z" />
                        </g>
                        <circle cx="-1" cy="-15.5" r="2.4" />
                        <path d="M-3.2 -12.5 L1.4 -12.5 L1.8 -5 L0.6 0 L-0.8 0 L-0.6 -4.5 L-1.6 -4.5 L-2.4 0 L-3.8 0 L-3.4 -5 Z" />
                        <path d="M-6.4 -12 L-3.2 -12.2 L-3.2 -6 L-6 -6.4 Z" />
                        <path d="M1.4 -11.5 L5 -13" className={styles.arm} />
                      </svg>
                    </span>
                  </div>
                )}

                {hp && hover !== null && (
                  <div className={styles.cursor} aria-hidden="true">
                    <span className={styles.crosshair} style={{ transform: `translateX(${geo.xs[hover] ?? 0}px)`, height: height - M.top - M.bottom, top: M.top }} />
                    <div
                      className={styles.tip}
                      style={{ transform: `translate(${Math.min(Math.max((geo.xs[hover] ?? 0) - 90, 0), width - 190)}px, 0)` }}
                    >
                      <div className={styles.tipDate}>{longDate(hp.date, lang)}</div>
                      <div>
                        <span className={cx(styles.swatch, styles.swP)} />
                        {t.performance.portfolio} <b className="num">{num(hp.portfolio, lang)}</b>
                      </div>
                      <div>
                        <span className={cx(styles.swatch, styles.swB)} />
                        {indexName} <b className="num">{num(lvl(hp), lang)}</b>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
          <figcaption className="note">
            <p id="perf-summary" className="sr-only">
              {summary}
            </p>
            {truncated && <p className={styles.history}>{t.performance.historyNote(longDate(PORTFOLIO.inception, lang))}</p>}
            <p>{t.performance.note(indexName, fund.name, fund.ticker, fund.exchange)}</p>
          </figcaption>
        </figure>

        <River />

        <table className="sr-only">
          <caption>{t.performance.tableCaption}</caption>
          <thead>
            <tr>
              <th scope="col">{t.performance.date}</th>
              <th scope="col">{t.performance.portfolio}</th>
              <th scope="col">{indexName}</th>
            </tr>
          </thead>
          <tbody>
            {points.map((p) => (
              <tr key={p.date}>
                <th scope="row">{longDate(p.date, lang)}</th>
                <td>{num(p.portfolio, lang)}</td>
                <td>{num(lvl(p), lang)}</td>
              </tr>
            ))}
          </tbody>
        </table>
    </Window>
  );
}
