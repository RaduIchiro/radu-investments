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
import { clickOn, Hint } from "./Hint";
import { Window } from "./Window";
import styles from "./Performance.module.css";

const PERIODS: PeriodId[] = ["1m", "3m", "all"];
const M = { top: 18, right: 58, bottom: 30, left: 8 };

export function Performance() {
  const { t, lang } = usePrefs();
  const [period, setPeriod] = useState<PeriodId>("all");
  const [hover, setHover] = useState<number | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const width = useWidth(boxRef);
  const inView = useInView(boxRef, { threshold: 0.35, once: true });
  const live = useInView(boxRef);
  const narrow = useMediaQuery("(max-width: 640px)");
  const height = narrow ? 260 : 360;

  const { points, truncated } = useMemo(() => periodWindow(PORTFOLIO.series, period), [period]);
  const last = points[points.length - 1];
  const first = points[0];

  const geo = useMemo(() => {
    if (!width || points.length < 2) return null;
    const values = points.flatMap((p) => [p.portfolio, p.benchmark]);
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
      bPath: linePath(xs, points.map((p) => y(p.benchmark))),
      iw
    };
  }, [width, height, points, narrow]);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!geo) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const rel = (e.clientX - rect.left - M.left) / geo.iw;
    setHover(Math.max(0, Math.min(points.length - 1, Math.round(rel * (points.length - 1)))));
  };

  const pRet = last ? last.portfolio - 100 : 0;
  const bRet = last ? last.benchmark - 100 : 0;
  const summary =
    first && last ? t.performance.summary(t.performance.periods[period], longDate(first.date, lang), longDate(last.date, lang), signedPct(pRet, lang), signedPct(bRet, lang)) : "";
  const hp = hover !== null ? points[hover] : undefined;

  return (
    <Window id="performance" file={t.performance.file} title={t.performance.title} intro={t.performance.intro}>

        <div className={styles.toolbar}>
          <ul className={styles.legend}>
            <li>
              <span className={cx(styles.swatch, styles.swP)} aria-hidden="true" />
              {t.performance.portfolio} <strong className={cx("num", pRet > 0 ? "up" : pRet < 0 ? "down" : undefined)}>{signedPct(pRet, lang)}</strong>
            </li>
            <li>
              <span className={cx(styles.swatch, styles.swB)} aria-hidden="true" />
              {t.performance.benchmark} <strong className={cx("num", bRet > 0 ? "up" : bRet < 0 ? "down" : undefined)}>{signedPct(bRet, lang)}</strong>
            </li>
          </ul>
          <div className={styles.periods} role="group" aria-label={t.performance.periodsLabel}>
            {PERIODS.map((id) => (
              <button key={id} type="button" data-period={id} aria-pressed={period === id} className={cx(styles.period, period === id && styles.active)} onClick={() => setPeriod(id)}>
                {t.performance.periods[id]}
              </button>
            ))}
            <Hint id="periods" priority={5} align="end" at={{ x: "40%", y: "70%" }} text={t.hints.periods.text} action={{ label: t.hints.periods.action, run: clickOn('[data-period="1m"]') }} />
          </div>
        </div>

        <figure className={styles.figure} aria-describedby="perf-summary">
          <div ref={boxRef} className={styles.box} style={{ height }} onPointerMove={onMove} onPointerLeave={() => setHover(null)}>
            <Hint id="chart" priority={7} at={{ x: "58%", y: "38%" }} text={t.hints.chart.text} />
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

                {/* the two lines draw themselves from left to right (transform only); replayed on each period change */}
                <div key={period} className={cx(styles.wipe, inView ? styles.play : styles.wait)} aria-hidden="true">
                  <div className={styles.wipeInner}>
                    <svg className={styles.svg} width={width} height={height}>
                      <path d={geo.bPath} className={styles.bLine} />
                      <path d={geo.pPath} className={styles.pLine} />
                    </svg>
                  </div>
                </div>

                {last && (
                  <div className={cx(styles.ends, inView && styles.endsIn, live && "live")} aria-hidden="true">
                    <span className={styles.dotB} style={{ transform: `translate(${(geo.xs[geo.xs.length - 1] ?? 0) - 3.5}px, ${geo.y(last.benchmark) - 3.5}px)` }} />
                    <span className={styles.dotP} style={{ transform: `translate(${(geo.xs[geo.xs.length - 1] ?? 0) - 4.5}px, ${geo.y(last.portfolio) - 4.5}px)` }}>
                      <span className={cx("loop", styles.ring)} />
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
                        {t.performance.benchmark} <b className="num">{num(hp.benchmark, lang)}</b>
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
            <p>{t.performance.note(PORTFOLIO.benchmark.name, PORTFOLIO.benchmark.exchange)}</p>
          </figcaption>
        </figure>

        <table className="sr-only">
          <caption>{t.performance.tableCaption}</caption>
          <thead>
            <tr>
              <th scope="col">{t.performance.date}</th>
              <th scope="col">{t.performance.portfolio}</th>
              <th scope="col">{t.performance.benchmark}</th>
            </tr>
          </thead>
          <tbody>
            {points.map((p) => (
              <tr key={p.date}>
                <th scope="row">{longDate(p.date, lang)}</th>
                <td>{num(p.portfolio, lang)}</td>
                <td>{num(p.benchmark, lang)}</td>
              </tr>
            ))}
          </tbody>
        </table>
    </Window>
  );
}
