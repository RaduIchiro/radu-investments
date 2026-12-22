import { useRef } from "react";
import { PORTFOLIO } from "../data/portfolio";
import type { AssetType } from "../data/types";
import { useInView } from "../hooks/useInView";
import { usePrefs } from "../hooks/usePrefs";
import { cx, type CSSVars } from "../lib/css";
import { dayMonth, longDate, signedPct } from "../lib/format";
import { Window } from "./Window";
import styles from "./Closed.module.css";

/* same highlighter colours as the tickers of the positions ticket */
const INK: Record<AssetType, string> = { etf: "hl-blue", stock: "hl-yellow", moneyMarket: "hl-green", cash: "hl-green" };
const TILT = ["-0.8deg", "0.7deg", "-0.4deg", "0.9deg"];
const DAY = 86400000;

/**
 * Lines bought, then entirely sold: one torn-off ticket stub each, most recent sale first, with a
 * "SOLD" stamp. The summary counts winners and losers the same way, so losses are as easy to see as gains.
 * Every figure comes from `npm run compute-data` (dates and percentages only).
 */
export function Closed() {
  const { t, lang } = usePrefs();
  const closed = PORTFOLIO.closed ?? [];
  const ref = useRef<HTMLOListElement>(null);
  const inView = useInView(ref, { threshold: 0.15, once: true });
  const winners = closed.filter((c) => c.result > 0).length;
  const losers = closed.filter((c) => c.result < 0).length;

  return (
    <Window id="closed" file={t.closed.file} title={t.closed.title} intro={t.closed.intro}>
      <dl className={styles.summary}>
        <div className={styles.stat}>
          <dt>{t.closed.count}</dt>
          <dd className="num">{closed.length}</dd>
        </div>
        <div className={cx(styles.stat, styles.win)}>
          <dt>{t.closed.winners}</dt>
          <dd className="num">
            <span aria-hidden="true">▲ </span>
            {winners}
          </dd>
        </div>
        <div className={cx(styles.stat, styles.loss)}>
          <dt>{t.closed.losers}</dt>
          <dd className="num">
            <span aria-hidden="true">▼ </span>
            {losers}
          </dd>
        </div>
      </dl>

      {closed.length === 0 ? (
        <p className={styles.empty}>{t.closed.empty}</p>
      ) : (
        <ol ref={ref} className={cx(styles.stubs, inView && styles.in)}>
          {closed.map((c, i) => {
            const days = Math.round((Date.parse(c.closed) - Date.parse(c.opened)) / DAY);
            const dir = c.result > 0 ? styles.up : c.result < 0 ? styles.down : undefined;
            return (
              <li key={`${c.ticker}:${c.opened}`} className={styles.stub} style={{ "--i": i, "--r": TILT[i % TILT.length] } as CSSVars}>
                <span className={cx("tape", styles.tape)} aria-hidden="true" />
                <div className={styles.head}>
                  <h3 className={styles.id}>
                    <span className={cx("hl", INK[c.type], styles.ticker)}>{c.ticker}</span>
                    <span className={styles.name}>
                      {c.name[lang]} · {t.positions.types[c.type]}
                    </span>
                  </h3>
                  <p className={cx(styles.result, dir)}>
                    <span className={styles.arrow} aria-hidden="true">
                      {c.result > 0 ? "▲" : c.result < 0 ? "▼" : "■"}
                    </span>
                    <span className="num">{signedPct(c.result, lang)}</span>
                    <span className={styles.ccy}>{t.closed.inCurrency(c.currency)}</span>
                  </p>
                </div>
                <dl className={styles.dates}>
                  <div>
                    <dt>{t.closed.bought}</dt>
                    <dd>{longDate(c.opened, lang)}</dd>
                  </div>
                  <div>
                    <dt>{t.closed.sold}</dt>
                    <dd>{longDate(c.closed, lang)}</dd>
                  </div>
                  <div>
                    <dt>{t.closed.held}</dt>
                    <dd>{t.closed.duration(days)}</dd>
                  </div>
                  {/* dividends earned while held, apart from the result (paid, or still to be received) */}
                  {c.dividends && c.dividends.length > 0 && (
                    <div className={styles.divItem}>
                      <dt>{t.closed.dividend}</dt>
                      {c.dividends.map((d) => (
                        <dd key={d.exDate} className={d.status === "paid" ? styles.up : undefined}>
                          {t.closed.dividendText(signedPct(d.net, lang), d.status === "paid", dayMonth(d.payDate, lang, PORTFOLIO.updated))}
                        </dd>
                      ))}
                    </div>
                  )}
                </dl>
                {c.reasons.approved ? (
                  <dl className={styles.reasons}>
                    <div>
                      <dt>{t.closed.whyBuy}</dt>
                      <dd>{c.reasons.buy[lang]}</dd>
                    </div>
                    <div>
                      <dt>{t.closed.whySell}</dt>
                      <dd>{c.reasons.sell[lang]}</dd>
                    </div>
                  </dl>
                ) : (
                  <p className={styles.pending}>{t.closed.pending}</p>
                )}
                <span className={styles.stamp} aria-hidden="true">
                  {t.closed.stamp}
                </span>
              </li>
            );
          })}
        </ol>
      )}
      <p className="note">{t.closed.note}</p>
    </Window>
  );
}
